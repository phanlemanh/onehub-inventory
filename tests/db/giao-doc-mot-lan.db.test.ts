// Row ZL-3 (hop-thu-giao-va-quyen, eval E2): migration 077_tinh_mot_lan_luat_doc.sql changes how often the rules of the inbox ask for
// a list, never who reads or writes what.
//   «same rows» — eleven callers read, mark done and annotate the same rows before and after it, on one world: «before» is the real
//     rule of the migrations that run ahead of it, never one rebuilt from the database it is compared with. Somebody who keeps
//     units in two brokerages has a scene of their own.
//   «how often» — the product's own statements ask for a list as often with thirty owners as with two, also while the database
//     last counted its tables when they were nearly empty. Asked once a row, 500 owners took close to a minute. This and the
//     wording of the rules are read with every migration in: a later one that writes a rule back the slow way turns them red.
import { readdirSync, readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readKeptUnits } from "@/modules/listings/server";
import { createPool, type DbClient } from "@/modules/identity/with-company";
import { readConversation, readInbox } from "@/modules/messaging/conversation-store";
import { readRelations } from "@/modules/messaging/relation-store";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { assign, changeKeeper, invite, lock, removeContact, saveAs, stranger } from "./giao-world";
import {
  as,
  bring,
  channel,
  connect,
  contact,
  conversationOf,
  HASH_2,
  inbox,
  look,
  mergeContacts,
  message,
  nameOf,
  nobody,
  rows,
  saw,
  unit,
} from "./hop-thu-world";

const MIGRATION = "077_tinh_mot_lan_luat_doc.sql";
const NUMBER = Number(MIGRATION.slice(0, 3));
/** Files of the same number that migrate.sh runs first: it sorts by full name, and `upTo` counts by number only. */
const AHEAD = readdirSync("db/migrations")
  .filter((f) => f.startsWith(MIGRATION.slice(0, 4)) && f < MIGRATION)
  .sort();
const CHANGED = [
  "conversation_entries.conversation_entries_insert_by_permission",
  "conversations.conversations_read_by_permission",
  "conversations.conversations_update_by_permission",
  "messaging_relations.messaging_relations_read_by_permission",
];

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

type Rule = { rule: string; said: string };
const rules = (w: World) =>
  rows<Rule>(
    w,
    `select tablename || '.' || policyname as rule, concat_ws(' ', permissive, roles, cmd, qual, with_check) as said
       from pg_policies order by 1`,
  );

/** One file and nothing behind it: what a later row changes on purpose is not this comparison's to judge. */
const apply = (w: World, file: string) =>
  w.db.owner.query(readFileSync(`db/migrations/${file}`, "utf8"));

/** The world of «before»: every migration that runs ahead of this one, and nothing behind it. */
async function before(): Promise<World> {
  const w = await world(`giao_doc_truoc_${process.pid}`, undefined, NUMBER - 1);
  worlds.push(w);
  for (const f of AHEAD) await apply(w, f);
  return w;
}

const CALLERS = ["LA", "X", "F", "L", "H", "BA", "TL", "CA", "Y"] as const;
const ids = async (c: DbClient, sql: string) =>
  ((await c.query(sql)).rows as { id: string }[]).map((r) => r.id).sort();

/** Every row this person reads, may mark done and may annotate, by id. */
async function reach(w: World, who: Person, company: string, talks: string[]) {
  const author = await nameOf(w, who, company === w.A ? "A" : "B").catch(() => "[Tên]");
  return asPerson(w, who, company, async (c) => {
    const notes: string[] = [];
    for (const talk of talks) {
      await c.query("savepoint note");
      const said = await c
        .query(
          `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
           values ($1, $2, 'note', $3, $4, 'ghi', gen_random_uuid())`,
          [company, talk, w.id[who], author],
        )
        .catch((err: { code?: string }) => {
          if (err.code !== "42501") throw err;
          return null;
        });
      await c.query("rollback to savepoint note");
      if (said) notes.push(talk);
    }
    return {
      talks: await ids(c, "select id from conversations"),
      lines: await ids(c, "select id from conversation_entries"),
      known: await ids(c, "select id from messaging_relations"),
      owners: await ids(c, "select o.id from app.my_owner_contacts() o (id)"),
      done: await ids(c, "update conversations set status = 'done' returning id"),
      notes: notes.sort(),
    };
  });
}
type Reach = Awaited<ReturnType<typeof reach>>;

