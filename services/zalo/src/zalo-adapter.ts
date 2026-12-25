// The only file that touches the Zalo library. tests/zalo-khong-gui.test.ts holds a closed list of the names it may use.
import { LoginQRCallbackEventType, ThreadType, Zalo, type PersonalOrGroupMessage } from "zca-js";

import {
  LIMITS,
  type InboundMessage,
  type InboundPicture,
  type Relation,
} from "../../../src/modules/messaging/service-protocol.ts";
import {
  endOfInvitation,
  relationOf,
  SessionEnded,
  SessionRefused,
  ZaloRefused,
  type CloseCause,
  type CodeEvents,
  type Connection,
  type Incoming,
  type Login,
  type ZaloAdapter,
} from "./adapter.ts";
import { faultOf, ZaloFault, type Why } from "./fault.ts";
import type { SessionKey } from "./key-file.ts";
import { log } from "./log.ts";

type Session = Awaited<ReturnType<Zalo["login"]>>;

const OPENED_ELSEWHERE = 3000;
const KICKED = 3003;
/** What the library says when Zalo answered a login without a session. */
const NO_SESSION = "Đăng nhập thất bại";
const REFUSED_STATUS = [401, 403];
/** How the library names an error that carries Zalo's own answer. Other errors can have a number of their own. */
const LIBRARY_ERROR = "ZcaApiError";
/** Zalo's number for «nobody with this phone number». */
const NOBODY = 216;
/** The longest wait for the friendship of somebody who was found already. */
const FRIENDSHIP_MS = 5_000;
/** What a lookup leaves of LIMITS.zaloCallMs, so that it ends before it is given up. */
const SPARE_MS = 1_000;
/** Where Zalo keeps pictures. A picture from anywhere else is left out. */
const PICTURE_HOSTS = [".zadn.vn", ".zdn.vn"];
const KINDS = new Map<unknown, "photo" | "file" | "voice" | "sticker">([
  ["chat.photo", "photo"],
  ["share.file", "file"],
  ["chat.voice", "voice"],
  ["chat.sticker", "sticker"],
]);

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

/** A text of a person as a row can hold it. */
function kept(text: string, most: number): string {
  // The database holds no half of a letter, and a cut can leave one.
  return text
    .replaceAll("\0", "")
    .slice(0, most)
    .replace(/\p{Surrogate}/gu, "\ufffd");
}

function pictureAt(address: unknown): string | undefined {
  if (typeof address !== "string" || !URL.canParse(address)) return undefined;
  const { protocol, hostname, href } = new URL(address);
  return protocol === "https:" && PICTURE_HOSTS.some((host) => hostname.endsWith(host))
    ? href
    : undefined;
}

/** The set a photo was sent in. Zalo writes it as text inside the message; what cannot be read is left out. */
function setOf(params: unknown): InboundPicture["set"] {
  if (typeof params !== "string") return undefined;
  try {
    const said = JSON.parse(params) as { group_layout_id?: unknown; id_in_group?: unknown } | null;
    const id = String(said?.group_layout_id ?? "");
    const index = Number(said?.id_in_group ?? -1);
    return /^[\w-]{1,100}$/.test(id) && Number.isInteger(index) && index >= 0 && index < 1_000
      ? { id, index }
      : undefined;
  } catch {
    return undefined;
  }
}

/** Where a photo is, or nothing when Zalo gave no address that can be read from. One size stands in for the other. */
function pictureOf(content: Partial<Record<string, unknown>>): InboundPicture | undefined {
  const readable = (address: unknown) => {
    const at = pictureAt(address);
    return at && at.length <= LIMITS.pictureAddressChars ? at : undefined;
  };
  const thumb = readable(content.thumb);
  const whole = readable(content.href);
  const small = thumb ?? whole;
  const large = whole ?? thumb;
  if (!small || !large) return undefined;
  const { description } = content;
  const caption = typeof description === "string" ? kept(description, LIMITS.captionChars) : "";
  const set = setOf(content.params);
  return { small, large, ...(caption !== "" && { caption }), ...(set && { set }) };
}

function bodyOf(type: unknown, content: unknown): InboundMessage["body"] {
  const kind = KINDS.get(type);
  if (kind === "photo" && typeof content === "object" && content !== null) {
    const picture = pictureOf(content);
    return { kind, ...(picture && { picture }) };
  }
  if (kind) return { kind };
  if (typeof content !== "string") return { kind: "other" };
  const text = kept(content, LIMITS.receiveChars);
  if (text === "") return { kind: "other" };
  return content.replaceAll("\0", "").length > LIMITS.receiveChars
    ? { kind: "text", text, cut: true }
    : { kind: "text", text };
}

