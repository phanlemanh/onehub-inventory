// Row ZL-8a (ket-ban-va-nhan-tin-khach, evals E1 and E12), migration 083 on this lane's Postgres: nobody who looks after a buyer
// can tell from the database that this buyer once owned a unit.
//   Two brokerages, the same to the last line but for one buyer: in the first, M sold a unit once and was given by hand, tagged
//   and closed on that side; in the second, M only ever bought. Whoever does not read M's side of an owner asks everything the
//   role of the product may read about conversations, and both must answer the same.
// The columns and the functions are read from the catalogue, so one added later is asked too; a function this file does not know
// how to ask is a red case, not a silent one. A merge with somebody who once owned a unit does lock the conversation (the owner
// took that with Hỏi-7): that K sees it locked is no leak, why it is locked would be.
import { randomUUID } from "node:crypto";
import { appendFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { DbClient } from "@/modules/identity/with-company";

import { dropWorld, type World } from "./bang-quyen-world";
import { assign, setRoles, stranger } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  conversationOf,
  disown,
  look,
  mergeContacts,
  message,
  one,
  poll,
  rows,
  saw,
  send,
  unit,
} from "./hop-thu-world";
import type { Reader } from "./khach-bang";
import { doors } from "./khach-doors";
import { buyerWorld, PERSON, PHONES, retype, type BuyerWorld } from "./khach-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const DAY = 24 * 60 * 60 * 1000;
/** Hours of the story, each at a place of its own, so that an hour nobody may know is seen in an answer. */
const HOURS = { sold: 21, seen: 9, tagged: 8 } as const;
const ago = (days: number) => new Date(Date.now() - days * DAY);
/** One moment for both brokerages, so that only who invited can differ. */
const INVITED = ago(3);

