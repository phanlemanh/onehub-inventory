import { createHash } from "node:crypto";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { LIMITS, type TaskWork } from "../../../src/modules/messaging/service-protocol.ts";
import { ZaloRefused, type Connection } from "../src/adapter.ts";
import { ZaloFault } from "../src/fault.ts";
import { log } from "../src/log.ts";
import { accountOf, CAN, TaskTable } from "../src/task-table.ts";

vi.mock("../src/log.ts", () => ({ log: vi.fn() }));

const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const OTHER = "00000000-0000-4000-8000-00000000000d";
const base = { channelId: CHANNEL, generation: 1, account: "a1" };
const send = (taskId: string, more: object = {}) =>
  ({ ...base, taskId, kind: "send-text", to: "u1", text: "Dạ em gửi ạ", ...more }) as TaskWork;
const invite = (taskId: string): TaskWork => ({
  ...base,
  ...{ taskId, kind: "ask-friend", to: "u1", greeting: "Chào anh chị\nêm 🙂" },
});

let clock: number;
let told: number;
let live: Map<string, { account: string; at: Connection }>;
let table: TaskTable;
const at = {
  ownId: "own-1",
  onMessage: () => undefined,
  onUnreadable: () => undefined,
  onClose: () => undefined,
  close: () => undefined,
  catchUp: () => undefined,
  sendText: vi.fn<Connection["sendText"]>(),
  findUser: vi.fn<Connection["findUser"]>(),
  readProfile: vi.fn<Connection["readProfile"]>(),
  askFriend: vi.fn<Connection["askFriend"]>(),
} satisfies Connection;

beforeEach(() => {
  vi.mocked(log).mockClear();
  clock = 1_000_000;
  told = 0;
  live = new Map([
    [CHANNEL, { account: "a1", at }],
    [OTHER, { account: "a1", at }],
  ]);
  at.sendText.mockReset().mockResolvedValue({ ref: "sent-1" });
  at.findUser.mockReset().mockResolvedValue({ found: false });
  at.readProfile.mockReset().mockResolvedValue({});
  at.askFriend.mockReset().mockResolvedValue({ now: "asked" });
  table = new TaskTable({
    now: () => clock,
    connection: (channelId) => live.get(channelId) ?? null,
    onEnd: () => void told++,
  });
});

const settle = () => new Promise((resolve) => setImmediate(resolve));
const grant = (taskId: string, forMs: number = LIMITS.grantMs) => [{ taskId, forMs }];
/** Offers, claims and grants one task, then waits for Zalo's answer. */
async function run(task: TaskWork) {
  table.offered([task]);
  expect(table.claims()).toEqual([task.taskId]);
  table.granted(grant(task.taskId), clock);
  await settle();
  return table.results();
}

describe("the account", () => {
  it("is a hash that says nothing and differs between companies", () => {
    const expected = createHash("sha256").update("c1:own-1").digest("base64url");
    expect(accountOf("c1", "own-1")).toBe(expected);
    expect(accountOf("c2", "own-1")).not.toBe(expected);
  });
});

describe("one task at a time", () => {
  it("claims one of two for a channel, the next a second after the first is settled", async () => {
    table.offered([send("t1"), send("t2")]);
    expect(table.claims()).toEqual(["t1"]);
    expect(table.claims()).toEqual(["t1"]); // asked again until it is answered
    table.granted(grant("t1"), clock);
    await settle();
    expect(table.claims()).toEqual([]);
    table.settled(["t1"]);
    table.offered([send("t2")]);
    clock += LIMITS.taskGapMs - 1;
    expect(table.claims()).toEqual([]);
    clock += 1;
    expect(table.claims()).toEqual(["t2"]);
  });

  it("does not make one channel wait for another", () => {
    table.offered([send("t1"), send("t2", { channelId: OTHER })]);
    expect(table.claims()).toEqual(["t1", "t2"]);
  });

  it("claims only what is still offered", () => {
    table.offered([send("t1")]);
    table.offered([]);
    expect(table.claims()).toEqual([]);
  });

  it("never claims a kind it cannot do", () => {
    table.offered([{ ...base, taskId: "t1", kind: "ask-group", to: "g1" } as unknown as TaskWork]);
    expect(table.claims()).toEqual([]);
    expect(CAN).toEqual(["send-text", "find-user", "read-profile", "ask-friend"]);
  });

  it("claims nothing for a channel that is still opening", () => {
    live.delete(CHANNEL);
    table.offered([send("t1")]);
    expect(table.hasNews()).toBe(false);
    expect(table.claims()).toEqual([]);
    live.set(CHANNEL, { account: "a1", at });
    expect(table.claims()).toEqual(["t1"]);
  });

  it("frees the channel when a claim is answered with settled", () => {
    table.offered([send("t1")]);
    table.claims();
    table.settled(["t1"]);
    table.offered([send("t2")]);
    clock += LIMITS.taskGapMs;
    expect(table.claims()).toEqual(["t2"]);
    expect(at.sendText).not.toHaveBeenCalled();
  });

  it("gives up a claim nobody answers, when the product has long ended the task", () => {
    table.offered([send("t1")]);
    table.claims();
    clock += LIMITS.taskMs;
    table.tick();
    table.offered([send("t2")]);
    clock += LIMITS.taskGapMs;
    expect(table.claims()).toEqual(["t2"]);
  });
});

