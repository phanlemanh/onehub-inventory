// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E2, E6): a lock names one reason, and a change of the owner's number or of the brokerage's
// account goes before every reason that is about the person. Whoever was in doubt stays in doubt, whatever changes after: each
// reason × (a number corrected, the account changed, both, and then the right person found). The states are the stories of row ZL-3, so a reason that its rule
// gains is asked here as well. Whose words answer a question on Today, and which conversation a record opens, are asked with the
// product's own statements, never with a copy of their rule. The scenes, through the doors: nhan-chu-nha-gat-ra.db.test.ts.
import { afterAll, beforeAll, expect, it, vi } from "vitest";

// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as told from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/ca.mjs";
// @ts-expect-error -- a plain .mjs file of an acceptance record, no type declarations
import * as life from "../../_acceptance/hop-thu-giao-va-quyen/rang/khoa/viec.mjs";
import { ANSWERERS } from "@/modules/messaging/ask-store";
import { byCertainty } from "@/modules/messaging/certainty";
import { LOCKS } from "@/modules/messaging/lock";
import { newestTalks } from "@/modules/messaging/relation-store";

import { dropWorld, type World } from "./bang-quyen-world";
import { channel, inbox } from "./hop-thu-world";
import { hour, luat, rowsOf, type Facts } from "./khoa-chung";

vi.mock("server-only", () => ({}));

type Event = [string, ...unknown[]];
/** Every number that stands is corrected, and the new one of the first shows somebody nobody knew, who writes at once. */
function followed(s: Facts | null, contact: string): Facts | null {
  const value = s && luat.standingAt(s, contact)[0]?.value;
  if (!value) return null;
  return (
    [
      ["zalo", value, "moi"],
      ["look", contact, value],
      ["write", "moi"],
    ] as Event[]
  ).reduce<Facts | null>((now, event) => now && step(now, event), s);
}
const { connected, start, step, story } = life as {
  /** Zalo is connected by now; the numbers typed before are older than that. */
  connected: (s: Facts) => Facts;
  /** Nothing has happened yet; `zalo` says who answers to a number. */
  start: (zalo: Record<string, string>) => Facts;
  step: (s: Facts, event: Event) => Facts | null;
  story: (s: Facts, ...events: Event[]) => Facts;
};
const STATES = (told.CASES as [string, Facts, Event[], unknown][]).map(
  ([name, from, events]) => [name, story(from, ...events)] as const,
);

/** The owner's numbers are corrected: every one that stands there, or only one of them. */
const corrected = (s: Facts, contact: string, only?: string) =>
  [...new Set(luat.standingAt(s, contact).map((n) => n.value!))]
    .filter((value) => only === undefined || value === only)
    .reduce<Facts | null>(
      (now, value) => now && step(now, ["edit", contact, value, `${value}*`]),
      s,
    );
const moved = (s: Facts | null) => s && step(s, ["changeAccount", 9]);
const FOUND = "a number, and the right person is found";
const CHANGES = ["a number", "the account", "both", FOUND] as const;
type Change = (typeof CHANGES)[number];
function changes(s: Facts, contact: string): [Change, Facts][] {
  const values = [...new Set(luat.standingAt(s, contact).map((n) => n.value!))];
  const numbers = [
    corrected(s, contact),
    ...(values.length > 1 ? values.map((v) => corrected(s, contact, v)) : []),
  ];
  return [
    ...numbers.map((n) => ["a number", n] as const),
    ["the account", moved(s)] as const,
    ...numbers.map((n) => ["both", moved(n)] as const),
    ...[...numbers, ...numbers.map(moved)].map((n) => [FOUND, followed(n, contact)] as const),
  ].flatMap(([change, after]) =>
    after && after !== s ? [[change, after] as [Change, Facts]] : [],
  );
}

