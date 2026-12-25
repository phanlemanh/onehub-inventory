// Row ZL-3 (hop-thu-giao-va-quyen, E7 and E13), migration 076: the database gives the answer of the pure rule in
// _acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs. The end of every story, every state the orders start from and every
// combination of the table that can be played is written straight into the tables, and each conversation in it is asked: on what
// ground it is open, why it is locked, which number to look up, whether a call may open it, and which numbers are sure.
// This is the first half of Step 4 of the plan, facts → answer. The second, event → facts, goes through the doors of 073.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as table from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/bang.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as orders from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/duong.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as judge from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/xet.mjs";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox, one } from "./hop-thu-world";
import { apart, luat, type Answer, type Facts, type Off } from "./khoa-chung";

vi.mock("server-only", () => ({}));

const STATES: [string, Facts][] = [
  ...(told.CASES as [string, Facts, unknown[], unknown][]).map(
    ([name, from, steps]) =>
      [name, (life.story as (from: Facts, ...steps: unknown[]) => Facts)(from, ...steps)] as [
        string,
        Facts,
      ],
  ),
  ...(Object.entries(orders.STARTS) as [string, Facts][]),
  ...(table.CELLS as Record<string, unknown>[]).flatMap((r) => {
    const s = (table.play as (r: unknown) => Facts | null)(r);
    return s ? [[Object.values(r).join(" · "), s] as [string, Facts]] : [];
  }),
];
/** The stories come first, then the states the orders start from; they are the ones asked with a clause left out. */
const STORIES = (told.CASES as unknown[]).length;

let w: World;
let channelId: string;
const answers = new Map<number, Map<string, Answer>>();

const START = Date.now() - 2 * 86_400_000;
/** An hour of a story as an hour of the database: a minute each, two days ago; before everything, before everything. */
const hour = (t: number | null) =>
  t === null ? null : t === -Infinity ? "-infinity" : new Date(START + t * 60_000).toISOString();

/** The rows a state is. A contact's conversations, numbers and units stand at the contact that is kept, as the triggers leave them. */
function rowsOf(s: Facts) {
  const ids = new Map<string, string>();
  const id = (kind: string, name: string | number) => {
    const key = `${kind} ${name}`;
    if (!ids.has(key)) ids.set(key, randomUUID());
    return ids.get(key)!;
  };
  const phones = new Map<string, string>();
  const phone = (value: string | null) => {
    if (value === null) return null;
    if (!phones.has(value)) phones.set(value, `09000001${String(phones.size).padStart(2, "0")}`);
    return phones.get(value)!;
  };
  const contactOf = (c: string | null) => (c === null ? null : id("contact", c));
  const kept = (c: string | null) => (c === null ? null : contactOf(luat.root(s, c)));
  const account = (n: number) => `tai-khoan-${n}`;
  const company_id = w.A;
  const by = w.id.TL;
  const rows = {
    contacts: s.contacts.map((c, n) => {
      const merge = s.merges.find((m) => m.from === c);
      const gone = merge ? hour(merge.at) : s.removed.includes(c) ? hour(s.t) : null;
      // The book wants a first number of its own for each contact; the rule reads contact_numbers.
      const key = `09000009${String(n).padStart(2, "0")}`;
      const all = [key, ...luat.standingAt(s, c).map((x) => phone(x.value)!)];
      return {
        id: contactOf(c),
        company_id,
        full_name: "[Tên]",
        contact_types: ["Seller"],
        phones: [...new Set(all)].join(", "),
        phone_key: key,
        created_by: by,
        owner_member: by,
        lead_source: "Referral",
        merged_into: contactOf(merge?.to ?? null),
        removed_at: gone,
        removed_by: gone && by,
      };
    }),
    listings: [...new Set(s.units.map((u) => u.listing))].map((n) => ({
      id: id("listing", n),
      company_id,
      standard_status: "Incomplete",
      list_price: 3_000_000_000,
    })),
    listing_owners: s.units.map((u) => ({
      id: randomUUID(),
      company_id,
      contact_id: kept(u.at),
      listing_id: id("listing", u.listing),
      contact_type: "Seller",
      side: contactOf(u.side),
      created_by: by,
      created_at: hour(u.since),
      removed_at: u.live ? null : hour(s.t),
      removed_by: u.live ? null : by,
    })),
    contact_numbers: s.numbers.map((n) => ({
      id: id("number", n.id),
      company_id,
      contact_id: kept(n.typedFor),
      phone: phone(n.value),
      side: n.unknown ? null : contactOf(n.typedFor),
      entered_at: hour(n.at),
      gone_at: hour(n.goneAt),
    })),
    conversations: s.convs.map((v) => ({
      id: id("conv", v.id),
      company_id,
      channel_id: channelId,
      account: account(v.account),
      zalo_user: `nguoi-${v.person}`,
      contact_id: kept(v.contact),
      status: "open",
      started_at: hour(v.startedAt ?? s.t),
      last_in_seq: v.startedAt === null ? null : 1,
      last_entry_at: hour(v.startedAt),
      phone_changed_at: hour(v.changedAt),
      saved_contact: kept(v.saved),
      claimed_phone: phone(v.claim),
      stood_before: contactOf(v.before),
      left_merge_at: hour(v.leftMergeAt),
    })),
    number_lookups: s.found.map((f) => ({
      company_id,
      number_id: id("number", f.number),
      account: account(f.account),
      conversation_id: f.conv === null ? null : id("conv", f.conv),
      first_at: hour(f.firstAt),
      last_at: hour(f.lastAt),
    })),
    conversation_entries: s.calls.map((k) => ({
      id: randomUUID(),
      company_id,
      conversation_id: id("conv", k.conv),
      kind: "confirm",
      author_user_id: by,
      author_name: "[Tên]",
      body: "text",
      cut: false,
      request_id: randomUUID(),
      wrote_at: hour(k.at),
      arrived_at: hour(k.at),
      number_id: id("number", k.number),
      owner_contact_id: contactOf(k.contact),
      told_apart: k.over,
    })),
  };
  const nameOf = (kind: string, wanted: string | null) =>
    [...ids]
      .find(([key, value]) => value === wanted && key.startsWith(`${kind} `))?.[0]
      .slice(kind.length + 1) ?? null;
  return { rows, account: account(s.account), nameOf };
}

