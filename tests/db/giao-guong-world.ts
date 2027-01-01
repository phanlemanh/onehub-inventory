// Row ZL-3: the other brokerage as a mirror. Company B holds a copy of everything company A has in the inbox: the same numbers, the
// same Zalo people, the same words, under ids of its own, and everybody of A works there too, with every role. What A is told must be
// the same whether that copy is there or not, and nothing A does may change a row of it. A brokerage condition that is missing
// anywhere then shows, also where a poorer company B would hide it: somebody there with no role to be given anything.
// Everything runs on the owner's connection inside one transaction that is rolled back: a rule can be taken out and put back.
import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { PEOPLE, type World } from "./bang-quyen-world";
import { rows } from "./hop-thu-world";

/** In the order of what points at what. */
const TABLES = [
  "contacts",
  "listings",
  "listing_owners",
  "messaging_channels",
  "conversations",
  "conversation_entries",
  "messaging_tasks",
  "messaging_relations",
  "contact_numbers",
  "number_lookups",
  "conversation_viewers",
] as const;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
const TIME = /\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)/g;

/** The id in B of what has this id in A. */
export const twin = (id: string) =>
  createHash("md5")
    .update(`${id} B`)
    .digest("hex")
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");

const columnsOf = (w: World, table: string, type = "%") =>
  rows<{ c: string }>(
    w,
    `select attname as c from pg_attribute where attrelid = $1::regclass and attnum > 0 and not attisdropped and attgenerated = ''
        and format_type(atttypid, null) like $2 order by attnum`,
    [table, type],
  ).then((all) => all.map(({ c }) => c));

const quietly = async (w: World, run: () => Promise<void>) => {
  await w.db.owner.query("set local session_replication_role = replica");
  await run();
  await w.db.owner.query("set local session_replication_role = origin");
};

/** Fills B. Its times lie `seconds` later than those of A, or earlier: the newest one, or the oldest, is then always the other's. */
export async function fillMirror(w: World, seconds: number, moved: string): Promise<void> {
  const first = seconds < 0;
  const mine = new Set<string>([w.A]);
  const found = new Map<string, string[]>();
  for (const table of TABLES) {
    const all = await rows<{ j: string; ids: (string | null)[] }>(
      w,
      `select to_jsonb(t)::text as j, array[to_jsonb(t) ->> 'id', to_jsonb(t) ->> 'request_id', to_jsonb(t) ->> 'number_id'] as ids
         from ${table} t where company_id = $1`,
      [w.A],
    );
    found.set(
      table,
      all.map(({ j }) => j),
    );
    for (const id of all.flatMap(({ ids }) => ids)) if (id) mine.add(id);
  }
  const over = (text: string) =>
    text.replace(UUID, (id) => (id === w.A ? w.B : mine.has(id) ? twin(id) : id));
  await quietly(w, async () => {
    for (const table of TABLES) {
      const columns = (await columnsOf(w, table)).join(", ");
      await w.db.owner.query(
        `insert into ${table} (${columns}) overriding system value
         select ${columns} from jsonb_populate_recordset(null::${table}, $1::jsonb)`,
        [`[${found.get(table)!.map(over).join(",")}]`],
      );
      const times = await columnsOf(w, table, "timestamp%");
      await w.db.owner.query(
        `update ${table} set ${times.map((c) => `${c} = ${c} + make_interval(secs => ${seconds})`).join(", ")} where company_id = $1`,
        [w.B],
      );
    }
    // Whoever takes the first row there is, takes one of B: those of A are written again, behind them.
    if (first)
      for (const table of TABLES)
        await w.db.owner.query(
          `update ${table} set company_id = company_id where company_id = $1`,
          [w.A],
        );
    // One contact has another number there: what is said of the old one is then only what a conversation of B says.
    await w.db.owner.query(
      "update contacts set phones = '0900000098', phone_key = '0900000098' where id = $1",
      [twin(moved)],
    );
    await w.db.owner.query(
      "update contact_numbers set phone = '0900000098' where contact_id = $1",
      [twin(moved)],
    );
    await w.db.owner.query("update contacts set full_name = '[Tên] sàn B' where company_id = $1", [
      w.B,
    ]);
    await w.db.owner.query("delete from company_members where company_id = $1", [w.B]);
    await w.db.owner.query(
      `insert into company_members (company_id, user_id, name, roles, invited_at)
       select $1, u.id, '[Tên] sàn B', '{ListAgent,BuyerAgent,TeamLead,CompanyAdmin}', now() - interval '1 year' from identity.users u`,
      [w.B],
    );
  });
}

