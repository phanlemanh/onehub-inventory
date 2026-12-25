// Two kinds of call go out, one at a time: the report, which also carries tasks, and the messages of people, alone, so that
// a message nobody can read holds up no report.
//
// One check a second drives everything: it closes what this instance may no longer hold, lets every channel do what is
// due, asks the product, and ends the process when a call hangs, so that the machine starts it again.
import { randomUUID } from "node:crypto";

import {
  TIMES,
  type InboundMessage,
  type ServiceAnswer,
  type ServiceRequest,
} from "../../../src/modules/messaging/service-protocol.ts";
import type { ZaloAdapter } from "./adapter.ts";
import { ChannelRunner } from "./channel-runner.ts";
import { listKeys } from "./key-file.ts";
import { log } from "./log.ts";
import { MessageQueue } from "./message-queue.ts";
import { DoorRefused, ProductFault, type Exchange } from "./product-client.ts";
import { CAN, TaskTable } from "./task-table.ts";

const CHECK_MS = 1_000;

/**
 * Whole milliseconds, which is all the product's door reads, that never run backwards. The monotonic clock may stand still while the machine sleeps and the wall clock
 * can be set back, so each step counts the larger of the two.
 */
function createClock(): () => number {
  let time = Date.now();
  let wall = time;
  let steady = performance.now();
  return () => {
    const [nextWall, nextSteady] = [Date.now(), performance.now()];
    time += Math.max(nextWall - wall, nextSteady - steady, 0);
    [wall, steady] = [nextWall, nextSteady];
    return Math.floor(time);
  };
}

