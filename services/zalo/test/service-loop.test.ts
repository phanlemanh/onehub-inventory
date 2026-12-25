import { randomBytes } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  ServiceAnswer,
  ServiceRequest,
  TaskWork,
} from "../../../src/modules/messaging/service-protocol.ts";
import { readServiceRequest } from "../../../src/modules/messaging/service-request.ts";
import type { CloseCause, CodeEvents, Connection, Incoming, ZaloAdapter } from "../src/adapter.ts";
import { writeKey } from "../src/key-file.ts";
import { log } from "../src/log.ts";
import { DoorRefused, ProductFault } from "../src/product-client.ts";
import { runService } from "../src/service-loop.ts";
import { accountOf } from "../src/task-table.ts";
import { tempDir } from "../../../tests/support/temp-dir.ts";

vi.mock("../src/log.ts", () => ({ log: vi.fn() }));
// The files are real and the clock is not: count what is under way, so that no test second passes over it.
const files = vi.hoisted(() => ({ busy: 0 }));
vi.mock("../src/key-file.ts", async (original) => {
  const real = await original<typeof import("../src/key-file.ts")>();
  const counted =
    <A extends unknown[], R>(work: (...args: A) => Promise<R>) =>
    async (...args: A) => {
      files.busy++;
      try {
        return await work(...args);
      } finally {
        files.busy--;
      }
    };
  return {
    ...real,
    listKeys: counted(real.listKeys),
    readKey: counted(real.readKey),
    writeKey: counted(real.writeKey),
    removeKey: counted(real.removeKey),
  };
});

const COMPANY = "00000000-0000-4000-8000-00000000000a";
const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const ATTEMPT = "00000000-0000-4000-8000-0000000000a1";
const KEY = { cookie: [], imei: "device-1", userAgent: "agent" };
const EMPTY: ServiceAnswer = { channels: [], attempts: [], accepted: [] };
const OPEN: ServiceAnswer = {
  ...EMPTY,
  channels: [{ channelId: CHANNEL, companyId: COMPANY, generation: 1, want: "open" }],
};
const SCAN: ServiceAnswer = {
  ...EMPTY,
  attempts: [{ attemptId: ATTEMPT, channelId: CHANNEL, companyId: COMPANY }],
};

let dir: string;
let secret: Buffer;
let calls: { at: number; request: ServiceRequest }[];
let answer: () => Promise<ServiceAnswer>;
let live: number;
let opened: number;
let drop: (cause: CloseCause) => void;
let message: (message: Incoming) => void;
let code: CodeEvents;
let exit: ReturnType<typeof vi.fn<(code: number) => void>>;
let service: { stop(): Promise<void> };
let begin: number;
let caughtUp: number;
let sent: [string, string][];

const adapter: ZaloAdapter = {
  async open() {
    live++;
    opened++;
    let tell: (cause: CloseCause, code: number) => void = () => undefined;
    drop = (cause) => {
      live--;
      tell(cause, 1006);
    };
    return {
      ownId: "own-1",
      onMessage: (callback) => void (message = callback),
      catchUp: () => void caughtUp++,
      sendText: async (to, text) => {
        sent.push([to, text]);
        return { ref: "sent-1" };
      },
      findUser: async () => ({ found: false }),
      readProfile: async () => ({}),
      askFriend: async () => ({ now: "asked" }),
      onUnreadable: () => undefined,
      onClose: (callback) => void (tell = callback),
      close: () => void live--,
    } satisfies Connection;
  },
  requestCode: (events) => {
    code = events;
    return new Promise(() => undefined);
  },
};

beforeEach(async () => {
  dir = tempDir("zalo-loop-");
  secret = randomBytes(32);
  await writeKey(dir, secret, { companyId: COMPANY, generation: 1 }, KEY);
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date", "performance"] });
  vi.mocked(log).mockClear();
  calls = [];
  live = opened = caughtUp = 0;
  sent = [];
  answer = async () => OPEN;
  exit = vi.fn();
  begin = performance.now();
});
afterEach(async () => {
  await service.stop();
  vi.useRealTimers();
});

function start() {
  service = runService({
    exchange: (request) => {
      calls.push({ at: performance.now() - begin, request });
      return answer();
    },
    adapter,
    dir,
    secret,
    instance: "instance-1",
    exit,
  });
}
async function settle() {
  for (let quiet = 0; quiet < 3; quiet = files.busy ? 0 : quiet + 1)
    await new Promise((resolve) => setImmediate(resolve));
}
async function seconds(n: number) {
  for (let i = 0; i < n; i++) {
    vi.advanceTimersByTime(1_000);
    await settle();
  }
}
async function connected() {
  start();
  await settle();
  await seconds(1);
  expect(live).toBe(1);
}
const never = () => new Promise<ServiceAnswer>(() => undefined);
const unreachable = async () => {
  throw new TypeError("fetch failed");
};
const times = (from = 0) => calls.slice(from).map((call) => Math.round(call.at / 1_000));