describe("doing it once", () => {
  it("does a granted task and tells the result until it is settled", async () => {
    const result = [
      { taskId: "t1", outcome: "done", kind: "send-text", messageRef: "sent-1" } as const,
    ];
    expect(await run(send("t1"))).toEqual(result);
    expect(at.sendText.mock.calls).toEqual([["u1", "Dạ em gửi ạ"]]);
    expect(told).toBe(1);
    expect(table.results()).toEqual(result);
    table.settled(["t1"]);
    expect(table.results()).toEqual([]);
  });

  it("calls once for a grant that comes twice, while it runs and after it ended", async () => {
    let finish!: (value: { ref: string }) => void;
    at.sendText.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    table.offered([send("t1")]);
    table.claims();
    table.granted(grant("t1"), clock);
    table.granted(grant("t1"), clock);
    finish({ ref: "sent-1" });
    await settle();
    table.granted(grant("t1"), clock);
    await settle();
    expect(at.sendText).toHaveBeenCalledTimes(1);
  });

  it("does not claim or do again a task that is over and offered once more", async () => {
    await run(send("t1"));
    table.settled(["t1"]);
    table.offered([send("t1")]); // an answer that was on its way
    clock += LIMITS.taskGapMs;
    expect(table.claims()).toEqual([]);
  });

  it("ignores a grant for a task it did not claim", async () => {
    table.granted(grant("t1"), clock);
    table.offered([send("t1")]);
    table.granted(grant("t1"), clock);
    await settle();
    expect(at.sendText).not.toHaveBeenCalled();
  });

  it.each([
    [LIMITS.grantMs + 1_000, LIMITS.grantMs],
    [5_000, 5_000],
    [LIMITS.grantMs, 999_999],
  ])("calls nothing %i ms after the claim left, on a grant for %i ms", async (waited, forMs) => {
    table.offered([send("t1")]);
    const claimedAt = clock;
    table.claims();
    clock += waited;
    table.granted(grant("t1", forMs), claimedAt);
    await settle();
    expect(at.sendText).not.toHaveBeenCalled();
    expect(table.results()).toEqual([{ taskId: "t1", outcome: "not-done", why: "offline" }]);
  });
});

describe("what became of it", () => {
  it("is not done when the connection fell after the claim", async () => {
    table.offered([send("t1")]);
    table.claims();
    live.clear();
    table.granted(grant("t1"), clock);
    expect(table.results()).toEqual([{ taskId: "t1", outcome: "not-done", why: "offline" }]);
  });

  it("is not done when another account is connected", async () => {
    live.set(CHANNEL, { account: "a2", at });
    expect(await run(send("t1"))).toEqual([
      { taskId: "t1", outcome: "not-done", why: "wrong-account" },
    ]);
    expect(at.sendText).not.toHaveBeenCalled();
  });

  it("is not done when Zalo said no, with its number", async () => {
    at.sendText.mockRejectedValue(new ZaloRefused(-201));
    expect(await run(send("t1"))).toEqual([
      { taskId: "t1", outcome: "not-done", why: "refused", code: -201 },
    ]);
  });

  it("is unclear after any other error, whether the call failed at once or later", async () => {
    at.sendText.mockRejectedValueOnce(new Error("marker"));
    expect(await run(send("t1"))).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    table.settled(["t1"]);
    clock += LIMITS.taskGapMs;
    at.sendText.mockImplementationOnce(() => {
      throw new TypeError("marker");
    });
    expect(await run(send("t2"))).toEqual([{ taskId: "t2", outcome: "unclear" }]);
  });

  it("is unclear when Zalo has not answered in 20 s, and stays so", async () => {
    let finish!: (value: { ref: string }) => void;
    at.sendText.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    expect(await run(send("t1"))).toEqual([]);
    clock += LIMITS.zaloCallMs - 1;
    table.tick();
    expect(table.results()).toEqual([]);
    clock += 1;
    table.tick();
    expect(table.results()).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    finish({ ref: "late" });
    await settle();
    expect(table.results()).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    expect(told).toBe(1);
  });

  it("carries what a look-up found and what a profile shows", async () => {
    const found = {
      found: true,
      user: "u1",
      relation: "none",
      name: "[Tên]",
      avatarUrl: "https://pictures.example.test/a.jpg",
    } as const;
    at.findUser.mockResolvedValue(found);
    const find = { ...base, taskId: "t1", kind: "find-user", phone: "0900000001", card: true };
    expect(await run(find as TaskWork)).toEqual([
      { taskId: "t1", outcome: "done", kind: "find-user", ...found },
    ]);
    expect(at.findUser).toHaveBeenCalledWith("0900000001", true);
    table.settled(["t1"]);
    clock += LIMITS.taskGapMs;
    at.readProfile.mockResolvedValue({ phone: "0900000001" });
    expect(
      await run({ ...base, taskId: "t2", kind: "read-profile", user: "u1" } as TaskWork),
    ).toEqual([{ taskId: "t2", outcome: "done", kind: "read-profile", phone: "0900000001" }]);
  });

  it("logs the channel, the kind and the number of a refusal, and nothing else", async () => {
    at.sendText.mockRejectedValue(new ZaloRefused(-201));
    await run(send("t1"));
    expect(vi.mocked(log).mock.calls).toEqual([
      ["task-claimed", { channelId: CHANNEL, kind: "send-text" }],
      ["task-started", { channelId: CHANNEL, kind: "send-text" }],
      ["task-ended", { channelId: CHANNEL, kind: "send-text", code: -201 }],
    ]);
  });

  it("logs the number of an answer nobody can explain, and sends it nowhere", async () => {
    at.sendText.mockRejectedValue(new ZaloFault("zalo", 221));
    expect(await run(send("t1"))).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    expect(vi.mocked(log)).toHaveBeenLastCalledWith("task-ended", {
      channelId: CHANNEL,
      kind: "send-text",
      code: 221,
    });
  });
});

