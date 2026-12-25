import { createHash, randomBytes } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SessionEnded,
  SessionRefused,
  type CloseCause,
  type CodeEvents,
  type Connection,
  type Incoming,
  type Login,
  type ZaloAdapter,
} from "../src/adapter.ts";
import { ChannelRunner } from "../src/channel-runner.ts";
import { ZaloFault, type Why } from "../src/fault.ts";
import { readKey, writeKey, type SessionKey } from "../src/key-file.ts";
import { log } from "../src/log.ts";
import { accountOf } from "../src/task-table.ts";
import type { InboundMessage } from "../../../src/modules/messaging/service-protocol.ts";
import { tempDir } from "../../../tests/support/temp-dir.ts";

vi.mock("../src/log.ts", () => ({ log: vi.fn() }));

const COMPANY = "00000000-0000-4000-8000-00000000000a";
const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const ATTEMPT = "00000000-0000-4000-8000-0000000000a1";
const KEY: SessionKey = { cookie: [{ value: "old" }], imei: "device-1", userAgent: "agent" };
const NEW_KEY: SessionKey = { cookie: [{ value: "new" }], imei: "device-2", userAgent: "agent" };

class FakeConnection implements Connection {
  readonly ownId: string = "own-1";
  closedByUs = 0;
  catchUp = vi.fn();
  sendText = vi.fn(async () => ({ ref: "sent-1" }));
  findUser = vi.fn(async () => ({ found: false }) as const);
  readProfile = vi.fn(async () => ({}));
  askFriend = vi.fn(async () => ({ now: "asked" }) as const);
  #gone: [CloseCause, number] | null = null;
  #tellClose: (cause: CloseCause, code: number) => void = () => undefined;
  #tellMessage: (message: Incoming) => void = () => undefined;
  unreadable: (why: Why) => void = () => undefined;
  onUnreadable(callback: (why: Why) => void) {
    this.unreadable = callback;
  }
  onMessage(callback: (message: Incoming) => void) {
    this.#tellMessage = callback;
  }
  onClose(callback: (cause: CloseCause, code: number) => void) {
    this.#tellClose = callback;
    if (this.#gone) callback(...this.#gone);
  }
  close() {
    this.closedByUs++;
  }
  end(cause: CloseCause) {
    this.#gone = [cause, 1006];
    this.#tellClose(cause, 1006);
  }
  /** A message Zalo stamped at `at` of the runner's clock, which is not the clock on the wall. */
  message(at: number, more: Partial<Incoming> = {}) {
    this.#tellMessage({
      ref: "m1",
      from: "u1",
      at: new Date(Date.now() - (clock - at)),
      body: { kind: "text", text: "marker" },
      ...more,
    });
  }
}

type Scan = {
  /** How many key files there were when the code was asked for. */
  keysLeft: number;
  events: CodeEvents;
  signal: AbortSignal;
  confirm(open?: () => Promise<Connection>): void;
  fail(error?: Error): void;
};

let dir: string;
let secret: Buffer;
let clock: number;
let opens: { key: SessionKey; signal: AbortSignal }[];
let connections: FakeConnection[];
let scans: Scan[];
/** What the next `open` does; the default connects. */
let answer: (signal: AbortSignal) => Promise<Connection>;
let runner: ChannelRunner;
let changes: number;
let received: InboundMessage[];

const connect = async () => {
  const connection = new FakeConnection();
  connections.push(connection);
  return connection;
};
const fails = (error: Error) => async () => {
  throw error;
};
const offline = fails(new TypeError("fetch failed"));
const adapter: ZaloAdapter = {
  open(key, signal) {
    opens.push({ key, signal });
    return answer(signal);
  },
  requestCode: (events, signal) =>
    new Promise<Login>((resolve, reject) => {
      scans.push({
        keysLeft: existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(".key")).length : 0,
        events,
        signal,
        confirm: (open = connect) => resolve({ key: NEW_KEY, name: "[Tên]", open }),
        fail: (error = new Error("no code")) => reject(error),
      });
    }),
};

