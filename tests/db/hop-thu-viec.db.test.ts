// Row ZL-2 (hop-thu-doc-va-tra-loi, evals E3, E6-E9), migration 072: a task goes to Zalo at most once, and what comes back is
// kept only as long as it may be. One case for each row of part 4 of the protocol (giao-thuc-dich-vu.md); times are moved in
// the database, never waited for.
//   «nhieu nhat mot lan» — offers, grants, runs and what ends a task.
//   «tin toi» — what is stored, what is dropped, who is recognised.
//   «mat ket noi» — the gap the inbox tells of.
//   «ngay va han» — the day's room and what is emptied when.
//   «cung luc» — the same moments on two connections.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { markConversation } from "@/modules/messaging/conversation-store";
import type { ServiceRequest, TaskResult } from "@/modules/messaging/service-protocol";
import { readServiceRequest } from "@/modules/messaging/service-request";

import { dropWorld, type World } from "./bang-quyen-world";
import { without } from "./giao-world";
import {
  accountOf,
  as,
  bring,
  call,
  carryOut,
  channel,
  code,
  connect,
  contact,
  conversationOf,
  disconnect,
  disown,
  entry,
  handOver,
  HASH,
  HASH_2,
  inbox,
  lookUp,
  mergeContacts,
  message,
  one,
  own,
  pass,
  PHONE,
  phones,
  place,
  poll,
  readTask,
  recognise,
  rows,
  RUN,
  RUN_2,
  send,
  SERVICE,
  state,
  talk,
  task,
  unit,
  inboxWorld,
} from "./hop-thu-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(suffix);
  worlds.push(w);
  return w;
}
type Talk = Awaited<ReturnType<typeof talk>>;
const FOUND = { outcome: "done", kind: "find-user", found: true, relation: "none" } as const;
const offered = async (w: World) => (await poll(w)).offers!.map((o) => o.taskId);
const says = (w: World, state: "open" | "dropped" | "expired", sinceMs = 0) =>
  channel(w).then(({ id, generation }) =>
    poll(w, { channels: [{ channelId: id, generation, state, sinceMs }] }),
  );

/**
 * A merge as the door does it (contacts-http.ts, `merge`), in one transaction: `from` leaves and its units close; those that `into`
 * does not own yet open there, and keep the side they had.
 */
