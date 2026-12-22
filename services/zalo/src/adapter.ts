// What the rest of the service may do with Zalo: get a code, log in again with a key, listen, close. Nothing here sends.
import type { Why } from "./fault.ts";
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

export interface Connection {
  /** A person wrote to this account. Only the time leaves the adapter. */
  onMessage(callback: (at: Date) => void): void;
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