function fresh() {
  runner = new ChannelRunner(
    { adapter, dir, secret, now: () => clock, receive: (message) => void received.push(message) },
    COMPANY,
    CHANNEL,
  );
  runner.onChange(() => void changes++);
}

beforeEach(async () => {
  vi.mocked(log).mockClear();
  vi.useFakeTimers({ toFake: ["Date"] });
  dir = tempDir("zalo-run-");
  secret = randomBytes(32);
  clock = 1_766_373_300_000;
  opens = [];
  connections = [];
  scans = [];
  changes = 0;
  received = [];
  answer = connect;
  fresh();
});

afterEach(() => void vi.useRealTimers());

/** Lets promises and file operations finish; the clock stands still. */
async function settle() {
  for (let i = 0; i < 2; i++) {
    await new Promise((resolve) => setImmediate(resolve));
    await runner.idle();
  }
}
async function after(ms: number) {
  for (const end = clock + ms; clock < end;) {
    clock = Math.min(end, clock + 1_000);
    runner.tick();
    await settle();
  }
}
const open = (generation = 1) =>
  ({ channelId: CHANNEL, companyId: COMPANY, generation, want: "open" }) as const;
const closed = (generation = 1) => ({ ...open(generation), want: "closed" }) as const;
const attempt = (attemptId = ATTEMPT) => ({ attemptId, channelId: CHANNEL, companyId: COMPANY });
const accepted = (generation: number, attemptId = ATTEMPT) => ({ attemptId, generation });

async function saved(generation = 1) {
  await writeKey(dir, secret, { companyId: COMPANY, generation }, KEY);
}
async function connected() {
  await saved();
  runner.apply({ channel: open() });
  await settle();
  runner.tick();
  await settle();
  expect(runner.report().channel).toMatchObject({ state: "open", generation: 1 });
}
const keyFiles = async () => (await readdir(dir)).filter((name) => name.endsWith(".key"));
async function hash() {
  const [name] = await keyFiles();
  return createHash("sha256")
    .update(await readFile(join(dir, name!)))
    .digest("hex");
}
async function scanned() {
  runner.apply({ attempt: attempt() });
  await settle();
  scans[0]!.events.onCode("UE5H");
  scans[0]!.events.onScanned("[Tên]");
}

