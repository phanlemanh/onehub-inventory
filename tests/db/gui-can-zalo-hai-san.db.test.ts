// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E8), the two migrations 086 of this row on this lane's Postgres: two brokerages, and
// every function they write asked for one of them with something of the other. As tests/db/khach-hai-san.db.test.ts does for ZL-8a.
//   «as the migrations stand» — nothing of A shows in B, and nothing B does moves anything of A.
//   «taken out» — every condition on the brokerage is taken out, one at a time. Where something else says no as well, that is named,
//   taken out one after the other, and only without all of them does the leak show; the condition alone still holds.
//   «the rules of the table» — two functions leave the brokerage to the rules of `listings`: those are opened, and the leak shows.
// A row that joins two brokerages is refused by a key of the table, so such a scene can only be laid once the key is out.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { SET_CONTEXT_SQL } from "@/modules/identity/with-company";

import { joinB, type Person } from "./bang-quyen-world";
import { seedSampleInventory } from "./can-mau";
import { dropSendWorld, MARK, mayGo, sendWorld, type SendWorld } from "./gui-can-zalo-world";
import { connect, HASH, one, rows } from "./hop-thu-world";
import { PERSON } from "./khach-world";

type Side = "A" | "B";
type Client = SendWorld["writer"];

let w: SendWorld;
/** Leads a team of B and is nobody in A; the other one, TL, leads a team in both. */
const TB = "TB" as Person;
/** Of each brokerage: a unit that may go to a buyer, its mark, and a conversation with a buyer. */
const of = {} as Record<Side, { unit: string; mark: string; talk: string }>;
/** A unit of A that stands in the catalog; the one above waits for its place there. */
let placed: string;

