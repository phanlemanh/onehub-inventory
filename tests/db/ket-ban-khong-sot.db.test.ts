// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8, eval E8), migration 073: what a number and a lookup leave behind. The tables are
// found in the catalogue, so one added later is scanned too, and what 073 added is on a list written beforehand.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { dropWorld, type World } from "./bang-quyen-world";
import { stranger, without } from "./giao-world";
import {
  contact,
  conversationOf,
  eraseContact,
  inbox,
  look,
  lookUp,
  one,
  phones,
  poll,
  pass,
  readTask,
  rows,
  saw,
  settle,
  talk,
  unit,
} from "./hop-thu-world";

const ONE = "0900000001";
const TWO = "0900000002";
const LATER = 16 * 60;

let w: World | undefined;
afterEach(async () => {
  if (w) await dropWorld(w);
  w = undefined;
});

/** The tables of the connection and of the inbox, as the database lists them. */
const tablesOf = async (w: World) =>
  (
    await rows<{ t: string }>(
      w,
      `select table_name::text as t from information_schema.tables
        where table_schema = 'public' and (table_name like 'messaging%' or table_name like 'conversation%') order by 1`,
    )
  ).map((r) => r.t);
/** The tables where a row holds these words, whatever the column. */
async function holding(w: World, words: string): Promise<string[]> {
  const found: string[] = [];
  for (const table of await tablesOf(w))
    if ((await rows(w, `select 1 from ${table} t where t::text like '%' || $1 || '%'`, [words]))[0])
      found.push(table);
  return found;
}

describe("con lai gi sau 16 phut", () => {
  it("a number taken off an owner who has a conversation: nowhere, while the conversation stays", async () => {
    w = await inbox("bo_so");
    const e = await contact(w, [ONE, TWO]);
    await unit(w, "LA", e);
    await look(w, "LA", e, ONE, saw("u1", "none"));
    expect(await holding(w, ONE.slice(1)), "nothing held it: the scan proves nothing").toContain(
      "messaging_tasks",
    );
    await phones(w, e, [TWO]);
    await pass(w, LATER);
    await poll(w);
    expect(await holding(w, ONE.slice(1))).toEqual([]);
    expect((await conversationOf(w, "u1")).contact_id).toBe(e);
  });

  it("a typed number nobody saved: neither the number nor the person", async () => {
    w = await inbox("khong_luu");
    const listing = await unit(w, "LA", await contact(w, [TWO]));
    const { taskId } = await lookUp(w, "LA", ONE, { listingId: listing, card: true });
    await settle(w, taskId, saw("nguoi-la", "none"));
    await readTask(w, "LA", taskId);
    expect(await holding(w, ONE.slice(1))).toContain("messaging_tasks");
    expect(await holding(w, "nguoi-la")).not.toEqual([]);
    await pass(w, LATER);
    await poll(w);
    expect(await holding(w, ONE.slice(1))).toEqual([]);
    expect(await holding(w, "nguoi-la")).toEqual([]);
  });

  // Row ZL-3: `claimed_phone` is the one column of a conversation that holds a number, of what somebody unknown said of themselves.
  // It goes with the erasure of the contact who has that number, though the conversation is somebody else's and stays.
  describe.each([
    ["as the rule is", false],
    ["without the rule of migration 076", true],
  ])("a number somebody unknown said is theirs, its contact erased, %s", (_what, broken) => {
    it(broken ? "is still there: the scan sees it" : "is nowhere", async () => {
      w = await inbox(broken ? "khai_pha" : "khai");
      if (broken)
        await without(
          w,
          "app.messaging_follow_contact()",
          "update public.conversations v set claimed_phone = null, claimed_result = null",
          "update public.conversations v set claimed_phone = v.claimed_phone",
        );
      const e = await contact(w, [ONE]);
      const talking = await stranger(w, "nguoi-la");
      await w.db.owner.query("update conversations set claimed_phone = $2 where id = $1", [
        talking,
        ONE,
      ]);
      expect(await holding(w, ONE.slice(1))).toEqual(["conversations"]);
      await eraseContact(w, e);
      expect(await holding(w, ONE.slice(1))).toEqual(broken ? ["conversations"] : []);
      expect((await conversationOf(w, "nguoi-la")).id).toBe(talking);
    });
  });
});

