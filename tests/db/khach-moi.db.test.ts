// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E3), migrations 073, 083 and 084 on this lane's Postgres: a buyer is invited once.
// What the person sees and types is tests/e2e-db/khach-moi.spec.ts.
//   «mot loi moi» — pressed twice, by two people at once, and by whom the marks are read.
//   «30 ngay» — the days the first invitation holds.
//   «chet giua chung» — the service stops after it called Zalo.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type World } from "./bang-quyen-world";
import {
  ABLE,
  as,
  call,
  DAY,
  invite,
  look,
  pass,
  poll,
  rows,
  RUN_2,
  saw,
  settle,
  task,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
/** The world of the contract; Zalo said that M is not a friend. */
async function make(suffix: string): Promise<BuyerWorld> {
  const w = await buyerWorld(`moi_${suffix}`);
  worlds.push(w);
  await poll(w, ABLE);
  await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
  return w;
}
const press = (w: BuyerWorld, who: Reader, more: object = {}) =>
  invite(w, PERSON[who], w.conversations.M, more);
const invitations = async (w: World) =>
  (await rows<{ id: string }>(w, "select id from messaging_tasks where kind = 'ask-friend'")).map(
    (r) => r.id,
  );
const went = { outcome: "done", kind: "ask-friend", now: "asked" } as const;
const days = async (w: World, n: number) => {
  await pass(w, n * DAY);
  await poll(w, ABLE);
};

describe("mot loi moi", () => {
  it("the browser asks again with the same request: the same invitation", async () => {
    const w = await make("goi_lai");
    const requestId = randomUUID();
    const first = await press(w, "K", { requestId });
    expect(first.taskId).toBeTruthy();
    expect((await press(w, "K", { requestId })).taskId).toBe(first.taskId);
    expect(await press(w, "K"), "a second invitation").toEqual({ why: "asked" });
    expect(await invitations(w)).toEqual([first.taskId]);
  });

  it("K and the team lead press at the same moment: one invitation, and the other is told", async () => {
    const w = await make("cung_luc");
    const both = await Promise.all([press(w, "K"), press(w, "T")]);
    expect(
      both.filter((p) => p.taskId),
      "a second invitation",
    ).toHaveLength(1);
    expect(both.filter((p) => !p.taskId)).toEqual([{ why: "asked" }]);
    expect(await invitations(w), "a second invitation").toHaveLength(1);
  });

  it("who reads the mark of an invitation: K and the team lead, not the company admin", async () => {
    const w = await make("ai_thay");
    await settle(w, (await press(w, "K")).taskId, went);
    const marks = async (who: Reader) =>
      (await as(w, PERSON[who], (c) => c.query("select invited_at from messaging_relations")))
        .rowCount;
    expect([await marks("K"), await marks("T")]).toEqual([1, 1]);
    for (const who of ["CA", "D", "K2", "F", "H"] as const) expect(await marks(who), who).toBe(0);
    // What the admin is told is whether an answer can be sent, and that is not about invitations.
    expect((await press(w, "CA")).why).toBe("not-allowed");
    const { status, body } = await doors(w).read("CA", w.conversations.M);
    expect(status).toBe(200);
    expect(body, "the admin is not told whether an answer goes").toHaveProperty("block");
    expect(JSON.stringify(body), "the admin learns of an invitation").not.toMatch(
      /invit|relation|asked|looked/,
    );
    expect((await doors(w).relation("CA", w.contacts.M)).status).toBe(403);
  });
});

describe("30 ngay", () => {
  it("day 29 is refused to everybody; day 31 goes once somebody looked them up again", async () => {
    const w = await make("ngay");
    await settle(w, (await press(w, "K")).taskId, went);
    await days(w, 29);
    for (const who of ["K", "T"] as const)
      expect(await press(w, who), `day 29 of ${who}`).toEqual({ why: "asked" });
    await days(w, 2);
    expect(await press(w, "K")).toEqual({ why: "look-first" });
    await look(w, PERSON.K, w.contacts.M, PHONES.M, saw("zalo-M", "none"));
    expect((await press(w, "K")).taskId, "day 31").toBeTruthy();
    expect(await invitations(w)).toHaveLength(2);
  });
});

describe("chet giua chung", () => {
  it("the service stops after the call and starts twice more: nobody knows, and nothing is called again", async () => {
    const w = await make("chet");
    const { taskId } = await press(w, "K");
    expect((await poll(w, { ...ABLE, claims: [taskId] })).granted).toHaveLength(1);
    const RUN_3 = "aaaaaaaa-3333-4333-8333-333333333333";
    for (const run of [RUN_2, RUN_3]) {
      const again = await poll(w, { ...ABLE, run, claims: [taskId] });
      expect(again.granted ?? [], "called again").toEqual([]);
      expect(
        (again.offers ?? []).map((o) => o.taskId),
        "offered again",
      ).not.toContain(taskId);
    }
    expect((await task(w, taskId)).state).toBe("unclear");
    expect(await press(w, "K"), "a second invitation").toEqual({ why: "look-first" });
    expect(await invitations(w)).toEqual([taskId]);
    await call(w, { run: RUN_3 });
  });
});