describe("asking the product", () => {
  it("says what the product's door can read, whatever fraction the monotonic clock gives", async () => {
    const steady = performance.now.bind(performance);
    vi.spyOn(performance, "now").mockImplementation(() => steady() * 1.0003 + 0.4);
    await connected();
    await seconds(7);
    drop("dropped");
    await settle();
    await seconds(7);
    const told = calls.map((call) => call.request);
    expect(told.flatMap((r) => r.channels.map((c) => c.state))).toContain("dropped");
    for (const request of told) {
      const body = JSON.stringify(request).replaceAll("instance-1", ATTEMPT);
      const read = await readServiceRequest(
        new Request("http://product.test", { method: "POST", body }),
      );
      expect(read, body).not.toBeNull();
    }
    vi.mocked(performance.now).mockRestore();
  });

  it("gives a message its real age, however far its own clock has run ahead of the wall", async () => {
    await connected();
    // The wall clock is set back 20 s and put right again: the service's own clock keeps those 20 s.
    vi.setSystemTime(Date.now() - 20_000);
    await seconds(1);
    vi.setSystemTime(Date.now() + 20_000);
    await seconds(1);
    message({
      ref: "m1",
      from: "u1",
      at: new Date(Date.now() - 3_000),
      body: { kind: "text", text: "marker" },
    });
    const before = calls.length;
    await seconds(5);
    const ages = calls.slice(before).flatMap((call) => call.request.channels);
    const age = ages.find((c) => c.lastMessageAgoMs !== undefined)!.lastMessageAgoMs!;
    expect(age).toBeGreaterThanOrEqual(3_000);
    expect(age).toBeLessThanOrEqual(8_000);
  });

  it("logs the status of an answer it cannot use, which is no fault of the network", async () => {
    answer = async () => {
      throw new ProductFault(400);
    };
    start();
    await settle();
    expect(log).toHaveBeenCalledWith("product-unreachable", { code: 400 });
  });

  it("asks at the start with its name and the keys it can open, then every 5 s", async () => {
    answer = async () => EMPTY;
    start();
    await settle();
    expect(calls).toHaveLength(1);
    expect(calls[0]!.request).toEqual({
      instance: "instance-1",
      holds: [{ companyId: COMPANY, generation: 1 }],
      channels: [],
      attempts: [],
    });
    await seconds(15);
    expect(times()).toEqual([0, 5, 10, 15]);
  });

  it("opens nothing before the first answer", async () => {
    answer = never;
    start();
    await seconds(20);
    expect(opened).toBe(0);
  });

  it("asks every second while a scan goes on", async () => {
    answer = async () => SCAN;
    start();
    await settle();
    const from = calls.length;
    await seconds(5);
    expect(calls.length - from).toBe(5);
    code.onExpired();
    await settle();
    const after = calls.length;
    await seconds(5);
    expect(calls.length - after).toBe(1);
  });

  it("reports a new code and a lost connection at once", async () => {
    answer = async () => ({ ...OPEN, attempts: SCAN.attempts });
    await connected();
    let before = calls.length;
    code.onCode("UE5H");
    await settle();
    expect(calls).toHaveLength(before + 1);
    expect(calls.at(-1)!.request.attempts).toEqual([
      { attemptId: ATTEMPT, step: "waiting", image: "UE5H" },
    ]);
    before = calls.length;
    drop("dropped");
    await settle();
    expect(calls).toHaveLength(before + 1);
    expect(calls.at(-1)!.request.channels).toMatchObject([{ state: "dropped", sinceMs: 0 }]);
  });

  it("reports a change that came during a call right after it", async () => {
    await connected();
    let finish!: (value: ServiceAnswer) => void;
    answer = () => new Promise((resolve) => (finish = resolve));
    await seconds(5);
    const during = calls.length;
    drop("dropped");
    await settle();
    expect(calls).toHaveLength(during);
    answer = async () => OPEN;
    finish(OPEN);
    await settle();
    expect(calls).toHaveLength(during + 1);
    expect(calls.at(-1)!.request.channels).toMatchObject([{ state: "dropped" }]);
  });
});

