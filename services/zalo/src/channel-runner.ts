// One company's Zalo: its connection, its key and the scan that may be going on. It sets no timer: the loop calls
// tick() every second, so a retry can be late by a second and can never be forgotten.
import {
  TIMES,
  type AttemptReport,
  type AttemptWork,
  type ChannelReport,
  type ChannelWork,
  type ExpiredReason,
  type InboundMessage,
} from "../../../src/modules/messaging/service-protocol.ts";
import {
  SessionEnded,
  SessionRefused,
  type CloseCause,
  type Connection,
  type ZaloAdapter,
} from "./adapter.ts";
import { faultOf, type Why } from "./fault.ts";
import { KeyFileError, readKey, removeKey, writeKey, type SessionKey } from "./key-file.ts";
import { log } from "./log.ts";
import { accountOf } from "./task-table.ts";

const RETRY_MS = [1_000, 2_000, 5_000, 10_000];
const LONGEST_RETRY_MS = 10_000;
/** When Zalo changes how it writes messages, every one of them fails: one line a minute says it. */
const UNREADABLE_GAP_MS = 60_000;

export type RunnerWork = {
  channel?: ChannelWork;
  attempt?: AttemptWork;
  accepted?: { attemptId: string; generation: number };
  /** The call this answers did not carry report(). */
  unreported?: true;
};

/** `receive` takes each message of a person. */
type Deps = {
  adapter: ZaloAdapter;
  dir: string;
  secret: Buffer;
  now(): number;
  receive?(message: InboundMessage): void;
};

type Attempt = {
  id: string;
  abort: AbortController;
  step: AttemptReport["step"] | null;
  /** Until when this step may last, and how it ends then. */
  deadline: number;
  late: "failed" | "expired";
  image?: string;
  name?: string;
  login?: { key: SessionKey; connection: Connection };
  accepted: boolean;
};

export class ChannelRunner {
  readonly #deps: Deps;
  readonly #companyId: string;
  readonly #channelId: string;
  #tell: () => void = () => undefined;

  /** The product wants it open and lets this instance hold it. */
  #wanted = false;
  /** The key in use. The file is only its copy for the next start. */
  #held: { generation: number; key: SessionKey } | null = null;
  #unsaved = false;
  #loading: number | null = null;
  #shown: { generation: number; state: "open" | "dropped" | "expired"; at: number } | null = null;
  #reason: ExpiredReason | undefined;

  #connection: Connection | null = null;
  #openedAt = 0;
  #opening: { abort: AbortController; since: number } | null = null;
  #failures = 0;
  #dueAt = 0;
  #refusedAt: number | null = null;
  #unreadableAt = -Infinity;

  #attempt: Attempt | null = null;
  #message = 0;
  #messageSent = 0;
  #messageKnown = 0;
  #files: Promise<void> = Promise.resolve();
  #writing = false;

  constructor(deps: Deps, companyId: string, channelId: string) {
    this.#deps = deps;
    this.#companyId = companyId;
    this.#channelId = channelId;
  }

  onChange(callback: () => void): void {
    this.#tell = callback;
  }

  /** Whether a scan is going on, so that the loop asks more often. */
  get scanning(): boolean {
    return this.#attempt !== null && !this.#attempt.accepted && !this.#attempt.abort.signal.aborted;
  }

  get attemptId(): string | null {
    return this.#attempt?.id ?? null;
  }

