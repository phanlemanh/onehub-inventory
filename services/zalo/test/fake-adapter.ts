// The adapter of the tests: same interface as src/zalo-adapter.ts, but it talks to tests/support/fake-zalo-server.ts.
import {
  SessionEnded,
  SessionRefused,
  type CloseCause,
  type Connection,
  type ZaloAdapter,
} from "../src/adapter.ts";
import type { SessionKey } from "../src/key-file.ts";

type Event = {
  type: string;
  image?: string;
  name?: string;
  session?: string;
  cause?: "kicked" | "opened-elsewhere";
  group?: boolean;
  at?: number;
};

async function* lines(response: Response): AsyncGenerator<Event> {
  let rest = "";
  for await (const piece of response.body!.pipeThrough(new TextDecoderStream())) {
    const whole = (rest + piece).split("\n");
    rest = whole.pop()!;
    for (const line of whole) yield JSON.parse(line) as Event;
  }
}

export function createFakeAdapter(url: string): ZaloAdapter {
  async function open(key: SessionKey, signal: AbortSignal): Promise<Connection> {
    const stop = new AbortController();
    const giveUp = () => stop.abort();
    signal.addEventListener("abort", giveUp);
    const response = await fetch(`${url}/listen`, {
      headers: { authorization: String(key.cookie) },
      signal: stop.signal,
    });
    if (response.status === 401) throw new SessionRefused();
    const events = lines(response);
    const first = await events.next();
    if (first.done) throw new Error("closed");
    if (first.value.cause) throw new SessionEnded(first.value.cause, 3003);
    signal.removeEventListener("abort", giveUp);

    let closed: CloseCause | null = null;
    let asked = false;
    const tell: {
      close?: (cause: CloseCause, code: number) => void;
      message?: (at: Date) => void;
    } = {};
    void (async () => {
      let cause: CloseCause = "dropped";
      try {
        for await (const event of events) {
          if (event.type === "message" && !event.group) tell.message?.(new Date(event.at!));
          if (event.type === "closed") cause = event.cause!;
        }
      } catch {
        // the line fell
      }
      if (asked) return;
      closed = cause;
      tell.close?.(cause, 1006);
    })();
    return {
      onMessage: (callback) => void (tell.message = callback),
      onUnreadable: () => undefined, // the stand-in says nothing that cannot be read
      onClose: (callback) => {
        tell.close = callback;
        if (closed) callback(closed, 1006);
      },
      close: () => {
        asked = true;
        stop.abort();
      },
    };
  }

  return {
    open,
    async requestCode(on, signal) {
      const response = await fetch(`${url}/code`, { signal });
      let name = "";
      for await (const event of lines(response)) {
        if (event.type === "code") on.onCode(event.image!);
        if (event.type === "expired") on.onExpired();
        if (event.type === "declined") on.onDeclined();
        if (event.type === "scanned") on.onScanned((name = event.name!));
        if (event.type === "login") {
          const key = { cookie: event.session!, imei: "device", userAgent: "agent" };
          return { key, name, open: () => open(key, signal) };
        }
      }
      throw new Error("the code ended");
    },
  };
}
