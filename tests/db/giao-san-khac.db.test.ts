// Row ZL-3 (hop-thu-giao-va-quyen, E3): a team lead and an admin of another brokerage, with the ids of this one in hand, against every
// column, table and function the row adds. What there is comes from the migrations themselves, so that a new one without a case is red.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, type Said } from "./giao-cua-world";
import { assign, saveAs, stranger, without } from "./giao-world";
import {
  accountOf,
  as,
  connect,
  contact,
  HASH_2,
  inbox,
  one,
  poll,
  rows,
  talk,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const DIR = "db/migrations";
const SQL = readdirSync(DIR)
  .filter((file) => /^07[4-9]_.*\.sql$/.test(file))
  .sort()
  .map((file) => readFileSync(`${DIR}/${file}`, "utf8").replace(/--.*$/gm, ""))
  .join("\n");
const NEW_COLUMNS = [...SQL.matchAll(/alter table (\w+)([^;]*);/g)].flatMap(([, table, body]) =>
  [...body!.matchAll(/add column (\w+)/g)].map(([, column]) => `${table}.${column}`),
);
const NEW_TABLES = [...SQL.matchAll(/create table (\w+)/g)].map(([, table]) => table!);
const OPEN_FUNCTIONS = [
  ...SQL.matchAll(/grant execute on function([^;]*?)to quy_hang_app\s*;/g),
].flatMap(([, list]) => [...list!.matchAll(/app\.(\w+)\(/g)].map(([, name]) => name!));

let w: World;
let ids: Record<
  "conversation" | "owner" | "listing" | "unknown" | "number" | "line" | "press",
  string
>;
/** Everything of this brokerage that must not come out. */
let secrets: string[];

beforeAll(async () => {
  w = await inbox("san_khac_cot");
  await connect(w, HASH_2, "B");
  // In B, Y leads the team and X is the admin. X is a list agent here, and keeps nothing.
  await w.db.owner.query(
    "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  const { conversation, owner, listing } = await talk(w);
  const line = await assign(w, conversation, "LA");
  const other = await contact(w, ["0900000002"]);
  const unknown = await stranger(w, "u-la", "chuoi-cua-nguoi-la");
  await saveAs(w, unknown, other, "0900000002");
  const { id: number } = await one<{ id: string }>(
    w,
    "select id from contact_numbers where contact_id = $1",
    [owner],
  );
  const o = w.db.owner;
  // Every new column has something in it: an empty one would show nothing to anybody.
  await o.query(
    `update conversations set assignment_seen_at = now(), left_merge_at = now(), stood_before = contact_id where id = $1`,
    [conversation],
  );
  await o.query("update conversations set claimed_result = 'someone-else' where id = $1", [
    unknown,
  ]);
  await o.query(
    `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, number_id, owner_contact_id,
                                       told_apart, request_id)
     values ($1, $2, 'confirm', $3, '[Tên]', $4, $5, false, gen_random_uuid())`,
    [w.A, conversation, w.id.TL, number, owner],
  );
  await o.query(
    `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id, listing_id)
     values ($1, $2, 'out', $3, '[Tên]', 'chuoi-hoi-ve-can', 'delivered', gen_random_uuid(), $4)`,
    [w.A, conversation, w.id.LA, listing],
  );
  await o.query(
    "update messaging_channels set account_changed_at = now(), first_connected_at = now() where company_id = $1",
    [w.A],
  );
  await o.query("alter table listing_owners disable trigger user");
  await o.query("update listing_owners set side = contact_id where company_id = $1", [w.A]);
  await o.query("alter table listing_owners enable trigger user");
  await o.query(
    "insert into conversation_viewers (company_id, conversation_id, user_id) values ($1, $2, $3)",
    [w.A, conversation, w.id.LA],
  );
  const { press } = await one<{ press: string }>(
    w,
    "select request_id::text as press from messaging_tasks where company_id = $1 limit 1",
    [w.A],
  );
  ids = { conversation, owner, listing, unknown, number, line, press };
  secrets = [
    conversation,
    owner,
    listing,
    "chuoi-hoi-ve-can",
    unknown,
    number,
    line,
    other,
    w.id.LA,
    w.id.TL,
    "0900000002",
  ];
}, 60_000);
afterAll(() => dropWorld(w));

const OTHERS: [Person, string][] = [
  ["Y", "a team lead"],
  ["X", "an admin"],
];
/** Everything this company has in the tables of the row. The other one's own rows may change: its list being read is noted there. */
const digest = () =>
  one<{ sum: string }>(
    w,
    `select ${[
      ...new Set([
        ...NEW_TABLES,
        ...NEW_COLUMNS.map((c) => c.split(".")[0]!),
        "messaging_tasks",
        "contacts",
      ]),
    ]
      .map(
        (t) =>
          `(select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from ${t} x where company_id = $1)`,
      )
      .join(" || ")} as sum`,
    [w.A],
  );
/** The rows it gives, or the refusal. */
const tried = (who: Person, sql: string, values: unknown[] = []) =>
  as(w, who, (c) => c.query(sql, values), "B").then(
    ({ rows: got }) => got as Record<string, unknown>[],
    (error: { code?: string }) => error.code,
  );

describe("tung cot, tung bang", () => {
  it("the migrations add these and no other", () => {
    expect(NEW_TABLES).toEqual(["contact_numbers", "number_lookups", "conversation_viewers"]);
    expect(NEW_COLUMNS).toHaveLength(19);
  });

  it("nothing is read and nothing is written, column by column", async () => {
    const inTables = await rows<{ name: string }>(
      w,
      `select c.relname || '.' || a.attname as name from pg_class c join pg_attribute a on a.attrelid = c.oid
        where c.oid = any ($1::text[]::regclass[]) and a.attnum > 0 and not a.attisdropped`,
      [NEW_TABLES],
    );
    const before = await digest();
    let ran = 0;
    for (const name of [...NEW_COLUMNS, ...inTables.map((r) => r.name)]) {
      const [table, column] = name.split(".") as [string, string];
      const { full } = await one<{ full: number }>(
        w,
        `select count(${column})::int as full from ${table} where company_id = $1`,
        [w.A],
      );
      // The hour a number was dropped has a case of its own in the suite of isolation; here every number stands.
      if (name !== "contact_numbers.gone_at")
        expect(full, `${name}: nothing there to leak`).toBeGreaterThan(0);
      for (const [who, what] of OTHERS) {
        const said = await tried(who, `select ${column} from ${table} where company_id = '${w.A}'`);
        expect([[], "42501"], `${what} of another company reads ${name}`).toContainEqual(said);
        const wrote = await tried(
          who,
          `update ${table} set ${column} = ${column} where company_id = '${w.A}' returning 1`,
        );
        expect([[], "42501"], `${what} of another company writes ${name}`).toContainEqual(wrote);
        ran += 1;
      }
    }
    expect(ran).toBe(2 * (NEW_COLUMNS.length + inTables.length));
    expect(await digest(), "a refused write left something").toEqual(before);
  });
});

const TYPED = "people.lookNumber";
describe("tung cua, san ben canh da noi Zalo", () => {
  it("every door of the inbox, with the ids of this company: nothing said, nothing written, nothing asked of Zalo", async () => {
    // Not connected, they would be refused for that alone, and this would prove nothing.
    await poll(w, { accounts: [await accountOf(w, HASH_2, "B")] }, "B");
    const { id: task } = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where company_id = $1 and kind = 'find-user' limit 1",
      [w.A],
    );
    const press = () => ({ requestId: randomUUID() });
    const talk = ids.conversation;
    const asks: Record<string, [id?: string, body?: () => object, query?: string][]> = {
      "inbox.list": [[], [undefined, undefined, "?owners=all"]],
      "inbox.open": [[ids.owner]],
      "inbox.read": [[talk], [ids.unknown]],
      "inbox.send": [[talk, () => ({ ...press(), text: "chào" })]],
      "inbox.note": [[talk, () => ({ ...press(), text: "ghi" })]],
      "inbox.mark": [[talk, () => ({ status: "done", seenSeq: 99 })]],
      "inbox.find": [
        [undefined, () => ({ ...press(), conversationId: ids.unknown })],
        [undefined, () => ({ ...press(), contactId: ids.owner, phone: 0 })],
      ],
      "inbox.task": [[task]],
      "people.lookContact": [[undefined, () => ({ ...press(), contactId: ids.owner })]],
      "people.lookNumber": [
        [undefined, () => ({ ...press(), listingId: ids.listing, phone: "0900000001" })],
      ],
      "people.result": [[task]],
      "people.tie": [[task, () => ({ contactId: ids.owner })]],
      "people.invite": [
        [undefined, () => ({ ...press(), conversationId: talk, greeting: "Chào anh chị" })],
      ],
      "people.relation": [[ids.owner]],
      "sender.save": [
        [
          ids.unknown,
          () => ({ ...press(), name: "[Tên]", phone: "0900000009", contactType: "Seller" }),
        ],
      ],
      "sender.correct": [[ids.unknown, () => ({ phone: "0900000009" })]],
      "assign.assign": [[talk, () => ({ ...press(), to: w.id.X, seen: ids.line })]],
      "assign.assignees": [[]],
      "assign.here": [[talk, () => ({})]],
      "unlock.card": [[talk]],
      "unlock.confirm": [[talk, () => ({ ...press(), number: ids.number })]],
      "ask.list": [[]],
      "ask.open": [
        [ids.listing],
        [ids.listing, undefined, `?owner=${ids.owner}`],
        [ids.listing, undefined, `?owner=${ids.owner}&talk=${talk}`],
      ],
      "ask.send": [
        [
          ids.listing,
          () => ({ ...press(), contactId: ids.owner, conversationId: talk, text: "chào" }),
        ],
      ],
      "ask.tasks": [[]],
      "ask.talks": [
        [undefined, undefined, `?listing=${ids.listing}`],
        [undefined, undefined, `?contact=${ids.owner}`],
      ],
    };
    // These answer everybody, each with what is their own.
    const own = [
      ...["inbox.list", "assign.assignees", "people.result"],
      ...["ask.list", "ask.tasks", "ask.talks"],
    ];
    const mine = () =>
      rows(
        w,
        "select count(*)::int as n from messaging_tasks where company_id = $1 and kind <> 'read-profile'",
        [w.B],
      );
    for (const [who, what] of OTHERS) {
      const said: Said[] = [];
      const { names, call } = openDoors(w, who, said, { company: "B" });
      expect(Object.keys(asks).sort(), "a door nobody asked").toEqual([...names].sort());
      const [before, tasks] = [await digest(), await mine()];
      for (const [door, times] of Object.entries(asks))
        if (door !== TYPED)
          for (const [id, body, query] of times) await call(door, id, body?.(), query);
      for (const [door, status, text] of said) {
        expect(status, `${door} broke: ${text}`).toBeLessThan(500);
        for (const secret of secrets)
          expect(text, `${door} tells ${what} of another company something`).not.toContain(secret);
        if (!own.includes(door))
          expect(status, `${door} went through for ${what} of another company: ${text}`).not.toBe(
            200,
          );
      }
      expect(await mine(), "Zalo is asked about somebody of another company").toEqual(tasks);
      expect(await digest(), "another company wrote something").toEqual(before);

      // A team lead may look up any number they type themselves. The unit they name is not read: the task is of their own company
      // and stands beside no contact.
      const [id, body] = asks[TYPED]![0]!;
      const { taskId } = await call(TYPED, id, body!());
      expect(typeof taskId, what).toBe(who === "Y" ? "string" : "undefined");
      if (taskId)
        expect(
          await one(w, "select company_id, contact_id from messaging_tasks where id = $1", [
            taskId,
          ]),
        ).toEqual({ company_id: w.B, contact_id: null });
    }
  });
});

describe("tung ham", () => {
  /** What each is called with, and what it says to somebody of another brokerage. */
  const CALLS: Record<string, [string, () => unknown[], unknown]> = {
    my_conversations: ["select * from app.my_conversations()", () => [], []],
    conversations_of_removed_contacts: [
      "select * from app.conversations_of_removed_contacts()",
      () => [],
      [],
    ],
    contact_number_side: [
      "select app.contact_number_side($1, '0900000001') as r",
      () => [ids.owner],
      [{ r: null }],
    ],
    conversation_assignees: [
      "select user_id as r from app.conversation_assignees()",
      () => [],
      "B",
    ],
    conversation_people: ["select * from app.conversation_people()", () => [], []],
    conversation_units: ["select * from app.conversation_units()", () => [], []],
    messaging_assign: [
      "select app.messaging_assign($1, $2, $3, $4) as r",
      () => [ids.conversation, w.id.X, ids.line, randomUUID()],
      "refused",
    ],
    messaging_here: ["select app.messaging_here($1) as r", () => [ids.conversation], "refused"],
    messaging_claim: [
      "select app.messaging_claim($1, '0900000003') as r",
      () => [ids.unknown],
      "refused",
    ],
    messaging_claimed_is: [
      "select app.messaging_claimed_is($1) as r",
      () => [ids.unknown],
      [{ r: null }],
    ],
    messaging_call_card: [
      "select app.messaging_call_card($1) as r",
      () => [ids.conversation],
      "refused",
    ],
    messaging_confirm: [
      "select app.messaging_confirm($1, $2, $3) as r",
      () => [ids.conversation, ids.number, randomUUID()],
      "refused",
    ],
    messaging_may_send: [
      "select app.messaging_may_send($1, $2) as r",
      () => [ids.conversation, ids.listing],
      [{ r: "unit-moved" }],
    ],
    // Its presses are asked for one by one in nhan-chu-nha-cua.db.test.ts, by their own ids.
    messaging_stored: ["select * from app.messaging_stored($1)", () => [[ids.press]], []],
    conversation_lock: [
      "select app.conversation_lock($1) as r",
      () => [ids.conversation],
      "refused",
    ],
  };

  it("who still reads a conversation: the lead of the other company hears of nobody, not even of their own people", async () => {
    // Only the messaging role may ask it, so it is asked as that role, in the session of whoever leads the team in B.
    const heard = async (conversation: string) => {
      await w.db.owner.query("begin");
      try {
        await w.db.owner.query(
          "select set_config('app.user_id', $1, true), set_config('app.company_id', $2, true)",
          [w.id.Y, w.B],
        );
        await w.db.owner.query("set local role quy_hang_messaging");
        const { rows: said } = await w.db.owner.query<{ id: string }>(
          "select id from app.messaging_who_may_read($1, $2) r (id)",
          [conversation, [w.id.Y, w.id.X, w.id.TL, w.id.LA]],
        );
        return said.map(({ id }) => id).sort();
      } finally {
        await w.db.owner.query("rollback");
      }
    };
    expect(await heard(ids.conversation)).toEqual([]);
    const body = async () =>
      (
        await one<{ d: string }>(
          w,
          "select pg_get_functiondef('app.messaging_who_may_read(uuid, uuid[])'::regprocedure) as d",
        )
      ).d;
    const whole = await body();
    await without(
      w,
      "app.messaging_who_may_read(uuid, uuid[])",
      " and v.company_id = app.current_company_id()",
    );
    try {
      expect(await heard(ids.conversation), "the measure sees it").toEqual([w.id.Y, w.id.X].sort());
    } finally {
      await w.db.owner.query(whole);
    }
  });

  it("every function the API role may call has a case", () => {
    expect(Object.keys(CALLS).sort()).toEqual([...OPEN_FUNCTIONS].sort());
  });

  it.each(Object.keys(CALLS))(
    "%s says nothing of the other company, and does nothing",
    async (f) => {
      const [sql, values, want] = CALLS[f]!;
      // Refused for the brokerage, and not for a connection that went to sleep.
      await poll(w, { accounts: [await accountOf(w, HASH_2, "B")] }, "B");
      for (const [who, what] of OTHERS) {
        const before = await digest();
        const said = await tried(who, sql, values());
        const text = JSON.stringify(said) ?? "";
        for (const secret of secrets)
          expect(text, `${f} tells ${what} of another company something`).not.toContain(secret);
        if (Array.isArray(want))
          expect([want, "42501"], `${f} answered ${what} of another company`).toContainEqual(said);
        else if (want === "refused")
          expect(
            said === "42501" ||
              ["not-allowed", "not-found", null].includes(
                (
                  (said as { r: { why?: string } | string | null }[])[0]!.r as {
                    why?: string;
                  } | null
                )?.why ?? ((said as { r: string | null }[])[0]!.r as string | null),
              ),
            `${f} went through for ${what} of another company: ${text}`,
          ).toBe(true);
        expect(await digest(), `${f} wrote something for ${what} of another company`).toEqual(
          before,
        );
      }
    },
  );

  it("given to somebody outside: refused by the database, also when they work at both", async () => {
    const give = (to: string) =>
      as(w, "TL", (c) =>
        c.query("select app.messaging_assign($1, $2, $3, gen_random_uuid()) as r", [
          ids.conversation,
          to,
          ids.line,
        ]),
      ).then(({ rows: [row] }) => (row as { r: { why?: string; assignment?: string } }).r);
    expect(await give(w.id.Y), "assignee of another company").not.toHaveProperty("assignment");
    // X works here as well, as a list agent: that is what counts.
    expect(await give(w.id.X)).toHaveProperty("assignment");
    // With the other company open they have none of it; with this one open they have it.
    const seen = (company: "A" | "B") =>
      as(w, "X", (c) => c.query("select id from conversations"), company);
    expect((await seen("B")).rows, "a conversation followed them to the other company").toEqual([]);
    expect((await seen("A")).rows).toEqual([{ id: ids.conversation }]);
  });
});
