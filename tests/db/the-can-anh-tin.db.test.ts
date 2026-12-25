// Row ZL-7, eval E3 in the database (_acceptance/the-can-va-anh-chu-gui AC-3; migration 081): the mark of a unit moves with
// everything the card's text or the right to send it depends on, one rule says why a unit may not go, and the unit of a card
// is written only with the message it went with, by the person who sent it. Acted through the identity module's door,
// withCompany, under the API role, on this lane's Postgres.
import { afterAll, describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { DbClient } from "@/modules/identity/with-company";
import { readAsShown } from "@/modules/listings/as-shown";
import { unitCard } from "@/modules/sharing/unit-card";

import { asPerson, dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";
import {
  as,
  code,
  disown,
  entry,
  handOver,
  inbox,
  one,
  own,
  poll,
  rows,
  send,
  talk,
  task,
} from "./hop-thu-world";

// Outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterAll(async () => {
  for (const w of worlds) await dropWorld(w);
});

/** A conversation with an owner of a unit that may go, on a catalog unit with every value a card can show. */
async function cardWorld(suffix: string) {
  const w = await inbox(`the_${suffix}`);
  worlds.push(w);
  await seedSampleInventory(w.db.owner, w.A, { id: w.id.LA, name: "[Tên] LA" });
  const t = await talk(w);
  const free = await rows<{
    unit_key: string;
    upi: string;
    subdivision_key: string;
  }>(
    w,
    `select u.unit_key, u.upi, u.subdivision_key from catalog_units u
      where not exists (select from listing_units l where l.upi = u.upi)
        and u.building_key is not null and u.living_area is not null and u.direction_faces is not null
      order by u.unit_key limit 2`,
  );
  await w.db.owner.query(
    `update listings set standard_status = 'Active', occupant_type = 'Vacant', legal_status = 'Sổ hồng',
                         furnished = 'Partially' where id = $1`,
    [t.listing],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [t.listing, w.A, free[0]!.upi],
  );
  return { w, ...t, unit: free[0]!, other: free[1]! };
}

const mark = async (c: DbClient, company: string, listing: string) =>
  (await c.query("select app.unit_card_mark($1, $2) as m", [company, listing])).rows[0] as {
    m: string | null;
  };
const markOf = async (w: World, listing: string, who: Person = "LA") =>
  (await asPerson(w, who, w.A, (c) => mark(c, w.A, listing))).m;

/** What a person sees of a unit: the card's text, or why it may not go. */
const shown = (w: World, listing: string) =>
  asPerson(w, "LA", w.A, async (c) => {
    const found = (await readAsShown(c, w.id.LA, [listing])).get(listing);
    if (!found) return "not there";
    const made = unitCard(found, PUBLIC_UNIT_WORDS);
    return "why" in made ? made.why : made.text;
  });

const refusal = async (
  w: World,
  listing: string,
  owner: string | null,
  asked: string | null,
  who: Person = "LA",
  company = w.A,
) =>
  asPerson(w, who, company, async (c) => {
    const { rows: found } = await c.query(
      "select app.unit_card_refusal($1, $2, $3, $4, $5) as why",
      [company, w.id[who], owner, listing, asked],
    );
    return (found[0] as { why: string | null }).why;
  });