beforeAll(async () => {
  w = await sendWorld("hai_san");
  const { id } = await one<{ id: string }>(
    w,
    "insert into identity.users (email, name) values ('tb@example.test', '[Tên] TB') returning id",
  );
  Object.assign(w.id, { [TB]: id });
  await rows(
    w,
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{TeamLead}')",
    [w.B, id],
  );
  await joinB(w, "TL");
  await connect(w, HASH, "B");
  await mayGo(w, w.theirs, "MAU-B1");
  const { id: talk } = await one<{ id: string }>(
    w,
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
     select c.company_id, c.id, c.account, 'zalo-khach-b', p.id from messaging_channels c join contacts p using (company_id)
      where c.company_id = $1 returning id`,
    [w.B],
  );
  const markOf = async (side: Side, unit: string) =>
    (await one<{ mark: string }>(w, "select app.unit_card_mark($1, $2) as mark", [w[side], unit]))
      .mark;
  const first = w.ready[0]!;
  of.A = { unit: first, mark: await markOf("A", first), talk: w.conversations.M };
  of.B = { unit: w.theirs, mark: await markOf("B", w.theirs), talk };
  await seedSampleInventory(w.db.owner, w.A, { id: w.id[PERSON.D], name: "[Tên] D" });
  ({ id: placed } = await one<{ id: string }>(
    w,
    `select l.id from listings l join listing_units u on u.listing_id = l.id and u.open
      where l.company_id = $1 and l.standard_status = 'Active' order by l.id limit 1`,
    [w.A],
  ));
}, 300_000);
afterAll(() => dropSendWorld(w));

/** A question under one of the roles of the product, for somebody of a brokerage; then the owner of the tables goes on. */
async function ask(
  c: Client,
  role: string,
  who: Person,
  side: Side,
  sql: string,
  values: unknown[],
) {
  await c.query(SET_CONTEXT_SQL, [w.id[who], w[side]]);
  await c.query(`set local role ${role}`);
  const answer = JSON.stringify((await c.query(sql, values)).rows);
  await c.query("reset role");
  return answer;
}
/** A message somebody of this brokerage writes to its buyer in this very transaction. */
async function line(c: Client, side: Side, who: Person, delivery = "delivered"): Promise<string> {
  const { rows: made } = await c.query<{ id: string }>(
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id, wrote_at)
     values ($1, $2, 'out', '[lời]', $3, '[Tên]', $4, gen_random_uuid(), now()) returning id`,
    [w[side], of[side].talk, w.id[who], delivery],
  );
  return made[0]!.id;
}
const CARD = `insert into conversation_cards (company_id, entry_id, position, listing_id, text, mark, for_buyer)
              values ($1, $2, $3, $4, 'Căn hộ', $5, true)`;
const card = (c: Client, side: Side, entry: string, unit: string, position = 1) =>
  c.query(CARD, [w[side], entry, position, unit, MARK]);
const versionOf = async (c: Client, unit: string) =>
  (await c.query<{ version: number }>("select version from listings where id = $1", [unit]))
    .rows[0]!.version;
const remove = async (c: Client, who: Person, unit: string, version: number) =>
  ask(c, "quy_hang_app", who, "B", "select code, reason from app.remove_listing($1, $2)", [
    unit,
    version,
  ]);
const GONE = JSON.stringify([{ code: "ok", reason: null }]);
/** B removes a unit of its own, over which the scene has laid something of A: anything but «ok» is A's doing. */
const heldUp = async (c: Client) =>
  (await remove(c, TB, of.B.unit, await versionOf(c, of.B.unit))) !== GONE;

/** What else says no, how it is taken out, and what is seen while it stands: the name of the refusal, or `APART`. */
interface Layer {
  out: string | { without: number };
  seen: string;
}
const APART = "apart";
const key = (table: string, name: string): Layer => ({
  out: `alter table ${table} drop constraint ${name}`,
  seen: `refused by ${name}`,
});
const UNIT_KEY = key("conversation_cards", "conversation_cards_listing");
const ENTRY_KEY = key("conversation_cards", "conversation_cards_entry");
/** Opens the boundary between brokerages of the units and leaves the other rules of the table as they are. */
const OPEN_LISTINGS = "create policy opened_for_the_test on listings for select using (true)";

interface Condition {
  /** As the function writes it. */
  is: string;
  /** What a person of the product would say went wrong, once nothing holds it. */
  leak: string;
  behind: readonly Layer[];
  /** Lays the scene, asks, and says whether anything of A showed or moved. */
  leaks: (c: Client) => Promise<boolean>;
}
/** The functions of the two migrations, with their conditions on the brokerage in the order they are written. */
const FUNCTIONS: Record<string, readonly Condition[]> = {
  buyer_cards_stand: [
    {
      is: "l.company_id = n.company_id",
      leak: "a unit of A is stored in a message of B",
      behind: [
        {
          out: `create or replace function app.listing_read_by_me(listing uuid) returns boolean
                  language sql stable set search_path = pg_catalog, pg_temp as 'select true'`,
          seen: "refused by conversation_cards_insert_by_permission",
        },
        UNIT_KEY,
        // The function runs with the rights of whoever writes: the rules of the table hide the unit of A from it.
        { out: OPEN_LISTINGS, seen: APART },
      ],
      leaks: async (c) => {
        const entry = await line(c, "B", TB);
        return ask(c, "quy_hang_app", TB, "B", CARD, [w.B, entry, 1, of.A.unit, MARK]).then(
          () => true,
          (error: { constraint?: string }) => {
            // Its own refusal: a unit of A is told as one that is gone.
            if (error.constraint === "conversation_cards_unit_here") return false;
            throw error;
          },
        );
      },
    },
  ],
  remove_listing: [
    {
      is: "l.company_id = v_company",
      leak: "B is told of a unit of A by asking to remove it",
      behind: [],
      leaks: async (c) => {
        const version = await versionOf(c, of.A.unit);
        for (const who of [TB, "TL"] as const)
          if (
            (await remove(c, who, of.A.unit, version)) !==
            (await remove(c, who, randomUUID(), version))
          )
            return true;
        return false;
      },
    },
    {
      is: "s.company_id = v_company",
      leak: "a link of A keeps B from removing its own unit",
      behind: [
        key("share_link_listing", "share_link_listing_listing"),
        {
          out: "drop trigger share_link_listing_not_removed on share_link_listing",
          seen: "refused by share_link_listing: listing removed",
        },
      ],
      leaks: async (c) => {
        await c.query(
          `with link as (insert into share_link (company_id, sender_id, code) values ($1, $2, 'MAUHAISANMAUHAISANMAU1') returning id)
           insert into share_link_listing (share_link_id, listing_id, company_id, position) select id, $3, $1, 0 from link`,
          [w.A, w.id[PERSON.K], of.B.unit],
        );
        return heldUp(c);
      },
    },
    {
      is: "e.company_id = c.company_id",
      leak: "a message of A, under a card of B, keeps B from removing its own unit",
      behind: [ENTRY_KEY],
      leaks: async (c) => {
        await card(c, "B", await line(c, "A", PERSON.K), of.B.unit);
        return heldUp(c);
      },
    },
    {
      is: "c.company_id = v_company",
      leak: "a card of A keeps B from removing its own unit",
      behind: [
        UNIT_KEY,
        {
          out: "drop trigger buyer_cards_stand on conversation_cards",
          seen: "refused by conversation_cards_unit_here",
        },
      ],
      leaks: async (c) => {
        await card(c, "A", await line(c, "A", PERSON.K), of.B.unit);
        return heldUp(c);
      },
    },
    // The last three write. The first condition has found the unit in this brokerage before any of them is reached.
    {
      is: "l.company_id = v_company",
      leak: "B removed a unit of A",
      behind: [{ out: { without: 0 }, seen: APART }],
      leaks: async (c) => {
        await remove(c, TB, of.A.unit, await versionOf(c, of.A.unit));
        const { rows: there } = await c.query(
          "select from listings where id = $1 and removed_at is null",
          [of.A.unit],
        );
        return there.length === 0;
      },
    },
    ...(
      [
        ["listing_units", "B freed the place a unit of A has in the catalog", () => placed],
        ["listing_pending_units", "B freed the place a unit of A waits for", () => of.A.unit],
      ] as const
    ).map(([table, leak, unit]): Condition => ({
      is: "u.company_id = v_company",
      leak,
      behind: [{ out: { without: 0 }, seen: APART }],
      leaks: async (c) => {
        await remove(c, TB, unit(), await versionOf(c, unit()));
        const { rows: open } = await c.query(
          `select from ${table} where listing_id = $1 and open`,
          [unit()],
        );
        return open.length === 0;
      },
    })),
  ],
  unit_buyer_refusal: [
    {
      is: "l.company_id = p_company",
      leak: "B is told how a unit of A stands",
      behind: [],
      leaks: async (c) => {
        const told = (unit: string) =>
          ask(c, "quy_hang_identity", TB, "B", "select app.unit_buyer_refusal($1, $2, $3) as why", [
            w.B,
            unit,
            of.A.mark,
          ]);
        return (await told(of.A.unit)) !== (await told(randomUUID()));
      },
    },
  ],
  unit_card_refusal_at_grant: [
    {
      is: "c.company_id = p_company",
      leak: "the units of a message of A are looked at for B",
      behind: [],
      leaks: async (c) => {
        const entry = await line(c, "A", PERSON.K, "sending");
        await card(c, "A", entry, of.A.unit);
        return (await atGrant(c, "B", entry)) !== (await atGrant(c, "B", randomUUID()));
      },
    },
  ],
  note_moved_units: [
    {
      is: "c.company_id = new.company_id",
      leak: "a message of B wrote on a card of A",
      behind: [ENTRY_KEY],
      leaks: async (c) => {
        const entry = await line(c, "B", TB, "sending");
        await card(c, "B", entry, of.B.unit);
        await card(c, "A", entry, of.A.unit, 2);
        const noted = await didNotGo(c, entry);
        // The mark of these cards is that of no unit: its own card is always noted, or nothing was measured.
        expect(noted[w.B], "the card of the message itself was not noted").toBe("unit-changed");
        return noted[w.A] !== null;
      },
    },
  ],
  listing_read_by_me: [],
};
const atGrant = (c: Client, side: Side, entry: string) =>
  ask(
    c,
    "quy_hang_messaging",
    TB,
    "B",
    "select app.unit_card_refusal_at_grant($1, $2, $3, $4) as why",
    [w[side], w.id[PERSON.K], w.contacts.M, entry],
  );
/** The service says the message did not go because of a unit; what is then noted, by the brokerage of the card. */
async function didNotGo(c: Client, entry: string): Promise<Record<string, string | null>> {
  await c.query(
    "update conversation_entries set delivery = 'not-sent', why = 'unit-changed' where id = $1",
    [entry],
  );
  const { rows: cards } = await c.query<{ company_id: string; moved: string | null }>(
    "select company_id, moved from conversation_cards where entry_id = $1",
    [entry],
  );
  return Object.fromEntries(cards.map((x) => [x.company_id, x.moved]));
}

const CONDITION = /\b\w+\.company_id = (?:\w+\.company_id|p_company|v_company)\b/g;
const bodyOf = async (c: Client, name: string) =>
  (await c.query<{ d: string }>("select pg_get_functiondef(('app.' || $1)::regproc) as d", [name]))
    .rows[0]!.d;
/** Writes the function again without these conditions, by their place in it. */
async function takeOut(c: Client, name: string, without: ReadonlySet<number>): Promise<void> {
  const body = await bodyOf(c, name);
  const found = body.match(CONDITION) ?? [];
  // By place alone another one would be taken out, once one of them is gone from the migration.
  for (const n of without)
    if (found[n] !== FUNCTIONS[name]![n]!.is)
      expect.fail(`${name}: condition ${n} is not where it is listed, so it cannot be taken out`);
  let at = -1;
  await c.query(body.replace(CONDITION, (is) => (without.has((at += 1)) ? "true" : is)));
}
/** Everything in one transaction that never commits: the scene, what is taken out, and what B was told. */
async function undone<T>(run: (c: Client) => Promise<T>): Promise<T> {
  await w.writer.query("begin");
  try {
    return await run(w.writer);
  } finally {
    await w.writer.query("rollback");
  }
}
/** What is seen of one condition with `layers` of what stands behind it out, and itself in or out. */
const seen = (name: string, n: number, { alone, layers }: { alone: boolean; layers: number }) =>
  undone(async (c) => {
    const { behind, leaks, leak } = FUNCTIONS[name]![n]!;
    const without = new Set(alone ? [] : [n]);
    for (const { out } of behind.slice(0, layers))
      if (typeof out === "string") await c.query(out);
      else without.add(out.without);
    if (without.size > 0) await takeOut(c, name, without);
    try {
      return (await leaks(c)) ? leak : APART;
    } catch (error) {
      const { code, constraint, message } = error as {
        code?: string;
        constraint?: string;
        message: string;
      };
      // Only what the database refuses is an answer; a scene that is wrong is not.
      if (code !== "23503" && code !== "23514" && code !== "42501") throw error;
      return `refused by ${constraint ?? /policy "(\w+)"/.exec(message)?.[1] ?? message}`;
    }
  });
/** Says in full what was seen: the runner would cut a long sentence short. */
const saw = (got: string, want: string, when: string) => {
  if (got !== want) expect.fail(`${when}: ${got} (it should be: ${want})`);
};
const CASES = Object.entries(FUNCTIONS).flatMap(([name, conditions]) =>
  conditions.map(({ is, leak }, n) => ({ name, n, is, leak })),
);

describe("as the migrations stand", () => {
  it.each(CASES)("$name, condition $n: never «$leak»", async ({ name, n }) => {
    const { behind } = FUNCTIONS[name]![n]!;
    saw(await seen(name, n, { alone: true, layers: 0 }), behind[0]?.seen ?? APART, name);
  });

  it("the measure is not blind: each of them answers and acts for its own brokerage", async () => {
    const { A, B } = of;
    await undone(async (c) => {
      const mine = (side: Side, { unit, mark }: { unit: string; mark: string }) =>
        ask(c, "quy_hang_identity", TB, "B", "select app.unit_buyer_refusal($1, $2, $3) as why", [
          ...[w[side], unit, mark],
        ]);
      const fits = JSON.stringify([{ why: null }]);
      expect([await mine("A", A), await mine("B", B)], "a unit that may go").toEqual([fits, fits]);
      const entry = await line(c, "A", PERSON.K, "sending");
      await card(c, "A", entry, A.unit);
      expect(await atGrant(c, "A", entry), "a card with an old mark").toBe(
        JSON.stringify([{ why: "unit-changed" }]),
      );
      expect(await didNotGo(c, entry)).toEqual({ [w.A]: "unit-changed" });
      // The lead of B writes a card of a unit of B, and removes that unit once the message is known not to have gone.
      const inB = await line(c, "B", TB);
      await ask(c, "quy_hang_app", TB, "B", CARD, [w.B, inB, 1, B.unit, MARK]);
      const version = await versionOf(c, B.unit);
      expect(await remove(c, TB, B.unit, version), "a unit that was sent").toBe(
        JSON.stringify([{ code: "blocked", reason: "sent" }]),
      );
      await didNotGo(c, inB);
      expect(await remove(c, TB, B.unit, version), "a unit of its own").toBe(GONE);
    });
  });
});

describe("taken out", () => {
  it("every function the two migrations write is above, with every condition on the brokerage it has", async () => {
    const dir = join(process.cwd(), "db/migrations");
    const files = readdirSync(dir).filter((f) =>
      /^086_(gui_can_qua_zalo|hoi_khach_mot_lan)\.sql$/.test(f),
    );
    expect(files).toHaveLength(2);
    const made = files.flatMap((f) =>
      [
        ...readFileSync(join(dir, f), "utf8").matchAll(
          /^create (?:or replace )?function app\.(\w+)\(/gm,
        ),
      ].map((m) => m[1]!),
    );
    expect([...new Set(made)].sort()).toEqual(Object.keys(FUNCTIONS).sort());
    for (const [name, conditions] of Object.entries(FUNCTIONS)) {
      const body = await bodyOf(w.writer, name);
      expect(body.match(CONDITION) ?? [], `${name}: its conditions on the brokerage`).toEqual(
        conditions.map(({ is }) => is),
      );
      // One written another way would be taken out by nobody. Only one function names the brokerage besides: it hands on that of the card.
      expect(
        body.replace(CONDITION, "").match(/\b(?:\w+\.)?company_id\b/g) ?? [],
        `${name}: names the brokerage outside its conditions`,
      ).toEqual(name === "note_moved_units" ? ["c.company_id"] : []);
    }
  });

  it.each(CASES)(
    "$name, condition $n («$is»): without it and all that stands behind it, «$leak»",
    async ({ name, n, leak }) => {
      const { behind } = FUNCTIONS[name]![n]!;
      // The condition in its place first: were it gone from the migration, this says what leaks. Then the same without it.
      for (const alone of [true, false])
        for (let layers = 0; layers <= behind.length; layers += 1)
          saw(
            await seen(name, n, { alone, layers }),
            behind[layers]?.seen ?? (alone ? APART : leak),
            `${name}, ${alone ? "with" : "without"} the condition, ${layers} of ${behind.length} behind it out`,
          );
    },
  );
});

describe("the rules of the table", () => {
  /** What the lead of B, the lead of both and the owner of the tables are told of a unit. */
  const read = (c: Client, who: Person, side: Side, unit: string) =>
    ask(c, "quy_hang_app", who, side, "select app.listing_read_by_me($1) as here", [unit]);
  const [YES, NO] = [true, false].map((here) => JSON.stringify([{ here }]));

  it("listing_read_by_me, asked from B: a unit of A is one that exists nowhere; the rules say so, not the function", async () => {
    await undone(async (c) => {
      expect(await read(c, "TL", "A", of.A.unit), "in A it is there").toBe(YES);
      for (const who of [TB, "TL"] as const) {
        expect(await read(c, who, "B", of.B.unit), `${who}: a unit of B`).toBe(YES);
        expect(
          await read(c, who, "B", of.A.unit),
          `${who} in B reads that a unit of A is there`,
        ).toBe(NO);
        expect(await read(c, who, "B", randomUUID()), `${who}: no unit at all`).toBe(NO);
      }
      // The function itself keeps nothing apart: whoever the rules do not bind is told yes.
      const { rows: free } = await c.query("select app.listing_read_by_me($1) as here", [
        of.A.unit,
      ]);
      expect(JSON.stringify(free), "the owner of the tables").toBe(YES);
      await c.query(OPEN_LISTINGS);
      expect(await read(c, TB, "B", of.A.unit), "the rules opened: the leak does not show").toBe(
        YES,
      );
      expect(await read(c, TB, "B", randomUUID()), "the rules opened: no unit at all").toBe(NO);
    });
  });

  it("buyer_cards_stand without its own condition: the rules alone keep a unit of A out of a message of B", async () => {
    const { behind, leaks } = FUNCTIONS["buyer_cards_stand"]![0]!;
    const [reads, unitKey] = behind;
    const written = (rules: "in" | "out") =>
      undone(async (c) => {
        for (const { out } of [reads!, unitKey!]) await c.query(out as string);
        if (rules === "out") await c.query(OPEN_LISTINGS);
        await takeOut(c, "buyer_cards_stand", new Set([0]));
        return leaks(c);
      });
    expect(await written("in"), "a unit of A is stored in a message of B").toBe(false);
    expect(await written("out"), "the rules opened: the leak does not show").toBe(true);
  });
});