describe("staying connected", () => {
  it("drops, then reconnects on the next due tick after 1, 2, 5, 10 and 10 s", async () => {
    await connected();
    const before = await hash();
    await after(60_000);
    answer = offline;
    const at: number[] = [];
    const start = clock;
    connections[0]!.end("dropped");
    expect(runner.report().channel).toMatchObject({ state: "dropped", sinceMs: 0 });
    for (let count = opens.length; clock < start + 30_000; count = opens.length) {
      await after(1_000);
      if (opens.length > count) at.push((clock - start) / 1_000);
    }
    expect(at).toEqual([1, 3, 8, 18, 28]);
    expect(runner.report().channel).toMatchObject({ state: "dropped", sinceMs: 30_000 });
    answer = connect;
    await after(10_000);
    expect(runner.report().channel).toMatchObject({ state: "open", generation: 1 });
    expect(opens.at(-1)!.key).toEqual(KEY);
    expect(await hash()).toBe(before);
  });

  it("does not retry every second when each connection drops at once", async () => {
    await connected();
    await after(60_000);
    answer = async () => {
      const connection = await connect();
      queueMicrotask(() => connection.end("dropped"));
      return connection;
    };
    const count = opens.length;
    connections[0]!.end("dropped");
    await after(28_000);
    expect(opens.length - count).toBe(5);
  });

  it("gives up a login that never answers after 20 s and tries again at once", async () => {
    await saved();
    answer = () => new Promise(() => undefined);
    runner.apply({ channel: open() });
    await settle();
    await after(1_000);
    expect(opens).toHaveLength(1);
    await after(19_000);
    expect(opens[0]!.signal.aborted).toBe(false);
    answer = connect;
    await after(1_000);
    expect(opens[0]!.signal.aborted).toBe(true);
    expect(opens).toHaveLength(2);
    expect(runner.report().channel).toMatchObject({ state: "open" });
  });

  it("closes a connection that a given-up login still brings", async () => {
    await saved();
    let late!: (connection: Connection) => void;
    answer = () => new Promise((resolve) => (late = resolve));
    runner.apply({ channel: open() });
    await settle();
    await after(1_000);
    answer = connect;
    await after(20_000);
    const orphan = new FakeConnection();
    late(orphan);
    await settle();
    expect(orphan.closedByUs).toBe(1);
    expect(connections[0]!.closedByUs).toBe(0);
  });

  it("starts a retry whose time passed while nothing ran on the next tick", async () => {
    await connected();
    connections[0]!.end("dropped");
    clock += 600_000;
    expect(opens).toHaveLength(1);
    runner.tick();
    await settle();
    expect(opens).toHaveLength(2);
    runner.tick();
    await settle();
    expect(opens).toHaveLength(2);
  });

  it("reports nothing about a channel until its first open ends", async () => {
    await saved();
    let finish!: (connection: Connection) => void;
    answer = () => new Promise((resolve) => (finish = resolve));
    expect(runner.report()).toEqual({});
    runner.apply({ channel: open() });
    await settle();
    await after(2_000);
    expect(runner.report()).toEqual({});
    finish(new FakeConnection());
    await settle();
    expect(runner.report().channel).toMatchObject({ state: "open", sinceMs: 0 });
  });

  it("tells about a change at once, and only once", async () => {
    await connected();
    const before = changes;
    connections[0]!.end("dropped");
    expect(changes).toBe(before + 1);
    answer = offline;
    await after(5_000);
    expect(changes).toBe(before + 1);
  });
});

describe("the end of a session", () => {
  it("retries one refusal and ends at a second one at least 15 s later", async () => {
    await connected();
    await after(60_000);
    answer = fails(new SessionRefused());
    connections[0]!.end("dropped");
    await after(4_000);
    expect(opens).toHaveLength(3);
    expect(runner.report().channel).toMatchObject({ state: "dropped" });
    expect(await keyFiles()).toHaveLength(1);
    await after(20_000);
    expect(runner.report().channel).toMatchObject({ state: "expired", reason: "refused" });
    expect(await keyFiles()).toEqual([]);
    const count = opens.length;
    runner.apply({ channel: open() });
    await after(60_000);
    expect(opens).toHaveLength(count);
    expect(runner.report().channel).toMatchObject({ state: "expired", generation: 1 });
  });

  it("never ends because of the network", async () => {
    await connected();
    answer = offline;
    connections[0]!.end("dropped");
    await after(600_000);
    expect(runner.report().channel).toMatchObject({ state: "dropped" });
    expect(await keyFiles()).toHaveLength(1);
  });

  it.each(["kicked", "opened-elsewhere"] as const)("ends at once when %s", async (cause) => {
    await connected();
    connections[0]!.end(cause);
    await settle();
    expect(runner.report().channel).toMatchObject({ state: "expired", reason: cause });
    // The first real trial reads this code: the library may give another one than we wait for.
    expect(log).toHaveBeenCalledWith("expired", { channelId: CHANNEL, code: 1006 });
    expect(await keyFiles()).toEqual([]);
    await after(30_000);
    expect(opens).toHaveLength(1);
  });

  it("ends at once when Zalo kicks it while it opens", async () => {
    await saved();
    answer = fails(new SessionEnded("kicked", 3003));
    runner.apply({ channel: open() });
    await settle();
    await after(1_000);
    expect(runner.report().channel).toMatchObject({ state: "expired", reason: "kicked" });
    expect(log).toHaveBeenCalledWith("expired", { channelId: CHANNEL, code: 3003 });
  });

  it("is key-missing when there is no key file, or a damaged one", async () => {
    runner.apply({ channel: open() });
    await settle();
    expect(runner.report().channel).toMatchObject({ state: "expired", reason: "key-missing" });
    await saved();
    const [name] = await keyFiles();
    await writeFile(join(dir, name!), "damaged");
    fresh();
    runner.apply({ channel: open() });
    await settle();
    expect(runner.report().channel).toMatchObject({ state: "expired", reason: "key-missing" });
    expect(opens).toEqual([]);
  });
});