/** What a person wrote to this account; null for a group, for the account itself, and for a message taken back. */
function incoming(message: PersonalOrGroupMessage, ownId: string): Incoming | null {
  if (message.type !== ThreadType.User || message.isSelf) return null;
  const { msgId, uidFrom, msgType, content, ts } = message.data;
  if (uidFrom === ownId) return null;
  if (typeof content === "object" && content !== null && "deleteMsg" in content) return null;
  if (!msgId || !uidFrom) throw new ZaloFault("answer", 0);
  const at = Number(ts);
  return {
    ref: String(msgId),
    from: String(uidFrom),
    at: new Date(Number.isFinite(at) && at > 0 ? at : Date.now()),
    body: bodyOf(msgType, content),
  };
}

const numberOf = (error: unknown): number | null =>
  error instanceof Error && error.name === LIBRARY_ERROR ? (faultOf(error).code ?? null) : null;

/** The answer of Zalo, or ZaloRefused when it is a clear no. */
async function answered<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    const code = numberOf(error);
    throw code === null ? error : new ZaloRefused(code);
  }
}

const numeric = (value: unknown) => (typeof value === "number" ? value : undefined);

/** What the session is asked for one person. */
function requests(
  session: Session,
): Pick<Connection, "sendText" | "askFriend" | "findUser" | "readProfile"> {
  /**
   * What the numbers mean is said by `relationOf`; the log keeps them as they came. Waited for until `end` and no longer than
   * FRIENDSHIP_MS: the person was found, and a Zalo that never answers must not lose them. What comes later is neither read
   * nor logged, for the log would give it to the next lookup.
   */
  async function relationTo(user: string, end: number): Promise<Relation> {
    const left = end - Date.now();
    const wait = left < FRIENDSHIP_MS ? left : FRIENDSHIP_MS;
    const late = deferred<"late">();
    const clock = setTimeout(() => late.resolve("late"), wait);
    try {
      const status =
        wait > 0
          ? await Promise.race([session.getFriendRequestStatus(user), late.promise])
          : ("late" as const);
      if (status === "late") {
        log("friendship", { fault: "timeout" });
        return "unknown";
      }
      if (!status) return "unknown";
      const friendship = {
        isFriend: numeric(status.is_friend),
        isRequested: numeric(status.is_requested),
        isRequesting: numeric(status.is_requesting),
      };
      log("friendship", friendship);
      return relationOf(friendship);
    } catch {
      return "unknown"; // the person was found; only the friendship is not known
    } finally {
      clearTimeout(clock);
    }
  }
  return {
    async sendText(to, text) {
      let answer: Awaited<ReturnType<Session["sendMessage"]>>;
      try {
        answer = await session.sendMessage(text, to, ThreadType.User);
      } catch (error) {
        // A number means that Zalo had the words when it answered, and the library says of none of them that they did not
        // go. So it is only kept for the log; the row that learns one from the real Zalo can throw ZaloRefused for it.
        const code = numberOf(error);
        throw code === null ? error : new ZaloFault("zalo", code);
      }
      const ref = answer?.message?.msgId;
      if (!ref) throw new Error("no id of the message in the answer");
      return { ref: String(ref) };
    },
    async askFriend(to, greeting) {
      try {
        await session.sendFriendRequest(greeting, to);
        return { now: "asked" };
      } catch (error) {
        const code = numberOf(error);
        if (code === null) throw error;
        return endOfInvitation(code);
      }
    },
    async findUser(phone, card) {
      const end = Date.now() + LIMITS.zaloCallMs - SPARE_MS;
      let person: Awaited<ReturnType<Session["findUser"]>>;
      try {
        person = await answered(session.findUser(phone));
      } catch (error) {
        if (error instanceof ZaloRefused && error.code === NOBODY) return { found: false };
        throw error;
      }
      if (!person?.uid) return { found: false };
      const user = String(person.uid);
      const relation = await relationTo(user, end);
      if (!card) return { found: true, user, relation };
      const { display_name: name, avatar } = person;
      const avatarUrl = pictureAt(avatar);
      return {
        found: true,
        user,
        relation,
        ...(typeof name === "string" && name !== "" && { name }),
        ...(avatarUrl && { avatarUrl }),
      };
    },
    async readProfile(user) {
      const answer = await answered(session.getUserInfo(user));
      const profiles = Object.entries(answer?.changed_profiles ?? {});
      const [, profile] = profiles.find(([id]) => id === user || id === `${user}_0`) ?? [];
      const phone = String(profile?.phoneNumber ?? "").replace(/^\+?84/, "0");
      return /^0\d{9}$/.test(phone) ? { phone } : {};
    },
  };
}