describe("an invitation to be friends (row ZL-4)", () => {
  it.each(["asked", "friend"] as const)("asks once and says they are %s now", async (now) => {
    at.askFriend.mockResolvedValue({ now });
    expect(await run(invite("t1"))).toEqual([
      { taskId: "t1", outcome: "done", kind: "ask-friend", now },
    ]);
    table.granted(grant("t1"), clock);
    await settle();
    expect(at.askFriend.mock.calls).toEqual([["u1", "Chào anh chị\nêm 🙂"]]);
    expect(at.sendText).not.toHaveBeenCalled();
  });

  it("is not done when Zalo said no, with its number", async () => {
    at.askFriend.mockRejectedValue(new ZaloRefused(215));
    expect(await run(invite("t1"))).toEqual([
      { taskId: "t1", outcome: "not-done", why: "refused", code: 215 },
    ]);
  });

  it("is unclear on a number nobody can explain, which the log holds without the greeting", async () => {
    at.askFriend.mockRejectedValue(new ZaloFault("zalo", 221));
    expect(await run(invite("t1"))).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    expect(vi.mocked(log)).toHaveBeenLastCalledWith("task-ended", {
      ...{ channelId: CHANNEL, kind: "ask-friend", code: 221 },
    });
    expect(JSON.stringify(vi.mocked(log).mock.calls)).not.toContain("Chào");
  });

  it("is unclear when Zalo does not answer, and is not asked again", async () => {
    at.askFriend.mockReturnValue(new Promise(() => undefined));
    expect(await run(invite("t1"))).toEqual([]);
    clock += LIMITS.zaloCallMs;
    table.tick();
    expect(table.results()).toEqual([{ taskId: "t1", outcome: "unclear" }]);
    table.granted(grant("t1"), clock);
    await settle();
    expect(at.askFriend).toHaveBeenCalledTimes(1);
  });

  it("a service started again after the call does nothing with the grant of before", async () => {
    await run(invite("t1"));
    const after = new TaskTable({
      now: () => clock,
      connection: (channelId) => live.get(channelId) ?? null,
      onEnd: () => undefined,
    });
    after.granted(grant("t1"), clock);
    await settle();
    expect(at.askFriend).toHaveBeenCalledTimes(1);
    expect(after.results()).toEqual([]);
  });
});

it("logs that a task began only when Zalo is really asked", async () => {
  table.offered([send("t1")]);
  table.claims();
  clock += LIMITS.grantMs;
  table.granted(grant("t1"), clock - LIMITS.grantMs);
  await settle();
  expect(at.sendText).not.toHaveBeenCalled();
  expect(vi.mocked(log).mock.calls.map(([event]) => event)).toEqual(["task-claimed", "task-ended"]);
});

describe("having something to say", () => {
  it("is so for a new claim and a new result, once each", async () => {
    expect(table.hasNews()).toBe(false);
    table.offered([send("t1")]);
    expect(table.hasNews()).toBe(true);
    table.claims();
    expect(table.hasNews()).toBe(false);
    table.granted(grant("t1"), clock);
    await settle();
    expect(table.hasNews()).toBe(true);
    table.results();
    expect(table.hasNews()).toBe(false);
  });
});