async function line(w: World, conversation: string, kind: string, text: string, days: number) {
  const { id } = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, text, arrived_at, wrote_at, message_ref, delivery)
     select company_id, id, $2, $3, $4, $4, $3, case when $2 = 'out' then 'delivered' end from conversations where id = $1
     returning id`,
    [conversation, kind, text, ago(days)],
  );
  return id;
}

interface Told extends BuyerWorld {
  /** A line K reads in both brokerages; in the first it was tagged by the team lead. */
  shared: string;
  /** The unit M once stood at as its owner, or, where they never did, one of somebody else (row ZL-5 asks about a unit). */
  listing: string;
}
async function brokerage(suffix: string, sold: boolean): Promise<Told> {
  const w = await buyerWorld(`doi_${suffix}`);
  worlds.push(w);
  const M = w.conversations.M;
  // What the world starts with is moved off today: an hour of the run itself would hide an hour that tells something.
  for (const [table, columns] of [
    ["conversation_entries", ["wrote_at", "arrived_at"]],
    ["conversation_sides", ["last_entry_at"]],
    ["conversations", ["started_at"]],
  ] as const)
    await rows(
      w,
      `update ${table} set ${columns.map((c) => `${c} = ${c} - interval '2 days'`).join(", ")} where company_id = $1`,
      [w.A],
    );
  let { id: listing } = await one<{ id: string }>(
    w,
    "select id from listings where company_id = $1 order by id limit 1",
    [w.A],
  );
  if (sold) {
    await retype(w, w.contacts.M, ["Seller"]);
    listing = await unit(w, "LA", w.contacts.M);
    await line(w, M, "in", "[lời chủ nhà]", HOURS.sold);
    await rows(
      w,
      `update conversations set started_at = $2, assigned_to = $3, assigned_by = $4, assigned_at = $2,
              assignment = gen_random_uuid(), assignment_seen_at = $2, stood_before = contact_id,
              earlier_contact_ids = array[$5::uuid] where id = $1`,
      [M, ago(HOURS.sold), w.id[PERSON.F], w.id.TL, w.contacts.G],
    );
    await as(w, "TL", (c) =>
      c.query(
        "update conversation_sides set status = 'done' where conversation_id = $1 and transaction_side = 'list'",
        [M],
      ),
    );
    await retype(w, w.contacts.M, ["Seller", "Buyer"]);
    await line(w, M, "in", "[lời chưa rõ]", HOURS.seen);
  } else
    await rows(w, "update conversations set started_at = $2 where id = $1", [M, ago(HOURS.tagged)]);
  const shared = await line(w, M, "in", "[lời khách mua]", HOURS.tagged);
  if (sold) {
    const said = await as(w, "TL", (c) =>
      c.query("select app.messaging_set_entry_side($1, 'buyer') as r", [shared]),
    );
    expect((said.rows[0] as { r: string }).r).toBe("set");
    await disown(w, w.contacts.M);
    await retype(w, w.contacts.M, ["Buyer"]);
  }
  // Both were found on Zalo by their one number, and wrote: the rule about locks has something to judge.
  await rows(
    w,
    `insert into number_lookups (company_id, number_id, account, conversation_id, first_at, last_at)
     select v.company_id, n.id, v.account, v.id, $2, $2 from conversations v
       join contact_numbers n on n.contact_id = v.contact_id and n.company_id = v.company_id where v.id = $1`,
    [M, ago(1)],
  );
  // Somebody looked M up and invited them three days ago: a list agent, H, who invites owners only, or the team lead, who
  // invites both. H is not asked below: whoever pressed knows it.
  const inviter = w.id[sold ? PERSON.H : "TL"];
  const task = await one<{ id: string }>(
    w,
    `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, contact_id, state, placed_at, ended_at)
     select company_id, channel_id, account, 'ask-friend', $2, gen_random_uuid(), contact_id, 'done', $3, $3
       from conversations where id = $1 returning id`,
    [M, inviter, INVITED],
  );
  await rows(
    w,
    `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by, invited_at, invited_by, invite_task)
     select company_id, id, 'asked', $3, $3, $2, $3, $2, $4 from conversations where id = $1`,
    [M, inviter, INVITED, task.id],
  );
  Object.assign(w, { invitation: task.id });
  await rows(
    w,
    `update conversations v set last_in_seq = (select max(e.seq) from conversation_entries e
                                                where e.conversation_id = v.id and e.kind = 'in') where v.company_id = $1`,
    [w.A],
  );
  return Object.assign(w, { shared, listing });
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
/** Counted over all brokerages or lines, so they differ between two worlds and tell nothing of one conversation. */
const COUNTED = /^(seq|last_in_seq|last_delivered_seq)$/;
/** An answer in words both brokerages share: ids by whose they are, hours by how many days ago, counters by being there. */
function plain(w: Told, answer: unknown): unknown {
  const names = new Map<string, string>([
    ...Object.entries(w.contacts).map(([k, id]) => [id, `contact ${k}`] as const),
    ...Object.entries(w.conversations).map(([k, id]) => [id, `conversation ${k}`] as const),
    ...Object.entries(w.id).map(([k, id]) => [id, `person ${k}`] as const),
    ...Object.entries(w.lines).map(([k, id]) => [id, `line ${k}`] as const),
    [w.shared, "line shared"],
    [w.A, "company A"],
    [w.B, "company B"],
  ]);
  const walk = (value: unknown, key = ""): unknown => {
    if (value === null || value === undefined) return null;
    if (value instanceof Date)
      return `${Math.round((Date.now() - value.getTime()) / DAY)} days ago`;
    if (COUNTED.test(key)) return "counted";
    if (Array.isArray(value))
      return value
        .map((v) => walk(v))
        .sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
    if (typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, walk(v, k)]));
    return typeof value === "string"
      ? value.replace(UUID, (id) => names.get(id) ?? "an id")
      : value;
  };
  return walk(answer);
}

/** How each function of the product is asked about M; what is left out says why it can tell nothing of M. */
const ASKED: Record<string, (w: Told) => unknown[]> = {
  contact_for_phone: () => [PHONES.M],
  contact_members: () => [],
  contact_number_side: (w) => [w.contacts.M, PHONES.M],
  contact_phones: (w) => [w.contacts.M],
  conversation_assignees: () => [],
  conversation_given: () => [],
  conversation_lock: (w) => [w.conversations.M],
  conversation_people: () => [],
  conversation_set_aside: (w) => [w.conversations.M],
  conversation_units: () => [],
  conversations_of_removed_contacts: () => [],
  messaging_assign: (w) => [w.conversations.M, w.id[PERSON.D], null, randomUUID()],
  messaging_call_card: (w) => [w.conversations.M],
  messaging_claim: (w) => [w.conversations.M, PHONES.M, null],
  // Nothing here while nobody gave a number: asked again below with one that M gave.
  messaging_claimed_is: (w) => [w.conversations.M],
  messaging_confirm: (w) => [w.conversations.M, randomUUID(), randomUUID()],
  messaging_inviters: (w) => [Object.values(w.conversations)],
  messaging_here: (w) => [w.conversations.M, false],
  messaging_merge_notice: (w) => [w.conversations.M],
  messaging_link_found: (w) => [randomUUID(), w.contacts.M],
  messaging_may_send: (w) => [w.conversations.M],
  messaging_read_task: (w) => [(w as unknown as { invitation: string }).invitation],
  messaging_set_entry_side: (w) => [w.shared, "list"],
  messaging_state: () => [],
  messaging_unclear: () => [],
  messaging_wrote: (w) => [w.conversations.M],
  my_buyer_contacts: () => [],
  my_conversation_sides: () => [],
  my_conversations: () => [],
  my_owner_contacts: () => [],
  photo_keys_of_removed_contact: (w) => [w.contacts.M],
  removed_contacts_for_phone: () => [PHONES.M],
};
/**
 * Asked with something else than a buyer of the caller: a code of the service, the codes of one's own presses (that those of
 * another give nothing: khach-tin-toi.db.test.ts), an hour, a list of members, the erasing form.
 */
const TELLS_NOTHING =
  /^(messaging_(service_(report|work)|clean_codes|days_since|member_names|place_task|stored)|erase_contact|my_reveals_today)$/;
const PRESSES: Record<string, (w: Told) => Record<string, unknown>> = {
  "press a message": (w) => ({
    kind: "send-text",
    conversationId: w.conversations.M,
    text: "Chào",
  }),
  "press a question about a unit": (w) => ({
    ...{ kind: "send-text", conversationId: w.conversations.M, text: "Chào" },
    listingId: w.listing,
  }),
  "press a lookup": (w) => ({ kind: "find-user", contactId: w.contacts.M, phone: PHONES.M }),
  "press an invitation": (w) => ({
    kind: "ask-friend",
    conversationId: w.conversations.M,
    greeting: "Chào",
  }),
};

/** One question in a place of its own: what it writes is taken back, and a refusal is an answer. */
async function ask(c: DbClient, sql: string, values: unknown[]): Promise<unknown> {
  await c.query("savepoint question");
  try {
    return (await c.query(sql, values)).rows;
  } catch (e) {
    // Only a refusal that is meant is an answer. A call that no longer fits its function would fail alike in both.
    const refused = (e as { code?: string }).code ?? "";
    if (!["42501", "22023"].includes(refused)) throw e;
    return { refused };
  } finally {
    await c.query("rollback to savepoint question");
  }
}
/** Whose the number is that M gave: written at the conversation for this one question, and taken off again. */
async function whoseClaimed(w: Told, who: "K" | "K2" | "CA" | "TL"): Promise<unknown> {
  const claim = (phone: string | null) =>
    rows(w, "update conversations set claimed_phone = $2 where id = $1", [
      w.conversations.M,
      phone,
    ]);
  await claim(PHONES.M);
  try {
    return await as(w, who === "TL" ? who : PERSON[who], (c) =>
      ask(c, "select app.messaging_claimed_is($1) as r", [w.conversations.M]),
    );
  } finally {
    await claim(null);
  }
}
async function everything(w: Told, who: Reader): Promise<Record<string, unknown>> {
  const columns = await rows<{ t: string; c: string }>(
    w,
    `select c.relname as t, a.attname as c from pg_class c join pg_attribute a on a.attrelid = c.oid
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v') and a.attnum > 0 and not a.attisdropped
        and c.relname ~ '^(conversation|messaging|number_lookups)' and c.relname <> 'messaging_channel_codes'
        and has_column_privilege('quy_hang_app', c.oid, a.attnum, 'SELECT') order by 1, a.attnum`,
  );
  const functions = await rows<{ f: string }>(
    w,
    `select distinct p.proname as f from pg_proc p
      where p.pronamespace = 'app'::regnamespace and p.prorettype <> 'trigger'::regtype
        and p.proname ~ '(messag|conversation|^my_|contact)' and has_function_privilege('quy_hang_app', p.oid, 'EXECUTE') order by 1`,
  );
  const unknown = functions.filter(({ f }) => !(f in ASKED) && !TELLS_NOTHING.test(f));
  expect(unknown, "say in ASKED how these are asked about a buyer").toEqual([]);
  return as(w, PERSON[who], async (c) => {
    const said: Record<string, unknown> = {};
    for (const { t, c: column } of columns)
      said[`${t}.${column}`] = plain(w, await ask(c, `select ${column} from ${t}`, []));
    for (const { f } of functions.filter((x) => x.f in ASKED)) {
      const values = ASKED[f]!(w);
      said[f] = plain(
        w,
        await ask(
          c,
          `select * from app.${f}(${values.map((_, i) => `$${i + 1}`).join(", ")})`,
          values,
        ),
      );
    }
    for (const [name, press] of Object.entries(PRESSES)) {
      const task = JSON.stringify({ requestId: randomUUID(), author: "[Tên]", ...press(w) });
      said[name] = plain(
        w,
        await ask(c, "select app.messaging_place_task($1::jsonb) as r", [task]),
      );
    }
    said["whether a question about a unit may go"] = plain(
      w,
      await ask(c, "select app.messaging_may_send($1, $2) as r", [w.conversations.M, w.listing]),
    );
    return said;
  });
}

type Lock = { why?: string; call?: string; find?: boolean } | null;
const lockOf = async (w: World, who: Reader, conversation: string): Promise<Lock> =>
  (
    (
      await as(w, PERSON[who], (c) =>
        c.query("select app.conversation_lock($1) as r", [conversation]),
      )
    ).rows[0] as { r: Lock }
  ).r;

describe("khach mua, tung la chu nha hay khong", () => {
  it("whoever does not read the owner's side is told the same of both, column by column and function by function", async () => {
    const [sold, bought] = [await brokerage("tung_ban", true), await brokerage("chi_mua", false)];
    expect(
      [await whoseClaimed(sold, "TL"), await whoseClaimed(bought, "TL")],
      "whoever may save a stranger hears no difference, so asking the others about a number measures nothing",
    ).toEqual([[{ r: "owner" }], [{ r: "buyer" }]]);
    // Not D and F: a list agent is told whose a number is at a conversation they were given (hop-thu-giao-va-quyen, AC-7).
    for (const who of ["K", "K2", "CA"] as const)
      expect(
        [await whoseClaimed(sold, who), await whoseClaimed(bought, who)],
        `${who} is told whose the number is that M gave`,
      ).toEqual([[{ r: null }], [{ r: null }]]);
    for (const who of ["K", "K2", "D", "F"] as const) {
      // F was given the owner by hand and knows it. Given the other one as well, before anybody knew that they buy, F must
      // learn nothing more from the first; K, K2 and D are asked before that, with nobody given.
      if (who === "F")
        await rows(
          bought,
          `update conversations set assigned_to = $2, assigned_by = $3, assigned_at = started_at,
                  assignment = gen_random_uuid(), assignment_seen_at = started_at where id = $1`,
          [bought.conversations.M, bought.id[PERSON.F], bought.id.TL],
        );
      const [one_, other] = [await everything(sold, who), await everything(bought, who)];
      const told = Object.keys(one_).filter(
        (q) => JSON.stringify(one_[q]) !== JSON.stringify(other[q]),
      );
      // Two hours of one day cannot be told apart here, so no answer may carry one of today.
      const today = Object.keys(one_).filter((q) =>
        JSON.stringify(one_[q]).includes('"0 days ago"'),
      );
      expect(today, "the measure is blind to an hour of today").toEqual([]);
      if (process.env.THU_RA)
        appendFileSync(process.env.THU_RA, `${JSON.stringify({ who, said: one_ })}\n`);
      expect(
        told.map((q) => ({ q, sold: one_[q], bought: other[q] })),
        `${who} can tell`,
      ).toEqual([]);
    }
  });

  // The one case in which somebody can tell (found by the review of 25/12): K was given a stranger as a list agent, the stranger
  // turned out to be a buyer K looks after as a buyer's agent, who owned a unit a colleague keeps, and the unit is taken off again.
  // K need not have written, nor carry both roles at once.
  it.each([
    ["both roles at once, and K wrote", true, ["ListAgent", "BuyerAgent"]],
    ["both roles at once, and K only read", false, ["ListAgent", "BuyerAgent"]],
    ["one role after the other, and K only read", false, ["BuyerAgent"]],
  ])("given a stranger who is then their buyer: %s", async (name, wrote, then) => {
    const told = async (suffix: string, sold: boolean) => {
      const w = await buyerWorld(
        `${wrote ? "viet" : then.length > 1 ? "doc" : "doi_vai"}_${suffix}`,
      );
      worlds.push(w);
      await poll(w, ABLE);
      expect(await setRoles(w, PERSON.K, "ListAgent", "BuyerAgent")).toBe("ok");
      const talk = await stranger(w, "zalo-x", "[lời lúc còn là người lạ]");
      await assign(w, talk, PERSON.K);
      if (wrote)
        expect(
          (await send(w, PERSON.K, talk, "[lời của K]")).why,
          "K may not write to the stranger they were given",
        ).toBeUndefined();
      const door = doors(w);
      const reads = async () => {
        const { status, body } = await door.read("K", talk);
        return status === 200 ? body.entries.flatMap((e) => ("text" in e ? [e.text] : [])) : status;
      };
      const before = await reads();
      expect(await setRoles(w, PERSON.K, ...then), name).toBe("ok");
      const N = w.contacts.N;
      if (sold) await unit(w, "LA", N);
      await look(w, "TL", N, PHONES.N, saw("zalo-x", "none"));
      expect((await conversationOf(w, "zalo-x")).contact_id, "not tied to N").toBe(N);
      const during = await reads();
      if (sold) await disown(w, N);
      await bring(w, await message(w, "zalo-x", "[lời về sau]"));
      const sides = (
        await as(w, PERSON.K, (c) =>
          c.query(
            `select text, transaction_side as side from conversation_entries
              where conversation_id = $1 and kind <> 'assign' order by seq`,
            [talk],
          ),
        )
      ).rows;
      return { before, during, after: await reads(), sides };
    };
    const [sold, bought] = [await told("tung_ban", true), await told("chi_mua", false)];
    const first = "[lời lúc còn là người lạ]";
    const later = "[lời về sau]";
    const own = wrote ? ["[lời của K]"] : [];
    const buyers = (...texts: string[]) => texts.map((text) => ({ text, side: "buyer" }));
    expect(bought).toEqual({
      before: [first, ...own],
      during: [first, ...own],
      after: [first, ...own, later],
      sides: buyers(first, ...own, later),
    });
    // A limit the owner is told of, no wider than this: the conversation is away while the unit is theirs (AC-7), and once it is
    // back the words of the stranger wait for the team lead, and K's own line is on no side yet (AC-12).
    expect(sold).toEqual({
      before: [first, ...own],
      during: 404,
      after: [...own, later],
      sides: [...own.map((text) => ({ text, side: "unclear" })), ...buyers(later)],
    });
  });

  it("who invited: the one who did, whoever reads the owner's side and the team lead; anybody else sees the day alone", async () => {
    const sold = await brokerage("ten_moi", true);
    const says = async (who: Reader) =>
      (
        await as(sold, PERSON[who], (c) =>
          c.query("select invited_by as by from app.messaging_inviters(array[$1::uuid])", [
            sold.conversations.M,
          ]),
        )
      ).rows.map((r) => (r as { by: string }).by);
    const day = async (who: Reader) =>
      (await as(sold, PERSON[who], (c) => c.query("select invited_at from messaging_relations")))
        .rowCount;
    expect(await says("T")).toEqual([sold.id[PERSON.H]]);
    expect(await says("K"), "K was told who invited").toEqual([]);
    expect(await day("K")).toBe(1);
    // The admin reads nothing of a relation, the name included; a list agent whose owner it is no more reads nothing either.
    for (const who of ["CA", "D", "F", "K2"] as const) expect(await says(who), who).toEqual([]);
    for (const column of ["invited_by", "looked_by"])
      await expect(
        as(sold, "TL", (c) => c.query(`select ${column} from messaging_relations`)),
        column,
      ).rejects.toMatchObject({ code: "42501" });
    // K invites: K reads their own name.
    await rows(sold, "update messaging_relations set invited_by = $2 where conversation_id = $1", [
      sold.conversations.M,
      sold.id[PERSON.K],
    ]);
    expect(await says("K")).toEqual([sold.id[PERSON.K]]);
    // A list agent who keeps a unit of the owner sees who invited, as in row ZL-4.
    await unit(sold, "LA", sold.contacts.M);
    expect(await says("D")).toEqual([sold.id[PERSON.K]]);
  });

  it("a conversation is locked: the buyer's agent learns that it is, whoever reads the owner's side learns why", async () => {
    const w = await brokerage("khoa", false);
    const M = w.conversations.M;
    expect(await lockOf(w, "K", M), "K was told why").toBeNull();
    // Merged with somebody who once owned a unit: the owner's rule of ZL-3 locks it, and says so to who may know.
    await mergeContacts(w, w.contacts.G, w.contacts.M);
    const toldLead = await lockOf(w, "T", M);
    expect(toldLead?.why, "the scene is not a merge").toMatch(/^merged/);
    expect(await lockOf(w, "K", M), "K was told why").toEqual({ why: "locked" });
    // The mark a merge leaves is no answer of a function: the column itself is closed to the role of the product.
    await expect(
      as(w, PERSON.K, (c) => c.query("select left_merge_at from conversations")),
      "the mark of a merge is open",
    ).rejects.toMatchObject({ code: "42501" });
    // The merge is undone: that it was is told to who reads the owner's side alone.
    await rows(w, "update conversations set left_merge_at = now() where id = $1", [M]);
    const undone = async (who: "K" | "T") =>
      (
        await as(w, PERSON[who] ?? who, (c) =>
          c.query("select left_merge from app.conversation_given() where conversation_id = $1", [
            M,
          ]),
        )
      ).rows;
    expect(await undone("T"), "the team lead is not told").toEqual([{ left_merge: true }]);
    expect(await undone("K"), "K was told that a merge was undone").toEqual([]);
    // What is about the buyer's own number and Zalo stays what it is.
    await rows(w, "update conversations set phone_changed_at = now() where id = $1", [M]);
    expect(await lockOf(w, "K", M)).toEqual({ why: "number-changed" });
    // A list agent is told once they keep a unit of the person, and not before.
    const undoneFor = async (who: "LA") =>
      (
        await as(w, who, (c) =>
          c.query("select left_merge from app.conversation_given() where conversation_id = $1", [
            M,
          ]),
        )
      ).rows;
    expect(await undoneFor("LA"), "a list agent who keeps no unit of theirs was told").toEqual([]);
    await unit(w, "LA", w.contacts.M);
    expect(await undoneFor("LA"), "the list agent who keeps their unit is not told").toEqual([
      { left_merge: true },
    ]);
  });

  it("an assignment that is suspended opens no unit of the person", async () => {
    const w = await buyerWorld("doi_can");
    worlds.push(w);
    const P = w.conversations.P;
    // F keeps one unit of P and was given the conversation; D keeps the other one.
    const own = await unit(w, PERSON.F, w.contacts.P);
    await rows(
      w,
      "update conversations set assigned_to = $2, assigned_by = $3, assigned_at = now(), assignment = gen_random_uuid() where id = $1",
      [P, w.id[PERSON.F], w.id.TL],
    );
    const units = async () =>
      (
        await as(w, PERSON.F, (c) =>
          c.query(
            "select listing_id as id from app.conversation_units() where conversation_id = $1",
            [P],
          ),
        )
      ).rows.map((r) => (r as { id: string }).id);
    expect(await units(), "a suspended assignment opened a unit").toEqual([own]);
    await retype(w, w.contacts.P, ["Seller"]);
    expect((await units()).sort()).toEqual([own, w.units.P].sort());
  });
});