let w: World;
let channelId: string;
beforeAll(async () => {
  w = await inbox("che_khoa");
  channelId = (await channel(w)).id;
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** The statements of the product, asked by the owner of the tables: the rule that is read is the same, without the right to look. */
const plain = (sql: string) => {
  const asked = /app\.conversation_lock\((\w+\.id)\)/;
  expect(sql, "the statement asks the lock in another way").toMatch(asked);
  // No person asks here, so who may be told of an undone merge is left out: the mark itself is read.
  return sql
    .replace(asked, "jsonb_build_object('unsure', app.messaging_unsure($1))")
    .replace(
      "app.conversation_given() g",
      "(select id as conversation_id, left_merge_at is not null as left_merge from conversations) g",
    );
};
const ANSWERS = `
  select v.id, app.messaging_lock(v.id) ->> 'why' as why, app.messaging_unsure(v.id) as unsure,
         array(${plain(ANSWERERS)}) as answers
    from conversations v where v.company_id = $1`;
const mine = "select id from contacts where company_id = $1";
const OPENED = `
  select p.id as product, q.id as everywhere from (${plain(newestTalks(mine))}) p
    full join (select distinct on (v.contact_id) v.contact_id, v.id
                 from conversations v cross join lateral (select app.messaging_unsure(v.id) as unsure offset 0) l
                where v.contact_id in (${mine}) and v.last_entry_at is not null
                order by v.contact_id, ${byCertainty("l.unsure")}, v.last_entry_at desc, v.id) q using (contact_id)
   where p.id is distinct from q.id`;

/** `answers`: the conversations whose words answer a question that was put in this one. */
type Said = { why: string | null; unsure: string | null; answers: string[] };
/** Of the conversations that are open, by what opened them: how many there were, and those that carry the mark all the same. */
const OPEN = `
  select v.id, app.messaging_ground(v.id) as ground, app.messaging_not_surely_owner(v) as aside
    from conversations v where v.id = any ($1)`;
const grounds = new Map<string, number>();
const markedOpen: string[] = [];
/** A record that opens another conversation than it would if every lock were asked. */
const opened: string[] = [];
/** What the database says of every conversation of a state, by the name it has there. */
async function said(s: Facts): Promise<Map<string, Said>> {
  const { rows, account, nameOf } = rowsOf(w, channelId, s);
  const db = w.db.owner;
  await db.query("begin");
  try {
    await db.query("set local session_replication_role = replica");
    await db.query(
      `update messaging_channels set state = 'connected', account = $2, first_connected_at = $3, account_changed_at = $4 where id = $1`,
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
    // The triggers are off here: the side of the owners, whose hour a record reads, is written by hand (row ZL-8a).
    await db.query(
      `insert into conversation_sides (company_id, conversation_id, transaction_side, last_in_seq, last_entry_at)
       select company_id, id, 'list', last_in_seq, last_entry_at from conversations where company_id = $1 and last_entry_at is not null`,
      [w.A],
    );
    const { rows: got } = await db.query<Said & { id: string }>(ANSWERS, [w.A]);
    const open = got.filter((one) => one.why === null).map((one) => one.id);
    for (const { id, ground, aside } of (
      await db.query<{ id: string; ground: string | null; aside: boolean }>(OPEN, [open])
    ).rows) {
      grounds.set(ground ?? "none", (grounds.get(ground ?? "none") ?? 0) + 1);
      if (aside) markedOpen.push(`${nameOf("conv", id)}, opened by ${ground}`);
    }
    // Whoever wrote last, and then the other way round.
    for (const order of ["", "the other way round: "]) {
      if (order)
        for (const table of ["conversations", "conversation_sides"])
          await db.query(
            `update ${table} set last_entry_at = timestamptz '2026-01-01' - (last_entry_at - timestamptz '2026-01-01') where company_id = $1`,
            [w.A],
          );
      for (const r of (await db.query<{ product: string; everywhere: string }>(OPENED, [w.A])).rows)
        opened.push(
          `${order}${nameOf("conv", r.product)} instead of ${nameOf("conv", r.everywhere)}`,
        );
    }
    return new Map(
      got.map(({ id, ...answer }) => [
        nameOf("conv", id)!,
        { ...answer, answers: answer.answers.map((one) => nameOf("conv", one)!) },
      ]),
    );
  } finally {
    await db.query("rollback");
  }
}

/** The reasons that name no person: they go before the others, and hid them. */
const MASKS = ["never-wrote", "number-changed", "old-account"];
/** Not certain by now, while somebody else at the owner is: whoever was asked was the wrong person. */
const isMistake = (id: string, now: Said) =>
  now.why === "number-changed" && now.unsure !== null && now.answers.some((other) => other !== id);
/** What is wrong with the answers after a change, or nothing. */
function wrong(
  s: Facts,
  conv: Facts["convs"][number],
  was: Said,
  now: Said,
  after: ReadonlyMap<string, Said>,
) {
  const certain = (id: string) => after.get(id)!.unsure === null;
  if (now.answers.some((id) => id !== conv.id && !certain(id)))
    return "somebody else, in doubt, answers for the owner";
  const answersOwn = now.answers.includes(conv.id);
  const mistaken = isMistake(conv.id, now);
  if (mistaken && answersOwn) return "the wrong person answers beside the owner";
  if (was.unsure === null) {
    // Certain only by the number that a call on another account named: with that number the call is gone too.
    const byCall =
      now.unsure === "once-set-aside" &&
      s.calls.some(
        (k) => k.over && s.convs.some((v) => v.id === k.conv && v.account !== conv.account),
      );
    return answersOwn || byCall || mistaken ? undefined : "the owner is in doubt";
  }
  if (now.unsure === null) return "somebody in doubt told as the owner";
  if (was.unsure === "other-confirmed" && now.unsure !== was.unsure) return "set aside no more";
  // Hidden only because somebody else was certain, and nobody is any more: then whoever was asked is all that is known.
  if (was.answers.length === 0 && answersOwn) return "an answer that was taken back is back";
  return undefined;
}
const cells = new Map<string, number>();
/** States with a wrong person beside a certain owner. */
let mistakes = 0;
/** The states that were asked to the end, by their place in the list. */
const asked: number[] = [];
/** One long case was cut by its time on a busy machine, and so was a sixth of it. Neighbours in the list are alike, so a group takes every twelfth state. */
const GROUPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

it.for(GROUPS)(
  "every state is asked before and after each change, group %i",
  { timeout: 120_000 },
  async (group, { signal }) => {
    const faults: string[] = [];
    const openedBefore = opened.length;
    for (const [place, [name, s]] of STATES.entries()) {
      if (place % GROUPS.length !== group) continue;
      // A group that is out of time stops, and writes nothing into the scene of the next one.
      signal.throwIfAborted();
      const before = await said(s);
      for (const v of s.convs) {
        const was = before.get(v.id)!;
        // Whoever stands at no contact has words that answer no question; whoever wrote nothing has none.
        if (v.contact === null || v.startedAt === null || MASKS.includes(was.why ?? "")) continue;
        const here = luat.root(s, v.contact);
        const doubt = was.why ?? "certain";
        if (was.unsure !== was.why)
          faults.push(`${name}: ${v.id}: unsure ${was.unsure}, locked ${was.why}`);
        for (const [change, after] of changes(s, here)) {
          const all = await said(after);
          const now = all.get(v.id)!;
          if (isMistake(v.id, now)) mistakes += 1;
          const cell = `${doubt} × ${change}`;
          cells.set(cell, (cells.get(cell) ?? 0) + 1);
          const where = `${cell}: ${name}: ${v.id}: unsure ${now.unsure}, locked ${now.why}`;
          if (!MASKS.includes(now.why ?? "")) faults.push(`the change hides nothing: ${where}`);
          else {
            const fault = wrong(s, v, was, now, all);
            if (fault) faults.push(`${fault}: ${where}`);
          }
        }
      }
      asked.push(place);
    }
    expect(faults.slice(0, 20)).toEqual([]);
    expect(
      opened.slice(openedBefore).slice(0, 20),
      "a record opens another conversation than its rule says",
    ).toEqual([]);
  },
);

/**
 * Two people at one contact on one account, and nothing else that could tell them apart: no number they gave, none corrected, no
 * merge, no call. Only one of them is certain. None of the states above is one of these, so the record of such a contact is asked here.
 */
const TWO_PEOPLE: [string, Event[]][] = [
  [
    "the number that showed the first of them stands at an owner as well",
    [
      ["type", "A", "p"],
      ["type", "B", "p"],
      ["look", "B", "p"],
      ["write", "X"],
      ["type", "B", "y"],
      ["look", "B", "y"],
      ["write", "Y"],
      ["unit", "A"],
    ],
  ],
  [
    "both stood at the owner before the lookups were kept",
    [
      ["type", "A", "p"],
      ["unit", "A"],
      ["look", "A", "p"],
      ["write", "X"],
      ["type", "A", "y"],
      ["look", "A", "y"],
      ["write", "Y"],
      ["release"],
    ],
  ],
];
it.for(TWO_PEOPLE)(
  "a record opens the one who is certain, of two people on one account: %s",
  async ([, events]) => {
    const s = story(connected(start({ p: "X", y: "Y" })), ...events);
    const marks = s.convs.flatMap((v) => [v.claim, v.changedAt, v.leftMergeAt]);
    expect([...marks.filter((m) => m !== null), ...s.merges, ...s.calls], "told apart").toEqual([]);
    const before = opened.length;
    const all = await said(s);
    expect(all.get("X1")!.unsure, "the first of them is certain").not.toBeNull();
    expect(all.get("Y1")!.unsure, "the second of them is in doubt").toBeNull();
    expect(opened.slice(before), "a record opens another conversation than its rule says").toEqual(
      [],
    );
  },
);

it("every state is asked once, whatever its group", () => {
  if (process.env.KE)
    process.stderr.write(
      [...cells].map(([c, n]) => `${n}\t${c}`).join("\n") +
        `\n${asked.length} of ${STATES.length} states\n${mistakes} mistakes\nopen: ${JSON.stringify([...grounds])}, of them set aside: ${markedOpen.length}\n`,
    );
  expect(asked.toSorted((a, b) => a - b)).toEqual([...STATES.keys()]);
  expect(mistakes, "no state has a wrong person beside a certain owner").toBeGreaterThan(0);
});

it("no reason and no change is left out", () => {
  const wanted = ["certain", ...LOCKS].flatMap((why) =>
    CHANGES.map((change) => `${why} × ${change}`),
  );
  expect(wanted.filter((cell) => !cells.has(cell))).toEqual([]);
});

// The lock would say "aside" of an open conversation as well. There is none: what opens one is what tells that this is the owner.
it("whoever may be written to is never one whom nobody may invite, whatever opened the conversation", () => {
  expect(markedOpen.slice(0, 20), "an open conversation that nobody may invite").toEqual([]);
  expect([...grounds.keys()].sort()).toEqual(["call", "lookup", "stranger"]);
});