describe("why a unit may not go", () => {
  it("nothing happened: null; and each of the five events before the press has its own reason", async () => {
    const { w, owner, listing } = await cardWorld("nam_viec");
    const seen = await markOf(w, listing);
    expect(seen).toMatch(/^[0-9a-f]{64}$/);
    expect(await refusal(w, listing, owner, seen)).toBeNull();

    const during = async (change: string, back: string, values: unknown[] = []) => {
      await w.db.owner.query(`update listings set ${change} where id = $1`, [listing, ...values]);
      const why = await refusal(w, listing, owner, seen);
      await w.db.owner.query(`update listings set ${back} where id = $1`, [listing]);
      expect(await refusal(w, listing, owner, seen)).toBeNull();
      return why;
    };
    expect(await during("list_price = 3100000000", "list_price = 3000000000")).toBe("unit-changed");
    expect(await during("standard_status = 'Hold'", "standard_status = 'Active'")).toBe(
      "unit-not-active",
    );
    expect(await during("legal_status = null", "legal_status = 'Sổ hồng'")).toBe("unit-not-ready");
    await handOver(w, listing, "X");
    expect(await refusal(w, listing, owner, seen)).toBe("unit-not-kept");
    await handOver(w, listing, "LA");
    await disown(w, owner);
    expect(await refusal(w, listing, owner, seen)).toBe("unit-not-theirs");
  });

  it("several at once: the first of the list", async () => {
    const { w, owner, listing } = await cardWorld("thu_tu");
    const seen = await markOf(w, listing);
    await w.db.owner.query(
      "update listings set list_price = null, standard_status = 'Hold' where id = $1",
      [listing],
    );
    expect(await refusal(w, listing, owner, seen)).toBe("unit-not-active");
    await disown(w, owner);
    expect(await refusal(w, listing, owner, seen)).toBe("unit-not-theirs");
    await handOver(w, listing, "X");
    expect(await refusal(w, listing, owner, seen)).toBe("unit-not-kept");
  });

  it("«not ready» exactly where the product says so, over the sixteen combinations", async () => {
    const { w, owner, listing, unit } = await cardWorld("muoi_sau");
    const said: string[] = [];
    for (let n = 0; n < 16; n++) {
      await w.db.owner.query(
        `update listings set list_price = $2, legal_status = $3, occupant_type = $4 where id = $1`,
        [listing, n & 1 ? 3e9 : null, n & 2 ? "Sổ hồng" : " ", n & 4 ? "Vacant" : null],
      );
      // The unit number: a catalog unit always has one, a unit with no link at all has none.
      await w.db.owner.query("delete from listing_units where listing_id = $1", [listing]);
      if (n & 8)
        await w.db.owner.query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [listing, w.A, unit.upi],
        );
      const text = await shown(w, listing);
      const ready = !["not-ready", "not there"].includes(text);
      const why = await refusal(w, listing, owner, await markOf(w, listing));
      expect([n, why]).toEqual([n, ready ? null : "unit-not-ready"]);
      said.push(String(why));
    }
    expect(said.filter((s) => s === "null")).toHaveLength(1);
  });

  it("a unit of another company, of a colleague, and none at all: the same answer", async () => {
    const { w, owner, listing } = await cardWorld("khong_giu");
    const seen = await markOf(w, listing);
    const none = crypto.randomUUID();
    // Kept in B by the very person who asks in A: only the company makes it none of theirs.
    await joinB(w, "LA");
    const theirs = await one<{ id: string }>(
      w,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 1, $2, '[Tên]') returning id`,
      [w.B, w.id.LA],
    );
    for (const id of [none, theirs.id])
      expect(await refusal(w, id, owner, seen)).toBe("unit-not-kept");
    expect(await refusal(w, listing, owner, seen, "X")).toBe("unit-not-kept");
  });

  it("the functions themselves keep the companies apart, with no rule of the rows to help them", async () => {
    const { w, owner, listing } = await cardWorld("tu_loc_san");
    await joinB(w, "LA");
    const seen = await markOf(w, listing);
    // Asked by the owner of the tables, who sees every row of both companies.
    const ask = async (company: string) =>
      (
        await one<{ why: string | null }>(
          w,
          "select app.unit_card_refusal($1, $2, $3, $4, $5) as why",
          [company, w.id.LA, owner, listing, seen],
        )
      ).why;
    const marked = async (company: string) =>
      (
        await one<{ m: string | null }>(w, "select app.unit_card_mark($1, $2) as m", [
          company,
          listing,
        ])
      ).m;
    expect(await marked(w.A)).toBe(seen);
    expect(await marked(w.B)).toBeNull();
    expect(await ask(w.A)).toBeNull();
    // Their unit of A, asked for in B, where they are a list agent too.
    expect(await ask(w.B)).toBe("unit-not-kept");
    // Asked for in A, where they no longer are one: being one in B does not count.
    await w.db.owner.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await ask(w.A)).toBe("unit-not-kept");
  });

  it("the unit still in their name, but no working list agent any more: not kept; both roles: may", async () => {
    const { w, owner, listing } = await cardWorld("mat_vai");
    const seen = await markOf(w, listing);
    const roles = (some: string) =>
      w.db.owner.query(
        "update company_members set roles = $3::text[] where company_id = $1 and user_id = $2",
        [w.A, w.id.LA, some],
      );
    for (const some of ["{BuyerAgent}", "{TeamLead}", "{CompanyAdmin}"]) {
      await roles(some);
      expect([some, await refusal(w, listing, owner, seen)]).toEqual([some, "unit-not-kept"]);
    }
    await roles("{ListAgent,TeamLead}");
    expect(await refusal(w, listing, owner, seen)).toBeNull();
    // Locked while the press is on its way: the session was let in before that. (Taken off the company comes after a lock.)
    const why = await asPerson(w, "LA", w.A, async (c) => {
      await w.db.owner.query(
        "update company_members set locked_at = now(), locked_by = $3 where company_id = $1 and user_id = $2",
        [w.A, w.id.LA, w.id.CA],
      );
      const { rows: found } = await c.query(
        "select app.unit_card_refusal($1, $2, $3, $4, $5) as why",
        [w.A, w.id.LA, owner, listing, seen],
      );
      return (found[0] as { why: string | null }).why;
    });
    expect(why).toBe("unit-not-kept");
    await w.db.owner.query(
      "update company_members set locked_at = null, locked_by = null where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await refusal(w, listing, owner, seen)).toBeNull();
  });
});

/** For each column of listings: another value than the one the unit has, and what has to hold with it. */
const OTHER: Record<string, string> = {
  standard_status: "standard_status = 'Hold'",
  list_price: "list_price = 3100000000",
  close_price: "close_price = 1",
  close_date: "close_date = current_date",
  withdrawn_reason: "withdrawn_reason = null",
  fee_inclusion: "fee_inclusion = null",
  furnished: "furnished = 'Furnished'",
  occupant_type: "occupant_type = null",
  legal_status: "legal_status = null",
  financing: "financing = 'x'",
  living_area: "living_area = 91.5, living_area_source = 'Typed'",
  floor: "floor = '21', floor_source = 'Typed'",
  bedrooms_total: "bedrooms_total = 7, bedrooms_total_source = 'Typed'",
  direction_faces: "direction_faces = 'Đông Nam', direction_faces_source = 'Typed'",
  property_sub_type: "property_sub_type = 'Townhouse', property_sub_type_source = 'Typed'",
  last_confirmed_at: "last_confirmed_at = now()",
  version: "version = version + 1",
};

describe("the mark of a unit", () => {
  it("a price only confirmed again leaves the mark as it was", async () => {
    const { w, listing } = await cardWorld("xac_nhan");
    const seen = await markOf(w, listing);
    await w.db.owner.query(
      "update listings set last_confirmed_at = now(), version = version + 1, list_price = 3000000000.00 where id = $1",
      [listing],
    );
    expect(await markOf(w, listing)).toBe(seen);
  });

  it("wherever the text or the right to send moves, the mark moves", async () => {
    const { w, listing } = await cardWorld("tung_cot");
    const before = {
      text: await shown(w, listing),
      mark: await markOf(w, listing),
    };
    const moved: string[] = [];
    for (const [column, change] of Object.entries(OTHER)) {
      const now = await asOwnerThenBack(
        w,
        `update listings set ${change} where id = '${listing}'`,
        async () => ({
          text: await shown(w, listing),
          mark: await markOf(w, listing),
        }),
      );
      if (now.text !== before.text) {
        moved.push(column);
        expect([column, now.mark !== before.mark]).toEqual([column, true]);
      }
    }
    expect(moved).toEqual([
      "standard_status",
      "list_price",
      "furnished",
      "occupant_type",
      "legal_status",
      "living_area",
      "floor",
      "bedrooms_total",
      "direction_faces",
      "property_sub_type",
    ]);
  });

  it("another unit, another building name, another project name: the mark moves", async () => {
    const { w, listing, unit, other } = await cardWorld("danh_muc");
    const seen = await markOf(w, listing);
    for (const change of [
      `update listing_units set upi = '${other.upi}' where listing_id = '${listing}'`,
      `update catalog_units set living_area = living_area + 1 where unit_key = '${unit.unit_key}'`,
      `update catalog_nodes set name = name || ' mới' where slug = '${unit.subdivision_key}'`,
    ])
      expect([change, await asOwnerThenBack(w, change, () => markOf(w, listing))]).not.toEqual([
        change,
        seen,
      ]);
    expect(await markOf(w, listing)).toBe(seen);
  });

  it("is nothing for a unit the person may not see", async () => {
    const { w, listing } = await cardWorld("khong_thay");
    expect((await asPerson(w, "Y", w.B, (c) => mark(c, w.A, listing))).m).toBeNull();
    // Its own keeper, in another company where they are list agent and team lead.
    await joinB(w, "LA");
    for (const company of [w.A, w.B])
      expect((await asPerson(w, "LA", w.B, (c) => mark(c, company, listing))).m).toBeNull();
  });
});

describe("the unit a message carried", () => {
  const keep = (
    c: DbClient,
    w: World,
    entry: string,
    listing: string,
    more: { mark?: string | null; position?: number } = {},
  ) =>
    c.query(
      `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark)
       values ($1, $2, $3, $4, 'chữ của thẻ', $5)`,
      [
        w.A,
        entry,
        more.position ?? 1,
        listing,
        more.mark === undefined ? "a".repeat(64) : more.mark,
      ],
    );
  /** Places a message and does `then` in the same transaction. */
  const sending = async (
    w: World,
    conversation: string,
    then: (c: DbClient, entry: string) => Promise<unknown>,
  ) =>
    as(w, "LA", async (c) => {
      const { rows: placed } = await c.query("select app.messaging_place_task($1::jsonb) as p", [
        JSON.stringify({
          kind: "send-text",
          requestId: crypto.randomUUID(),
          conversationId: conversation,
          author: "[Tên]",
          text: "chữ của thẻ",
        }),
      ]);
      const { entryId } = (placed[0] as { p: { entryId: string } }).p;
      await then(c, entryId);
      return entryId;
    });

  it("is written with the message, read by whoever reads it, and gone with it", async () => {
    const { w, listing, conversation } = await cardWorld("ghi");
    const entry = await sending(w, conversation, (c, id) => keep(c, w, id, listing));
    const read = (who: Person, company = w.A) =>
      asPerson(
        w,
        who,
        company,
        async (c) => (await c.query("select entry_id, listing_id from conversation_cards")).rows,
      );
    expect(await read("LA")).toEqual([{ entry_id: entry, listing_id: listing }]);
    expect(await read("X")).toEqual([]);
    expect(await read("Y", w.B)).toEqual([]);
    // Who sent it, in B: a list agent reads conversations there (a company admin reads none anywhere), and not this one.
    await joinB(w, "LA");
    const may = await asPerson(
      w,
      "LA",
      w.B,
      async (c) => (await c.query("select app.allowed('viewConversations') as may")).rows,
    );
    expect(may).toEqual([{ may: "own" }]);
    expect(await read("LA", w.B)).toEqual([]);
    await w.db.owner.query("delete from conversation_entries where id = $1", [entry]);
    expect(await rows(w, "select 1 from conversation_cards")).toEqual([]);
  });

  it("the rule of the company alone keeps another company out, with the rules by permission taken away", async () => {
    const { w, listing, conversation } = await cardWorld("luat_san");
    await joinB(w, "LA");
    await sending(w, conversation, (c, id) => keep(c, w, id, listing));
    const bare = await sending(w, conversation, async () => {});
    const o = w.db.owner;
    // The rules by permission ask for the message, whose own rule knows the company; they would hide a hole here.
    await o.query("begin");
    try {
      await o.query("drop policy conversation_cards_read_by_permission on conversation_cards");
      await o.query("drop policy conversation_cards_insert_by_permission on conversation_cards");
      await o.query("set local role quy_hang_app");
      const inCompany = (company: string) =>
        o.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [w.id.LA, company],
        );
      const seen = async () => (await rows(w, "select 1 from conversation_cards")).length;
      const write = () => keep(o as unknown as DbClient, w, bare, listing);
      await inCompany(w.B);
      expect(await seen()).toBe(0);
      await o.query("savepoint truoc");
      expect(await write().then(() => "written", code)).toBe("42501");
      await o.query("rollback to savepoint truoc");
      await inCompany(w.A);
      expect(await seen()).toBe(1);
      await write();
      expect(await seen()).toBe(2);
    } finally {
      await o.query("rollback");
    }
  });

  it("no second unit, no unmarked one, none on a note, on a message of someone else or of before", async () => {
    const { w, owner, listing, conversation } = await cardWorld("tu_choi");
    const refused = (run: Promise<unknown>) => run.then(() => "written", code);
    const second = refused(
      sending(w, conversation, async (c, id) => {
        await keep(c, w, id, listing);
        await keep(c, w, id, listing, { position: 2 });
      }),
    );
    expect(await second).toBe("23514");
    expect(
      await refused(sending(w, conversation, (c, id) => keep(c, w, id, listing, { mark: null }))),
    ).toBe("23502");
    const earlier = await sending(w, conversation, async () => {});
    expect(await refused(as(w, "LA", (c) => keep(c, w, earlier, listing)))).toBe("42501");
    const note = await as(w, "LA", async (c) => {
      const { rows: made } = await c.query(
        `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
         values ($1, $2, 'note', $3, '[Tên]', 'ghi chú', gen_random_uuid()) returning id`,
        [w.A, conversation, w.id.LA],
      );
      const { id } = made[0] as { id: string };
      return refused(keep(c, w, id, listing));
    });
    expect(note).toBe("42501");
    const theirs = await one<{ id: string }>(
      w,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 1, $2, '[Tên]') returning id`,
      [w.A, w.id.X],
    );
    await own(w, owner, theirs.id);
    expect(await refused(sending(w, conversation, (c, id) => keep(c, w, id, theirs.id)))).toBe(
      "42501",
    );
    // A company admin sees every member's row, so only the name on the unit stops one who is a list agent too.
    await w.db.owner.query(
      "update company_members set roles = '{ListAgent,CompanyAdmin}' where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await refused(sending(w, conversation, (c, id) => keep(c, w, id, theirs.id)))).toBe(
      "42501",
    );
    expect(await rows(w, "select 1 from conversation_cards")).toEqual([]);
  });

  it("nobody changes or takes one away, and the messaging service has no right on it at all", async () => {
    const { w, listing, conversation } = await cardWorld("quyen");
    await sending(w, conversation, (c, id) => keep(c, w, id, listing));
    for (const sql of [
      "update conversation_cards set text = 'khác'",
      "delete from conversation_cards",
    ])
      expect(await as(w, "LA", (c) => c.query(sql)).then(() => "done", code)).toBe("42501");
    const grants = await rows(
      w,
      `select grantee, privilege_type from information_schema.role_table_grants where table_name = 'conversation_cards'
          and grantee like 'quy\\_hang\\_%' union
       select grantee, privilege_type from information_schema.column_privileges where table_name = 'conversation_cards'
          and grantee like 'quy\\_hang\\_%' order by 1, 2`,
    );
    expect(grants).toEqual([
      { grantee: "quy_hang_app", privilege_type: "INSERT" },
      { grantee: "quy_hang_app", privilege_type: "SELECT" },
      // Five columns, for the one question below; never the text.
      { grantee: "quy_hang_identity", privilege_type: "SELECT" },
    ]);
    const { n } = await one<{ n: string }>(
      w,
      `select string_agg(column_name, ',' order by column_name) as n from information_schema.column_privileges
        where table_name = 'conversation_cards' and grantee = 'quy_hang_identity'`,
    );
    expect(n).toBe("company_id,entry_id,listing_id,mark,position");
  });
});