/** Listens on a session that is logged in; settles once the socket is open. */
function listen(session: Session, signal: AbortSignal): Promise<Connection> {
  const opening = deferred<Connection>();
  const { listener } = session;
  let asked = false;
  let open = false;
  let closed: { cause: CloseCause; code: number } | null = null;
  let tellClose: ((cause: CloseCause, code: number) => void) | null = null;
  let tellMessage: ((message: Incoming) => void) | null = null;
  const early: Incoming[] = [];
  let readable = false;
  let behind = false;
  let tellUnreadable: ((why: Why) => void) | null = null;
  const close = () => {
    asked = true;
    listener.stop();
  };

  const ownId = session.getOwnId();
  const bring = (message: PersonalOrGroupMessage) => {
    let read: Incoming | null;
    try {
      read = incoming(message, ownId);
    } catch {
      // Told here, message by message: thrown at the library, it would take the ones after it along.
      return tellUnreadable?.({ fault: "answer" });
    }
    if (!read) return;
    if (tellMessage) tellMessage(read);
    else early.push(read);
  };
  listener.on("message", bring);
  listener.on("old_messages", (messages) => messages.forEach(bring));
  // Zalo writes its answers with a key it gives after the line opens; an answer before that cannot be read.
  listener.on("cipher_key", () => {
    readable = true;
    if (behind) listener.requestOldMessages(ThreadType.User);
    behind = false;
  });
  // Without a listener for it, an error event would end the process. The library uses the one event for two things: what it
  // could not read, an Error, and a broken line, which is no Error and which the close that follows tells.
  listener.on("error", (error: unknown) => {
    if (error instanceof Error) tellUnreadable?.(faultOf(error));
  });
  listener.on("closed", (code) => {
    if (asked || closed) return;
    const cause = causeOf(code);
    closed = { cause, code };
    if (open) tellClose?.(cause, code);
    else
      opening.reject(
        cause === "dropped" ? new ZaloFault("closed", code) : new SessionEnded(cause, code),
      );
  });
  listener.on("connected", () => {
    if (asked) return;
    open = true;
    opening.resolve({
      ...requests(session),
      ownId,
      onMessage: (callback) => {
        tellMessage = callback;
        early.splice(0).forEach(callback);
      },
      catchUp: () => {
        if (readable) listener.requestOldMessages(ThreadType.User);
        else behind = true;
      },
      onUnreadable: (callback) => void (tellUnreadable = callback),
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

/**
 * One login, one library object: its `status` is that of the last answer Zalo gave to it. Once `inUse`, a call is stopped when
 * the task that made it is given up: a send that stalled must not arrive after the person was told it may not have.
 */
function library(): { zalo: Zalo; seen: { status: number; inUse: boolean } } {
  const seen = { status: 0, inUse: false };
  const zalo = new Zalo({
    logging: false,
    checkUpdate: false,
    selfListen: false,
    // The library keeps no status in its errors, and a refusal must be told apart from a fault.
    polyfill: async (input, init) => {
      seen.status = 0; // a call that gets no answer is not refused by the one before it
      const signals = seen.inUse ? [AbortSignal.timeout(LIMITS.zaloCallMs)] : [];
      if (init?.signal) signals.push(init.signal);
      const response = await fetch(input, { ...init, signal: AbortSignal.any(signals) });
      seen.status = response.status;
      return response;
    },
  });
  return { zalo, seen };
}

/** The failure with the status Zalo answered, when that answer was a refusal to serve. */
const withStatus = (error: unknown, status: number): unknown =>
  status >= 400 ? new ZaloFault("answer", status) : error;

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
        throw withStatus(error, seen.status);
      }
      seen.inUse = true;
      return listen(session, signal);
    },

    async requestCode(events: CodeEvents, signal: AbortSignal): Promise<Login> {
      const { zalo, seen } = library();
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
      let session: Session;
      try {
        session = await untilGivenUp(Promise.race([work, ended.promise]), signal);
      } catch (error) {
        throw withStatus(error, seen.status);
      }
      if (!key) throw new Error("no key after the login");
      seen.inUse = true;
      return { key, name, open: () => listen(session, signal) };
    },
  };
}