export function runService(deps: {
  exchange: Exchange;
  adapter: ZaloAdapter;
  dir: string;
  secret: Buffer;
  instance: string;
  exit(code: number): void;
}): { stop(): Promise<void> } {
  const { adapter, dir, secret } = deps;
  const now = createClock();
  const run = randomUUID();
  const runners = new Map<string, ChannelRunner>();
  const queue = new MessageQueue(now);
  const table = new TaskTable({
    now,
    connection: (id) => connected().find((c) => c.channelId === id) ?? null,
    onEnd: () => queueMicrotask(askIfDue),
  });
  let stopped = false;
  let checkedAt = now();
  /** When the last call that got an answer was sent: the product counts the lease from no earlier. */
  let heardAt: number | null = null;
  let askAt = checkedAt;
  let askedAt: number | null = null;
  let changed = false;
  let refused = false;
  /** The product knows messages and tasks; an older one would refuse the whole call. */
  let accepts = false;
  let busy = false;
  /** Messages came, or are left, that no call has tried since. */
  let waiting = false;
  /** Messages were let go because the product could not take them. */
  let missed = false;
  /** The accounts the product has heard of: a message of another would mean nothing to it. */
  let known = new Set<string>();

  const connected = () => [...runners.values()].flatMap((runner) => runner.connected ?? []);
  const accounts = () =>
    connected().map(({ channelId, generation, account }) => ({ channelId, generation, account }));
  const keyOf = (account: object) => Object.values(account).join(" ");

  function runnerOf(companyId: string, channelId: string): ChannelRunner {
    let runner = runners.get(companyId);
    if (!runner) {
      const receive = (message: InboundMessage) => {
        queue.add(message);
        waiting = true;
        queueMicrotask(askIfDue);
      };
      runner = new ChannelRunner({ adapter, dir, secret, now, receive }, companyId, channelId);
      runner.onChange(() => {
        changed = true;
        // Not inside the caller: one answer may change several channels.
        queueMicrotask(askIfDue);
      });
      runners.set(companyId, runner);
    }
    return runner;
  }

  function closeAll(): void {
    heardAt = null;
    for (const runner of runners.values()) runner.closeNow();
  }

  async function keysHeld(): Promise<ServiceRequest["holds"]> {
    try {
      return await listKeys(dir, secret);
    } catch {
      log("key-unreadable");
      return [];
    }
  }

  /** What the newer fields say. `sentAt` is when the call this answers left. */
  function takeWork(answer: ServiceAnswer, sentAt: number): void {
    accepts = answer.accepts === "tasks-1";
    busy = answer.busy ?? false;
    if (!accepts) {
      missed ||= queue.size > 0;
      queue.clear();
      return;
    }
    if (missed) for (const runner of runners.values()) runner.catchUp();
    missed = false;
    table.settled(answer.settled ?? []);
    if (answer.offers) table.offered(answer.offers);
    table.granted(answer.granted ?? [], sentAt);
    // The product has it. Whether it kept it (one written before an erase is let go) is not in the answer, nor in the log.
    for (const { channelId } of queue.received(answer.received ?? []))
      log("message-handed-over", { channelId });
    const open = answer.channels.filter((c) => c.want === "open");
    queue.keepOnly(new Map(open.map((c) => [c.channelId, c.generation])));
  }

  function take(answer: ServiceAnswer, unreported?: true): void {
    for (const { companyId, channelId } of [...answer.channels, ...answer.attempts])
      runnerOf(companyId, channelId);
    for (const [companyId, runner] of runners)
      runner.apply({
        channel: answer.channels.find((c) => c.companyId === companyId),
        attempt: answer.attempts.find((a) => a.companyId === companyId),
        accepted: answer.accepted.find((a) => a.attemptId === runner.attemptId),
        unreported,
      });
  }

  function report(): Omit<ServiceRequest, "instance" | "holds"> {
    const reports = [...runners.values()].map((runner) => runner.report());
    const channels = reports.flatMap((r) => r.channel ?? []);
    const attempts = reports.flatMap((r) => r.attempt ?? []);
    if (!accepts) return { channels, attempts };
    const [claims, results] = [table.claims(), table.results()];
    return {
      ...{ channels, attempts, run, accounts: accounts(), can: CAN },
      ...(claims.length > 0 && { claims }),
      ...(results.length > 0 && { results }),
    };
  }

  async function ask(what: "report" | "messages"): Promise<void> {
    const sentAt = now();
    askedAt = sentAt;
    if (what === "report") changed = false;
    waiting = false;
    refused = false;
    let answered = false;
    try {
      const holds = await keysHeld();
      const body =
        what === "report" ? report() : { channels: [], attempts: [], run, messages: queue.next() };
      const answer = await deps.exchange({ instance: deps.instance, holds, ...body });
      if (stopped) return;
      // An answer that took this long, over a sleep, says nothing about who holds the channel now.
      if (now() - sentAt < TIMES.selfCloseMs) {
        answered = true;
        heardAt = sentAt;
        const before = queue.size;
        take(answer, what === "messages" || undefined);
        if (body.accounts) known = new Set(body.accounts.map(keyOf));
        takeWork(answer, sentAt);
        // What a call of messages did not get stored waits for the next question.
        if (what === "report" ? queue.size > 0 : queue.size < before && queue.size > 0)
          waiting = true;
      }
    } catch (error) {
      refused = error instanceof DoorRefused;
      const code = error instanceof ProductFault ? error.status : undefined;
      if (code === 400) accepts = false; // an older product was put back: it says so by refusing what it does not know
      log(refused ? "door-refused" : "product-unreachable", { code });
    } finally {
      askedAt = null;
      const scanning = [...runners.values()].some((runner) => runner.scanning);
      const wait = scanning || busy ? TIMES.pollActiveMs : TIMES.pollMs;
      // Messages that are on their way do not put off the next report.
      if (what === "report" || !answered) askAt = sentAt + (refused ? TIMES.refusedDoorMs : wait);
      queueMicrotask(askIfDue);
    }
  }

  function askIfDue(): void {
    if (stopped || askedAt !== null) return;
    if (now() >= askAt) return void ask("report");
    if (refused) return; // a refused key is not refused less because something changed
    if (changed || (accepts && table.hasNews())) return void ask("report");
    if (accepts && waiting && queue.size > 0 && accounts().every((a) => known.has(keyOf(a))))
      void ask("messages");
  }

  function check(): void {
    const time = now();
    const gap = time - checkedAt;
    checkedAt = time;
    if (gap > TIMES.stallMs) {
      log("self-closed");
      closeAll();
      if (askedAt !== null) askedAt = time; // asleep, not hanging
    } else if (heardAt !== null && time - heardAt >= TIMES.selfCloseMs) {
      log("self-closed");
      closeAll();
    }
    if (askedAt !== null && time - askedAt >= TIMES.stallMs) {
      stopped = true;
      clearInterval(timer);
      log("stalled");
      deps.exit(1);
      return;
    }
    for (const runner of runners.values()) runner.tick();
    table.tick();
    askIfDue();
  }

  const timer = setInterval(check, CHECK_MS);
  askIfDue();

  return {
    async stop() {
      stopped = true;
      clearInterval(timer);
      closeAll();
      await Promise.all([...runners.values()].map((runner) => runner.idle()));
    },
  };
}
