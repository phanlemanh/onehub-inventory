// Row ZL-4 (so-co-zalo-va-ket-ban, evals E3, E4, E8), migration 073: one press sends one owner one friend invitation.
// The conversation that moves to another contact has a file of its own, ket-ban-chuyen-cuoc.db.test.ts.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { ownSide } from "./giao-goi-world";
import { doors } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  carryOut,
  connect,
  contact,
  conversationOf,
  DAY,
  disconnect,
  eraseContact,
  GREETING,
  handOver,
  HASH,
  HASH_2,
  inbox,
  invite,
  linkFound,
  look,
  lookUp,
  mergeContacts,
  message,
  nobody,
  one,
  outcome,
  pass,
  phones,
  place,
  poll,
  readTask,
  recognise,
  relationOf,
  removeContact,
  rewrite,
  rows,
  saw,
  settle,
  state,
  task,
  unit,
} from "./hop-thu-world";

const PHONE = "0900000001";
const OTHER_PHONE = "0900000002";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

/** An owner LA keeps a unit of, found on the network, with a service that can invite. */
async function make(suffix: string) {
  const w = await inbox(`ket_ban_${suffix}`);
  worlds.push(w);
  const owner = await contact(w, [PHONE]);
  const listing = await unit(w, "LA", owner);
  const conversation = await recognise(w, "LA", owner, PHONE, "u1");
  await poll(w, ABLE);
  return { w, owner, listing, conversation };
}
const invitations = (w: World) =>
  rows(w, "select 1 from messaging_tasks where kind = 'ask-friend'");