describe("why something failed, in the log", () => {
  const ended = () => vi.mocked(log).mock.calls.filter(([event]) => event === "code-ended");

  it("names the fault of a login that failed", async () => {
    await connected();
    answer = offline;
    connections[0]!.end("dropped");
    await after(1_000);
    expect(log).toHaveBeenCalledWith("login-failed", {
      channelId: CHANNEL,
      attempt: 2,
      fault: "network",
    });
  });

  it("names the fault of a code that failed, and none when the code only ran out", async () => {
    runner.apply({ attempt: attempt() });
    await settle();
    scans[0]!.fail(new ZaloFault("answer", 502));
    await settle();
    const other = "00000000-0000-4000-8000-0000000000a2";
    runner.apply({ attempt: attempt(other) });
    await settle();
    scans[1]!.events.onExpired();
    expect(ended()).toEqual([
      ["code-ended", { channelId: CHANNEL, fault: "answer", code: 502 }],
      ["code-ended", { channelId: CHANNEL }],
    ]);
  });

  it("names the wait that ran out when Zalo gave no code", async () => {
    runner.apply({ attempt: attempt() });
    await settle();
    await after(20_000);
    expect(ended()).toEqual([["code-ended", { channelId: CHANNEL, fault: "timeout" }]]);
  });

  it("says that messages cannot be read, at most once a minute", async () => {
    await connected();
    const said = () =>
      vi.mocked(log).mock.calls.filter(([event]) => event === "message-unreadable");
    connections[0]!.unreadable({ fault: "answer" });
    connections[0]!.unreadable({ fault: "answer" });
    expect(said()).toEqual([["message-unreadable", { channelId: CHANNEL, fault: "answer" }]]);
    clock += 60_000;
    connections[0]!.unreadable({ fault: "answer" });
    expect(said()).toHaveLength(2);
    expect(runner.report().channel).toMatchObject({ state: "open" });
  });
});

