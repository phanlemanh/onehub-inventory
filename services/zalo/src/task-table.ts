// The one place that acts on Zalo for a person. A task goes offered, claimed, granted, done, settled; one at a time for
// each channel, and at most once: nothing here ever tries again (SP-3, decision 0101).
import { createHash } from "node:crypto";

import {
  LIMITS,
  type TaskKind,
  type TaskResult,
  type TaskWork,
} from "../../../src/modules/messaging/service-protocol.ts";
import { ZaloRefused, type Connection } from "./adapter.ts";
import { ZaloFault } from "./fault.ts";
import { log } from "./log.ts";

type Work<K extends TaskKind> = Extract<TaskWork, { kind: K }>;

/** What each kind does. A kind that is not here is never claimed. */
const DO: { [K in TaskKind]: (at: Connection, task: Work<K>) => Promise<TaskResult> } = {
  "send-text": async (at, { taskId, to, text }) => {
    const { ref } = await at.sendText(to, text);
    return { taskId, outcome: "done", kind: "send-text", messageRef: ref };
  },
  "find-user": async (at, { taskId, phone, card }) => {
    const found = await at.findUser(phone, card);
    return { taskId, outcome: "done", kind: "find-user", ...found };
  },
  "read-profile": async (at, { taskId, user }) => {
    const { phone } = await at.readProfile(user);
    return { taskId, outcome: "done", kind: "read-profile", ...(phone && { phone }) };
  },
  "ask-friend": async (at, { taskId, to, greeting }) => {
    const { now } = await at.askFriend(to, greeting);
    return { taskId, outcome: "done", kind: "ask-friend", now };
  },
};
export const CAN = Object.keys(DO) as TaskKind[];

/** How long a task that is over is remembered, so that an offer still on its way is not taken again. */
const REMEMBER_MS = 10 * LIMITS.taskMs;

type InHand = {
  task: TaskWork;
  claimedAt: number;
  startedAt: number | null;
  result: TaskResult | null;
  /** Whether what it has to say has been said once. */
  said: boolean;
};

/** Which Zalo account a channel is connected to, without saying whose it is. */
export function accountOf(companyId: string, ownId: string): string {
  return createHash("sha256").update(`${companyId}:${ownId}`).digest("base64url");
}

type Deps = {
  now(): number;
  connection(channelId: string): { account: string; at: Connection } | null;
  /** A task ended by itself, between two calls to the product. */
  onEnd(): void;
};

export class TaskTable {
  readonly #deps: Deps;
  #offers: TaskWork[] = [];
  /** By channel: one at a time. */
  readonly #inHand = new Map<string, InHand>();
  readonly #freeAt = new Map<string, number>();
  readonly #over = new Map<string, number>();

  constructor(deps: Deps) {
    this.#deps = deps;
  }

  /** All that is on offer now, the first to be done first. */
  offered(offers: TaskWork[]): void {
    this.#offers = offers.filter(({ kind }) => Object.hasOwn(DO, kind));
  }

  /** What to ask for: at most one task of each channel, again and again until the product answers. */
  claims(): string[] {
    for (const task of this.#claimable()) {
      const claim = {
        task,
        claimedAt: this.#deps.now(),
        startedAt: null,
        result: null,
        said: false,
      };
      this.#inHand.set(task.channelId, claim);
      log("task-claimed", { channelId: task.channelId, kind: task.kind });
    }
    const asked = [...this.#inHand.values()].filter((t) => t.startedAt === null && !t.result);
    for (const claim of asked) claim.said = true;
    return asked.map((t) => t.task.taskId);
  }

  /** `claimedAt` is when the call that asked was sent: the product counts from no earlier. */
  granted(grants: { taskId: string; forMs: number }[], claimedAt: number): void {
    for (const { taskId, forMs } of grants) {
      const held = this.#held(taskId);
      if (!held || held.startedAt !== null || held.result) continue;
      const now = this.#deps.now();
      const connected = this.#deps.connection(held.task.channelId);
      if (now - claimedAt >= Math.min(forMs, LIMITS.grantMs) || !connected)
        this.#end(held, { taskId, outcome: "not-done", why: "offline" });
      else if (connected.account !== held.task.account)
        this.#end(held, { taskId, outcome: "not-done", why: "wrong-account" });
      else {
        held.startedAt = now;
        log("task-started", { channelId: held.task.channelId, kind: held.task.kind });
        void this.#start(held, connected.at);
      }
    }
  }

  /** What ended, until the product settles it. */
  results(): TaskResult[] {
    const ended = [...this.#inHand.values()].filter((t) => t.result);
    for (const task of ended) task.said = true;
    return ended.map((t) => t.result!);
  }

  /** Drops the task whether it was in hand, only claimed, or already reported. */
  settled(taskIds: string[]): void {
    for (const taskId of taskIds) {
      const held = this.#held(taskId);
      if (held) this.#drop(held);
    }
  }

  /** Ends a call Zalo does not answer, and a claim the product does not. */
  tick(): void {
    const now = this.#deps.now();
    for (const held of this.#inHand.values()) {
      if (held.result) continue;
      if (held.startedAt === null) {
        if (now - held.claimedAt >= LIMITS.taskMs) this.#drop(held);
      } else if (now - held.startedAt >= LIMITS.zaloCallMs)
        this.#end(held, { taskId: held.task.taskId, outcome: "unclear" });
    }
    for (const [taskId, at] of this.#over) if (now - at >= REMEMBER_MS) this.#over.delete(taskId);
  }

  /** Whether the product should hear something it has not heard yet. */
  hasNews(): boolean {
    const unsaid = [...this.#inHand.values()].some(
      (t) => !t.said && (t.startedAt === null || t.result),
    );
    return unsaid || this.#claimable().length > 0;
  }

  #claimable(): TaskWork[] {
    const now = this.#deps.now();
    const taken = new Set(this.#inHand.keys());
    return this.#offers.filter(({ taskId, channelId }) => {
      if (taken.has(channelId) || this.#over.has(taskId)) return false;
      if (!this.#deps.connection(channelId)) return false; // it may open before the task is too old
      if (now < (this.#freeAt.get(channelId) ?? 0)) return false;
      return taken.add(channelId);
    });
  }

  #held(taskId: string): InHand | undefined {
    return [...this.#inHand.values()].find((t) => t.task.taskId === taskId);
  }

  async #start(held: InHand, at: Connection): Promise<void> {
    const { taskId } = held.task;
    let result: TaskResult;
    let code: number | undefined;
    try {
      const act = DO[held.task.kind] as (at: Connection, t: TaskWork) => Promise<TaskResult>;
      result = await act(at, held.task);
    } catch (error) {
      if (error instanceof ZaloRefused || error instanceof ZaloFault) code = error.code;
      result =
        error instanceof ZaloRefused
          ? { taskId, outcome: "not-done", why: "refused", code: error.code }
          : { taskId, outcome: "unclear" };
    }
    this.#end(held, result, code);
  }

  #end(held: InHand, result: TaskResult, code?: number): void {
    if (held.result || this.#inHand.get(held.task.channelId) !== held) return;
    held.result = result;
    held.said = false;
    const { channelId, kind } = held.task;
    log("task-ended", { channelId, kind, ...(code !== undefined && { code }) });
    this.#deps.onEnd();
  }

  #drop(held: InHand): void {
    const now = this.#deps.now();
    this.#inHand.delete(held.task.channelId);
    this.#over.set(held.task.taskId, now);
    this.#freeAt.set(held.task.channelId, now + LIMITS.taskGapMs);
  }
}
