// What the two halves of the measure of the lock share (row ZL-3, E7): the facts of the pure rule as types, and what differs between
// what the database says of a conversation and what the rule says. Facts → answer: giao-su-kien.db.test.ts. Event → facts:
// giao-chuyen-that.db.test.ts. `askFacts` writes one state straight into the tables, asks about each conversation in it and takes it
// away again.
import { randomUUID } from "node:crypto";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as rule from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs";

import type { World } from "./bang-quyen-world";

export type Num = {
  id: string;
  value: string | null;
  typedFor: string;
  at: number;
  goneAt: number | null;
  unknown?: boolean;
};
export type Conv = {
  id: string;
  person: string;
  account: number;
  contact: string | null;
  saved: string | null;
  claim: string | null;
  startedAt: number | null;
  changedAt: number | null;
  leftMergeAt: number | null;
  before: string | null;
};
export type Facts = {
  t: number;
  account: number;
  connectedAt: number;
  changedAt: number | null;
  contacts: string[];
  numbers: Num[];
  merges: { from: string; to: string; at: number }[];
  removed: string[];
  units: {
    at: string;
    side: string | null;
    live: boolean;
    since: number;
    listing: number;
    /** Both contacts of a merge owned it, and the row of the one that went was closed by that merge. */
    wasBoth?: boolean;
    closedAt?: number;
  }[];
  convs: Conv[];
  found: {
    number: string;
    conv: string | null;
    account: number;
    firstAt: number;
    lastAt: number;
  }[];
  calls: { conv: string; contact: string; number: string; at: number; over: boolean }[];
};
export type Off = Record<string, boolean>;

export const luat = rule as {
  root: (s: Facts, c: string, at?: number) => string;
  standingAt: (s: Facts, c: string) => Num[];
  isSure: (s: Facts, n: Num, v: Conv, c: string, off?: Off) => boolean;
  isOwner: (s: Facts, c: string) => boolean;
  pointsAt: (s: Facts, v: Conv) => { owners: string[] };
  basis: (s: Facts, v: Conv, off?: Off) => string | null;
  toLookUp: (s: Facts, v: Conv, c: string) => Num[];
  why: (s: Facts, v: Conv) => string | null;
  callable: (s: Facts, v: Conv, off?: Off) => { number: string } | null;
  needsReminder: (s: Facts, v: Conv) => boolean;
};

/** Sentences that name no number: nothing is looked up and nobody is called. */
const NO_NUMBER = new Set(["never-wrote", "old-account", "claimed-two"]);

export type Answer = {
  ground: string | null;
  why: string | null;
  /** The number to look up next. */
  number: string | null;
  call: boolean;
  sure: string[];
  /** Open by a number that came into the book after they may have written: whoever reads it is told. */
  reminder: boolean;
};

/** The owner a locked conversation is about: where they stand, or whom they point at. */
function ownerOf(s: Facts, v: Conv): string | undefined {
  const here = v.contact === null ? null : luat.root(s, v.contact);
  const { owners } = luat.pointsAt(s, v);
  return here === null || (!luat.isOwner(s, here) && owners.length > 0) ? owners[0] : here;
}

/** What differs between the database and the rule for one conversation; nothing, when they agree. */
export function apart(s: Facts, v: Conv, got: Answer, off: Off = {}): string[] {
  const ground = luat.basis(s, v, off);
  const out = got.ground === ground ? [] : [`ground ${got.ground} instead of ${ground}`];
  const reminder = v.startedAt !== null && luat.needsReminder(s, v);
  if (got.reminder !== reminder)
    out.push(reminder ? "late number opened without a reminder" : "a reminder nobody needs");
  if (ground !== null || got.ground !== null) return out;
  const why = luat.why(s, v);
  if (got.why !== why) out.push(`why ${got.why} instead of ${why}`);
  const call = luat.callable(s, v, off) !== null;
  if (got.call !== call) out.push(`the call is ${call ? "refused" : "offered"}`);
  const owner = ownerOf(s, v);
  if (owner === undefined || why === null || NO_NUMBER.has(why)) return out;
  const next = luat.toLookUp(s, v, owner).map((n) => n.id);
  if (got.number === null ? next.length > 0 : !next.includes(got.number))
    out.push(`looks up ${got.number} instead of one of ${next.join(" ") || "none"}`);
  const sure = luat
    .standingAt(s, owner)
    .filter((n) => luat.isSure(s, n, v, owner, off))
    .map((n) => n.id);
  if ([...got.sure].sort().join() !== sure.sort().join())
    out.push(`sure are ${got.sure.join(" ") || "none"} instead of ${sure.join(" ") || "none"}`);
  return out;
}

const START = Date.now() - 2 * 86_400_000;
/** An hour of a story as an hour of the database: a minute each, two days ago; before everything, before everything. */
export const hour = (t: number | null) =>
  t === null ? null : t === -Infinity ? "-infinity" : new Date(START + t * 60_000).toISOString();

/** The rows a state is. A contact's conversations, numbers and units stand at the contact that is kept, as the triggers leave them. */
export function rowsOf(
  w: World,
  channelId: string,
  s: Facts,
  /** What each contact is in the book. The rule does not ask: it reads who owns a unit. */
  typesOf: (contact: string) => string[] = () => ["Seller"],
) {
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
        contact_types: typesOf(c),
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
    listing_owners: s.units.map((u) => {
      // A row that closed stays with whoever it stood at just then: a merge closes it at the contact that goes.
      const closedAt = u.live ? null : (u.closedAt ?? s.t);
      const at = luat.root(s, u.at, closedAt === null ? undefined : closedAt - 0.001);
      return {
        id: randomUUID(),
        company_id,
        contact_id: contactOf(at),
        listing_id: id("listing", u.listing),
        contact_type: "Seller",
        side: contactOf(u.side),
        created_by: by,
        created_at: hour(u.since),
        removed_at: hour(closedAt),
        removed_by: u.live ? null : by,
      };
    }),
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

/** What the door of sending said beside the read door, over every state that was asked. */
export type Doors = { twoReasons: string[]; asked: number; unread: number; pressed: string[] };

/** Writes the facts, asks about every conversation, and takes the facts away again. */
export async function askFacts(
  w: World,
  channelId: string,
  s: Facts,
  doors: Doors,
  typesOf?: (contact: string) => string[],
): Promise<Map<string, Answer>> {
  const { rows, account, nameOf } = rowsOf(w, channelId, s, typesOf);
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
      doors.asked += 1;
      if (!readable) doors.unread += 1;
      // Whoever wrote nothing is blocked for that, locked or not; what nobody may read, nobody may answer.
      const read = !readable ? "not-allowed" : wrote ? locked : "never-wrote";
      if (refused !== read)
        doors.twoReasons.push(`${nameOf("conv", id)!}: read ${read}, sending ${refused}`);
    }
    // Then the team lead presses «it was them» straight at the door, with every number of the book the dialog does not show.
    await db.query("select set_config('app.company_id', $1, true)", [w.A]);
    const { rows: pressed } = await db.query<{ id: string; number: string }>(
      `with shown as materialized (select v.id, (app.messaging_callable(v.id)).number_id as number from conversations v where v.company_id = $1)
       select s.id, n.id as number from shown s join contact_numbers n on n.id is distinct from s.number
        where app.messaging_confirm(s.id, n.id, gen_random_uuid()) ? 'confirmed'`,
      [w.A],
    );
    for (const { id, number } of pressed)
      doors.pressed.push(
        `${nameOf("conv", id)!}: opened by a call to ${nameOf("number", number)!}`,
      );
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