describe("a scan", () => {
  it("reports each step, and the image only while the code waits", async () => {
    runner.apply({ attempt: attempt() });
    await settle();
    expect(runner.report()).toEqual({});
    scans[0]!.events.onCode("UE5H");
    expect(runner.report().attempt).toEqual({
      attemptId: ATTEMPT,
      step: "waiting",
      image: "UE5H",
    });
    scans[0]!.events.onScanned("[Tên]");
    expect(runner.report().attempt).toEqual({
      attemptId: ATTEMPT,
      step: "scanned",
      name: "[Tên]",
    });
    scans[0]!.confirm();
    await settle();
    expect(runner.report().attempt).toMatchObject({ step: "connected", name: "[Tên]" });
    expect(runner.report().channel).toBeUndefined();
    expect(changes).toBe(3);
  });

  it("asks for one code only, however often the attempt is listed", async () => {
    runner.apply({ attempt: attempt() });
    runner.apply({ attempt: attempt() });
    await settle();
    expect(scans).toHaveLength(1);
    scans[0]!.events.onDeclined();
    await settle();
    expect(runner.report().attempt).toEqual({ attemptId: ATTEMPT, step: "declined" });
    runner.apply({ attempt: attempt() });
    await settle();
    expect(scans).toHaveLength(1);
  });

  it("is not connected before Zalo's connection is open, and fails when it never opens", async () => {
    await scanned();
    scans[0]!.confirm(() => new Promise(() => undefined));
    await settle();
    expect(runner.report().attempt).toMatchObject({ step: "scanned" });
    await after(20_000);
    expect(runner.report().attempt).toMatchObject({ step: "failed" });
    expect(scans[0]!.signal.aborted).toBe(true);
  });

  it("fails when no code comes, and ends a code nobody ended after 100 s", async () => {
    runner.apply({ attempt: attempt() });
    await settle();
    await after(20_000);
    expect(runner.report().attempt).toEqual({ attemptId: ATTEMPT, step: "failed" });
    const other = "00000000-0000-4000-8000-0000000000a2";
    runner.apply({ attempt: attempt(other) });
    await settle();
    scans[1]!.events.onCode("UE5H");
    await after(99_000);
    expect(runner.report().attempt).toMatchObject({ step: "waiting" });
    await after(1_000);
    expect(runner.report().attempt).toEqual({ attemptId: other, step: "expired" });
  });

  it("keeps a login in memory until it is accepted, then writes the accepted generation", async () => {
    await scanned();
    scans[0]!.confirm();
    await after(5_000);
    await new Promise((resolve) => setTimeout(resolve, 50)); // a write nobody waits for would be on disk by now
    expect(await keyFiles()).toEqual([]);
    runner.apply({ accepted: accepted(4), channel: open(4), attempt: attempt() });
    await settle();
    expect(await readKey(dir, secret, COMPANY)).toEqual({ generation: 4, key: NEW_KEY });
    expect(runner.report().channel).toMatchObject({ state: "open", generation: 4 });
    expect(opens).toEqual([]);
    const before = await hash();
    runner.apply({ accepted: accepted(4), channel: open(4) });
    await settle();
    expect(await hash()).toBe(before);
    expect(connections[0]!.closedByUs).toBe(0);
  });

  it("keeps the login when the answer that accepts it no longer lists its attempt", async () => {
    await scanned();
    scans[0]!.confirm();
    await settle();
    runner.apply({ accepted: accepted(2), channel: open(2) });
    runner.apply({ channel: open(2) }); // the file is still being written
    await settle();
    expect(connections[0]!.closedByUs).toBe(0);
    expect(runner.report()).toEqual({
      channel: { channelId: CHANNEL, generation: 2, state: "open", sinceMs: 0 },
    });
    expect(await readKey(dir, secret, COMPANY)).toMatchObject({ generation: 2 });
  });

  it("does not take the acceptance of another attempt", async () => {
    await scanned();
    scans[0]!.confirm();
    await settle();
    runner.apply({ accepted: accepted(2, CHANNEL), attempt: attempt() });
    await settle();
    expect(await keyFiles()).toEqual([]);
  });

  it("aborts an attempt that is gone, and opens nothing for a login that still comes", async () => {
    await connected();
    const before = await hash();
    runner.apply({ channel: open(), attempt: attempt() });
    await settle();
    scans[0]!.events.onCode("UE5H");
    runner.apply({ channel: open() });
    expect(scans[0]!.signal.aborted).toBe(true);
    expect(runner.report().attempt).toBeUndefined();
    const late = vi.fn(connect);
    scans[0]!.confirm(late);
    await settle();
    expect(late).not.toHaveBeenCalled();
    expect(await hash()).toBe(before);
    expect(connections[0]!.closedByUs).toBe(0);
  });

  it("closes a login that was opening when its attempt went", async () => {
    await scanned();
    let finish!: (connection: Connection) => void;
    scans[0]!.confirm(() => new Promise((resolve) => (finish = resolve)));
    await settle();
    runner.apply({});
    const late = new FakeConnection();
    finish(late);
    await settle();
    expect(late.closedByUs).toBe(1);
    expect(await keyFiles()).toEqual([]);
  });

  it("writes the key file again when the disk refused it", async () => {
    dir = join(dir, "later");
    fresh();
    await scanned();
    scans[0]!.confirm();
    await settle();
    runner.apply({ accepted: accepted(1), channel: open(1) });
    await settle();
    expect(runner.report().channel).toMatchObject({ state: "open" });
    await mkdir(dir);
    await after(1_000);
    expect(await readKey(dir, secret, COMPANY)).toMatchObject({ generation: 1 });
    const before = await hash();
    await after(3_000);
    expect(await hash()).toBe(before);
  });

  it("closes a login the product did not accept", async () => {
    await scanned();
    scans[0]!.confirm();
    await settle();
    runner.apply({});
    await settle();
    expect(connections[0]!.closedByUs).toBe(1);
    expect(await keyFiles()).toEqual([]);
  });

  it("replaces an ended session, and closes the connection it had", async () => {
    await connected();
    runner.apply({ channel: open(), attempt: attempt() });
    await settle();
    scans[0]!.events.onCode("UE5H");
    scans[0]!.confirm();
    await settle();
    runner.apply({ accepted: accepted(2), channel: open(2) });
    await settle();
    expect(connections.map((c) => c.closedByUs)).toEqual([1, 0]);
    expect(await readKey(dir, secret, COMPANY)).toEqual({ generation: 2, key: NEW_KEY });
  });

  it("knows when the connection fell between the login and its acceptance", async () => {
    await scanned();
    scans[0]!.confirm();
    await settle();
    connections[0]!.end("dropped");
    runner.apply({ accepted: accepted(1), channel: open(1) });
    expect(runner.report().channel).toMatchObject({ state: "dropped" });
    await settle();
    await after(1_000);
    expect(runner.report().channel).toMatchObject({ state: "open" });
    expect(opens[0]!.key).toEqual(NEW_KEY);
  });
});