  /** The connection that is open now, and the Zalo account it is of. */
  get connected(): {
    channelId: string;
    generation: number;
    account: string;
    at: Connection;
  } | null {
    if (!this.#connection || !this.#held) return null;
    return {
      channelId: this.#channelId,
      generation: this.#held.generation,
      account: accountOf(this.#companyId, this.#connection.ownId),
      at: this.#connection,
    };
  }

  /** Asks Zalo for the recent messages: some may have come while nobody could take them. */
  catchUp(): void {
    if (!this.#connection) return;
    this.#connection.catchUp();
    log("caught-up", { channelId: this.#channelId });
  }

  /** Settles when no file operation is left. */
  idle(): Promise<void> {
    return this.#files;
  }

  /** One answer of the product. The order matters: a login it accepts is kept before anything else is judged. */
  apply(work: RunnerWork): void {
    if (!work.unreported) this.#messageKnown = this.#messageSent;
    if (work.accepted) this.#accept(work.accepted);
    if (work.channel?.want === "closed") this.#disconnect();
    if (this.#attempt && this.#attempt.id !== work.attempt?.attemptId) this.#forgetAttempt();
    if (work.attempt && !this.#attempt) this.#scan(work.attempt.attemptId);
    if (!work.channel) this.#letGo();
    else if (work.channel.want === "open") this.#want(work.channel.generation);
  }

  tick(): void {
    const now = this.#deps.now();
    const attempt = this.#attempt;
    if (attempt && this.scanning && attempt.step !== "connected" && now >= attempt.deadline)
      this.#endAttempt(
        attempt,
        attempt.late,
        attempt.late === "failed" ? { fault: "timeout" } : {},
      );
    if (this.#opening && now - this.#opening.since >= TIMES.loginTimeoutMs) {
      log("login-timeout", { channelId: this.#channelId });
      this.#stopOpening();
      this.#show("dropped");
      this.#dueAt = now; // it already waited long enough
    }
    if (this.#unsaved && !this.#writing) this.#save();
    if (this.#wanted && this.#held && !this.#connection && !this.#opening && now >= this.#dueAt)
      void this.#open(this.#held.key);
  }

  report(): { channel?: ChannelReport; attempt?: AttemptReport } {
    const now = this.#deps.now();
    const report: { channel?: ChannelReport; attempt?: AttemptReport } = {};
    if (this.#shown) {
      const { generation, state, at } = this.#shown;
      const channel: ChannelReport = {
        channelId: this.#channelId,
        generation,
        state,
        sinceMs: Math.max(0, now - at),
      };
      if (state === "expired") channel.reason = this.#reason;
      if (this.#message > this.#messageKnown) {
        channel.lastMessageAgoMs = Math.max(0, now - this.#message);
        this.#messageSent = this.#message;
      }
      report.channel = channel;
    }
    const attempt = this.#attempt;
    if (attempt?.step && !attempt.accepted) {
      report.attempt = { attemptId: attempt.id, step: attempt.step };
      if (attempt.image) report.attempt.image = attempt.image;
      if (attempt.name) report.attempt.name = attempt.name;
    }
    return report;
  }

  /** The lease may be over: nothing stays open until the product answers again. */
  closeNow(): void {
    this.#release();
    if (this.#attempt && this.scanning) this.#endAttempt(this.#attempt, "failed");
  }

  // The connection

  #want(generation: number): void {
    if (this.#shown?.state === "expired" && this.#shown.generation === generation) return;
    this.#wanted = true;
    if (this.#held?.generation === generation || this.#loading === generation) return;
    this.#release();
    this.#wanted = true;
    this.#held = null;
    this.#shown = null;
    this.#load(generation);
  }

  #load(generation: number): void {
    this.#loading = generation;
    this.#inOrder(async () => {
      if (this.#loading !== generation) return;
      const { dir, secret } = this.#deps;
      let file: Awaited<ReturnType<typeof readKey>> = null;
      try {
        file = await readKey(dir, secret, this.#companyId);
      } catch (error) {
        log("key-unreadable", { channelId: this.#channelId });
        if (!(error instanceof KeyFileError)) {
          // The disk, not the key: the next answer of the product asks for it again.
          if (this.#loading === generation) this.#loading = null;
          return;
        }
      }
      if (this.#loading !== generation) return;
      this.#loading = null;
      if (file?.generation === generation) {
        this.#held = file;
        this.#dueAt = this.#deps.now();
        this.#failures = 0;
        this.#refusedAt = null;
      } else this.#expire("key-missing", { generation });
    });
  }

  async #open(key: SessionKey): Promise<void> {
    const opening = { abort: new AbortController(), since: this.#deps.now() };
    this.#opening = opening;
    let connection: Connection;
    try {
      connection = await this.#deps.adapter.open(key, opening.abort.signal);
    } catch (error) {
      if (this.#opening !== opening) return;
      this.#opening = null;
      this.#failed(error);
      return;
    }
    if (this.#opening !== opening) return connection.close();
    this.#opening = null;
    this.#adopt(connection);
  }

  #failed(error: unknown): void {
    const now = this.#deps.now();
    if (error instanceof SessionEnded) return this.#expire(error.reason, { code: error.code });
    if (error instanceof SessionRefused) {
      log("login-refused", { channelId: this.#channelId });
      this.#refusedAt ??= now;
      if (now - this.#refusedAt >= TIMES.refusalGapMs) return this.#expire("refused");
    } else
      log("login-failed", {
        channelId: this.#channelId,
        attempt: this.#failures + 1,
        ...faultOf(error),
      });
    this.#show("dropped");
    this.#retryLater();
  }

  #adopt(connection: Connection): void {
    this.#connection = connection;
    this.#openedAt = this.#deps.now();
    this.#refusedAt = null;
    this.#show("open");
    log("connected", { channelId: this.#channelId });
    connection.onMessage(({ ref, from, at, body }) => {
      const connected = this.connected;
      if (!connected || connected.at !== connection) return;
      // The message carries the time on the wall, and this service's own clock may be ahead of it: only the age is theirs
      // to share.
      const age = Math.max(0, Date.now() - at.getTime());
      this.#message = Math.max(this.#message, this.#deps.now() - age);
      const { channelId, generation, account } = connected;
      this.#deps.receive?.({
        ...{ channelId, generation, account },
        ...{ messageRef: ref, from, agoMs: age, body },
      });
    });
    connection.onUnreadable((unread) => {
      const now = this.#deps.now();
      if (this.#connection !== connection || now - this.#unreadableAt < UNREADABLE_GAP_MS) return;
      this.#unreadableAt = now;
      log("message-unreadable", { channelId: this.#channelId, ...unread });
    });
    connection.onClose((cause, code) => {
      if (this.#connection === connection) this.#fell(cause, code);
    });
    this.catchUp();
  }

  #fell(cause: CloseCause, code: number): void {
    this.#connection = null;
    if (cause !== "dropped") return this.#expire(cause, { code });
    log("dropped", { channelId: this.#channelId, code });
    // A connection that falls as soon as it opens counts as one more failure, not as a new start.
    if (this.#deps.now() - this.#openedAt >= LONGEST_RETRY_MS) this.#failures = 0;
    this.#show("dropped");
    this.#retryLater();
  }

  #retryLater(): void {
    this.#dueAt = this.#deps.now() + (RETRY_MS[this.#failures] ?? LONGEST_RETRY_MS);
    this.#failures++;
  }

  #expire(reason: ExpiredReason, of: { generation?: number; code?: number } = {}): void {
    const generation = of.generation ?? this.#held?.generation;
    log("expired", { channelId: this.#channelId, code: of.code });
    this.#release();
    this.#held = null;
    this.#unsaved = false;
    this.#remove();
    if (generation === undefined) return;
    this.#reason = reason;
    this.#shown = { generation, state: "expired", at: this.#deps.now() };
    this.#tell();
  }

  #show(state: "open" | "dropped"): void {
    if (!this.#held) return;
    const { generation } = this.#held;
    if (this.#shown?.state === state && this.#shown.generation === generation) return;
    this.#shown = { generation, state, at: this.#deps.now() };
    this.#tell();
  }

  #stopOpening(): void {
    const opening = this.#opening;
    this.#opening = null;
    opening?.abort.abort();
  }

  /** Closes what is open and opens nothing more. The key stays. */
  #release(): void {
    this.#wanted = false;
    this.#stopOpening();
    const connection = this.#connection;
    this.#connection = null;
    connection?.close();
    if (connection) this.#show("dropped");
  }

  /** Another instance may hold the channel now: close, keep the key file, and leave the reports to it. */
  #letGo(): void {
    this.#release();
    this.#loading = null;
    this.#shown = null;
  }

  #disconnect(): void {
    this.#letGo();
    this.#held = null;
    this.#unsaved = false;
    this.#remove();
  }

  // The scan

  #scan(id: string): void {
    const attempt: Attempt = {
      id,
      abort: new AbortController(),
      step: null,
      deadline: this.#deps.now() + TIMES.loginTimeoutMs,
      late: "failed",
      accepted: false,
    };
    this.#attempt = attempt;
    const going = () => !attempt.abort.signal.aborted;
    const events = {
      onCode: (image: string) => {
        if (!going()) return;
        attempt.step = "waiting";
        attempt.image = image;
        attempt.deadline = this.#deps.now() + TIMES.codeMs;
        attempt.late = "expired";
        log("code-created", { channelId: this.#channelId });
        this.#tell();
      },
      onScanned: (name: string) => {
        if (!going()) return;
        attempt.step = "scanned";
        attempt.image = undefined;
        attempt.name = name;
        this.#tell();
      },
      onExpired: () => this.#endAttempt(attempt, "expired"),
      onDeclined: () => this.#endAttempt(attempt, "declined"),
    };
    void (async () => {
      try {
        await this.idle(); // the key of an ended session is gone before anything new opens
        if (!going()) return;
        const login = await this.#deps.adapter.requestCode(events, attempt.abort.signal);
        if (!going()) return;
        attempt.deadline = this.#deps.now() + TIMES.loginTimeoutMs;
        attempt.late = "failed";
        const connection = await login.open();
        if (!going()) return connection.close();
        attempt.login = { key: login.key, connection };
        attempt.step = "connected";
        attempt.image = undefined;
        attempt.name = login.name;
        this.#tell();
      } catch (error) {
        this.#endAttempt(attempt, "failed", faultOf(error));
      }
    })();
  }

  /** `why` is for the log: a code that ran out or was declined has no fault. */
  #endAttempt(
    attempt: Attempt,
    step: "expired" | "declined" | "failed",
    why: Partial<Why> = {},
  ): void {
    if (attempt.abort.signal.aborted || attempt.accepted) return;
    attempt.step = step;
    attempt.image = undefined;
    attempt.name = undefined;
    attempt.abort.abort();
    attempt.login?.connection.close();
    attempt.login = undefined;
    log("code-ended", { channelId: this.#channelId, ...why });
    if (this.#attempt === attempt) this.#tell();
  }

  #forgetAttempt(): void {
    const attempt = this.#attempt;
    this.#attempt = null;
    if (!attempt || attempt.accepted) return;
    attempt.abort.abort();
    attempt.login?.connection.close();
  }

  #accept(accepted: { attemptId: string; generation: number }): void {
    const attempt = this.#attempt;
    if (!attempt?.login || attempt.accepted || attempt.id !== accepted.attemptId) return;
    attempt.accepted = true;
    this.#release();
    this.#loading = null;
    this.#failures = 0;
    this.#held = { generation: accepted.generation, key: attempt.login.key };
    this.#save();
    this.#message = this.#messageSent = this.#messageKnown = 0; // those of the connection before
    this.#adopt(attempt.login.connection);
  }

  // The key file: one operation at a time, in the order they were asked for

  #inOrder(work: () => Promise<void>): void {
    this.#files = this.#files.then(work).catch(() => {
      log("internal-error", { channelId: this.#channelId });
    });
  }

  #save(): void {
    const held = this.#held;
    if (!held) return;
    this.#unsaved = true;
    this.#writing = true;
    this.#inOrder(async () => {
      try {
        const at = { companyId: this.#companyId, generation: held.generation };
        await writeKey(this.#deps.dir, this.#deps.secret, at, held.key);
        if (this.#held === held) this.#unsaved = false;
        log("key-written", { channelId: this.#channelId });
      } finally {
        this.#writing = false;
      }
    });
  }

  #remove(): void {
    this.#inOrder(async () => {
      await removeKey(this.#deps.dir, this.#companyId);
      log("key-removed", { channelId: this.#channelId });
    });
  }
}