/** Invitations of the day that went to other owners, or lookups of the day. */
const fill = (w: World, n: number, kind = "ask-friend") =>
  w.db.owner.query(
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
     select $1, c.id, 'x', $4, $2, gen_random_uuid(), 'done', now()
       from messaging_channels c, generate_series(1, $3) where c.company_id = $1`,
    [w.A, w.id.LA, n, kind],
  );

describe("moi mot lan", () => {
  it("goes offered, granted, done, to the person of the conversation with the words pressed", async () => {
    const { w, owner, conversation } = await make("tron");
    const { taskId } = await invite(w, "LA", conversation);
    expect(await task(w, taskId)).toMatchObject({
      ...{ kind: "ask-friend", state: "waiting", contact_id: owner, zalo_user: "u1" },
      ...{ phone: null, greeting: GREETING, requested_by: w.id.LA },
    });
    const { offers } = await poll(w, ABLE);
    expect(offers).toHaveLength(1);
    expect(offers![0]).toMatchObject({ taskId, kind: "ask-friend", to: "u1", greeting: GREETING });
    await carryOut(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    expect(await readTask(w, "LA", taskId)).toMatchObject({ state: "done", now: "asked" });
  });

  it("the same press twice is one invitation, and nobody else can take its id", async () => {
    const { w, conversation } = await make("lap");
    const requestId = randomUUID();
    const [a, b] = await Promise.all([
      invite(w, "LA", conversation, { requestId }),
      invite(w, "LA", conversation, { requestId }),
    ]);
    expect(b).toEqual(a);
    expect(await invite(w, "X", conversation, { requestId })).toEqual({ why: "not-allowed" });
    expect(await invitations(w), "two invitations").toHaveLength(1);
  });

  it("two agents pressing for one owner at once, twenty owners: one invitation each", async () => {
    const w = await inbox("ket_ban_cung_luc");
    worlds.push(w);
    const talks: string[] = [];
    for (let i = 10; i < 30; i += 1) {
      const owner = await contact(w, [`09000000${i}`]);
      await unit(w, "LA", owner);
      await unit(w, "X", owner);
      talks.push(await recognise(w, "LA", owner, `09000000${i}`, `u${i}`));
    }
    await poll(w, ABLE);
    for (const conversation of talks) {
      const got = await Promise.all([invite(w, "LA", conversation), invite(w, "X", conversation)]);
      expect(got.map((g) => g.why ?? "placed").sort(), "two invitations").toEqual([
        "asked",
        "placed",
      ]);
    }
    expect(await invitations(w), "two invitations").toHaveLength(20);
  });

  it("the person and the owner come from the conversation, never from who calls", async () => {
    const { w, owner, conversation } = await make("khong_tin_nguoi_goi");
    const other = await contact(w, [OTHER_PHONE]);
    const { taskId } = await invite(w, "LA", conversation, { contactId: other, zaloUser: "u9" });
    expect(await task(w, taskId)).toMatchObject({ contact_id: owner, zalo_user: "u1" });
  });

  it.each([
    ["none", undefined, "22023"],
    ["empty", "", "23514"],
    ["151 letters", "a".repeat(151), "23514"],
  ])("a greeting that is %s writes nothing", async (name, greeting, code) => {
    const { w, conversation } = await make(`loi_chao_${name.slice(0, 3)}`);
    await expect(invite(w, "LA", conversation, { greeting })).rejects.toMatchObject({ code });
    expect(await invitations(w)).toEqual([]);
  });

  it("the 21st of the day is refused; lookups have their own hundred", async () => {
    const { w, conversation } = await make("tran");
    await fill(w, 20);
    expect(await invite(w, "LA", conversation)).toEqual({ why: "day-full" });
    expect(await invitations(w)).toHaveLength(20);
    expect(await state(w, "LA")).toMatchObject({
      room: { "find-user": true, "ask-friend": false },
    });
    expect(await lookUp(w, "LA", OTHER_PHONE)).toHaveProperty("taskId");
    await w.db.owner.query("update messaging_tasks set placed_at = placed_at - interval '1 day'");
    expect(await invite(w, "LA", conversation)).toHaveProperty("taskId");
    await fill(w, 100, "find-user");
    expect(await lookUp(w, "LA", OTHER_PHONE), "101st lookup placed").toEqual({ why: "day-full" });
  });

  it("one that never left gives its place back; one Zalo refused does not", async () => {
    const { w, conversation } = await make("tra_luot");
    await fill(w, 19);
    await poll(w); // a service that cannot invite
    expect(await task(w, (await invite(w, "LA", conversation)).taskId)).toMatchObject({
      state: "not-done",
    });
    await poll(w, ABLE);
    const { taskId } = await invite(w, "LA", conversation);
    await carryOut(w, taskId, { outcome: "not-done", why: "refused", code: 215 });
    await poll(w, ABLE);
    expect(await invite(w, "LA", conversation)).toEqual({ why: "day-full" });
  });
});

describe("quyen", () => {
  it("who keeps the unit, whoever is in charge of the contact", async () => {
    const w = await inbox("ket_ban_phu_trach");
    worlds.push(w);
    const owner = await contact(w, [PHONE], "A", "X");
    await unit(w, "LA", owner);
    expect(
      await lookUp(w, "LA", PHONE, { contactId: owner, card: true }),
      "holder refused",
    ).toHaveProperty("taskId");
    expect(await lookUp(w, "X", PHONE, { contactId: owner, card: true })).toEqual({
      why: "not-allowed",
    });
  });

  // Row ZL-3 (migration 077) adds the team lead, for every owner: tests/db/giao-quyen-tim-moi.db.test.ts.
  it("only who keeps a unit of that owner, and a team lead", async () => {
    const { w, conversation } = await make("quyen");
    for (const who of ["X", "BA", "CA"] as const)
      expect(await invite(w, who, conversation), who).toEqual({ why: "not-allowed" });
    expect(
      await place(
        w,
        "Y",
        { kind: "ask-friend", conversationId: conversation, greeting: GREETING },
        "B",
      ),
    ).toEqual({ why: "not-allowed" });
    expect(await invitations(w)).toEqual([]);
  });

  it("the name of who looked or invited is there after they are locked, for that company's agents alone", async () => {
    const { w } = await make("ten");
    await w.db.owner.query(
      "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
      [w.A, w.id.X, w.id.CA],
    );
    // An agent of the other company, so that only the company stands between Y and the names.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    const names = (who: Person, company: "A" | "B" = "A") =>
      as(
        w,
        who,
        async (c) =>
          (
            await c.query("select user_id from app.messaging_member_names($1)", [
              [w.id.X, w.id.LA, randomUUID()],
            ])
          ).rows.map((r) => (r as { user_id: string }).user_id),
        company,
      );
    expect((await names("LA")).sort()).toEqual([w.id.X, w.id.LA].sort());
    expect(await names("CA")).toEqual([]);
    expect(await names("X")).toEqual([]);
    // X is a member of B as well, and is read there as one of B's; LA is not.
    expect(await names("Y", "B")).toEqual([w.id.X]);
  });
});

describe("ngay", () => {
  it.each([
    ["2026-12-24T16:59:59Z", "2026-12-24T17:00:00Z", 1], // midnight there, one second apart
    ["2026-12-24T17:00:00Z", "2026-12-25T16:59:59Z", 0],
    ["2026-11-24T10:00:00Z", "2026-12-24T01:00:00Z", 30],
  ])("from %s to %s is %i calendar days in Viet Nam", async (from, to, days) => {
    const w = await inbox(`ket_ban_ngay_${days}`);
    worlds.push(w);
    // The function reads the clock, so the distance to a moment is asked twice and the two are compared.
    expect(
      await one(
        w,
        "select app.messaging_days_since($1::timestamptz) - app.messaging_days_since($2::timestamptz) as days",
        [from, to],
      ),
    ).toEqual({ days });
  });
});

describe("hoi lai luc cho di", () => {
  it.each([
    [
      "the unit moves to a colleague",
      (s: Scene) => handOver(s.w, s.listing, "X"),
      { state: "not-done", why: "not-allowed" },
    ],
    [
      "the owner's number is taken off",
      (s: Scene) => phones(s.w, s.owner, [OTHER_PHONE]),
      { state: "not-done", why: "number-changed" },
    ],
  ])("offered, then %s: ended, and Zalo is never asked", async (_, change, end) => {
    const s = await make("cho_di");
    const { taskId } = await invite(s.w, "LA", s.conversation);
    expect((await poll(s.w, ABLE)).offers).toHaveLength(1);
    await change(s);
    const { granted, settled } = await poll(s.w, { ...ABLE, claims: [taskId] });
    expect([granted, settled]).toEqual([[], [taskId]]);
    expect(await task(s.w, taskId)).toMatchObject(end);
  });

  it("a number taken off while it waits: the service is never offered it", async () => {
    const { w, owner, conversation } = await make("bo_so");
    const { taskId } = await invite(w, "LA", conversation);
    await phones(w, owner, [OTHER_PHONE]);
    expect((await poll(w, ABLE)).offers).toEqual([]);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "number-changed" });
  });

  it("a number taken off after it was let go leaves it alone: it is with Zalo", async () => {
    const { w, owner, conversation } = await make("da_di");
    const { taskId } = await invite(w, "LA", conversation);
    await poll(w, { ...ABLE, claims: [taskId] });
    await phones(w, owner, [OTHER_PHONE]);
    expect(await task(w, taskId)).toMatchObject({ state: "granted" });
  });

  it("placed, then a colleague's lookup says friend: ended without a word, and Zalo is never asked", async () => {
    const s = await make("da_la_ban");
    await unit(s.w, "X", s.owner);
    const { taskId } = await invite(s.w, "LA", s.conversation);
    await look(s.w, "X", s.owner, PHONE, saw("u1", "friend"));
    const { granted, settled } = await poll(s.w, { ...ABLE, claims: [taskId] });
    expect([granted, settled]).toEqual([[], [taskId]]);
    expect(await task(s.w, taskId)).toMatchObject({ state: "not-done", why: null });
  });

  it("placed, then merged into one whose other person was invited yesterday: ended", async () => {
    const s = await make("gop_da_moi");
    const { w, owner, conversation } = s;
    const kept = await contact(w, [OTHER_PHONE]);
    await unit(w, "LA", kept);
    const other = await recognise(w, "LA", kept, OTHER_PHONE, "u2");
    await poll(w, ABLE);
    await invited({ ...s, conversation: other });
    await days(w, 1);
    const { taskId } = await invite(w, "LA", conversation);
    await mergeContacts(w, owner, kept);
    const { granted, settled } = await poll(w, { ...ABLE, claims: [taskId] });
    expect([granted, settled]).toEqual([[], [taskId]]);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: null });
  });

  it("merged while it waits: it goes, on the kept contact", async () => {
    const { w, owner, conversation } = await make("gop");
    const { taskId } = await invite(w, "LA", conversation);
    // The contact kept never owned a unit, so the number that showed the person still says who the owner is. Where both own one, row
    // ZL-3 stops it: tests/db/giao-quyen-tim-moi.db.test.ts, «nor one who never wrote».
    await ownSide(w);
    const kept = await contact(w, [OTHER_PHONE]);
    await doors(w).merge(owner, kept);
    await carryOut(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    expect(await task(w, taskId)).toMatchObject({ contact_id: kept, state: "done" });
  });
});
type Scene = Awaited<ReturnType<typeof make>>;

/** An invitation that went, by LA. */
async function invited(s: Scene): Promise<string> {
  const { taskId } = await invite(s.w, "LA", s.conversation);
  await settle(s.w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
  return taskId;
}
/** An invitation nobody knows the ending of: let go, then sixty seconds of silence. */
async function unclear(s: Scene): Promise<string> {
  const { taskId } = await invite(s.w, "LA", s.conversation);
  await poll(s.w, { ...ABLE, claims: [taskId] });
  await pass(s.w, 61);
  await poll(s.w, ABLE);
  expect(await task(s.w, taskId)).toMatchObject({ state: "unclear" });
  return taskId;
}
const days = async (w: World, n: number) => {
  await pass(w, n * DAY);
  await poll(w, ABLE);
};

describe("khoa 30 ngay", () => {
  it.each([29, 30])("day %i: whoever presses, still asked", async (n) => {
    const s = await make(`ngay_${n}`);
    await unit(s.w, "X", s.owner);
    await invited(s);
    await days(s.w, n);
    for (const who of ["LA", "X"] as const)
      expect(await invite(s.w, who, s.conversation), who).toEqual({ why: "asked" });
  });

  it.each([
    ["none", saw("u1", "none"), {}],
    ["nobody", nobody, {}],
    ["still waiting", saw("u1", "asked"), { why: "asked" }],
    ["friends", saw("u1", "friend"), { why: "friend" }],
  ])("day 31: look first; then Zalo says %s", async (name, says, refused) => {
    const s = await make(`ngay_31_${name.split(" ").at(-1)}`);
    await invited(s);
    await days(s.w, 31);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "look-first" });
    await look(s.w, "LA", s.owner, PHONE, says);
    const again = await invite(s.w, "LA", s.conversation);
    if ("why" in refused) expect(again).toEqual(refused);
    else expect(again).toHaveProperty("taskId");
  });

  it("two people behind one owner: one invited today holds the other", async () => {
    const { w, conversation } = await two("hai_nguoi");
    const { taskId } = await invite(w, "LA", conversation[1]);
    expect(await invite(w, "X", conversation[0])).toEqual({ why: "asked" });
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    expect(await invite(w, "X", conversation[0])).toEqual({ why: "asked" });
  });

  it.each([
    ["the one merged away", [26, null], 26],
    ["the one kept", [null, 26], 26],
    ["both, the kept one later", [31, 5], 5],
    ["both, the merged one later", [5, 31], 5],
  ] as const)(
    "after a merge the kept contact holds the later mark, to the end of its thirty days: %s",
    async (what, [gone, stays], since) => {
      const s = await make(`gop_dau_${what.replaceAll(/\W/g, "_").slice(0, 24)}`);
      const { w, owner, conversation } = s;
      const kept = await contact(w, [OTHER_PHONE]);
      await unit(w, "LA", kept);
      const other = await recognise(w, "LA", kept, OTHER_PHONE, "u2");
      await poll(w, ABLE);
      const marks = [
        [gone, conversation],
        [stays, other],
      ] as const;
      // The older of the two first, then the days between them.
      let passed = Math.max(gone ?? 0, stays ?? 0);
      for (const [ago, one] of [...marks].sort((a, b) => (b[0] ?? 0) - (a[0] ?? 0))) {
        if (ago === null) continue;
        await days(w, passed - ago);
        passed = ago;
        await invited({ ...s, conversation: one });
      }
      await days(w, passed);
      await mergeContacts(w, owner, kept);
      for (const each of [other, conversation])
        expect(await invite(w, "LA", each), "mark lost in merge").toEqual({ why: "asked" });
      await days(w, 30 - since);
      for (const each of [other, conversation])
        expect(await invite(w, "LA", each), "mark lost in merge").toEqual({ why: "asked" });
      await days(w, 1);
      // Only who carries the later mark: the other one may be invited by now, and that invitation would hold them both.
      const marked = marks.find(([ago]) => ago === since)![1];
      expect(await invite(w, "LA", marked), "held past day 30").toEqual({ why: "look-first" });
    },
  );

  it("a second number is added: the mark stays", async () => {
    const s = await make("them_so_hai");
    await invited(s);
    await phones(s.w, s.owner, [PHONE, OTHER_PHONE]);
    await poll(s.w, ABLE);
    expect(await invite(s.w, "LA", s.conversation), "mark lost with a number added").toEqual({
      why: "asked",
    });
  });

  it("the number goes away and comes back, and the same person is found: the mark is back", async () => {
    const s = await make("so_cu_tro_lai");
    const { w, owner, conversation } = s;
    await invited(s);
    await phones(w, owner, [OTHER_PHONE]);
    expect(await invite(w, "LA", conversation), "sent to the old number").toEqual({
      why: "number-changed",
    });
    await phones(w, owner, [PHONE]);
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    expect(await invite(w, "LA", conversation), "mark lost with the number").toEqual({
      why: "asked",
    });
  });
});

/** An owner with two numbers, each a person of their own on Zalo; LA and X both keep a unit of them. */
async function two(suffix: string) {
  const w = await inbox(`ket_ban_${suffix}`);
  worlds.push(w);
  const owner = await contact(w, [PHONE, OTHER_PHONE]);
  await unit(w, "LA", owner);
  await unit(w, "X", owner);
  const conversation = [
    await recognise(w, "LA", owner, PHONE, "u1"),
    await recognise(w, "LA", owner, OTHER_PHONE, "u2"),
  ] as const;
  await poll(w, ABLE);
  return { w, owner, conversation, listing: "" };
}

describe("chua ro", () => {
  it.each([
    ["none", saw("u1", "none")],
    ["unknown", saw("u1", "unknown")],
    ["nobody", nobody],
  ])("look first; a colleague looks and Zalo says %s: it may go again", async (name, says) => {
    const s = await make(`chua_ro_${name}`);
    await unit(s.w, "X", s.owner);
    await unclear(s);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "look-first" });
    await look(s.w, "X", s.owner, PHONE, says);
    expect(await invite(s.w, "LA", s.conversation)).toHaveProperty("taskId");
  });

  it("Zalo says asked: it did go, and finding nobody later does not undo that", async () => {
    const s = await make("chua_ro_da_di");
    await unclear(s);
    await look(s.w, "LA", s.owner, PHONE, saw("u1", "asked"));
    expect((await relationOf(s.w, s.conversation))!["confirmed_at"]).not.toBeNull();
    await look(s.w, "LA", s.owner, PHONE, nobody);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "asked" });
    await days(s.w, 29);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "asked" });
  });

  it("one that never left holds nobody", async () => {
    const s = await make("chua_di");
    const { taskId } = await invite(s.w, "LA", s.conversation);
    await settle(s.w, taskId, { outcome: "not-done", why: "refused", code: 215 });
    expect(await invite(s.w, "LA", s.conversation)).toHaveProperty("taskId");
  });
});

describe("ghi quan he", () => {
  it("the presser's reading writes, once; a colleague's writes nothing", async () => {
    const { w, owner, conversation } = await make("ai_ghi");
    await unit(w, "X", owner);
    const taskId = await look(w, "LA", owner, PHONE, saw("u1", "none"), { read: false });
    expect(await readTask(w, "X", taskId)).toMatchObject({ state: "done" });
    expect(await relationOf(w, conversation)).toBeUndefined();
    await readTask(w, "LA", taskId);
    const row = await relationOf(w, conversation);
    expect(row).toMatchObject({ relation: "none", looked_by: w.id.LA });
    await readTask(w, "LA", taskId);
    expect(await relationOf(w, conversation)).toEqual(row);
  });

  it("an older lookup read late changes nothing", async () => {
    const { w, owner, conversation } = await make("doc_muon");
    const old = await look(w, "LA", owner, PHONE, saw("u1", "none"), { read: false });
    await look(w, "LA", owner, PHONE, saw("u1", "friend"));
    const row = await relationOf(w, conversation);
    await readTask(w, "LA", old);
    expect(await relationOf(w, conversation)).toEqual(row);
  });

  it("finding nobody keeps what was known and only says somebody looked", async () => {
    const { w, owner, conversation } = await make("khong_xoa");
    await look(w, "LA", owner, PHONE, saw("u1", "friend"));
    const before = (await relationOf(w, conversation))!;
    await look(w, "LA", owner, PHONE, nobody);
    const after = (await relationOf(w, conversation))!;
    expect(after, "erased by a miss").toEqual({ ...before, looked_at: after["looked_at"] });
    expect(after["looked_at"]).not.toEqual(before["looked_at"]);
    expect(await relationOf(w, owner)).toBeUndefined();
  });

  const FORGOTTEN = "a friend is forgotten when Zalo does not say";
  it.each([
    ["the inbox", false],
    ["the contacts", true],
  ])(
    "looked up again from %s and Zalo does not say: still a friend, only who looked and when change",
    async (_, card) => {
      const { w, owner, conversation } = await make(`van_la_ban_${card}`);
      await unit(w, "X", owner);
      await look(w, "LA", owner, PHONE, saw("u1", "friend"));
      const before = (await relationOf(w, conversation))!;
      const { taskId } = await lookUp(w, "X", PHONE, { contactId: owner, card });
      await settle(w, taskId, saw("u1", "unknown"));
      await readTask(w, "X", taskId);
      const after = (await relationOf(w, conversation))!;
      const { looked_at, found_at } = after;
      expect(after, FORGOTTEN).toEqual({ ...before, looked_at, found_at, looked_by: w.id.X });
      expect(looked_at).not.toEqual(before["looked_at"]);
      expect(await invite(w, "LA", conversation), FORGOTTEN).toEqual({ why: "friend" });
    },
  );

  it("a friend by the answer to an invitation, then looked up and Zalo does not say: still a friend", async () => {
    const { w, owner, conversation } = await make("ban_do_moi");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "friend" });
    await look(w, "LA", owner, PHONE, saw("u1", "unknown"));
    expect(await relationOf(w, conversation), FORGOTTEN).toMatchObject({ relation: "friend" });
    expect(await invite(w, "LA", conversation), FORGOTTEN).toEqual({ why: "friend" });
  });

  it.each(["none", "asked", "asked-us"] as const)(
    "known as %s, then Zalo does not say: not known any more, as the approved table has it",
    async (was) => {
      const { w, owner, conversation } = await make(`thoi_biet_${was.replace("-", "_")}`);
      await look(w, "LA", owner, PHONE, saw("u1", was));
      await look(w, "LA", owner, PHONE, saw("u1", "unknown"));
      expect(await relationOf(w, conversation), "holds an owner for ever").toMatchObject({
        relation: "unknown",
      });
    },
  );

  it("no longer a friend when Zalo says so", async () => {
    const { w, owner, conversation } = await make("het_ban");
    await look(w, "LA", owner, PHONE, saw("u1", "friend"));
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    expect(await relationOf(w, conversation)).toMatchObject({ relation: "none" });
  });

  it("two people and nobody found: only the one looked at last moves; the other stays unclear", async () => {
    const s = await two("tim_hut");
    const { w, owner, conversation } = s;
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    await look(w, "LA", owner, OTHER_PHONE, saw("u2", "none"));
    await unclear({ ...s, conversation: conversation[0] });
    const [first, second] = [
      await relationOf(w, conversation[0]),
      (await relationOf(w, conversation[1]))!,
    ];
    await look(w, "LA", owner, PHONE, nobody);
    expect(await relationOf(w, conversation[0])).toEqual(first);
    expect((await relationOf(w, conversation[1]))!["looked_at"]).not.toEqual(second["looked_at"]);
    expect(await invite(w, "LA", conversation[0])).toEqual({ why: "look-first" });
    expect(await invite(w, "LA", conversation[1])).toHaveProperty("taskId");
  });

  it("two people, one never looked at: nobody found goes to the other; neither looked at: to none", async () => {
    const { w, owner, conversation } = await two("chua_ai_tim");
    await look(w, "LA", owner, PHONE, nobody);
    expect(await rows(w, "select 1 from messaging_relations")).toEqual([]);
    await look(w, "LA", owner, OTHER_PHONE, saw("u2", "none"));
    await look(w, "LA", owner, PHONE, nobody);
    expect(await rows(w, "select conversation_id from messaging_relations")).toEqual([
      { conversation_id: conversation[1] },
    ]);
  });

  it("nobody known yet: the contact's own row, and it goes quiet once a person is found", async () => {
    const w = await inbox("ket_ban_dong_lien_he");
    worlds.push(w);
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    await poll(w, ABLE);
    await look(w, "LA", owner, PHONE, nobody);
    expect(await relationOf(w, owner)).toMatchObject({ result: "not-found", relation: null });
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    const { id } = await conversationOf(w, "u1");
    expect(await relationOf(w, id)).toMatchObject({ relation: "none" });
  });

  it("a number corrected while looking leaves no row for the old one", async () => {
    const w = await inbox("ket_ban_sua_so");
    worlds.push(w);
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    for (const says of [nobody, saw("u1", "none")]) {
      await phones(w, owner, [PHONE]);
      await poll(w, ABLE);
      const { taskId } = await lookUp(w, "LA", PHONE, { contactId: owner, card: true });
      await poll(w, { ...ABLE, claims: [taskId] });
      await phones(w, owner, [OTHER_PHONE]);
      await poll(w, { ...ABLE, results: [{ taskId, ...says }] });
      await readTask(w, "LA", taskId);
      expect(await rows(w, "select 1 from messaging_relations")).toEqual([]);
    }
  });

  it("a typed number tied to nobody leaves no row, and answers like one of a colleague's owner", async () => {
    const { w, owner: held } = await make("so_go");
    const theirs = await contact(w, [OTHER_PHONE]);
    await unit(w, "X", theirs);
    // u1 is with LA's owner already, so the number of X's owner ties to nobody; u9 is a stranger to the brokerage.
    const answers = [];
    for (const [phone, user] of [
      [OTHER_PHONE, "u1"],
      ["0900000009", "u9"],
    ] as const) {
      const taskId = await look(w, "LA", undefined, phone, saw(user, "none"));
      const view = JSON.parse(JSON.stringify(await readTask(w, "LA", taskId)));
      answers.push({ ...view, at: "", result: { ...view.result, taskId: "", user: "" } });
    }
    expect(answers[0]).toEqual(answers[1]);
    expect(answers[0]).not.toHaveProperty("why");
    expect(await rows(w, "select 1 from messaging_relations")).toEqual([]);
    expect((await conversationOf(w, "u1")).contact_id).toBe(held);
  });

  it.each([
    ["erased", eraseContact],
    ["removed", removeContact],
  ] as const)(
    "the contact is %s while a finished lookup is read, 50 times: no deadlock, no row",
    async (name, end) => {
      const w = await inbox(`ket_ban_dua_${name}`);
      worlds.push(w);
      for (let i = 0; i < 50; i += 1) {
        await w.db.owner.query("delete from messaging_tasks");
        const phone = `09000001${String(i).padStart(2, "0")}`;
        const owner = await contact(w, [phone]);
        await unit(w, "LA", owner);
        const taskId = await look(w, "LA", owner, phone, nobody, { read: false });
        const got = await Promise.allSettled([readTask(w, "LA", taskId), end(w, owner)]);
        expect(
          got.map((g) => g.status),
          `time ${i}`,
        ).toEqual(["fulfilled", "fulfilled"]);
        expect(await relationOf(w, owner), `time ${i}`).toBeUndefined();
      }
    },
  );
});

describe("luu sau khi tim", () => {
  const typed = async (w: World, says: typeof nobody | ReturnType<typeof saw>) => {
    const taskId = await look(w, "LA", undefined, OTHER_PHONE, says);
    const saved = await contact(w, [OTHER_PHONE]);
    await unit(w, "LA", saved);
    return { taskId, saved };
  };
  // Two cases, not one: each makes a database of its own, and one case with two outlasts its minute on a busy machine.
  const ENDS = [
    ["linked", saw("u2", "none"), { relation: "none" }],
    ["missed", nobody, { result: "not-found", relation: null }],
    ["attached", saw("u1", "none"), { result: "attached", relation: "none" }],
  ] as const;
  it.each(ENDS)("%s: at 14 minutes it is tied and noted", async (want, says, row) => {
    const { w } = await make(`luu_${want}`);
    const { taskId, saved } = await typed(w, says);
    await pass(w, 14 * 60);
    expect(await linkFound(w, "LA", taskId, saved)).toBe(want);
    const id = want === "linked" ? (await conversationOf(w, "u2")).id : saved;
    expect(await relationOf(w, id)).toMatchObject(row);
  });
  it.each(ENDS)("%s: at 16 minutes nothing is tied and nothing is noted", async (want, says) => {
    const { w } = await make(`luu_muon_${want}`);
    const { taskId, saved } = await typed(w, says);
    await pass(w, 16 * 60);
    expect(await linkFound(w, "LA", taskId, saved)).toBe("not-found");
    expect(await rows(w, "select 1 from messaging_relations")).toEqual([]);
  });

  it("never to a contact that owns no unit the presser keeps", async () => {
    const { w } = await make("luu_khong_giu");
    const taskId = await look(w, "LA", undefined, OTHER_PHONE, saw("u2", "none"));
    // LA is in charge of this buyer, and keeps no unit of theirs.
    const buyer = await contact(w, [OTHER_PHONE], "A", "LA");
    expect(await linkFound(w, "LA", taskId, buyer)).toBe("not-found");
    await unit(w, "X", buyer);
    expect(await linkFound(w, "LA", taskId, buyer)).toBe("not-found");
    expect(await rows(w, "select 1 from messaging_relations")).toEqual([]);
  });
});

describe("ai doc duoc quan he", () => {
  const read = (w: World, who: Person, company: "A" | "B" = "A", from = "messaging_relations") =>
    outcome(as(w, who, (c) => c.query(`select id from ${from}`), company) as never);

  it("the keeper and a team lead read it, and nobody writes it", async () => {
    const { w, owner } = await make("doc");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    for (const [who, company, n] of [
      ["LA", "A", 1],
      ["X", "A", 0],
      ["BA", "A", 0],
      ["TL", "A", 1],
      ["CA", "A", 0],
      ["Y", "B", 0],
      ["X", "B", 0],
    ] as const) {
      const reads = who === "TL" ? "manager reads zalo" : `${who} in ${company}`;
      expect(await read(w, who, company), reads).toBe(n);
      for (const sql of [
        "insert into messaging_relations (company_id) values (app.current_company_id())",
        "update messaging_relations set relation = 'friend'",
        "delete from messaging_relations",
      ])
        expect(
          await outcome(as(w, who, (c) => c.query(sql), company) as never),
          `${who}: ${sql}`,
        ).toBe("42501");
    }
  });

  it("reading a conversation is not enough: with that rule opened to the company, only the keeper reads the relation", async () => {
    const { w, owner } = await make("mo_luat_cuoc");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    await w.db.owner.query(
      "alter policy conversations_read_by_permission on conversations using ((select app.allowed('viewConversations')) = 'own')",
    );
    expect([await read(w, "X", "A", "conversations"), await read(w, "X")]).toEqual([1, 0]);
    expect([await read(w, "LA", "A", "conversations"), await read(w, "LA")]).toEqual([1, 1]);
  });

  it("the row rule and the door hold each on its own: with one gone, the other still does", async () => {
    const { w, owner, conversation } = await make("tung_lop");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    const X = async () => [
      await read(w, "X"),
      (await invite(w, "X", conversation)).why ?? "placed",
    ];
    expect(await X()).toEqual([0, "not-allowed"]);
    const { rule } = await one<{ rule: string }>(
      w,
      `select pg_get_expr(polqual, polrelid) as rule from pg_policy
        where polname = 'messaging_relations_read_by_permission'`,
    );
    const setRule = (using: string) =>
      w.db.owner.query(
        `alter policy messaging_relations_read_by_permission on messaging_relations using (${using})`,
      );
    await setRule("true");
    expect(await X()).toEqual([1, "not-allowed"]);
    await setRule(rule);
    await rewrite(w, "app.messaging_still_allowed", (f) =>
      f.replace(
        /\$function\$[\s\S]*\$function\$/,
        "$$function$$ begin return true; end $$function$$",
      ),
    );
    expect(await X()).toEqual([0, "placed"]);
  });

  // The sharpest caller from another company: the same person, a list agent who keeps a unit in both, so that nothing but the
  // company stands between them and what they did themselves in A. A team lead may not even ask here.
  it("the same agent signed in to another company, with a unit there too, reaches nothing of the first", async () => {
    const { w, owner, conversation } = await make("hai_san");
    await w.db.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{ListAgent}')",
      [w.B, w.id.LA],
    );
    const theirs = await contact(w, [OTHER_PHONE], "B");
    await unit(w, "LA", theirs, "B");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    // A number typed in A and saved nowhere yet; the owner of B carries the same one.
    const typed = await look(w, "LA", undefined, OTHER_PHONE, saw("u2", "none"));
    await fill(w, 20);
    await fill(w, 100, "find-user");
    await connect(w, HASH, "B");

    expect(await readTask(w, "LA", typed, "B"), "task read from another company").toBeNull();
    expect(
      await linkFound(w, "LA", typed, theirs, "B"),
      "lookup tied to a contact of another company",
    ).toBe("not-found");
    const names = await as(
      w,
      "LA",
      (c) => c.query("select user_id from app.messaging_member_names($1)", [[w.id.LA, w.id.CA]]),
      "B",
    );
    expect(names.rows, "names read from another company").toEqual([{ user_id: w.id.LA }]);
    expect(await state(w, "LA", "B"), "one company fills another's day").toMatchObject({
      room: { "find-user": true, "ask-friend": true },
    });
    expect(
      await place(
        w,
        "LA",
        { kind: "ask-friend", conversationId: conversation, greeting: GREETING },
        "B",
      ),
    ).toEqual({ why: "not-allowed" });
    // The id of a press in A, sent again from B, is a press of B.
    const { request_id: requestId } = await task(w, typed);
    const again = await place(
      w,
      "LA",
      { kind: "find-user", phone: OTHER_PHONE, contactId: theirs, requestId },
      "B",
    );
    expect(again.taskId, "press of another company answered").not.toBe(typed);
    expect(await task(w, again.taskId)).toMatchObject({ company_id: w.B, contact_id: theirs });

    // Control: in A the same person reads the task and the relation, and the day is full.
    expect(await readTask(w, "LA", typed)).toMatchObject({ state: "done" });
    expect(await state(w, "LA")).toMatchObject({
      room: { "find-user": false, "ask-friend": false },
    });
    expect([await read(w, "LA"), await read(w, "LA", "B")]).toEqual([1, 0]);
    // The rule by permission ends at the company as well. Without it, the company rule alone still keeps B out.
    await w.db.owner.query(
      "alter policy messaging_relations_read_by_permission on messaging_relations using (true)",
    );
    expect(await read(w, "LA", "B"), "relation read from another company").toBe(0);
  });

  it("a former list agent still named on the unit reads none", async () => {
    const { w, owner } = await make("thoi_dau_chu");
    await look(w, "LA", owner, PHONE, saw("u1", "none"));
    await w.db.owner.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await read(w, "LA"), "former agent reads zalo").toBe(0);
  });
});

describe("dau con lai", () => {
  it("the task tidied away leaves the mark, and it still holds", async () => {
    const s = await make("mat_viec");
    await invited(s);
    await s.w.db.owner.query("delete from messaging_tasks");
    expect(await relationOf(s.w, s.conversation)).toMatchObject({
      invite_task: null,
      invited_by: s.w.id.LA,
    });
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "asked" });
  });

  it("the brokerage's account changes and comes back: quiet, then it holds again", async () => {
    const s = await make("doi_so_san");
    await invited(s);
    await disconnect(s.w);
    await connect(s.w, HASH_2);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "old-account" });
    await disconnect(s.w);
    await connect(s.w);
    await poll(s.w, ABLE);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "asked" });
  });

  it("a message changes nothing of what is known", async () => {
    const s = await make("co_tin");
    await invited(s);
    const before = await relationOf(s.w, s.conversation);
    await bring(s.w, await message(s.w, "u1", "Chào em"));
    expect(await relationOf(s.w, s.conversation)).toEqual(before);
  });
});

describe("luc bam", () => {
  it("a conversation whose number changed, or of another account, is refused by name", async () => {
    const { w, owner, conversation } = await make("cuoc_cu");
    await phones(w, owner, [OTHER_PHONE]);
    expect(await invite(w, "LA", conversation), "sent to the old number").toEqual({
      why: "number-changed",
    });
    const s = await make("so_san_moi");
    await disconnect(s.w);
    await connect(s.w, HASH_2);
    expect(await invite(s.w, "LA", s.conversation)).toEqual({ why: "old-account" });
  });

  it("a running service that does not know how says so, and that is not «lost»", async () => {
    const { w, conversation } = await make("ban_cu");
    await poll(w);
    const { taskId } = await invite(w, "LA", conversation);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "unsupported" });
    await poll(w, { can: ["send-text"] });
    const found = await lookUp(w, "LA", PHONE);
    expect(await task(w, found.taskId)).toMatchObject({ why: "unsupported" });
    await disconnect(w);
    const off = await invite(w, "LA", conversation);
    expect(await task(w, off.taskId)).toMatchObject({ why: "offline" });
  });
});