describe("disconnecting", () => {
  it("closes and removes the key file before anything opens", async () => {
    await connected();
    runner.apply({ channel: closed() });
    expect(connections[0]!.closedByUs).toBe(1);
    await settle();
    expect(await keyFiles()).toEqual([]);
    expect(runner.report()).toEqual({});
    await after(30_000);
    expect(opens).toHaveLength(1);
  });

  it("removes the key file also right after a start, without opening", async () => {
    await saved();
    runner.apply({ channel: closed() });
    await after(5_000);
    expect(await keyFiles()).toEqual([]);
    expect(opens).toEqual([]);
  });

  it("removes a key file that is still being written", async () => {
    await scanned();
    scans[0]!.confirm();
    await settle();
    runner.apply({ accepted: accepted(1), channel: open(1) });
    runner.apply({ channel: closed(1) });
    await settle();
    expect(await keyFiles()).toEqual([]);
  });

  it("removes a file of another generation and never uses it", async () => {
    await saved(1);
    runner.apply({ channel: open(2) });
    await settle();
    await after(5_000);
    expect(opens).toEqual([]);
    expect(await keyFiles()).toEqual([]);
    expect(runner.report().channel).toMatchObject({
      state: "expired",
      reason: "key-missing",
      generation: 2,
    });
  });
});

describe("losing the right to hold the channel", () => {
  it("closes and keeps the key file when the channel is not in the answer", async () => {
    await connected();
    runner.apply({});
    expect(connections[0]!.closedByUs).toBe(1);
    expect(runner.report()).toEqual({});
    await after(30_000);
    expect(opens).toHaveLength(1);
    expect(await keyFiles()).toHaveLength(1);
    runner.apply({ channel: open() });
    await settle();
    await after(1_000);
    expect(opens).toHaveLength(2);
  });

  it("closes everything on closeNow and opens again only after an answer", async () => {
    await connected();
    runner.apply({ channel: open(), attempt: attempt() });
    await settle();
    scans[0]!.events.onCode("UE5H");
    runner.closeNow();
    expect(connections[0]!.closedByUs).toBe(1);
    expect(scans[0]!.signal.aborted).toBe(true);
    await after(30_000);
    expect(opens).toHaveLength(1);
    expect(await keyFiles()).toHaveLength(1);
    runner.apply({ channel: open() });
    await after(1_000);
    expect(opens).toHaveLength(2);
  });
});