describe("holding only what it may", () => {
  it("closes everything 75 s after the last call that was answered, not earlier", async () => {
    await connected();
    await seconds(5);
    answer = unreachable;
    await seconds(5);
    expect(log).toHaveBeenCalledWith("product-unreachable", {});
    await seconds(65);
    expect(live).toBe(1);
    await seconds(6);
    expect(live).toBe(0);
    await seconds(60);
    expect(opened).toBe(1);
    answer = async () => OPEN;
    await seconds(8);
    expect(live).toBe(1);
    expect(exit).not.toHaveBeenCalled();
  });

  it("counts the time a sleeping machine lost, which only the wall clock knows", async () => {
    await connected();
    answer = unreachable;
    vi.setSystemTime(Date.now() + 50_000);
    await seconds(30);
    expect(live).toBe(0);
  });

  it("is not fooled by a wall clock that is set back", async () => {
    await connected();
    answer = unreachable;
    vi.setSystemTime(Date.now() - 3_600_000);
    await seconds(80);
    expect(live).toBe(0);
  });

  it("closes everything before it asks again when it slept for more than 60 s", async () => {
    await connected();
    const seen: number[] = [];
    answer = async () => {
      seen.push(live);
      return OPEN;
    };
    vi.setSystemTime(Date.now() + 61_000);
    await seconds(1);
    expect(seen[0]).toBe(0);
    await seconds(3);
    expect(live).toBe(1);
    expect(exit).not.toHaveBeenCalled();
  });

  it("does not trust an answer to a call from before a long sleep", async () => {
    let finish!: (value: ServiceAnswer) => void;
    answer = () => new Promise((resolve) => (finish = resolve));
    start();
    await settle();
    expect(calls).toHaveLength(1);
    vi.setSystemTime(Date.now() + 80_000);
    await seconds(1);
    answer = never;
    finish(OPEN);
    await seconds(3);
    expect(opened).toBe(0);
  });
});

describe("the watchdog", () => {
  it("ends the process when a call has not settled for 60 s", async () => {
    await connected();
    answer = never;
    const before = calls.length;
    while (calls.length === before) await seconds(1);
    await seconds(59);
    expect(exit).not.toHaveBeenCalled();
    await seconds(1);
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
    await seconds(60);
    expect(exit).toHaveBeenCalledTimes(1);
  });

  it("does not end while the product refuses its key, and asks again every 30 s", async () => {
    answer = async () => {
      throw new DoorRefused();
    };
    start();
    await settle();
    expect(calls).toHaveLength(1);
    await seconds(180);
    expect(times()).toEqual([0, 30, 60, 90, 120, 150, 180]);
    expect(log).toHaveBeenCalledWith("door-refused", {});
    expect(exit).not.toHaveBeenCalled();
  });
});

describe("stopping", () => {
  it("closes the connections, keeps the key file and asks no more", async () => {
    await connected();
    await service.stop();
    expect(live).toBe(0);
    const count = calls.length;
    await seconds(20);
    expect(calls).toHaveLength(count);
    expect(opened).toBe(1);
  });
});