/** One thing company A does or asks. `writes`: what is stored afterwards belongs to the answer. */
export type Probe = {
  name: string;
  /** Nobody's session: a function that only the product's own functions call. */
  who: string | null;
  sql: string;
  writes: boolean;
};

/** Every row a company has here. */
const STORED = TABLES.map(
  (table) =>
    `select '${table} ' || (to_jsonb(t) - 'seq')::text as j from ${table} t where company_id = p`,
).join(" union all ");

/**
 * Asks many probes in one call, each undone at once: the answer of each, what A then has that it had not before and the other way
 * round, and whether a row of B is another one or was locked. It runs in the database, since thousands of probes one by one are mostly waiting.
 */
const ASKER = `
create function pg_temp.stored(p uuid) returns setof text language sql as $f$ ${STORED} $f$;
create function pg_temp.held(p uuid) returns text[] language sql as $f$
  select array(select c.xmax::text from messaging_channels c where c.company_id = p union all
               select x from (select v.xmax::text as x from conversations v where v.company_id = p order by v.id) v);
$f$;
create temp table before_it (company uuid, j text);
create function pg_temp.asked(probes jsonb, a uuid, b uuid) returns table (n int, says jsonb, hurt boolean) language plpgsql as $f$
declare
  p    jsonb;
  held text[];
begin
  for n, p in select e.ordinality, e.value from jsonb_array_elements(probes) with ordinality e loop
    says := null;
    hurt := false;
    held := pg_temp.held(b);
    begin
      perform set_config('app.user_id', coalesce(p ->> 'user', ''), true),
              set_config('app.company_id', case when p ->> 'user' is null then '' else a::text end, true);
      if p ->> 'user' is not null then
        set local role quy_hang_app;
      end if;
      if p ->> 'rows' = 'true' then
        execute format('select jsonb_agg(to_jsonb(x)) from (%s) x', p ->> 'sql') into says;
      else
        execute p ->> 'sql';
      end if;
      -- What the product does at the end of a transaction is done now: this one is never committed.
      set constraints all immediate;
      reset role;
      if p ->> 'writes' = 'true' then
        says := jsonb_build_array(says,
          (select jsonb_agg(x) from (select * from pg_temp.stored(a) except select j from before_it where company = a) x (x)),
          (select jsonb_agg(x order by x) from (select j from before_it where company = a except select * from pg_temp.stored(a)) x (x)));
        hurt := held is distinct from pg_temp.held(b)
             or exists (select * from pg_temp.stored(b) except select j from before_it where company = b)
             or exists (select j from before_it where company = b except select * from pg_temp.stored(b));
      end if;
      raise exception using errcode = 'ZZ999';
    exception
      when sqlstate 'ZZ999' then null;
      when others then
        says := to_jsonb('refused ' || sqlstate);
        hurt := false;
    end;
    reset role;
    return next;
  end loop;
end $f$;`;