async function everybody(w: World): Promise<Record<string, Reach>> {
  const talks = (await rows<{ id: string }>(w, "select id from conversations")).map((r) => r.id);
  const out: Record<string, Reach> = {};
  for (const who of CALLERS)
    out[who] = await reach(w, who as Person, who === "Y" ? w.B : w.A, talks);
  // X is an admin in the other company, where nobody of A may be seen.
  out["X in B"] = await reach(w, "X", w.B, talks);
  // Y has no place in A at all, and asks as if they had.
  out["Y in A"] = await reach(w, "Y", w.A, talks);
  return out;
}

/** One conversation of every kind the rules tell apart, in A, and one in B. */
async function scene(w: World): Promise<void> {
  await connect(w);
  await invite(w, "F", "ListAgent");
  await invite(w, "L", "ListAgent");
  await invite(w, "H", "ListAgent", "CompanyAdmin");
  let n = 0;
  const talk = async (keeper: Person, name: string) => {
    const phone = `09000000${String((n += 1)).padStart(2, "0")}`;
    const owner = await contact(w, [phone]);
    const listing = await unit(w, keeper, owner);
    await look(w, keeper, owner, phone, saw(`u-${name}`, "none"));
    await bring(w, await message(w, `u-${name}`, "chào"));
    return { owner, listing, id: (await conversationOf(w, `u-${name}`)).id };
  };
  await talk("LA", "mine");
  const two = await talk("LA", "both");
  await unit(w, "X", two.owner);
  await assign(w, (await talk("X", "given")).id, "F" as Person);
  await assign(w, (await talk("X", "locked")).id, "L" as Person);
  await changeKeeper(w, (await talk("LA", "nobody")).listing, null);
  await talk("H" as Person, "admin");
  const gone = await talk("LA", "gone");
  await assign(w, gone.id, "F" as Person);
  await removeContact(w, gone.owner);
  await mergeContacts(w, (await talk("LA", "merged")).owner, two.owner);
  // Looked up and not on Zalo: known by the contact alone, with no conversation.
  for (const keeper of ["LA", "X"] as const) {
    const phone = `09000001${String((n += 1)).padStart(2, "0")}`;
    const owner = await contact(w, [phone]);
    await unit(w, keeper, owner);
    await look(w, keeper, owner, phone, nobody);
  }
  // Strangers: one of today, one given to F, and two whose lines are past day 30, of whom one was saved.
  await stranger(w, "u-new");
  await assign(w, await stranger(w, "u-new-given"), "F" as Person);
  const old = [await stranger(w, "u-old"), await stranger(w, "u-old-saved")] as const;
  await saveAs(w, old[1], await contact(w, ["0900000200"]), "0900000200");
  await lock(w, "L" as Person);

  await connect(w, HASH_2, "B");
  const theirs = await contact(w, ["0900000300"], "B");
  await unit(w, "Y", theirs, "B");
  await rows(
    w,
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id) values ($1, $2, $3, 'u-b', $4)`,
    [w.B, (await channel(w, "B")).id, HASH_2, theirs],
  );
  // Last of all: the next call of the service erases a stranger nobody saved whose lines are past day 30.
  for (const id of old)
    await rows(
      w,
      "update conversation_entries set arrived_at = now() - interval '40 days' where conversation_id = $1",
      [id],
    );
}

describe("same rows", () => {
  it("nobody reads, marks done or annotates one row more or less, and no other rule is touched", async () => {
    const w = await before();
    await scene(w);
    const was = { rules: await rules(w), reach: await everybody(w) };
    await apply(w, MIGRATION);
    const now = { rules: await rules(w), reach: await everybody(w) };

    expect(now.reach, "somebody reads or writes other rows than before").toEqual(was.reach);
    const said = new Map(was.rules.map((r) => [r.rule, r.said]));
    expect(now.rules.map((r) => r.rule)).toEqual(was.rules.map((r) => r.rule));
    expect(
      now.rules.filter((r) => said.get(r.rule) !== r.said).map((r) => r.rule),
      "the rules this migration changes",
    ).toEqual(CHANGED);

    // The scene tells the rules apart: with everybody alike the comparison above would hold for any rule.
    const count = Object.fromEntries(
      Object.entries(now.reach).map(([who, r]) => [
        who,
        [r.talks, r.lines, r.known, r.owners, r.done, r.notes].map((l) => l.length).join(" "),
      ]),
    );
    // Conversations, lines, relations, owners looked up, marked done, annotated.
    expect(count).toEqual({
      LA: "3 3 4 4 3 3",
      X: "4 6 5 4 4 4",
      F: "2 4 0 0 2 2",
      L: "0 0 0 0 0 0",
      H: "11 13 1 1 11 11",
      BA: "0 0 0 0 0 0",
      TL: "11 13 10 0 11 11",
      CA: "11 13 0 0 11 11",
      Y: "1 0 0 0 1 1",
      "X in B": "1 0 0 0 1 1",
      "Y in A": "0 0 0 0 0 0",
    });
  });

  it("somebody who keeps units in two brokerages finds in each only the owners of that one", async () => {
    const w = await before();
    await connect(w);
    await connect(w, HASH_2, "B");
    await rows(
      w,
      "update company_members set roles = '{ListAgent}' where company_id = $1 and user_id = $2",
      [w.B, w.id.X],
    );
    // The same number in both, as an owner with units at two brokerages has, and a colleague's owner beside each.
    const has = {} as Record<"A" | "B", { owner: string; talk: string }>;
    for (const c of ["A", "B"] as const) {
      const owner = await contact(w, ["0900000400"], c);
      await unit(w, "X", owner, c);
      await unit(w, c === "A" ? "LA" : "Y", await contact(w, ["0900000401"], c), c);
      const [talk] = await rows<{ id: string }>(
        w,
        `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
         select company_id, id, account, 'u-both', $2 from messaging_channels where company_id = $1 returning id`,
        [w[c], owner],
      );
      await rows(
        w,
        `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
         values ($1, $2, 'none', now(), now(), $3)`,
        [w[c], talk!.id, w.id.X],
      );
      has[c] = { owner, talk: talk!.id };
    }
    const both = async () => {
      const talks = [has.A.talk, has.B.talk];
      return { A: await reach(w, "X", w.A, talks), B: await reach(w, "X", w.B, talks) };
    };
    const was = await both();
    await apply(w, MIGRATION);
    const now = await both();
    expect(now, "X reads or writes other rows than before").toEqual(was);
    for (const c of ["A", "B"] as const) {
      expect(now[c].owners, `the owners X finds in ${c}`).toEqual([has[c].owner]);
      expect(now[c].talks, `the conversations X finds in ${c}`).toEqual([has[c].talk]);
      expect(now[c].known, `what X is told of owners in ${c}`).toHaveLength(1);
    }

    // Row security of the units and of their owners answers first: without the two conditions of the function X finds the same.
    const { body } = (
      await rows<{ body: string }>(
        w,
        "select pg_get_functiondef('app.my_owner_contacts'::regproc) as body",
      )
    )[0]!;
    const open = body.replace(/\b[ol]\.company_id = app\.current_company_id\(\)/g, "true");
    expect(body.length - open.length, "both conditions are taken out").toBe(
      2 * ("o.company_id = app.current_company_id()".length - "true".length),
    );
    await w.db.owner.query(open);
    expect(await both(), "row security alone does not hold the brokerages apart").toEqual(was);
    // And this scene would tell: read past row security, the same function finds the owners of both.
    await w.db.owner.query(`${open.trimEnd()};
      alter function app.my_owner_contacts() security definer`);
    expect((await both()).A.owners, "the scene does not tell two brokerages apart").toEqual(
      [has.A.owner, has.B.owner].sort(),
    );
  });

  it("no rule of the database asks a function for a list with IN, which may ask once a row", async () => {
    const w = await inbox("giao_doc_luat");
    worlds.push(w);
    const IN_LIST = /\bIN \( SELECT (?:\w+\.)?app\.\w+\(/;
    expect("(id IN ( SELECT app.my_conversations() AS x))").toMatch(IN_LIST);
    expect((await rules(w)).filter((r) => IN_LIST.test(r.said)).map((r) => r.rule)).toEqual([]);
  });
});

/** Owners of units LA keeps, each with a conversation of two lines and what Zalo said of them. */
const owners = (w: World, from: number, to: number) =>
  rows(
    w,
    `with n as (select g, gen_random_uuid() as c, gen_random_uuid() as l, gen_random_uuid() as v from generate_series($2::int, $3::int) g),
     c as (insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
           select c, $1, '[Tên] Chủ', '{Seller}', '090000' || lpad(g::text, 4, '0'), '090000' || lpad(g::text, 4, '0'), $4, 'Referral' from n),
     l as (insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
           select l, $1, 'Incomplete', 3000000000, $5, '[Tên]' from n),
     o as (insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) select $1, c, l, 'Seller', $4 from n),
     v as (insert into conversations (id, company_id, channel_id, account, zalo_user, contact_id, last_entry_at)
           select v, $1, m.id, m.account, 'u-' || g, c, now() from n, messaging_channels m where m.company_id = $1),
     r as (insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by)
           select $1, v, 'none', now(), now(), $5 from n)
     insert into conversation_entries (company_id, conversation_id, kind, text, message_ref)
     select $1, v, 'in', 'chào', 'r-' || g || '-' || k from n, generate_series(1, 2) k`,
    [w.A, from, to, w.id.TL, w.id.LA],
  );

/** The lists the rules ask for, and the question they ask of one unit. */
const LISTS = ["my_conversations", "my_owner_contacts", "conversations_of_removed_contacts"];
const ONE_UNIT = "listing_kept_by_me";
const READS: Record<string, (c: DbClient, contactId: string) => Promise<unknown>> = {
  "what is known of the owners": (c) => readRelations(c),
  "the inbox": (c) => readInbox(c),
  "one conversation": (c, id) => readConversation(c, id, {}),
  "every line": (c) => c.query("select id from conversation_entries"),
  "the units one keeps": (c) => readKeptUnits(c),
};

type Plan = { "Actual Loops": number; Output?: string[]; Plans?: Plan[]; [key: string]: unknown };
/**
 * How many times the plan went through a list, wherever it stands in it. The database's own count of calls does not say: it
 * leaves out a list that was left at the first match, which is how a rule asks it once a row.
 */
function loops(plan: Plan, list: string): number {
  const here =
    plan["Function Name"] === list ||
    (plan["Node Type"] === "ProjectSet" && plan.Output?.some((o) => o.includes(`${list}(`)));
  return (
    (here ? plan["Actual Loops"] : 0) +
    (plan.Plans ?? []).reduce((n, below) => n + loops(below, list), 0)
  );
}

/** One read of LA with the product's own statements: how often each list was asked for, and how often one unit was asked about. */
async function asked(w: World, read: (c: DbClient, id: string) => Promise<unknown>) {
  const [last] = await rows<{ id: string }>(
    w,
    "select id from contacts order by phone_key desc limit 1",
  );
  return as(w, "LA", async (c) => {
    const lists = LISTS.map(() => 0);
    const units = async () =>
      (
        (
          await c.query(
            "select coalesce(sum(calls), 0)::int as n from pg_stat_xact_user_functions where funcname = $1",
            [ONE_UNIT],
          )
        ).rows[0] as { n: number }
      ).n;
    let each = 0;
    const counting = async (sql: string, values?: unknown[]) => {
      if (/^\s*(select|with)\b/i.test(sql)) {
        const { rows: said } = await c.query(
          `explain (analyze, verbose, format json) ${sql}`,
          values as never,
        );
        const plan = (said[0] as { "QUERY PLAN": { Plan: Plan }[] })["QUERY PLAN"][0]!.Plan;
        LISTS.forEach((list, i) => (lists[i]! += loops(plan, list)));
      }
      const from = await units();
      const answer = await c.query(sql, values as never);
      each += (await units()) - from;
      return answer;
    };
    await read({ ...c, query: counting } as unknown as DbClient, last!.id);
    return { lists, units: each };
  });
}

describe("how often", () => {
  for (const [title, counted] of [
    ["the database has counted its tables since", true],
    ["the database last counted them when they were nearly empty", false],
  ] as const)
    it(`a list is asked for as often with thirty owners as with two; ${title}`, async () => {
      const w = await inbox(`giao_doc_${counted ? "moi" : "cu"}`);
      worlds.push(w);
      // The count is of the sessions that start after this; and the database may not count its tables on its own meanwhile.
      await w.db.owner.query(`alter database ${w.db.name} set track_functions = 'all'`);
      for (const { t } of await rows<{ t: string }>(
        w,
        "select relname as t from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace",
      ))
        await w.db.owner.query(`alter table public.${t} set (autovacuum_enabled = false)`);
      await w.pool.end?.();
      w.pool = createPool(w.db.appUrl) as World["pool"];

      const all = async () => {
        const out: Record<string, Awaited<ReturnType<typeof asked>>> = {};
        for (const [name, read] of Object.entries(READS)) out[name] = await asked(w, read);
        return out;
      };
      await owners(w, 1, 2);
      await w.db.owner.query("analyze");
      const two = await all();
      await owners(w, 3, 30);
      if (counted) await w.db.owner.query("analyze");
      const thirty = await all();

      expect(two["the inbox"]!.lists[0], "the calls were not counted").toBeGreaterThan(0);
      for (const [name, now] of Object.entries(thirty)) {
        const then = two[name]!;
        now.lists.forEach((n, i) =>
          expect(n, `${name}: ${LISTS[i]} asked once more for each owner`).toBeLessThanOrEqual(
            then.lists[i]! + 2,
          ),
        );
        expect(
          now.units / 30,
          `${name}: every unit asked again for every owner`,
        ).toBeLessThanOrEqual(then.units / 2 + 1);
      }
    });
});
