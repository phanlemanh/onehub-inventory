// What the rest of the service may do with Zalo: get a code, log in again with a key, listen, close, and the few things a
// task may ask for one person. Only the task table calls sendText and askFriend (tests/zalo-khong-gui.test.ts).
import type { InboundMessage, Relation } from "../../../src/modules/messaging/service-protocol.ts";
import { ZaloFault, type Why } from "./fault.ts";
import type { SessionKey } from "./key-file.ts";

/** Why Zalo closed a connection. A close we asked for has no cause. */
export type CloseCause = "dropped" | "kicked" | "opened-elsewhere";

export type CodeEvents = {
  /** A PNG in base64. */
  onCode(image: string): void;
  onScanned(name: string): void;
  onExpired(): void;
  onDeclined(): void;
};

/** A message of a person to this account. `ref` is Zalo's id of it, `from` Zalo's id of the person. */
export type Incoming = { ref: string; from: string; at: Date; body: InboundMessage["body"] };

export type Found =
  | { found: false }
  | { found: true; user: string; relation: Relation; name?: string; avatarUrl?: string };

export interface Connection {
  /** The Zalo user id of the account that is connected. Leaves the service only as a hash. */
  readonly ownId: string;
  /** What came before anyone listened is told at once. */
  onMessage(callback: (message: Incoming) => void): void;
  /** Asks Zalo for the recent messages; they come through onMessage, those already told among them. */
  catchUp(): void;
  /** Throws ZaloRefused when Zalo said no; after any other error nobody knows whether it went. */
  sendText(to: string, text: string): Promise<{ ref: string }>;
  /** Asks one person to be friends. Throws like sendText; `friend` when they are friends by now. */
  askFriend(to: string, greeting: string): Promise<{ now: "asked" | "friend" }>;
  /** The friendship always; the name and the picture only for a card. */
  findUser(phone: string, card: boolean): Promise<Found>;
  /** The phone number, when Zalo shows it. */
  readProfile(user: string): Promise<{ phone?: string }>;
  /** Something came that could not be read, so a message may be lost. Only the kind of fault leaves the adapter. */
  onUnreadable(callback: (why: Why) => void): void;
  /** Called at once when it closed before anyone asked. */
  onClose(callback: (cause: CloseCause, code: number) => void): void;
  close(): void;
}

export type Login = { key: SessionKey; name: string; open(): Promise<Connection> };

export interface ZaloAdapter {
  requestCode(events: CodeEvents, signal: AbortSignal): Promise<Login>;
  /** Throws SessionRefused or SessionEnded when the session is over; anything else is a fault of the network. */
  open(key: SessionKey, signal: AbortSignal): Promise<Connection>;
}

/** Zalo answered, and the answer is no. Anything else thrown means nobody knows. */
export class ZaloRefused extends Error {
  readonly code: number;
  constructor(code: number) {
    super("refused");
    this.code = code;
  }
}

/** Zalo's numbers for an invitation, from the library's note on sendFriendRequest: friends already, or they had asked us. */
const FRIENDS_NOW = [225, 222];
/** From the same note: this person blocks us. */
const BLOCKED = 215;

/** What Zalo's number says of an invitation. The adapter of the tests reads it here too. */
export function endOfInvitation(code: number): { now: "friend" } {
  if (FRIENDS_NOW.includes(code)) return { now: "friend" };
  // As for a message: a number nobody explains does not say that the invitation stayed behind.
  throw code === BLOCKED ? new ZaloRefused(code) : new ZaloFault("zalo", code);
}

/** How a person stands to the account, as Zalo says it: three numbers, of which it may leave one out. */
export type Friendship = Record<"isFriend" | "isRequested" | "isRequesting", number | undefined>;

/**
 * The library does not say what its two words mean: read the wrong way round, an owner would be invited twice. The trial of
 * row ZL-4 with the real Zalo (25/12/2026) says that `isRequested` is 1 for somebody the brokerage asked; that the other
 * word is for somebody who asked the brokerage follows from it, and was not seen.
 */
export function relationOf({ isFriend, isRequested, isRequesting }: Friendship): Relation {
  if (isFriend === 1) return "friend";
  if (isRequested === 1) return "asked";
  if (isRequesting === 1) return "asked-us";
  // Strangers only when Zalo says all three: one it left out may be the one that matters.
  return isFriend === 0 && isRequested === 0 && isRequesting === 0 ? "none" : "unknown";
}

/** Zalo did not accept the key. */
export class SessionRefused extends Error {}

/** Zalo closed the connection for good while it was opening. */
export class SessionEnded extends Error {
  readonly reason: "kicked" | "opened-elsewhere";
  /** The close code, for the log. */
  readonly code: number;
  constructor(reason: "kicked" | "opened-elsewhere", code: number) {
    super(reason);
    this.reason = reason;
    this.code = code;
  }
}
