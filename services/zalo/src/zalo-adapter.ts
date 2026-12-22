// The only file that touches the Zalo library. tests/zalo-khong-gui.test.ts holds a closed list of the names it may use.
import { LoginQRCallbackEventType, ThreadType, Zalo } from "zca-js";

import {
  SessionEnded,
  SessionRefused,
  type CloseCause,
  type CodeEvents,
  type Connection,
  type Login,
  type ZaloAdapter,
} from "./adapter.ts";
import type { SessionKey } from "./key-file.ts";

type Session = Awaited<ReturnType<Zalo["login"]>>;

const OPENED_ELSEWHERE = 3000;
const KICKED = 3003;
/** What the library says when Zalo answered a login without a session. */
const NO_SESSION = "Đăng nhập thất bại";
const REFUSED_STATUS = [401, 403];

function causeOf(code: number): CloseCause {
  if (code === KICKED) return "kicked";
  if (code === OPENED_ELSEWHERE) return "opened-elsewhere";
  return "dropped"; // 1000 too: Zalo often ends a healthy connection with it
}

function givenUp(): Error {
  return new Error("given up");
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

/** Listens on a session that is logged in; settles once the socket is open. */
function listen(session: Session, signal: AbortSignal): Promise<Connection> {
  const opening = deferred<Connection>();
  const { listener } = session;
  let asked = false;
  let open = false;
  let closed: { cause: CloseCause; code: number } | null = null;
  let tellClose: ((cause: CloseCause, code: number) => void) | null = null;
  let tellMessage: ((at: Date) => void) | null = null;
  const close = () => {
    asked = true;
    listener.stop();
  };

  listener.on("message", (message) => {
    if (message.type !== ThreadType.User) return;
    const at = Number(message.data.ts);
    tellMessage?.(new Date(Number.isFinite(at) && at > 0 ? at : Date.now()));
  });
  // Without a listener for it, an error event would end the process. The close that follows says what happened.
  listener.on("error", () => undefined);
  listener.on("closed", (code) => {
    if (asked || closed) return;
    const cause = causeOf(code);
    closed = { cause, code };
    if (open) tellClose?.(cause, code);
    else opening.reject(cause === "dropped" ? new Error("closed") : new SessionEnded(cause, code));
  });
  listener.on("connected", () => {
    if (asked) return;
    open = true;
    opening.resolve({
      onMessage: (callback) => void (tellMessage = callback),
      onClose: (callback) => {
        tellClose = callback;
        if (closed) callback(closed.cause, closed.code);
      },
      close,
    });
  });

  if (signal.aborted) return Promise.reject(givenUp());
  signal.addEventListener("abort", () => {
    if (open) return;
    close();
    opening.reject(givenUp());
  });
  listener.start({ retryOnClose: false }); // trying again is the runner's work
  return opening.promise;
}

/** Settles with `work`, or fails as soon as the caller gives up. */
function untilGivenUp<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  const result = deferred<T>();
  if (signal.aborted) result.reject(givenUp());
  signal.addEventListener("abort", () => result.reject(givenUp()));
  work.then(result.resolve, result.reject);
  return result.promise;
}

/** One login, one library object: its `status` is that of the last answer Zalo gave to it. */
function library(): { zalo: Zalo; seen: { status: number } } {
  const seen = { status: 0 };
  const zalo = new Zalo({
    logging: false,
    checkUpdate: false,
    selfListen: false,
    // The library keeps no status in its errors, and a refusal must be told apart from a fault.
    polyfill: async (input, init) => {
      seen.status = 0; // a call that gets no answer is not refused by the one before it
      const response = await fetch(input, init);
      seen.status = response.status;
      return response;
    },
  });
  return { zalo, seen };
}

export function createZaloAdapter(): ZaloAdapter {
  return {
    async open(key: SessionKey, signal: AbortSignal): Promise<Connection> {
      const { zalo, seen } = library();
      let session: Session;
      try {
        session = await untilGivenUp(zalo.login(key), signal);
      } catch (error) {
        const text = error instanceof Error ? error.message : "";
        if (text === NO_SESSION || REFUSED_STATUS.includes(seen.status))
          throw new SessionRefused("Zalo refused the key");
        throw error;
      }
      return listen(session, signal);
    },

    async requestCode(events: CodeEvents, signal: AbortSignal): Promise<Login> {
      const { zalo } = library();
      const ended = deferred<never>();
      let key: SessionKey | null = null;
      let name = "";
      const work = zalo.loginQR({}, (event) => {
        if (event.type === LoginQRCallbackEventType.GotLoginInfo) {
          const { cookie, imei, userAgent } = event.data;
          key = { cookie, imei, userAgent };
          return;
        }
        if (signal.aborted) {
          event.actions.abort();
          return;
        }
        switch (event.type) {
          case LoginQRCallbackEventType.QRCodeGenerated:
            signal.addEventListener("abort", () => event.actions.abort());
            return events.onCode(event.data.image);
          case LoginQRCallbackEventType.QRCodeScanned:
            name = event.data.display_name;
            return events.onScanned(name);
          case LoginQRCallbackEventType.QRCodeExpired:
            return events.onExpired();
          case LoginQRCallbackEventType.QRCodeDeclined:
            events.onDeclined();
            event.actions.abort();
            ended.reject(new Error("declined"));
        }
      });
      const session = await untilGivenUp(Promise.race([work, ended.promise]), signal);
      if (!key) throw new Error("no key after the login");
      return { key, name, open: () => listen(session, signal) };
    },
  };
}