describe("messages and tasks", () => {
  const ACCOUNT = accountOf(COMPANY, "own-1");
  const NEW: ServiceAnswer = { ...OPEN, accepts: "tasks-1" };
  const TASK: TaskWork = {
    ...{ taskId: ATTEMPT, channelId: CHANNEL, generation: 1, account: ACCOUNT },
    ...{ kind: "send-text", to: "u1", text: "marker" },
  };
  const write = (ref: string) =>
    message({ ref, from: "u1", at: new Date(), body: { kind: "text", text: "marker" } });
  const since = (from: number) => calls.slice(from).map((call) => call.request);
  /** A product that stores all it is told, and grants what is asked for. */
  const product =
    (more: Partial<ServiceAnswer> = {}) =>
    async (): Promise<ServiceAnswer> => {
      const { messages, claims, results } = calls.at(-1)!.request;
      return {
        ...NEW,
        ...(messages && { received: messages.map((m) => m.messageRef) }),
        ...(claims && { granted: claims.map((taskId) => ({ taskId, forMs: 20_000 })) }),
        ...(results && { settled: results.map((r) => r.taskId) }),
        ...more,
      };
    };

  it("says nothing new to a product that does not know it, and keeps no message for it", async () => {
    await connected();
    write("m1");
    await seconds(10);
    for (const request of since(0))
      expect(Object.keys(request).sort()).toEqual(["attempts", "channels", "holds", "instance"]);
    expect(caughtUp).toBe(1);
    answer = product();
    await seconds(10);
    expect(caughtUp).toBe(2); // what was let go is asked for again
    expect(since(0).some((r) => r.messages)).toBe(false);
  });

  it("stops saying it when the product was put back to an older one", async () => {
    answer = product();
    await connected();
    await seconds(5);
    expect(calls.at(-1)!.request.can).toBeDefined();
    answer = async () => {
      if (calls.at(-1)!.request.can) throw new ProductFault(400);
      return OPEN;
    };
    await seconds(10);
    expect(calls.at(-1)!.request.can).toBeUndefined();
    expect(caughtUp).toBe(1);
  });

  it("tells the account with the first report after opening, before any message", async () => {
    answer = product();
    start();
    await settle();
    await seconds(1);
    write("m1");
    await settle();
    await seconds(1);
    const told = since(0);
    const account = told.findIndex((r) => r.accounts?.length);
    const first = told.findIndex((r) => r.messages);
    expect(told[account]!.accounts).toEqual([
      { channelId: CHANNEL, generation: 1, account: ACCOUNT },
    ]);
    expect(told[account]!.can).toEqual([
      ...["send-text", "find-user", "read-profile", "ask-friend"],
    ]);
    expect(account).toBeGreaterThan(-1);
    expect(first).toBeGreaterThan(account);
  });

  it("brings a message at once, in a call of its own, until the product has it", async () => {
    answer = product();
    await connected();
    await seconds(1);
    const before = calls.length;
    write("m1");
    write("m2");
    await settle();
    expect(since(before)).toEqual([
      {
        ...{ instance: "instance-1", run: expect.any(String), channels: [], attempts: [] },
        holds: [{ companyId: COMPANY, generation: 1 }],
        messages: ["m1", "m2"].map((messageRef) => ({
          ...{ channelId: CHANNEL, generation: 1, account: ACCOUNT, messageRef, from: "u1" },
          ...{ agoMs: 0, body: { kind: "text", text: "marker" } },
        })),
      },
    ]);
    await seconds(10);
    expect(since(before).filter((r) => r.messages)).toHaveLength(1);
    expect(log).toHaveBeenCalledWith("message-handed-over", { channelId: CHANNEL });
  });

  it("brings many messages in calls right after each other", async () => {
    answer = product();
    await connected();
    await seconds(1);
    const before = calls.length;
    for (let n = 0; n < 45; n++) write(`m${n}`);
    await settle();
    await settle();
    expect(since(before).flatMap((r) => r.messages?.length ?? [])).toEqual([20, 20, 5]);
  });

  it("tries a message again at the next question, not in a tight loop, when it is not stored", async () => {
    answer = product({ received: [] });
    await connected();
    await seconds(1);
    write("m1");
    const before = calls.length;
    await seconds(20);
    const tries = since(before).filter((r) => r.messages).length;
    expect(tries).toBeGreaterThanOrEqual(3);
    expect(tries).toBeLessThanOrEqual(6);
    answer = unreachable;
    const from = calls.length;
    await seconds(20);
    expect(calls.length - from).toBeLessThanOrEqual(5);
    answer = product();
    await seconds(10);
    expect(since(from).at(-1)!.messages).toBeUndefined();
  });

  it("claims, does and reports a task without waiting for the next question", async () => {
    answer = product({ offers: [TASK] });
    await connected();
    await seconds(5);
    await settle();
    expect(sent).toEqual([["u1", "marker"]]);
    const told = since(0);
    expect(told.filter((r) => r.claims?.length).map((r) => r.claims)).toEqual([[ATTEMPT]]);
    expect(told.flatMap((r) => r.results ?? [])).toEqual([
      { taskId: ATTEMPT, outcome: "done", kind: "send-text", messageRef: "sent-1" },
    ]);
    await seconds(20);
    expect(sent).toHaveLength(1);
  });

  it("asks a second after an answer that says someone waits", async () => {
    answer = product({ busy: true });
    await connected();
    await seconds(1);
    const before = calls.length;
    await seconds(5);
    expect(calls.length - before).toBe(5);
  });

  it("has a new name for each run, and claims nothing it has not seen offered", async () => {
    answer = product();
    await connected();
    await seconds(5);
    const first = calls.at(-1)!.request.run;
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    await service.stop();
    const before = calls.length;
    answer = product({ granted: [{ taskId: ATTEMPT, forMs: 20_000 }] });
    start();
    await settle();
    await seconds(10);
    expect(calls.at(-1)!.request.run).toMatch(/^[0-9a-f-]{36}$/);
    expect(calls.at(-1)!.request.run).not.toBe(first);
    expect(since(before).some((r) => r.claims?.length)).toBe(false);
    expect(sent).toEqual([]);
  });
});