describe("a new scan right after a disconnection", () => {
  it("asks Zalo for a code only when the key of the ended session is gone", async () => {
    await connected();
    runner.apply({ channel: closed(), attempt: attempt() });
    await settle();
    expect(scans).toHaveLength(1);
    expect(scans[0]!.keysLeft).toBe(0);
  });
});

describe("the last message", () => {
  it("sends the age of each message until an answer came, then no more", async () => {
    await connected();
    connections[0]!.message(clock - 3_000);
    clock += 2_000;
    expect(runner.report().channel).toMatchObject({ lastMessageAgoMs: 5_000 });
    expect(runner.report().channel).toMatchObject({ lastMessageAgoMs: 5_000 });
    connections[0]!.message(clock - 60_000); // an older one that comes late
    runner.apply({ channel: open() });
    expect(runner.report().channel).not.toHaveProperty("lastMessageAgoMs");
    connections[0]!.message(clock + 4_000); // the other clock runs ahead
    expect(runner.report().channel).toMatchObject({ lastMessageAgoMs: 0 });
  });

  it("does not carry a message of the last connection over to a new one", async () => {
    await connected();
    connections[0]!.message(clock - 3_000); // after the last report of that connection
    runner.apply({ channel: closed(), attempt: attempt() });
    await settle();
    scans[0]!.events.onCode("UE5H");
    scans[0]!.confirm();
    await settle();
    runner.apply({ channel: open(2), attempt: attempt(), accepted: accepted(2) });
    connections[0]!.message(clock);
    expect(runner.report().channel).toMatchObject({ state: "open", generation: 2 });
    expect(runner.report().channel).not.toHaveProperty("lastMessageAgoMs");
  });
});

describe("messages and the account", () => {
  const FROM_U1 = {
    channelId: CHANNEL,
    generation: 1,
    account: accountOf(COMPANY, "own-1"),
    messageRef: "m1",
    from: "u1",
    agoMs: 3_000,
    body: { kind: "text", text: "marker" },
  };

  it("hands over each message with its channel, its account and its age", async () => {
    await connected();
    connections[0]!.message(clock - 3_000);
    expect(received).toEqual([FROM_U1]);
  });

  it("hands over nothing of a connection it has let go", async () => {
    await connected();
    runner.closeNow();
    connections[0]!.message(clock);
    expect(received).toEqual([]);
  });

  it("asks for the recent messages once at each connection, and once more when told to", async () => {
    await connected();
    expect(connections[0]!.catchUp).toHaveBeenCalledTimes(1);
    connections[0]!.end("dropped");
    await after(2_000);
    expect(connections[1]!.catchUp).toHaveBeenCalledTimes(1);
    expect(connections[0]!.catchUp).toHaveBeenCalledTimes(1);
    runner.catchUp();
    expect(connections[1]!.catchUp).toHaveBeenCalledTimes(2);
    expect(log).toHaveBeenCalledWith("caught-up", { channelId: CHANNEL });
  });

  it("says which account is connected only while it is", async () => {
    expect(runner.connected).toBeNull();
    await connected();
    expect(runner.connected).toEqual({
      channelId: CHANNEL,
      generation: 1,
      account: accountOf(COMPANY, "own-1"),
      at: connections[0],
    });
    connections[0]!.end("dropped");
    expect(runner.connected).toBeNull();
  });

  it("does not take a call without its report for one that brought it", async () => {
    await connected();
    connections[0]!.message(clock - 3_000);
    runner.report();
    runner.apply({ channel: open(), unreported: true });
    expect(runner.report().channel).toMatchObject({ lastMessageAgoMs: 3_000 });
  });
});
