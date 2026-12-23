// One check a second drives everything: it closes what this instance may no longer hold, lets every channel do what is
// due, asks the product, and ends the process when a call hangs, so that the machine starts it again.
import {
  TIMES,
  type ServiceAnswer,
  type ServiceRequest,
} from "../../../src/modules/messaging/service-protocol.ts";
import type { ZaloAdapter } from "./adapter.ts";
import { ChannelRunner } from "./channel-runner.ts";
import { listKeys } from "./key-file.ts";
import { log } from "./log.ts";
import { DoorRefused, ProductFault, type Exchange } from "./product-client.ts";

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
  const runners = new Map<string, ChannelRunner>();
  let stopped = false;
  let checkedAt = now();
  /** When the last call that got an answer was sent: the product counts the lease from no earlier. */
  let heardAt: number | null = null;
  let askAt = checkedAt;
  let askedAt: number | null = null;
  let changed = false;
  let refused = false;

  function runnerOf(companyId: string, channelId: string): ChannelRunner {
    let runner = runners.get(companyId);
    if (!runner) {
      runner = new ChannelRunner({ adapter, dir, secret, now }, companyId, channelId);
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

  function take(answer: ServiceAnswer): void {
    for (const { companyId, channelId } of [...answer.channels, ...answer.attempts])
      runnerOf(companyId, channelId);
    for (const [companyId, runner] of runners)
      runner.apply({
        channel: answer.channels.find((c) => c.companyId === companyId),
        attempt: answer.attempts.find((a) => a.companyId === companyId),
        accepted: answer.accepted.find((a) => a.attemptId === runner.attemptId),
      });
  }

  async function ask(): Promise<void> {
    const sentAt = now();
    askedAt = sentAt;
    changed = false;
    refused = false;
    try {
      const holds = await keysHeld();
      const reports = [...runners.values()].map((runner) => runner.report());
      const answer = await deps.exchange({
        instance: deps.instance,
        holds,
        channels: reports.flatMap((r) => r.channel ?? []),
        attempts: reports.flatMap((r) => r.attempt ?? []),
      });
      if (stopped) return;
      // An answer that took this long, over a sleep, says nothing about who holds the channel now.
      if (now() - sentAt < TIMES.selfCloseMs) {
        heardAt = sentAt;
        take(answer);
      }
    } catch (error) {
      refused = error instanceof DoorRefused;
      const code = error instanceof ProductFault ? error.status : undefined;
      log(refused ? "door-refused" : "product-unreachable", { code });
    } finally {
      askedAt = null;
      const scanning = [...runners.values()].some((runner) => runner.scanning);
      const wait = scanning ? TIMES.pollActiveMs : TIMES.pollMs;
      askAt = sentAt + (refused ? TIMES.refusedDoorMs : wait);
      queueMicrotask(askIfDue);
    }
  }

  function askIfDue(): void {
    if (stopped || askedAt !== null) return;
    // A refused key is not refused less because something changed.
    if (now() >= askAt || (changed && !refused)) void ask();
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