/** The same names for the same things in every run: what a probe makes has no id, number or time of its own. */
async function reader(w: World) {
  const names = new Map<string, string>([
    [w.A, "san-A"],
    [w.B, "san-B"],
    ...Object.entries(w.id).map(([who, id]) => [id, who] as [string, string]),
  ]);
  for (const table of TABLES)
    for (const [n, { id }] of (
      await rows<{ id: string | null }>(
        w,
        `select to_jsonb(t) ->> 'id' as id from ${table} t where company_id = $1 order by 1`,
        [w.A],
      )
    ).entries())
      if (id) names.set(id, `${table}-${n}`).set(twin(id), `${table}-${n} OF B`);
  const now = Date.parse(
    (await rows<{ at: string }>(w, "select to_jsonb(now()) #>> '{}' as at"))[0]!.at,
  );
  const read = (value: unknown): string =>
    Array.isArray(value)
      ? `[${value.map(read).sort().join()}]`
      : (JSON.stringify(value) ?? "null")
          .replace(/\\?"seq\\?": ?"?\d+"?/g, "seq")
          .replace(TIME, (time) => (Date.parse(time) >= now ? "NOW" : time))
          .replace(UUID, (id) => names.get(id) ?? "NEW");
  await w.db.owner.query(ASKER);
  return {
    /** What both have now is what a probe is held against. */
    look: () =>
      w.db.owner.query(
        "with d as (delete from before_it) insert into before_it select c, j from unnest($1::uuid[]) c, pg_temp.stored(c) j",
        [[w.A, w.B]],
      ),
    /** One answer for each probe, in their order. */
    ask: async (probes: readonly Probe[]): Promise<string[]> => {
      const { rows: all } = await w.db.owner.query<{ says: unknown; hurt: boolean }>(
        "select says, hurt from pg_temp.asked($1::jsonb, $2, $3) order by n",
        [
          JSON.stringify(
            probes.map(({ who, sql, writes }) => ({
              user: who && w.id[who as (typeof PEOPLE)[number]],
              sql,
              writes,
              rows: /^select/.test(sql),
            })),
          ),
          w.A,
          w.B,
        ],
      );
      return all.map(({ says, hurt }) => (hurt ? "changed B" : read(says)));
    },
  };
}

/** Runs in a transaction of the owner's connection and leaves nothing behind. */
export async function undone<T>(w: World, run: () => Promise<T>): Promise<T> {
  await w.db.owner.query("begin");
  try {
    return await run();
  } finally {
    await w.db.owner.query("rollback");
  }
}

/** The same around one step of it. */
export async function undoneInside(w: World, run: () => Promise<void>): Promise<void> {
  await w.db.owner.query("savepoint inside");
  try {
    await run();
  } finally {
    await w.db.owner.query("rollback to savepoint inside");
    await w.db.owner.query("release savepoint inside");
  }
}

const AT_ONCE = 60;
/** Hears every probe while B is empty, and says afterwards which of them are answered in another way. */
export async function listener(w: World, probes: readonly Probe[]) {
  const { look, ask } = await reader(w);
  if (new Set(probes.map((p) => p.name)).size !== probes.length)
    throw new Error("two probes of one name");
  await look();
  const alone = new Map((await ask(probes)).map((says, i) => [probes[i]!.name, says]));
  let order = probes;
  const differ = async (enough: number) => {
    const found: Probe[] = [];
    for (let i = 0; i < order.length && found.length < enough; i += AT_ONCE) {
      const part = order.slice(i, i + AT_ONCE);
      const says = await ask(part);
      found.push(...part.filter((p, k) => says[k] !== alone.get(p.name)));
    }
    return found;
  };
  return {
    look,
    all: async () => (await differ(Infinity)).map((p) => p.name),
    /** The first one, which is asked first from then on: what sees one condition gone often sees the next. */
    first: async (): Promise<string | undefined> => {
      const [probe] = await differ(1);
      if (probe) order = [probe, ...order.filter((p) => p !== probe)];
      return probe?.name;
    },
  };
}

/** A comparison of a brokerage in a function or a policy, as the database has it. */
type Condition = {
  name: string;
  near: string;
  body: string;
  at: number;
  text: string;
  put: (body: string) => string;
};
const CONDITION =
  /(?:\b\w+\.)?company_id\s*=\s*(?:app\.current_company_id\(\)|(?:new|old|\w+|\(\w+\))\.company_id|p_company|v_company)/gi;
const BESIDE = 130;

const ROOT = resolve("db/migrations");
const DEFINES = /create (?:or replace )?function\s+app\.(\w+)/gi;
const textOf = (files: string[]) =>
  files.map((f) => readFileSync(resolve(ROOT, f), "utf8")).join("\n");
/**
 * What a migration after these writes again or drops. Those bodies are another row's: khach-hai-san.db.test.ts takes each condition of
 * migrations 079 and 082 to 084 out in turn.
 */