async function mergeByDoor(w: World, from: string, into: string, opens: string[]) {
  // The door that adds an owner writes whose unit it is (owners-http.ts); the scenes add one without it.
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query("update listing_owners set side = contact_id where side is null");
  await w.db.owner.query("alter table listing_owners enable trigger user");
  await as(w, "TL", async (c) => {
    const by = w.id.TL;
    await c.query(
      "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
      [from, into, by],
    );
    await c.query(
      "update listing_owners set removed_at = now(), removed_by = $2 where contact_id = $1 and removed_at is null",
      [from, by],
    );
    await c.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       select $1, $2, l, 'Seller', $4 from unnest($3::uuid[]) l`,
      [w.A, into, opens, by],
    );
  });
}

describe("nhieu nhat mot lan", () => {
  it("a message goes offered, granted, done; the row tells who pressed send", async () => {
    const w = await make("tron");
    const { conversation } = await talk(w);
    const { taskId, entryId } = await send(w, "LA", conversation, "Còn anh nhé");
    expect((await poll(w)).offers).toEqual([
      {
        ...(await accountOf(w)),
        taskId,
        kind: "send-text",
        to: "u1",
        text: "Còn anh nhé",
      },
    ]);
    expect(await readTask(w, "LA", taskId)).toEqual({ state: "going" });
    await carryOut(w, taskId, { outcome: "done", kind: "send-text", messageRef: "z1" });
    expect(await entry(w, entryId!)).toMatchObject({
      delivery: "delivered",
      message_ref: "z1",
      author_user_id: w.id.LA,
    });
    const { last_delivered_seq, last_in_seq } = await conversationOf(w, "u1");
    expect(Number(last_delivered_seq)).toBeGreaterThan(Number(last_in_seq));
    expect(await offered(w)).toEqual([]);
  });

  it("the same press twice is one task and one message, and nobody else can take its id", async () => {
    const w = await make("bam_hai_lan");
    const { owner, conversation } = await talk(w);
    await unit(w, "X", owner);
    const requestId = randomUUID();
    const first = await send(w, "LA", conversation, "Chào anh", { requestId });
    expect(await send(w, "LA", conversation, "Chào anh", { requestId })).toEqual(first);
    expect(await send(w, "X", conversation, "Chào anh", { requestId })).toEqual({
      why: "not-allowed",
    });
    expect(await rows(w, "select 1 from conversation_entries where kind = 'out'")).toHaveLength(1);
  });

  it.each(["dropped", "expired", "disconnected", "silent", "not told its account"] as const)(
    "with the connection %s the message ends at once as not sent, and is never offered",
    async (how) => {
      const w = await make(`khong_noi_${how.replaceAll(" ", "_")}`);
      const { conversation } = await talk(w);
      if (how === "disconnected") await disconnect(w);
      else if (how === "silent") await pass(w, 91);
      else if (how === "not told its account") {
        await disconnect(w);
        await connect(w, HASH, "A", { confirm: false });
      } else await says(w, how);
      const { taskId, entryId } = await send(w, "LA", conversation, "Chào anh");
      expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "offline" });
      expect(await entry(w, entryId!)).toMatchObject({ delivery: "not-sent", text: "Chào anh" });
      if (how === "dropped" || how === "silent") await says(w, "open");
      if (how !== "expired" && how !== "disconnected") {
        await poll(w, { accounts: [await accountOf(w)] });
        expect(await offered(w)).toEqual([]);
      }
    },
  );

  it("on the very first connection, before the service names the account, a lookup ends as offline", async () => {
    const w = await inboxWorld("lan_dau");
    worlds.push(w);
    await connect(w, HASH, "A", { confirm: false });
    const { taskId } = await lookUp(w, "LA", PHONE);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "offline" });
  });

  it.each([
    ["offline", [61]],
    ["waited", [31, 30]],
  ] as const)("60 seconds with nobody to take it: not sent (%s)", async (why, steps) => {
    const w = await make(`khong_ai_nhan_${why}`);
    const { conversation } = await talk(w);
    const { taskId, entryId } = await send(w, "LA", conversation, "Chào anh");
    for (const [i, seconds] of steps.entries()) {
      if (i > 0) expect(await offered(w)).toEqual([taskId]);
      await pass(w, seconds);
    }
    expect(await offered(w)).toEqual([]);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why });
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "not-sent", why });
    expect((await poll(w, { claims: [taskId] })).settled).toEqual([taskId]);
  });

  it("the person who asks finds it ended, with the service gone for good", async () => {
    const w = await make("dich_vu_chet");
    const { conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await pass(w, 61);
    expect(await readTask(w, "LA", taskId)).toMatchObject({ state: "not-done", why: "offline" });
  });

  it("another run is never allowed what a run was: nobody knows whether it went", async () => {
    const w = await make("chay_lai");
    const { conversation } = await talk(w);
    const { taskId, entryId } = await send(w, "LA", conversation, "Chào anh");
    expect((await poll(w, { claims: [taskId] })).granted).toHaveLength(1);
    const again = await poll(w, { run: RUN_2, claims: [taskId] });
    expect(again).toMatchObject({ granted: [], settled: [taskId] });
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "unclear" });
  });

  it("the first call of a new run ends what the old one was doing", async () => {
    const w = await make("chay_lai_im");
    const { conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await poll(w, { claims: [taskId] });
    await poll(w, { run: RUN_2 });
    expect((await task(w, taskId)).state).toBe("unclear");
  });

  it("asked again, the time to begin counts from the first grant", async () => {
    const w = await make("han");
    const { conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    expect((await poll(w, { claims: [taskId] })).granted).toEqual([{ taskId, forMs: 20_000 }]);
    await pass(w, 12);
    const { granted } = await poll(w, { claims: [taskId] });
    expect(granted![0]!.forMs).toBeLessThanOrEqual(8_000);
    expect(granted![0]!.forMs).toBeGreaterThan(5_000);
    await pass(w, 9);
    expect(await poll(w, { claims: [taskId] })).toMatchObject({ granted: [], settled: [taskId] });
    expect((await task(w, taskId)).state).toBe("unclear");
  });

  it("no result for 60 seconds is unclear, and a late one of the same run is still taken", async () => {
    const w = await make("ket_qua_muon");
    const { conversation } = await talk(w);
    const { taskId, entryId } = await send(w, "LA", conversation, "Chào anh");
    await poll(w, { claims: [taskId] });
    await pass(w, 61);
    await poll(w);
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "unclear" });
    const results = [{ taskId, outcome: "done", kind: "send-text", messageRef: "z1" } as const];
    await call(w, { run: RUN_2, results });
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "unclear" });
    expect((await poll(w, { results })).settled).toEqual([taskId]);
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "delivered" });
  });

  it("a person no row can hold ends their own lookup, and the results beside it are taken", async () => {
    const w = await make("ma_qua_dai");
    const users = ["u1", "u".repeat(101), "u3"];
    const results: TaskResult[] = [];
    for (const [i, user] of users.entries()) {
      const phone = `090000000${i + 1}`;
      const owner = await contact(w, [phone]);
      await unit(w, "LA", owner);
      const { taskId } = await lookUp(w, "LA", phone, { contactId: owner });
      expect((await poll(w, { claims: [taskId] })).granted).toHaveLength(1);
      // The service was cut off from us: all that ended goes in one report, late.
      await pass(w, 61);
      await poll(w);
      results.push({ taskId, ...FOUND, user });
    }
    const { id, generation } = await channel(w);
    const report = await readServiceRequest(
      new Request("http://127.0.0.1/x", {
        method: "POST",
        body: JSON.stringify({
          instance: SERVICE,
          run: RUN,
          holds: [{ companyId: w.A, generation }],
          channels: [{ channelId: id, generation, state: "open", sinceMs: 0 }],
          attempts: [],
          results,
        }),
      }),
    );
    const { settled } = await call(w, report as Partial<ServiceRequest>);
    expect(settled, "the report would come back").toEqual(results.map((r) => r.taskId));
    const ends = await Promise.all(results.map(({ taskId }) => readTask(w, "LA", taskId)));
    expect(ends.map((end) => [end!["state"], end!["why"]])).toEqual([
      ["done", undefined],
      ["unclear", "unsupported"],
      ["done", undefined],
    ]);
    const found = await rows<{ zalo_user: string }>(
      w,
      "select zalo_user from conversations where contact_id is not null order by zalo_user",
    );
    expect(found.map((c) => c.zalo_user)).toEqual(["u1", "u3"]);
  });

  it("a refusal of Zalo keeps its code; what is unclear never becomes not sent", async () => {
    const w = await make("tu_choi");
    const { conversation } = await talk(w);
    const a = await send(w, "LA", conversation, "một");
    await carryOut(w, a.taskId, { outcome: "not-done", why: "refused", code: 114 });
    expect(await task(w, a.taskId)).toMatchObject({ state: "not-done", why: "refused", code: 114 });
    const b = await send(w, "LA", conversation, "hai");
    await carryOut(w, b.taskId, { outcome: "unclear" });
    expect(await readTask(w, "LA", b.taskId)).toMatchObject({ state: "unclear" });
  });

  it("the right to it is asked again at the grant: a unit handed over in between stops the message", async () => {
    const w = await make("doi_nguoi_giu");
    const { conversation, listing } = await talk(w);
    const mine = await send(w, "LA", conversation, "Chào anh");
    await handOver(w, listing, "X");
    const next = await send(w, "X", conversation, "Em nhận căn này");
    expect(await poll(w, { claims: [mine.taskId] })).toMatchObject({
      granted: [],
      settled: [mine.taskId],
    });
    expect(await task(w, mine.taskId)).toMatchObject({ state: "not-done", why: "not-allowed" });
    expect((await poll(w, { claims: [next.taskId] })).granted).toHaveLength(1);
  });

  // A removed person stays locked (the constraint company_members_removed_locked), so the two marks come together. The
  // unit is still in their name: nothing but the mark stops the message.
  it.each([
    ["locked", "locked_at = now(), locked_by = $2"],
    ["removed", "locked_at = now(), locked_by = $2, removed_at = now(), removed_by = $2"],
  ])("a %s person sends nothing, not even what they had pressed", async (mark, set) => {
    const w = await make(`bi_${mark}`);
    const { conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await w.db.owner.query(`update company_members set ${set} where user_id = $1`, [
      w.id.LA,
      w.id.TL,
    ]);
    const { granted } = await poll(w, { claims: [taskId] });
    expect(granted, `granted though the person is ${mark}`).toEqual([]);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "not-allowed" });
    await expect(send(w, "LA", conversation, "Chào anh")).rejects.toMatchObject({ code: "42501" });
  });

  // Every reason app.messaging_place_task refuses a press for, come true between the press and the grant.
  const REASONS: Record<
    string,
    [change: (w: World, at: Talk) => Promise<unknown>, why: string | null]
  > = {
    "the number was corrected": [
      (w, { owner }) => phones(w, owner, ["0900000003"]),
      "number-changed",
    ],
    "the unit went to someone else": [(w, { listing }) => handOver(w, listing, "X"), "not-allowed"],
    "the owner was taken off the unit": [(w, { owner }) => disown(w, owner), "not-allowed"],
    "the unit was removed": [
      async (w, { listing }) => {
        const done = await as(w, "TL", (c) =>
          c.query(
            "select code from app.remove_listing($1, (select version from listings where id = $1))",
            [listing],
          ),
        );
        expect(done.rows).toEqual([{ code: "ok" }]);
      },
      "not-allowed",
    ],
    "the person is no list agent any more, the unit still in their name": [
      (w) =>
        w.db.owner.query("update company_members set roles = '{BuyerAgent}' where user_id = $1", [
          w.id.LA,
        ]),
      "not-allowed",
    ],
    "the owner was merged into one whose units are not mine": [
      async (w, { owner }) => mergeContacts(w, owner, await contact(w, ["0900000002"])),
      "not-allowed",
    ],
    "the conversation is of the number the brokerage had before": [
      (w, { conversation }) =>
        w.db.owner.query("update conversations set account = $2 where id = $1", [
          conversation,
          HASH_2,
        ]),
      "wrong-account",
    ],
    "nobody wrote in it": [
      (w, { conversation }) =>
        w.db.owner.query("update conversations set last_in_seq = null where id = $1", [
          conversation,
        ]),
      null,
    ],
  };
  it.each(Object.entries(REASONS))(
    "what would refuse the press also stops the grant: %s",
    async (name, [change, why]) => {
      const w = await make(`luc_cho_${Object.keys(REASONS).indexOf(name)}`);
      const at = await talk(w);
      const { taskId, entryId } = await send(w, "LA", at.conversation, "Giá 3 tỷ");
      await change(w, at);
      const { granted, settled } = await poll(w, { claims: [taskId] });
      expect(granted, `granted though ${name}`).toEqual([]);
      expect(settled).toEqual([taskId]);
      expect(await task(w, taskId)).toMatchObject({ state: "not-done", why });
      expect(await entry(w, entryId!)).toMatchObject({ delivery: "not-sent", why });
      expect(await send(w, "LA", at.conversation, "Giá 3 tỷ")).toHaveProperty("why");
    },
  );

  it("a number found again as the same person before the grant lets the message go", async () => {
    const w = await make("tim_lai_kip");
    const { owner, conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await phones(w, owner, ["0900000003"]);
    await recognise(w, "LA", owner, "0900000003", "u1");
    expect((await poll(w, { claims: [taskId] })).granted).toHaveLength(1);
  });

  it("merged with the unit, the message still goes to the person it was written to", async () => {
    const w = await make("gop_kip");
    const { owner, listing, conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    const keep = await contact(w, ["0900000002"]);
    await mergeByDoor(w, owner, keep, [listing]);
    expect((await poll(w)).offers).toMatchObject([{ taskId, to: "u1" }]);
    expect((await poll(w, { claims: [taskId] })).granted).toHaveLength(1);
  });

  // The measure above sees it: were the conversation left behind at the contact that is gone, the same message would stop.
  it("merged with the unit, a conversation that does not follow stops the message", async () => {
    const w = await make("gop_khong_theo");
    await without(
      w,
      "app.messaging_follow_contact()",
      "update public.conversations v set contact_id = new.merged_into",
      "update public.conversations v set contact_id = v.contact_id",
    );
    const { owner, listing, conversation } = await talk(w);
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await mergeByDoor(w, owner, await contact(w, ["0900000002"]), [listing]);
    expect((await poll(w, { claims: [taskId] })).granted).toEqual([]);
  });

  // Row ZL-3 (AC-7): it is not certain any more that who wrote speaks for both.
  it("merged with another owner of the unit, the message waiting stops there", async () => {
    const w = await make("gop_hai_chu");
    const { owner, listing, conversation } = await talk(w);
    const { taskId, entryId } = await send(w, "LA", conversation, "Chào anh");
    const keep = await contact(w, ["0900000002"]);
    await own(w, keep, listing);
    await mergeByDoor(w, owner, keep, []);
    expect(await poll(w, { claims: [taskId] })).toMatchObject({ granted: [], settled: [taskId] });
    expect(await entry(w, entryId!)).toMatchObject({ delivery: "not-sent", why: "locked" });
  });

  it("a lookup of a number that is no longer the owner's never starts", async () => {
    const w = await make("tim_so_cu");
    const { owner } = await talk(w);
    const { taskId } = await lookUp(w, "LA", PHONE, { contactId: owner });
    await phones(w, owner, ["0900000003"]);
    expect(await poll(w, { claims: [taskId] })).toMatchObject({ granted: [], settled: [taskId] });
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why: "number-changed" });
  });

  it("one task of a channel at a time; a person goes before the machine; another service gets none", async () => {
    const w = await make("mot_viec");
    const { conversation } = await talk(w);
    await bring(w, await message(w, "u-la", "Chào sàn"));
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    const profile = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where kind = 'read-profile'",
    );
    expect(await offered(w)).toEqual([taskId, profile.id]);
    expect((await poll(w, { claims: [taskId, profile.id] })).granted).toHaveLength(1);
    const other = await poll(w, { instance: randomUUID(), claims: [profile.id] });
    expect(other).toMatchObject({ offers: [], granted: [] });
  });

  it("is refused where the owner never wrote, on another account, and for a kind no person asks", async () => {
    const w = await make("khong_cho_gui");
    const { conversation } = await talk(w);
    const silent = await contact(w, ["0900000002"]);
    await unit(w, "LA", silent);
    const never = await recognise(w, "LA", silent, "0900000002", "u2");
    expect(await send(w, "LA", never, "Chào anh")).toEqual({ why: "never-wrote" });
    await disconnect(w);
    await connect(w, HASH_2);
    expect(await send(w, "LA", conversation, "Chào anh")).toEqual({ why: "old-account" });
    await expect(place(w, "LA", { kind: "read-profile" })).rejects.toMatchObject({ code: "22023" });
    expect(await lookUp(w, "CA", "0900000009")).toEqual({ why: "not-allowed" });
    expect(await rows(w, "select 1 from conversation_entries where kind = 'out'")).toEqual([]);
  });
});

describe("tin toi", () => {
  it("is stored once, in the order it came, with the time it was written", async () => {
    const w = await make("tin");
    const { conversation } = await talk(w);
    const a = await message(w, "u1", "một", { agoMs: 1_000 });
    const b = await message(w, "u1", "hai", { agoMs: 0 });
    await w.db.owner.query(
      "update messaging_channels set account_since = now() - interval '1 day'",
    );
    expect((await bring(w, b, a)).received).toEqual([b.messageRef, a.messageRef]);
    expect((await bring(w, a, b)).received).toEqual([a.messageRef, b.messageRef]);
    expect(
      await rows(
        w,
        `select text, wrote_at < arrived_at as before from conversation_entries
          where conversation_id = $1 order by seq offset 1`,
        [conversation],
      ),
    ).toEqual([
      { text: "hai", before: false },
      { text: "một", before: true },
    ]);
  });

  it("a conversation began when its first message was written, or when the person was found", async () => {
    const w = await make("bat_dau");
    const began = async (user: string) =>
      (
        await rows<{ ago: number }>(
          w,
          "select round(extract(epoch from now() - started_at) / 60)::int as ago from conversations where zalo_user = $1",
          [user],
        )
      )[0]?.ago;
    await pass(w, 7_200);
    await poll(w);
    // Written 10 minutes ago and brought only now; then a newer one, then an older one that was missed.
    await bring(w, await message(w, "u-tin", "một", { agoMs: 600_000 }));
    expect(await began("u-tin")).toBe(10);
    await bring(w, await message(w, "u-tin", "hai", { agoMs: 0 }));
    expect(await began("u-tin")).toBe(10);
    await bring(w, await message(w, "u-tin", "cũ hơn", { agoMs: 1_800_000 }));
    expect(await began("u-tin")).toBe(30);
    // Found by a lookup: now, until a message written before it comes.
    await w.db.owner.query(
      "select app.messaging_attach(c.id, c.account, 'u-tim', $1) from messaging_channels c where c.company_id = $2",
      [randomUUID(), w.A],
    );
    expect(await began("u-tim")).toBe(0);
    await bring(w, await message(w, "u-tim", "trước lần tìm", { agoMs: 300_000 }));
    expect(await began("u-tim")).toBe(5);
  });

  it("one the database refuses becomes unreadable where the sender is known, and spoils no other", async () => {
    const w = await make("tin_hong");
    await talk(w);
    const long = await message(w, "u1", "a".repeat(10_001));
    const stranger = await message(w, "u-la", "a".repeat(10_001));
    const none = { messageRef: "chi-co-ma" } as never;
    const good = await message(w, "u1", "tốt");
    const { received } = await bring(w, long, stranger, none, good);
    expect(received).toEqual([long.messageRef, stranger.messageRef, "chi-co-ma", good.messageRef]);
    expect(
      await rows(w, "select body, text from conversation_entries order by seq offset 1"),
    ).toEqual([
      { body: "unreadable", text: null },
      { body: "text", text: "tốt" },
    ]);
  });

  it("of an account not told yet waits at the service; of another account is dropped", async () => {
    const w = await make("tin_tai_khoan");
    await disconnect(w);
    await connect(w, HASH, "A", { confirm: false });
    const m = await message(w, "u1", "Alo");
    expect((await bring(w, m)).received).toEqual([]);
    await poll(w, { accounts: [await accountOf(w)] });
    const other = await message(w, "u1", "số khác", { account: HASH_2 });
    expect((await bring(w, m, other)).received).toEqual([m.messageRef, other.messageRef]);
    expect(await rows(w, "select text from conversation_entries")).toEqual([{ text: "Alo" }]);
  });

  it("signing in again with the same number keeps what was written meanwhile; another number starts anew", async () => {
    const w = await make("dang_nhap_lai");
    await talk(w);
    await pass(w, 600);
    await disconnect(w);
    await pass(w, 600);
    await connect(w);
    await bring(w, await message(w, "u1", "lúc mất", { agoMs: 300_000 }));
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(2);
    await disconnect(w);
    await pass(w, 600);
    await connect(w, HASH_2);
    await bring(
      w,
      await message(w, "u1", "lúc mất", { agoMs: 300_000, account: HASH_2 }),
      await message(w, "u1", "mới", { account: HASH_2 }),
    );
    expect(await rows(w, "select text from conversation_entries order by seq offset 2")).toEqual([
      { text: "mới" },
    ]);
  });

  it("a stranger is recognised when their number is one owner's, never when it is two contacts'", async () => {
    const w = await make("nhan_ra");
    const profile = async (user: string, phone: string) => {
      await bring(w, await message(w, user, "Chào sàn"));
      const { id } = await one<{ id: string }>(
        w,
        "select id from messaging_tasks where kind = 'read-profile' and zalo_user = $1",
        [user],
      );
      await carryOut(w, id, { outcome: "done", kind: "read-profile", phone });
      return (await conversationOf(w, user)).contact_id;
    };
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    expect(await profile("u1", PHONE)).toBe(owner);
    // Someone we know who owns nothing, and a number nobody has.
    await contact(w, ["0900000004"]);
    expect(await profile("u2", "0900000004")).toBeNull();
    expect(await profile("u3", "0900000005")).toBeNull();
    // The number is one contact's first and another's second.
    const a = await contact(w, ["0900000006"]);
    const b = await contact(w, ["0900000007", "0900000006"]);
    await unit(w, "LA", a);
    await unit(w, "LA", b);
    expect(await profile("u4", "0900000006")).toBeNull();
    // The press at one of the two is the choice.
    await recognise(w, "LA", b, "0900000006", "u4");
    expect((await conversationOf(w, "u4")).contact_id).toBe(b);
    // The number is written nowhere.
    expect(
      await rows(
        w,
        "select 1 from messaging_tasks where kind = 'read-profile' and phone is not null",
      ),
    ).toEqual([]);
  });

  it("someone recognised as one owner is not moved to another by a lookup", async () => {
    const w = await make("da_gan");
    const { owner } = await talk(w);
    const other = await contact(w, ["0900000002"]);
    await unit(w, "LA", other);
    const { taskId } = await lookUp(w, "LA", "0900000002", { contactId: other });
    await carryOut(w, taskId, { ...FOUND, user: "u1" });
    expect(await task(w, taskId)).toMatchObject({ state: "done", why: "attached" });
    expect((await conversationOf(w, "u1")).contact_id).toBe(owner);
  });

  it("a found number is linked to the contact saved after it: one's own lookup, that very number, 15 minutes", async () => {
    const w = await make("luu_sau");
    const link = async (who: "LA" | "X", taskId: string, contactId: string) =>
      (
        (await as(w, who, (c) =>
          c.query("select app.messaging_link_found($1, $2) as r", [taskId, contactId]),
        )) as { rows: { r: string }[] }
      ).rows[0]!.r;
    const { taskId } = await lookUp(w, "LA", PHONE, { card: true });
    await carryOut(w, taskId, { ...FOUND, user: "u1", name: "[Tên]" });
    expect(await rows(w, "select 1 from conversations")).toEqual([]);
    const owner = await contact(w, [PHONE]);
    const wrong = await contact(w, ["0900000002"]);
    await unit(w, "LA", owner);
    await unit(w, "LA", wrong);
    await unit(w, "X", owner);
    expect(await link("X", taskId, owner)).toBe("not-found");
    expect(await link("LA", taskId, wrong)).toBe("not-found");
    await pass(w, 14 * 60);
    expect(await link("LA", taskId, owner)).toBe("linked");
    expect((await conversationOf(w, "u1")).contact_id).toBe(owner);
    await pass(w, 61);
    expect(await link("LA", taskId, owner)).toBe("not-found");
  });
});

describe("mat ket noi", () => {
  const gap = async (w: World) => {
    const { gap_from, gap_to } = await channel(w);
    return gap_from ? Math.round((+(gap_to as Date) - +(gap_from as Date)) / 1000) : null;
  };
  it.each([
    ["the service was gone", 100, 100],
    ["the service was gone for less than a minute", 59, null],
  ] as const)("%s", async (_, seconds, want) => {
    const w = await make(`dut_dich_vu_${seconds}`);
    await poll(w);
    await pass(w, seconds);
    await poll(w);
    expect(await gap(w)).toBe(want);
  });

  it.each([
    [90, 90],
    [59, null],
    [5, null],
  ] as const)("Zalo dropped the connection for %s seconds", async (seconds, want) => {
    const w = await make(`dut_zalo_${seconds}`);
    await poll(w);
    await says(w, "dropped");
    for (let left: number = seconds; left > 0; left -= 45) {
      await pass(w, Math.min(left, 45));
      if (left > 45) await says(w, "dropped", (seconds - left + 45) * 1000);
    }
    await says(w, "open");
    expect(await gap(w)).toBe(want);
  });

  it("a connection that stayed open while the service could not reach us has no gap", async () => {
    const w = await make("van_mo");
    await poll(w);
    await pass(w, 300);
    await says(w, "open", 400_000);
    expect(await gap(w)).toBeNull();
  });

  it("an expired session scanned again: from its end to the scan, on the same number only", async () => {
    const w = await make("het_phien");
    await poll(w);
    await says(w, "expired");
    await pass(w, 600);
    await connect(w);
    expect(await gap(w)).toBe(600);
    // A short one does not take its place, and a day later it is told no more.
    await says(w, "dropped");
    await pass(w, 70);
    await says(w, "open");
    expect(await gap(w)).toBe(600);
    expect(await state(w, "LA")).toHaveProperty("gap");
    await pass(w, 86_400);
    await poll(w);
    const later = await gap(w);
    expect(later).toBeGreaterThan(80_000); // the day itself was silent
    await disconnect(w);
    await pass(w, 600);
    await connect(w, HASH_2);
    expect(await gap(w)).toBeNull();
  });

  it("what a list agent is told: how it is and since when, whom to ask, no account name", async () => {
    const w = await make("trang_thai");
    expect(await state(w, "LA")).toEqual({
      state: "connected",
      account: HASH,
      held: false,
      room: { "find-user": true, "ask-friend": true },
      // Row ZL-8a: the buyers' share of the day; the door passes it on only to whoever may look a buyer up.
      buyerRoom: { "find-user": true, "ask-friend": true },
    });
    // Rows ZL-3 and ZL-8a: whoever reads conversations is told how the connection is.
    for (const who of ["TL", "CA", "BA"] as const)
      expect(await state(w, who)).toMatchObject({ state: "connected" });
    await bring(w, await message(w, "u-la", "Chào sàn"));
    expect(await state(w, "LA")).toMatchObject({ held: true });
    await pass(w, 91);
    expect(await state(w, "LA")).toMatchObject({ state: "lost", held: false });
    await disconnect(w);
    const off = await state(w, "LA");
    expect(off).toMatchObject({ state: "not-connected", admins: ["[Tên]"] });
    expect(JSON.stringify(off)).not.toContain("Zalo");
  });
});

describe("ngay va han", () => {
  const fill = (w: World, n: number, company: "A" | "B" = "A") =>
    w.db.owner.query(
      `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
       select $1, c.id, 'x', 'find-user', $2, gen_random_uuid(), 'done', now()
         from messaging_channels c, generate_series(1, $3) where c.company_id = $1`,
      [w[company], w.id.LA, n],
    );
  const count = async (w: World) => (await rows(w, "select 1 from messaging_tasks")).length;

  it("the 101st lookup of the day is refused and writes nothing; the next day has room", async () => {
    const w = await make("tran");
    await fill(w, 99);
    const { taskId } = await lookUp(w, "LA", PHONE);
    expect(taskId).toBeDefined();
    expect(await lookUp(w, "X", PHONE)).toEqual({ why: "day-full" });
    expect(await count(w)).toBe(100);
    expect(await state(w, "LA")).toMatchObject({
      room: { "find-user": false, "ask-friend": true },
    });
    await connect(w, HASH, "B");
    expect(
      await one(w, "select app.messaging_day_has_room($1, 'find-user') as room", [w.B]),
    ).toEqual({ room: true });
    await w.db.owner.query("update messaging_tasks set placed_at = placed_at - interval '1 day'");
    expect(await lookUp(w, "X", PHONE)).toHaveProperty("taskId");
  });

  it("a lookup that never reached Zalo gives its place back; one Zalo refused does not", async () => {
    const w = await make("tra_luot");
    await fill(w, 99);
    await says(w, "dropped");
    expect(await task(w, (await lookUp(w, "LA", PHONE)).taskId)).toMatchObject({ why: "offline" });
    await says(w, "open");
    const { taskId } = await lookUp(w, "LA", PHONE);
    await carryOut(w, taskId, { outcome: "not-done", why: "refused", code: 1 });
    expect(await lookUp(w, "LA", PHONE)).toEqual({ why: "day-full" });
  });

  it("two people on the last place: one of them", async () => {
    const w = await make("luot_cuoi");
    await fill(w, 99);
    const got = await Promise.all([lookUp(w, "LA", PHONE), lookUp(w, "X", PHONE)]);
    expect(got.filter((g) => g.why === "day-full")).toHaveLength(1);
    expect(await count(w)).toBe(100);
  });

  it("name and picture are there for 2 minutes, number and user for 15, and only for who asked", async () => {
    const w = await make("han_doc");
    const owner = await contact(w, [PHONE]);
    await unit(w, "LA", owner);
    await unit(w, "X", owner);
    const { taskId } = await lookUp(w, "LA", PHONE, { contactId: owner, card: true });
    const avatarUrl = "https://example.test/a.jpg";
    await carryOut(w, taskId, { ...FOUND, user: "u1", name: "[Tên] Zalo", avatarUrl });
    const result = async () =>
      (await readTask(w, "LA", taskId))!["result"] as Record<string, unknown>;
    expect(await result()).toMatchObject({ user: "u1", name: "[Tên] Zalo", avatarUrl });
    // One who may see the number learns that it ended, one who may not learns nothing.
    expect(Object.keys((await readTask(w, "X", taskId))!).sort()).toEqual(["at", "state"]);
    expect(await readTask(w, "BA", taskId)).toBeNull();
    expect(await readTask(w, "X", taskId, "B")).toBeNull();
    await pass(w, 121);
    expect(await result()).not.toHaveProperty("name");
    expect(await result()).toMatchObject({ user: "u1" });
    await poll(w);
    expect(await task(w, taskId)).toMatchObject({
      found_name: null,
      found_avatar: null,
      phone: PHONE,
    });
    await pass(w, 780);
    expect(await result()).not.toHaveProperty("user");
    await poll(w);
    expect(await task(w, taskId)).toMatchObject({ phone: null, zalo_user: null, state: "done" });
  });

  it("the words of someone nobody recognises are kept 30 days, an owner's stay", async () => {
    const w = await make("ba_muoi_ngay");
    await talk(w);
    await bring(w, await message(w, "u-la", "Chào sàn"));
    const strangers = () => rows(w, "select 1 from conversations where contact_id is null");
    await pass(w, 29 * 86_400);
    await poll(w);
    expect(await strangers()).toHaveLength(1);
    await pass(w, 2 * 86_400);
    await poll(w);
    expect(await strangers()).toEqual([]);
    expect(await rows(w, "select text from conversation_entries")).toEqual([
      { text: "Căn này còn không?" },
    ]);
  });

  it("what a stranger wrote more than 30 days ago does not come back with a catch-up", async () => {
    const w = await make("khong_ve_lai");
    await talk(w);
    const old = await message(w, "u-la", "tin cũ", { agoMs: 31 * 86_400_000 });
    await pass(w, 40 * 86_400);
    expect((await bring(w, old)).received).toEqual([old.messageRef]);
    expect(await rows(w, "select 1 from conversations where zalo_user = 'u-la'")).toEqual([]);
    await bring(w, await message(w, "u1", "tin cũ", { agoMs: 31 * 86_400_000 }));
    expect(await rows(w, "select 1 from conversation_entries")).toHaveLength(2);
  });

  it("nothing a service without the channel or a person of another company does touches a row", async () => {
    const w = await make("san_khac");
    const { conversation } = await talk(w);
    await connect(w, HASH, "B");
    const { taskId } = await send(w, "LA", conversation, "Chào anh");
    await bring(w, await message(w, "u-la", "Chào sàn"));
    await pass(w, 31 * 86_400);
    const all = async () =>
      JSON.stringify([
        await rows(w, "select * from messaging_channels where company_id = $1", [w.A]),
        await rows(w, "select * from conversations order by id"),
        await rows(w, "select * from conversation_entries order by id"),
        await rows(w, "select * from messaging_tasks order by id"),
      ]);
    const before = await all();
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent}' where company_id = $1",
      [w.B],
    );
    expect(await state(w, "Y", "B")).toMatchObject({ held: false });
    expect(await readTask(w, "Y", taskId, "B")).toBeNull();
    expect(await all()).toBe(before);
    // The other instance: what it says of the channel is not heard, though every call tidies.
    await poll(w);
    const tidied = await all();
    await call(w, {
      instance: randomUUID(),
      run: RUN_2,
      can: ["send-text"],
      channels: [{ ...(await accountOf(w)), state: "expired", sinceMs: 0 }] as never,
      accounts: [await accountOf(w, HASH_2)],
      messages: [await message(w, "u1", "giả")],
      results: [{ taskId, outcome: "done", kind: "send-text", messageRef: "z" }],
    });
    expect(await all()).toBe(tidied);
  });
});

describe("cung luc", () => {
  it("two calls at once give one grant", async () => {
    const w = await make("cho_cung_luc");
    const { conversation } = await talk(w);
    for (let i = 0; i < 10; i += 1) {
      const a = await send(w, "LA", conversation, "một");
      const b = await send(w, "LA", conversation, "hai");
      const got = await Promise.all([
        poll(w, { claims: [a.taskId] }),
        poll(w, { claims: [b.taskId] }),
      ]);
      const granted = got.flatMap((g) => g.granted!);
      expect(granted).toHaveLength(1);
      const same = await Promise.all([
        poll(w, { claims: [granted[0]!.taskId] }),
        poll(w, { run: RUN_2, claims: [granted[0]!.taskId] }),
      ]);
      expect(same[1]!.granted).toEqual([]);
      await w.db.owner.query("delete from messaging_tasks");
    }
  });

  it("«Xong» against an arriving message never closes over words nobody saw, 50 times", async () => {
    const w = await make("xong_cung_luc");
    const { conversation } = await talk(w);
    for (let i = 0; i < 50; i += 1) {
      const { last_in_seq: saw } = await conversationOf(w, "u1");
      const next = await message(w, "u1", `tin ${i}`);
      await Promise.all([
        as(w, "LA", (c) =>
          markConversation(c, conversation, { status: "done", seenSeq: Number(saw) }),
        ),
        bring(w, next),
      ]);
      expect((await conversationOf(w, "u1"))["status"], `reply hidden in done, time ${i}`).toBe(
        "open",
      );
    }
  });

  const END = {
    erase: async (w: World, id: string) => {
      const { version } = await one<{ version: number }>(
        w,
        "select version from contacts where id = $1",
        [id],
      );
      await as(w, "TL", (c) =>
        c.query("select * from app.erase_contact($1, $2, current_date - 1)", [id, version]),
      );
    },
    merge: async (w: World, id: string, into: string) => {
      await as(w, "TL", (c) =>
        c.query(
          "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1",
          [id, into, w.id.TL],
        ),
      );
    },
  };
  it.each(
    (["erase", "merge"] as const).flatMap((end) =>
      (["a lookup result", "a stored message", "a placed task"] as const).map(
        (what) => [end, what] as const,
      ),
    ),
  )("%s against %s, 50 times: no deadlock, no row left behind", async (end, what) => {
    const w = await make(`${end}_${what.split(" ").at(-1)}`);
    const keep = await contact(w, ["0900000999"]);
    await unit(w, "LA", keep);
    for (let i = 0; i < 50; i += 1) {
      const phone = `09000001${String(i).padStart(2, "0")}`;
      const user = `u${i}`;
      const owner = await contact(w, [phone]);
      await unit(w, "LA", owner);
      await w.db.owner.query("delete from messaging_tasks");
      let act: () => Promise<unknown>;
      if (what === "a lookup result") {
        const { taskId } = await lookUp(w, "LA", phone, { contactId: owner });
        await poll(w, { claims: [taskId] });
        act = () => poll(w, { results: [{ taskId, ...FOUND, user }] });
      } else {
        await w.db.owner.query(
          `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
           select company_id, id, account, $1, $2 from messaging_channels`,
          [user, owner],
        );
        await bring(w, await message(w, user, "Alo"));
        const { id } = await conversationOf(w, user);
        const next = await message(w, user, "Alo?");
        act =
          what === "a stored message" ? () => bring(w, next) : () => send(w, "LA", id, "Chào anh");
      }
      const got = await Promise.allSettled([act(), END[end](w, owner, keep)]);
      expect(
        got.map((g) => (g.status === "rejected" ? code(g.reason) : "ok")),
        `lần ${i}`,
      ).toEqual(["ok", "ok"]);
      const pointing = await rows(
        w,
        `select 1 from conversations where contact_id = $1
         union all select 1 from messaging_tasks where contact_id = $1`,
        [owner],
      );
      expect(pointing, `lần ${i}`).toEqual([]);
    }
    if (end === "erase") {
      // A message stored after the erase is a stranger's; nothing else of these people is left.
      expect(await rows(w, "select 1 from conversations where contact_id is not null")).toEqual([]);
    }
  });
});