/** The door of sending names these three itself; every other lock is «locked» there, and the read door says which. */
const SAID_ALIKE = new Set(["never-wrote", "number-changed", "old-account"]);
const twoReasons: string[] = [];
let [asked, unread] = [0, 0];

/** Writes the facts, asks about every conversation, and takes the facts away again. */
async function ask(s: Facts): Promise<Map<string, Answer>> {
  const { rows, account, nameOf } = rowsOf(s);
  const db = w.db.owner;
  await db.query("begin");
  try {
    // Only what is written here counts: no trigger adds a fact, and none is refused for the order the rows come in.
    await db.query("set local session_replication_role = replica");
    await db.query(
      `update messaging_channels set state = 'connected', account = $2, first_connected_at = $3, account_changed_at = $4
        where id = $1`,
      [channelId, account, hour(s.connectedAt), hour(s.changedAt) ?? "infinity"],
    );
    for (const [name, some] of Object.entries(rows)) {
      if (some.length === 0) continue;
      const columns = Object.keys(some[0]!).join(", ");
      await db.query(
        `insert into ${name} (${columns}) select ${columns} from jsonb_populate_recordset(null::${name}, $1::jsonb)`,
        [JSON.stringify(some)],
      );
    }
    await db.query("set local session_replication_role = origin");
    // The door of sending answers a person only: it is the team lead who would press.
    await db.query("select set_config('app.user_id', $1, true)", [w.id.TL]);
    const { rows: said } = await db.query<{
      id: string;
      ground: string | null;
      lock: { why: string; number: string | null; call: boolean } | null;
      sure: string[];
      reminder: boolean;
      refused: string | null;
      wrote: boolean;
      readable: boolean;
    }>(
      `select v.id, app.messaging_ground(v.id) as ground, app.messaging_lock(v.id) as lock,
              array(select n::text from app.messaging_sure_numbers(v.id) n) as sure,
              app.messaging_reminder(v.id) as reminder,
              app.messaging_refusal(c, $2, 'send-text', null, null, v.id) as refused,
              v.last_in_seq is not null as wrote,
              app.messaging_still_allowed(v.company_id, $2, v.contact_id, 'viewConversations', v.id) as readable
         from conversations v join messaging_channels c on c.id = v.channel_id where v.company_id = $1`,
      [w.A, w.id.TL],
    );
    for (const { id, lock, refused, wrote, readable } of said) {
      const why = lock?.why ?? null;
      const locked = why === null || SAID_ALIKE.has(why) ? why : "locked";
      asked += 1;
      if (!readable) unread += 1;
      // Whoever wrote nothing is blocked for that, locked or not; what nobody may read, nobody may answer.
      const read = !readable ? "not-allowed" : wrote ? locked : "never-wrote";
      if (refused !== read)
        twoReasons.push(`${nameOf("conv", id)!}: read ${read}, sending ${refused}`);
    }
    return new Map(
      said.map(({ id, ground, lock, sure, reminder }) => [
        nameOf("conv", id)!,
        {
          ground,
          why: lock?.why ?? null,
          number: nameOf("number", lock?.number ?? null),
          call: lock?.call ?? false,
          sure: sure.map((n) => nameOf("number", n) ?? n),
          reminder,
        },
      ]),
    );
  } finally {
    await db.query("rollback");
  }
}

function faults(states: [string, Facts][], off: Off = {}): string[] {
  return states.flatMap(([name, s], n) =>
    s.convs.flatMap((v) => {
      const got = answers.get(n)?.get(v.id);
      const diff = got ? apart(s, v, got, off) : ["not answered"];
      return diff.map((d) => `the database and the rule disagree: ${name}: ${v.id}: ${d}`);
    }),
  );
}

beforeAll(async () => {
  w = await inbox("su_kien");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

it("the functions that answer are there", async () => {
  const { missing } = await one<{ missing: string[] }>(
    w,
    `select array(select f from unnest(array['app.messaging_ground(uuid)', 'app.messaging_lock(uuid)',
                                            'app.messaging_sure_numbers(uuid)']) f
                   where to_regprocedure(f) is null) as missing`,
  );
  expect(missing).toEqual([]);
});

it("every played state gets the answer of the rule", { timeout: 300_000 }, async () => {
  // Counted, so that an emptied list is not read as a good one.
  expect(STATES).toHaveLength(165 + 13 + 3111);
  for (const [n, [, s]] of STATES.entries()) answers.set(n, await ask(s));
  expect(faults(STATES).slice(0, 20)).toEqual([]);
});

it("the door of sending refuses exactly what the read door calls locked, for the same reason", () => {
  expect(answers.size, "nothing was asked").toBe(STATES.length);
  expect(unread, "nothing was read").toBeLessThan(asked / 10);
  expect(twoReasons.slice(0, 20), "the two doors say two things").toEqual([]);
});

it.each(judge.CLAUSES as string[])("a database without the clause %s would be seen", (clause) => {
  expect(answers.size, "nothing was asked").toBe(STATES.length);
  expect(faults(STATES.slice(0, STORIES), { [clause]: true })).not.toEqual([]);
});
