// The adapter of the tests: same interface as src/zalo-adapter.ts, but it talks to tests/support/fake-zalo-server.ts.
import {
  endOfInvitation,
  SessionEnded,
  SessionRefused,
  ZaloRefused,
  type CloseCause,
  type Connection,
  type Found,
  type Incoming,
  type ZaloAdapter,
} from "../src/adapter.ts";
import type { InboundPicture } from "../../../src/modules/messaging/service-protocol.ts";
import type { SessionKey } from "../src/key-file.ts";
import type { FakeCall, FakePerson } from "../../../tests/support/fake-zalo-server.ts";

type Event = {
  type: string;
  image?: string;
  name?: string;
  session?: string;
  cause?: "kicked" | "opened-elsewhere";
  own?: string;
  group?: boolean;
  at?: number;
  ref?: string;
  from?: string;
  text?: string;
  kind?: "photo" | "file" | "voice" | "sticker" | "other";
  picture?: InboundPicture;
};

const bodyOf = ({ kind, picture, text }: Event): Incoming["body"] => {
  if (kind === "photo") return { kind, ...(picture && { picture }) };
  return kind ? { kind } : { kind: "text", text: text! };
};
const incoming = (event: Event): Incoming => ({
  ref: event.ref!,
  from: event.from!,
  at: new Date(event.at!),
  body: bodyOf(event),
});

async function* lines(response: Response): AsyncGenerator<Event> {
  let rest = "";
  for await (const piece of response.body!.pipeThrough(new TextDecoderStream())) {
    const whole = (rest + piece).split("\n");
    rest = whole.pop()!;
    for (const line of whole) yield JSON.parse(line) as Event;
  }
}

export function createFakeAdapter(url: string): ZaloAdapter {
  async function call<T>(authorization: string, what: FakeCall): Promise<T> {
    const body = JSON.stringify(what);
    const response = await fetch(`${url}/call`, {
      method: "POST",
      body,
      headers: { authorization },
    });
    if (response.status === 409)
      throw new ZaloRefused(((await response.json()) as { refuse: number }).refuse);
    // As a library may: the error repeats what was asked.
    if (!response.ok) throw new Error(`no answer to ${body}`);
    return (await response.json()) as T;
  }

  async function open(key: SessionKey, signal: AbortSignal): Promise<Connection> {
    const stop = new AbortController();
    const giveUp = () => stop.abort();
    signal.addEventListener("abort", giveUp);
    const session = String(key.cookie);
    const response = await fetch(`${url}/listen`, {
      headers: { authorization: session },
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
      message?: (message: Incoming) => void;
    } = {};
    void (async () => {
      let cause: CloseCause = "dropped";
      try {
        for await (const event of events) {
          if (event.type === "message" && !event.group) tell.message?.(incoming(event));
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
      ownId: first.value.own!,
      onMessage: (callback) => void (tell.message = callback),
      catchUp: () =>
        void (async () => {
          const headers = { authorization: session };
          const recent = (await (await fetch(`${url}/recent`, { headers })).json()) as Event[];
          for (const event of recent) if (!event.group) tell.message?.(incoming(event));
        })().catch(() => undefined), // the line fell: the next connection asks again
      sendText: (to, text) => call(session, { kind: "send-text", to, text }),
      async askFriend(to, greeting) {
        try {
          return await call(session, { kind: "ask-friend", to, greeting });
        } catch (error) {
          if (error instanceof ZaloRefused) return endOfInvitation(error.code);
          throw error;
        }
      },
      async findUser(phone, card): Promise<Found> {
        const person = await call<Partial<FakePerson>>(session, {
          kind: "find-user",
          phone,
          card,
        });
        if (!person.user) return { found: false };
        const { user, name, avatarUrl, relation = "none" } = person;
        if (!card) return { found: true, user, relation: "unknown" };
        return { found: true, user, relation, name, avatarUrl };
      },
      readProfile: (user) => call(session, { kind: "read-profile", user }),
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