describe("asked once more when the service takes the message", () => {
  /** A message with the card of the unit as it is now, waiting for the service. */
  async function pressed(suffix: string) {
    const made = await cardWorld(suffix);
    const { w, listing, conversation } = made;
    const seen = await markOf(w, listing);
    const { taskId, entryId } = await send(w, "LA", conversation, "chữ của thẻ");
    // Written by the owner of the tables: the rule on who may write it has its own cases above.
    await w.db.owner.query(
      `insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values ($1, $2, $3, 'chữ của thẻ', $4)`,
      [w.A, entryId, listing, seen],
    );
    return { ...made, taskId, entryId: entryId! };
  }
  const change = (w: World, set: string, id: string) =>
    w.db.owner.query(`update listings set ${set} where id = $1`, [id]);

  it("nothing happened: it goes, also when only the price was confirmed again", async () => {
    const { w, listing, taskId } = await pressed("nhan_viec");
    await change(w, "last_confirmed_at = now(), version = version + 1", listing);
    const { granted } = await poll(w, { claims: [taskId] });
    expect(granted?.map((g) => g.taskId)).toEqual([taskId]);
  });

  it.each([
    ["unit-changed", (w: World, id: string) => change(w, "list_price = 3100000000", id)],
    ["unit-not-active", (w: World, id: string) => change(w, "standard_status = 'Hold'", id)],
    ["unit-not-ready", (w: World, id: string) => change(w, "legal_status = null", id)],
    ["unit-not-kept", (w: World, id: string) => handOver(w, id, "X")],
    ["unit-not-theirs", (w: World, _: string, owner: string) => disown(w, owner)],
  ] as const)("%s after the press: it does not go, and says why", async (why, happens) => {
    const { w, owner, listing, taskId, entryId } = await pressed(why.replaceAll("-", "_"));
    await happens(w, listing, owner);
    const answer = await poll(w, { claims: [taskId] });
    expect(answer.granted ?? []).toEqual([]);
    expect(answer.settled).toContain(taskId);
    expect(await task(w, taskId)).toMatchObject({ state: "not-done", why });
    expect(await entry(w, entryId)).toMatchObject({ delivery: "not-sent", why });
    // The service hears that it is over, and nothing of the unit.
    expect(JSON.stringify(answer)).not.toMatch(/unit-|3000000000|3100000000/);
    expect(JSON.stringify(answer)).not.toContain(listing);
  });

  it("a message without a card is asked nothing; a card of another message or company is not spoken of", async () => {
    const { w, owner, listing, conversation, entryId } = await pressed("khong_the");
    await change(w, "standard_status = 'Hold'", listing);
    const plain = await send(w, "LA", conversation, "không kèm căn");
    const ask = async (company: string, message: string) =>
      (
        await one<{ why: string | null }>(
          w,
          "select app.unit_card_refusal_at_grant($1, $2, $3, $4) as why",
          [company, w.id.LA, owner, message],
        )
      ).why;
    expect(await ask(w.A, entryId)).toBe("unit-not-active");
    expect(await ask(w.A, plain.entryId!)).toBeNull();
    expect(await ask(w.B, entryId)).toBeNull();
    expect(await ask(w.A, crypto.randomUUID())).toBeNull();
  });

  it("the service may ask that question and read nothing under it; the app may not ask it", async () => {
    const { w, owner, listing, entryId } = await pressed("quyen_hoi");
    const o = w.db.owner;
    const under = async (role: string, sql: string) => {
      await o.query("begin");
      try {
        await o.query(`set local role ${role}`);
        return await o.query(sql).then(() => "allowed", code);
      } finally {
        await o.query("rollback");
      }
    };
    const asks = `select app.unit_card_refusal_at_grant('${w.A}', '${w.id.LA}', '${owner}', '${entryId}')`;
    expect(await under("quy_hang_messaging", asks)).toBe("allowed");
    expect(await under("quy_hang_app", asks)).toBe("42501");
    for (const sql of [
      "select 1 from conversation_cards",
      "select 1 from listings",
      "select 1 from listing_owners",
      "select 1 from catalog_units",
      `select app.unit_card_listing_refusal('${w.A}', '${w.id.LA}', '${owner}', '${listing}', 'x')`,
      `select app.unit_card_mark('${w.A}', '${listing}')`,
    ])
      expect([sql, await under("quy_hang_messaging", sql)]).toEqual([sql, "42501"]);
  });
});

/** Runs a change as the owner of the tables, reads what people see, and puts it back. */
async function asOwnerThenBack<T>(w: World, change: string, then: () => Promise<T>): Promise<T> {
  await w.db.owner.query("create schema if not exists giu");
  const table = /^update (\w+)/.exec(change)![1]!;
  await w.db.owner.query(`create table giu.${table} as select * from ${table}`);
  try {
    await w.db.owner.query(change);
    return await then();
  } finally {
    const key = {
      listings: "id",
      listing_units: "listing_id",
      catalog_units: "unit_key",
      catalog_nodes: "slug",
    }[table]!;
    const columns = await rows<{ c: string }>(
      w,
      `select string_agg(quote_ident(column_name), ', ' order by ordinal_position) as c from information_schema.columns
        where table_schema = 'public' and table_name = $1 and is_generated = 'NEVER' and column_name <> $2`,
      [table, key],
    );
    await w.db.owner.query(
      `update ${table} t set (${columns[0]!.c}) = (select ${columns[0]!.c} from giu.${table} g where g.${key} = t.${key})
        where exists (select from giu.${table} g where g.${key} = t.${key} and g is distinct from t)`,
    );
    await w.db.owner.query(`drop table giu.${table}`);
  }
}