export function writtenAgain(migrations: RegExp): Set<string> {
  const files = readdirSync(ROOT).toSorted();
  const last = files.findLast((f) => migrations.test(f))!;
  const after = textOf(files.filter((f) => f > last));
  return new Set(
    [DEFINES, /drop function\s+(?:if exists\s+)?app\.(\w+)/gi].flatMap((re) =>
      [...after.matchAll(re)].map((m) => m[1]!),
    ),
  );
}

/** Every one of them in what these migrations define and no later one writes again. */
export async function conditions(w: World, migrations: RegExp): Promise<Condition[]> {
  const text = textOf(readdirSync(ROOT).filter((f) => migrations.test(f)));
  const again = writtenAgain(migrations);
  const named = (re: RegExp) =>
    [...new Set([...text.matchAll(re)].map((m) => m[1]!))].filter((name) => !again.has(name));
  const functions = await rows<{ name: string; body: string }>(
    w,
    `select proname as name, pg_get_functiondef(oid) as body from pg_proc
      where pronamespace = 'app'::regnamespace and proname = any ($1) order by oid::regprocedure::text`,
    [named(DEFINES)],
  );
  const policies = await rows<{ name: string; on: string; body: string }>(
    w,
    `select policyname as name, tablename as on, coalesce(qual, '') as body from pg_policies where policyname = any ($1) order by 1`,
    [named(/create policy\s+(\w+)/gi)],
  );
  const each = (name: string, body: string, put: (body: string) => string): Condition[] =>
    [...body.matchAll(CONDITION)].map((m, i) => ({
      name: `${name} #${i + 1}`,
      near: body.slice(Math.max(0, m.index - BESIDE), m.index + m[0].length + BESIDE),
      body,
      at: m.index,
      text: m[0],
      put,
    }));
  return [
    ...functions.flatMap((f) => each(f.name, f.body, (body) => body)),
    ...policies.flatMap((p) =>
      each(p.name, p.body, (body) => `alter policy ${p.name} on ${p.on} using (${body})`),
    ),
  ];
}
/** The statement that takes these conditions of one function or policy out of it. */
export const without = (...some: Condition[]): string =>
  some[0]!.put(
    some
      .toSorted((a, b) => b.at - a.at)
      .reduce(
        (body, c) => `${body.slice(0, c.at)}true${body.slice(c.at + c.text.length)}`,
        some[0]!.body,
      ),
  );

/** The statement with its values in it: ids and words of the scene. */
const filled = (sql: string, values: unknown[]) =>
  sql.replace(/\$(\d)/g, (_, n: string) => {
    const value = values[Number(n) - 1];
    if (value === null || value === undefined) return "null";
    return Array.isArray(value)
      ? `'{${value.join()}}'`
      : `'${String(value).replaceAll("'", "''")}'`;
  });

