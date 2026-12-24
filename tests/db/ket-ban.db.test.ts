// Row ZL-4 (so-co-zalo-va-ket-ban, evals E3, E4, E8), migration 073: one press sends one owner one friend invitation.
// Written before the migration. These are the cases that need no mark of who was invited; the thirty days, what a lookup
// taught and the conversation that moves come with that table.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  as,
  CAN,
  carryOut,
  connect,
  contact,
  disconnect,
  handOver,
  HASH_2,
  inbox,
  lookUp,
  mergeContacts,
  one,
  phones,
  place,
  poll,
  readTask,
  recognise,
  rows,
  state,
  task,
  unit,
} from "./hop-thu-world";

const PHONE = "0900000001";
const OTHER_PHONE = "0900000002";
const GREETING = "Chào anh/chị, em bên [Sàn A].";
const ABLE = { can: [...CAN, "ask-friend" as const] };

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
const invite = (w: World, who: Person, conversationId: string, more: object = {}) =>
  place(w, who, { kind: "ask-friend", conversationId, greeting: GREETING, ...more });
const invitations = (w: World) =>
  rows(w, "select 1 from messaging_tasks where kind = 'ask-friend'");
/** Invitations of the day that went to other owners. */
const fill = (w: World, n: number) =>
  w.db.owner.query(
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
     select $1, c.id, 'x', 'ask-friend', $2, gen_random_uuid(), 'done', now()
       from messaging_channels c, generate_series(1, $3) where c.company_id = $1`,
    [w.A, w.id.LA, n],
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
    expect(await invitations(w)).toHaveLength(1);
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
  it("only who keeps a unit of that owner", async () => {
    const { w, conversation } = await make("quyen");
    for (const who of ["X", "BA", "TL", "CA"] as const)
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
    expect(await names("Y", "B")).toEqual([]);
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

  it("merged while it waits: it goes, on the kept contact", async () => {
    const { w, owner, conversation } = await make("gop");
    const { taskId } = await invite(w, "LA", conversation);
    const kept = await contact(w, [OTHER_PHONE]);
    await unit(w, "LA", kept);
    await mergeContacts(w, owner, kept);
    await carryOut(w, taskId, { outcome: "done", kind: "ask-friend", now: "asked" });
    expect(await task(w, taskId)).toMatchObject({ contact_id: kept, state: "done" });
  });
});
type Scene = Awaited<ReturnType<typeof make>>;

describe("luc bam", () => {
  it("a conversation whose number changed, or of another account, is refused by name", async () => {
    const { w, owner, conversation } = await make("cuoc_cu");
    await phones(w, owner, [OTHER_PHONE]);
    expect(await invite(w, "LA", conversation)).toEqual({ why: "number-changed" });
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