describe("cot them boi 073", () => {
  it("the inbox's tables gain the columns written here; two hold a number, of a lookup and of what somebody unknown said", async () => {
    w = await inbox("cot_073");
    await talk(w);
    const { type } = await one<{ type: string }>(
      w,
      `select format_type(atttypid, atttypmod) as type from pg_attribute
        where attrelid = 'public.conversations'::regclass and attname = 'earlier_contact_ids'`,
    );
    expect(type).toBe("uuid[]");
    const columns = await rows<{ c: string }>(
      w,
      `select table_name || '.' || column_name as c from information_schema.columns
        where table_schema = 'public' and table_name like 'conversation%' order by 1`,
    );
    // Those of 072, read from its two tables, the one 073 adds, those of row ZL-3 (074 to 077), the unit of a question of row
    // ZL-5 (078), the card and the photos of row ZL-7 (081), whose side a line is on (row ZL-8a, 082), and the units a buyer is
    // sent (row ZL-8, 086), listed here so that none comes in unseen.
    expect(columns.map((r) => r.c)).toEqual([
      "conversation_cards.company_id",
      "conversation_cards.entry_id",
      "conversation_cards.entry_kind",
      "conversation_cards.for_buyer",
      "conversation_cards.listing_id",
      "conversation_cards.mark",
      "conversation_cards.moved",
      "conversation_cards.position",
      "conversation_cards.text",
      "conversation_entries.about_name",
      "conversation_entries.about_user_id",
      "conversation_entries.arrived_at",
      "conversation_entries.author_name",
      "conversation_entries.author_user_id",
      "conversation_entries.body",
      "conversation_entries.caption",
      "conversation_entries.company_id",
      "conversation_entries.conversation_id",
      "conversation_entries.cut",
      "conversation_entries.delivery",
      "conversation_entries.id",
      "conversation_entries.kind",
      "conversation_entries.listing_id",
      "conversation_entries.message_ref",
      "conversation_entries.number_id",
      "conversation_entries.owner_contact_id",
      "conversation_entries.photo_index",
      "conversation_entries.photo_key",
      "conversation_entries.photo_set",
      "conversation_entries.picture_gone_at",
      "conversation_entries.picture_large",
      "conversation_entries.picture_small",
      "conversation_entries.request_id",
      "conversation_entries.seq",
      "conversation_entries.side_set_at",
      "conversation_entries.side_set_by",
      "conversation_entries.text",
      "conversation_entries.told_apart",
      "conversation_entries.transaction_side",
      "conversation_entries.why",
      "conversation_entries.wrote_at",
      "conversation_photos.added_at",
      "conversation_photos.added_by",
      "conversation_photos.company_id",
      "conversation_photos.entry_id",
      "conversation_photos.entry_kind",
      "conversation_photos.id",
      "conversation_photos.photo_id",
      "conversation_sides.company_id",
      "conversation_sides.conversation_id",
      "conversation_sides.last_delivered_seq",
      "conversation_sides.last_entry_at",
      "conversation_sides.last_in_seq",
      "conversation_sides.status",
      "conversation_sides.transaction_side",
      "conversation_viewers.company_id",
      "conversation_viewers.conversation_id",
      "conversation_viewers.seen_at",
      "conversation_viewers.user_id",
      "conversations.account",
      "conversations.assigned_at",
      "conversations.assigned_by",
      "conversations.assigned_to",
      "conversations.assignment",
      "conversations.assignment_seen_at",
      "conversations.channel_id",
      "conversations.claimed_phone",
      "conversations.claimed_result",
      "conversations.company_id",
      "conversations.contact_id",
      "conversations.earlier_contact_ids",
      "conversations.id",
      "conversations.last_delivered_seq",
      "conversations.last_entry_at",
      "conversations.last_in_seq",
      "conversations.left_merge_at",
      "conversations.phone_changed_at",
      "conversations.saved_contact",
      "conversations.started_at",
      "conversations.status",
      "conversations.stood_before",
      "conversations.zalo_user",
    ]);
    const numbers = await rows<{ c: string }>(
      w,
      `select table_name || '.' || column_name as c from information_schema.columns
        where table_schema = 'public' and (table_name like 'messaging%' or table_name like 'conversation%')
          and column_name like '%phone%' order by 1`,
    );
    expect(numbers.map((r) => r.c)).toEqual([
      "conversations.claimed_phone",
      "conversations.phone_changed_at",
      "messaging_tasks.phone",
    ]);
  });
});