/** Every question of this row, about what A has and about the same thing in B: whoever holds an id of B learns nothing by it. */
export function probesOf(
  w: World,
  has: {
    talks: Record<string, string>;
    contacts: Record<string, string>;
    numbers: Record<string, string>;
    tasks: Record<string, string>;
    listings: Record<string, string>;
    requests: Record<string, string>;
    /** Messages that ask about a unit (row ZL-5). */
    questions: Record<string, string>;
    /** The presses LA made for them. */
    presses: Record<string, string>;
  },
): Probe[] {
  const both = (all: Record<string, string>) =>
    Object.entries(all).flatMap(([name, id]) => [
      [name, id] as const,
      [`${name} of B`, twin(id)] as const,
    ]);
  const out: Probe[] = [];
  const add =
    (writes: boolean) =>
    (name: string, who: string | null, sql: string, ...values: unknown[]) =>
      void out.push({ name: `${who ?? "-"}: ${name}`, who, sql: filled(sql, values), writes });
  const asks = add(false);
  const acts = add(true);
  const request = randomUUID;

  for (const who of ["TL", "LA", "X", "K", "CA", "BA"]) {
    for (const table of [
      "conversations",
      "conversation_entries",
      "contact_numbers",
      "number_lookups",
      "conversation_viewers",
    ])
      asks(
        `reads ${table}`,
        who,
        `select t.company_id, count(*)::int as n from ${table} t group by 1`,
      );
    asks("people", who, "select * from app.conversation_people()");
    asks("removed", who, "select * from app.conversations_of_removed_contacts()");
    asks("units", who, "select * from app.conversation_units()");
    asks("assignees", who, "select * from app.conversation_assignees()");
    acts("state", who, "select app.messaging_state() as r");
    for (const [name, talk] of both(has.talks)) {
      asks(`lock ${name}`, who, "select app.conversation_lock($1) as r", talk);
      asks(`whose ${name}`, who, "select app.messaging_claimed_is($1) as r", talk);
      acts(`here ${name}`, who, "select app.messaging_here($1) as r", talk);
    }
  }
  for (const [name, talk] of both(has.talks)) {
    asks(`card ${name}`, "TL", "select app.messaging_call_card($1) as r", talk);
    for (const to of ["X", "K", "Y", null])
      acts(
        `gives ${name} to ${to}`,
        "TL",
        "select app.messaging_assign($1, $2, (select assignment from conversations where id = $1), $3) as r",
        talk,
        to && w.id[to as "X"],
        request(),
      );
    acts(
      `gives ${name} over an old one`,
      "TL",
      "select app.messaging_assign($1, $2, $3, $4) as r",
      talk,
      w.id.X,
      request(),
      request(),
    );
    acts(`saves ${name}`, "TL", "select app.messaging_claim($1, '0900000004') as r", talk);
    for (const [n, number] of both(has.numbers))
      acts(
        `confirms ${name} by ${n}`,
        "TL",
        "select app.messaging_confirm($1, $2, $3) as r",
        talk,
        number,
        request(),
      );
    for (const kind of ["send-text", "find-user", "ask-friend"])
      acts(
        `places ${kind} ${name}`,
        "TL",
        "select app.messaging_place_task($1::jsonb) as r",
        JSON.stringify({
          kind,
          conversationId: talk,
          requestId: request(),
          author: "[Tên]",
          text: "Chào",
          greeting: "Chào",
        }),
      );
  }
  const [talk] = Object.values(has.talks);
  for (const [name, id] of both(has.requests)) {
    acts(
      `gives with the request of ${name}`,
      "TL",
      "select app.messaging_assign($1, $2, (select assignment from conversations where id = $1), $3) as r",
      talk,
      w.id.X,
      id,
    );
    for (const [t, called] of Object.entries(has.talks))
      acts(
        `confirms ${t} with the request of ${name}`,
        "TL",
        "select app.messaging_confirm($1, $2, $3) as r",
        called,
        Object.values(has.numbers)[0],
        id,
      );
    for (const kind of ["send-text", "find-user"])
      acts(
        `places ${kind} with the request of ${name}`,
        "TL",
        "select app.messaging_place_task($1::jsonb) as r",
        JSON.stringify({
          kind,
          conversationId: talk,
          requestId: id,
          author: "[Tên]",
          text: "Chào",
        }),
      );
  }
  for (const [name, id] of both(has.contacts)) {
    for (const [t, task] of both(has.tasks))
      acts(`ties ${t} to ${name}`, "TL", "select app.messaging_link_found($1, $2) as r", task, id);
    acts(
      `looks up ${name}`,
      "TL",
      "select app.messaging_place_task(jsonb_build_object('kind', 'find-user', 'requestId', $2::text, 'author', 'x', 'contactId', $1::text, 'phone', (app.contact_phones($1))[1])) as r",
      id,
      request(),
    );
    asks(
      `side of a number ${name}`,
      "TL",
      "select app.contact_number_side($1, null) as a, app.contact_number_side($1, '0900000001') as b",
      id,
    );
    asks(`only buys ${name}`, null, "select app.messaging_only_buys($1, $2) as r", w.A, id);
    asks(`calls ${name}`, null, "select * from app.messaging_calls($1, $2)", w.A, id);
    acts(
      `one assignment ${name}`,
      null,
      "select app.messaging_one_assignment($1, $2) as r",
      w.A,
      id,
    );
    acts(
      `marks who has the numbers or the messages of ${name}`,
      "TL",
      "select x from app.mark_same_number_for_erase($1, null, current_date) x",
      id,
    );
    acts(
      `changes the number of ${name}`,
      "TL",
      "update contacts set phones = '0900000099', phone_key = '0900000099', updated_by = $2, version = version + 1 where id = $1",
      id,
      w.id.TL,
    );
    acts(
      `removes ${name}`,
      "TL",
      "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1",
      id,
      w.id.TL,
    );
    acts(
      `erases ${name}`,
      "TL",
      "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
      id,
    );
    acts(
      `merges ${name}`,
      "TL",
      "update contacts set merged_into = $2, removed_at = now(), removed_by = $3, updated_by = $3, version = version + 1 where id = $1 and id <> $2",
      id,
      has.contacts["kept"],
      w.id.TL,
    );
    for (const u of ["TL", "LA", "X", "K", "Y", "BA"])
      for (const action of ["sendMessage", "findOwnerOnZalo"])
        asks(
          `${u} may ${action} ${name}`,
          null,
          "select app.messaging_right_holds($1, $2, $3, $4, null) as r",
          w.A,
          w.id[u as "X"],
          id,
          action,
        );
  }
  for (const u of ["TL", "LA", "X", "K", "L", "Y", "BA"]) {
    asks(
      `${u} in charge`,
      null,
      "select * from app.messaging_in_charge($1, $2)",
      w.A,
      w.id[u as "X"],
    );
    for (const [name, talk] of both(has.talks))
      asks(
        `${u} may send in ${name}`,
        null,
        "select app.messaging_right_holds($1, $2, null, 'sendMessage', $3) as r",
        w.A,
        w.id[u as "X"],
        talk,
      );
    for (const phone of ["0900000001", "0900000002", "0900000004", "0900000006", "0900000007"])
      asks(
        `number ${phone} withheld from ${u}`,
        null,
        "select app.messaging_number_withheld($1, $2, 'findOwnerOnZalo', $3) as r",
        w.A,
        w.id[u as "X"],
        phone,
      );
  }
  for (const [name, talk] of both(has.talks))
    asks(
      `in charge of ${name}`,
      null,
      "select * from app.messaging_in_charge($1, null, $2)",
      w.A,
      talk,
    );
  // Somebody who keeps units at both brokerages and pressed the same things there: what they may do here opens nothing of there.
  for (const who of ["LA", "X"]) {
    for (const [name, task] of both(has.tasks)) {
      asks(`reads ${name}`, who, "select app.messaging_read_task($1) as r", task);
      for (const [c, id] of both(has.contacts))
        acts(`ties ${name} to ${c}`, who, "select app.messaging_link_found($1, $2) as r", task, id);
    }
    for (const [name, press] of both(has.presses))
      asks(`stored ${name}`, who, "select * from app.messaging_stored($1)", [press]);
    for (const [name, talk] of both(has.talks)) {
      asks(`card ${name}`, who, "select app.messaging_call_card($1) as r", talk);
      for (const kind of ["send-text", "find-user", "ask-friend"])
        acts(
          `places ${kind} ${name}`,
          who,
          "select app.messaging_place_task($1::jsonb) as r",
          JSON.stringify({
            kind,
            conversationId: talk,
            requestId: request(),
            author: "[Tên]",
            text: "Chào",
            greeting: "Chào",
          }),
        );
    }
    for (const [name, id] of both(has.contacts))
      acts(
        `looks up ${name}`,
        who,
        "select app.messaging_place_task(jsonb_build_object('kind', 'find-user', 'requestId', $2::text, 'author', 'x', 'contactId', $1::text, 'phone', '0900000001')) as r",
        id,
        request(),
      );
  }
  // Whoever keeps units at both brokerages asks about one of there from here, and about one of here.
  for (const who of ["LA", "X", "TL"])
    for (const [name, talk] of both(has.talks)) {
      asks(`may send ${name}`, who, "select app.messaging_may_send($1) as r", talk);
      for (const [l, listing] of both(has.listings)) {
        asks(
          `may ask ${name} about ${l}`,
          who,
          "select app.messaging_may_send($1, $2) as r",
          talk,
          listing,
        );
        acts(
          `asks ${name} about ${l}`,
          who,
          "select app.messaging_place_task($1::jsonb) as r",
          JSON.stringify({
            kind: "send-text",
            conversationId: talk,
            listingId: listing,
            requestId: request(),
            author: "[Tên]",
            text: "Chào",
          }),
        );
      }
      for (const [q, again] of both(has.questions))
        acts(
          `asks ${name} once more ${q}`,
          who,
          "select app.messaging_place_task($1::jsonb) as r",
          JSON.stringify({
            kind: "send-text",
            conversationId: talk,
            again,
            requestId: request(),
            author: "[Tên]",
            text: "Chào",
          }),
        );
    }
  // The first message to an owner (row ZL-5): asked by the service for whoever pressed, and in a session about the person of it.
  // The service works for every brokerage, and whoever has a message waiting in B is rightly told yes about that conversation: outside
  // a session only the conversations of A are asked about.
  for (const u of ["LA", "X", "K", "L"])
    for (const [name, talk] of both(has.talks)) {
      const id = w.id[u as "X"];
      if (name in has.talks)
        asks(
          `${u} may go first in ${name}`,
          null,
          "select app.messaging_may_go_first($1, $2) as r",
          talk,
          id,
        );
      asks(
        `${u} may go first in ${name}, in a session`,
        null,
        `select r from (with s as materialized (select set_config('app.user_id', $2, true) as u, set_config('app.company_id', $3, true) as c)
                        select app.messaging_may_go_first($1, $2) as r from s where s.u <> '' and s.c <> '') q`,
        talk,
        id,
        w.A,
      );
    }
  for (const u of ["LA", "X", "K"])
    for (const [c, contact] of both(has.contacts))
      for (const [l, listing] of both(has.listings))
        asks(
          `${u} may ask ${c} about ${l}`,
          null,
          "select app.messaging_ask_refusal($1, $2, $3, $4) as r",
          w.A,
          w.id[u as "X"],
          contact,
          listing,
        );
  // Asked for A about whoever it is: a contact of B is nobody.
  for (const [name, id] of both(has.contacts)) {
    asks(`kept ${name}`, null, "select app.messaging_kept($1, $2) as r", w.A, id);
    asks(`sides ${name}`, null, "select * from app.messaging_sides($1, $2)", w.A, id);
    asks(`numbers ${name}`, null, "select * from app.messaging_numbers($1, $2)", w.A, id);
    for (const phone of ["0900000001", "0900000005", "0900000007"])
      asks(
        `number ${phone} of ${name}`,
        null,
        "select app.contact_number_ids($1, $2, $3) as r",
        w.A,
        id,
        phone,
      );
  }
  // These take the id alone and are called by the functions above only, which have looked at whose it is.
  for (const [name, talk] of Object.entries(has.talks)) {
    asks(
      `pointed ${name}`,
      null,
      "select * from app.messaging_pointed($1, $2)",
      talk,
      both(has.numbers).map(([, id]) => id),
    );
    asks(
      `pointed ${name} by numbers of B`,
      null,
      "select * from app.messaging_pointed($1, $2)",
      talk,
      Object.values(has.numbers).map(twin),
    );
    asks(`judged ${name}`, null, "select * from app.messaging_judge($1)", talk);
    asks(
      `proven ${name}`,
      null,
      "select p from conversations v, app.messaging_proven_sides(v) p where v.id = $1",
      talk,
    );
  }
  asks("people", null, "select * from app.messaging_people($1)", w.A);
  acts("tidies", null, "select app.messaging_tidy($1) as r", w.A);
  for (const [name, id] of both(has.listings))
    for (const [c, contact] of name.endsWith(" of B")
      ? Object.entries(has.contacts)
      : both(has.contacts))
      acts(
        `records ${c} for ${name}`,
        "TL",
        "insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by) values ($1, $2, $3, 'Seller', $4)",
        w.A,
        contact,
        id,
        w.id.TL,
      );
  return out;
}
