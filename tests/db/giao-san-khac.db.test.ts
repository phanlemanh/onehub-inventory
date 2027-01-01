// Row ZL-3 (hop-thu-giao-va-quyen, E3): a team lead and an admin of another brokerage, with the ids of this one in hand, against every
// column, table and function the row adds, and those of row ZL-7 (080, 081). What there is comes from the migrations themselves, so that a new one without a case is red.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, photoForm, type Said } from "./giao-cua-world";
import { assign, invite, saveAs, stranger, without } from "./giao-world";
import {
  accountOf,
  as,
  connect,
  contact,
  HASH_2,
  one,
  poll,
  removeContact,
  rows,
  unit,
} from "./hop-thu-world";
import { doors, HOST, kept, photo } from "./the-can-anh-cua-world";
import { cardTalk, mayGo } from "./the-can-anh-world";

vi.mock("server-only", () => ({}));

const DIR = "db/migrations";
const SQL = readdirSync(DIR)
  .filter((file) => /^0(7[4-9]|8[01])_.*\.sql$/.test(file))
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
/** Works at both: here they keep a unit of the same owner, so only the company they have open keeps the conversation from them. */
const BOTH = "W" as Person;
const NAME_AT_B = "[Tên] W ở sàn bên cạnh";
let ids: Record<
  | "conversation"
  | "owner"
  | "listing"
  | "secondListing"
  | "unknown"
  | "number"
  | "line"
  | "press"
  | "photo"
  | "faded"
  | "photoKey"
  | "removed"
  | "theirTalk"
  | "theirListing"
  | "theirPhoto"
  | "suggestion",
  string
>;
/** The mark each card has now, by «conversation listing»: a wrong one would be refused for that alone. */
let marks: Record<"here" | "second" | "there", string>;
/** Everything of this brokerage that must not come out. The keeper LA works here only, so who has the conversation is one of them. */
let secrets: string[];

beforeAll(async () => {
  const made = await cardTalk("san_khac_cot");
  w = made.w;
  await connect(w, HASH_2, "B");
  // In B, Y leads the team and X is the admin. X is a list agent here, and keeps nothing.
  await w.db.owner.query(
    "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
    [w.B, w.id.Y],
  );
  const { conversation, owner, listing } = made;
  const given = await assign(w, conversation, "LA");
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
  const { id: carrier } = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, delivery, request_id)
     values ($1, $2, 'out', $3, '[Tên]', 'chuoi-tin-co-the', 'delivered', gen_random_uuid()) returning id`,
    [w.A, conversation, w.id.LA],
  );
  await o.query(
    `insert into conversation_cards (company_id, entry_id, listing_id, text, mark, moved)
     values ($1, $2, $3, 'chuoi-cua-the', repeat('0', 64), 'unit-changed')`,
    [w.A, carrier, listing],
  );
  const line = await photo(w, "u1", {
    small: kept("small"),
    large: kept("large"),
    caption: "chuoi-chu-thich",
    set: { id: "chuoi-nhom", index: 0 },
  });
  // The real door puts it into the unit: the control for every refusal of a photo or a card below.
  expect((await doors(w, "LA").add(line, listing)).status, "the control: into the unit").toBe(200);
  await invite(w, BOTH, "ListAgent");
  const secondListing = await unit(w, BOTH, owner);
  await mayGo(w, secondListing, "CĂN 05");
  /** Looks at the card through the door, as whoever may: the control for every refusal of it. */
  const markOf = async (who: Person, talk: string, id: string, company: "A" | "B" = "A") => {
    const { status, body } = await doors(w, who, { company }).card(talk, id);
    expect(status, `the control: the card, ${JSON.stringify(body)}`).toBe(200);
    return body.digest;
  };
  // Another one is not there any more: «gone» would be said of it, and 410 is not what a stranger may hear either.
  const faded = await photo(w);
  await o.query("update conversation_entries set picture_gone_at = now() where id = $1", [faded]);
  const { key, id: photoId } = await one<{ key: string; id: string }>(
    w,
    "select source_key as key, id from listing_photos where source_key is not null",
  );
  await o.query(
    `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                 full_bytes, thumb_bytes, added_by, removed_at, removed_by, erased_at, sender_erased)
     values ($1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, now(), $3, now(), true)`,
    [w.A, listing, w.id.LA],
  );
  // A contact who was removed from the book and once sent a photo: whoever may erase them here is told of it.
  const gone = await contact(w, ["0900000008"]);
  const { key: goneKey } = await one<{ key: string }>(
    w,
    `with talk as (
       insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq)
       select company_id, id, account, 'u-da-go', $2, 1 from messaging_channels where company_id = $1 returning id, company_id
     )
     insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
     select company_id, id, 'in', 'photo', 'tin-da-go', $3, $4, gen_random_uuid() from talk returning photo_key as key`,
    [w.A, gone, kept("small-c"), kept("large-c")],
  );
  await removeContact(w, gone);
  const told = await as(w, "TL", (c) =>
    c.query("select app.photo_keys_of_removed_contact($1) as key", [gone]),
  );
  expect(told.rows, "the control: their photos, before the erase").toEqual([{ key: goneKey }]);
  // Over there as a list agent and a team lead: a unit of their own, its owner, and a conversation with a photo.
  await o.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent,TeamLead}')",
    [w.B, w.id[BOTH], NAME_AT_B],
  );
  const theirOwner = await contact(w, ["0900000007"], "B");
  const theirListing = await unit(w, BOTH, theirOwner, "B");
  await mayGo(w, theirListing, "CĂN 07");
  const { id: theirTalk } = await one<{ id: string }>(
    w,
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id, last_in_seq)
     select company_id, id, account, 'u1-b', $2, 1 from messaging_channels where company_id = $1 returning id`,
    [w.B, theirOwner],
  );
  const { id: theirPhoto } = await one<{ id: string }>(
    w,
    `insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
     values ($1, $2, 'in', 'photo', 'tin-cua-b', $3, $4, gen_random_uuid()) returning id`,
    [w.B, theirTalk, kept("small-b"), kept("large-b")],
  );
  await o.query(
    "update messaging_channels set account_changed_at = now(), first_connected_at = now() where company_id = $1",
    [w.A],
  );
  await o.query("alter table listing_owners disable trigger user");
  await o.query("update listing_owners set side = contact_id where company_id = $1", [w.A]);
  await o.query("alter table listing_owners enable trigger user");
  for (const viewer of ["LA", BOTH] as const)
    await o.query(
      "insert into conversation_viewers (company_id, conversation_id, user_id) values ($1, $2, $3)",
      [w.A, conversation, w.id[viewer]],
    );
  marks = {
    here: await markOf("LA", conversation, listing),
    second: await markOf(BOTH, conversation, secondListing),
    there: await markOf(BOTH, theirTalk, theirListing, "B"),
  };
  const { press } = await one<{ press: string }>(
    w,
    "select request_id::text as press from messaging_tasks where company_id = $1 limit 1",
    [w.A],
  );
  // Row ZL-6: what was understood of a reply here, so that a door is refused for the company and not for a suggestion that is missing.
  const { id: suggestion } = await one<{ id: string }>(
    w,
    `insert into owner_reply_suggestions (company_id, conversation_id, from_seq, to_seq, state, outcome)
     select company_id, id, last_in_seq, last_in_seq, 'suggested', 'PriceKept' from conversations where id = $1 returning id`,
    [conversation],
  );
  ids = {
    conversation,
    owner,
    listing,
    secondListing,
    unknown,
    number,
    line: given,
    press,
    photo: line,
    faded,
    photoKey: key,
    removed: gone,
    theirTalk,
    theirListing,
    theirPhoto,
    suggestion,
  };
  secrets = [
    conversation,
    owner,
    listing,
    secondListing,
    "chuoi-hoi-ve-can",
    unknown,
    number,
    given,
    suggestion,
    other,
    carrier,
    line,
    faded,
    key,
    gone,
    goneKey,
    photoId,
    HOST,
    "chuoi-tin-co-the",
    "chuoi-cua-the",
    "chuoi-chu-thich",
    "chuoi-nhom",
    w.id.LA,
    w.id.TL,
    "0900000002",
  ];
}, 60_000);
afterAll(() => dropWorld(w));

const OTHERS: [Person, string][] = [
  ["Y", "a team lead"],
  ["X", "an admin"],
  // Row ZL-7: the card and the photos are a list agent's. This one keeps a unit of that owner here and one of another there.
  [BOTH, "one who works at both"],
];
/** Who they are themselves is nothing they must not be told. */
const secretsFor = (who: Person) => secrets.filter((secret) => secret !== w.id[who]);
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
        // Row ZL-8a: the side of a line, and what stands open on each side.
        "conversation_entries",
        "conversation_sides",
        "owner_reply_suggestions",
        "owner_reply_records",
        "owner_reply_dismissals",
        "owner_reply_switches",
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
    expect(NEW_TABLES).toEqual([
      "contact_numbers",
      "number_lookups",
      "conversation_viewers",
      "conversation_cards",
      "conversation_photos",
    ]);
    // 18 of row ZL-3; one of row ZL-5, the unit of a question; three on the photos of a unit and seven on a line of ZL-7.
    expect(NEW_COLUMNS).toHaveLength(29);
  });

  it("nothing is read and nothing is written, column by column", async () => {
    const inTables = await rows<{ name: string; made: boolean }>(
      w,
      `select c.relname || '.' || a.attname as name, a.attgenerated <> '' as made from pg_class c join pg_attribute a on a.attrelid = c.oid
        where c.oid = any ($1::text[]::regclass[]) and a.attnum > 0 and not a.attisdropped`,
      [NEW_TABLES],
    );
    // A column the database fills by itself is written by nobody, whoever asks.
    const made = inTables.filter((r) => r.made).map((r) => r.name);
    expect(made).toEqual(["conversation_photos.entry_kind"]);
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
        ran += 1;
        if (made.includes(name)) continue;
        const wrote = await tried(
          who,
          `update ${table} set ${column} = ${column} where company_id = '${w.A}' returning 1`,
        );
        expect([[], "42501"], `${what} of another company writes ${name}`).toContainEqual(wrote);
      }
    }
    expect(ran).toBe(OTHERS.length * (NEW_COLUMNS.length + inTables.length));
    expect(await digest(), "a refused write left something").toEqual(before);
  });
});

const TYPED = "people.lookNumber";
const SWITCH = "reply.setReading";
const NOBODYS = { suggestion: null };
describe("tung cua, san ben canh da noi Zalo", () => {
  it("every door of the inbox, with the ids of this company: nothing said, nothing written, nothing asked of Zalo", async () => {
    // Not connected, they would be refused for that alone, and this would prove nothing.
    await poll(w, { accounts: [await accountOf(w, HASH_2, "B")] }, "B");
    const { id: task } = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where company_id = $1 and kind = 'find-user' limit 1",
      [w.A],
    );
    const { id: written } = await one<{ id: string }>(
      w,
      "select id from conversation_entries where conversation_id = $1 and kind = 'in' limit 1",
      [ids.conversation],
    );
    const press = () => ({ requestId: randomUUID() });
    const talk = ids.conversation;
    const card = (listingId: string, digest: string) => ({ listingId, digest });
    type Ask = [id?: string, body?: () => object, query?: string, ...more: unknown[]];
    const asks: Record<string, Ask[]> = {
      "inbox.list": [[], [undefined, undefined, "?owners=all"]],
      "inbox.open": [[ids.owner]],
      "inbox.read": [[talk], [ids.unknown]],
      "inbox.send": [
        [talk, () => ({ ...press(), text: "chào" })],
        // A unit of here in a conversation of there, and the other way round.
        ...[talk, ids.theirTalk].map((to): Ask => [
          to,
          () => ({
            ...press(),
            text: "",
            card:
              to === talk
                ? card(ids.theirListing, marks.there)
                : card(ids.secondListing, marks.second),
          }),
          "",
          PUBLIC_UNIT_WORDS,
        ]),
        ...(
          [
            [ids.listing, marks.here],
            [ids.secondListing, marks.second],
          ] as const
        ).map(([id, mark]): Ask => [
          talk,
          () => ({ ...press(), text: "", card: card(id, mark) }),
          "",
          PUBLIC_UNIT_WORDS,
        ]),
      ],
      "inbox.card": (
        [
          [talk, ids.listing],
          [talk, ids.secondListing],
          [talk, ids.theirListing],
          [ids.theirTalk, ids.secondListing],
        ] as const
      ).map(([to, listing]): Ask => [to, undefined, "", listing, PUBLIC_UNIT_WORDS]),
      "photos.picture": [ids.photo, ids.faded].flatMap((id) =>
        ["small", "large"].map((size): Ask => [id, undefined, "", size]),
      ),
      "photos.add": (
        [
          [ids.photo, ids.listing],
          [ids.photo, ids.secondListing],
          [ids.photo, ids.theirListing],
          [ids.theirPhoto, ids.secondListing],
        ] as const
      ).map(([from, listing]): Ask => [from, () => photoForm(listing)]),
      "photos.ofContact": [[ids.owner]],
      "inbox.note": [[talk, () => ({ ...press(), text: "ghi" })]],
      "inbox.mark": [[talk, () => ({ status: "done", seenSeq: 99 })]],
      // Row ZL-8a: placing a line on a side.
      "inbox.tag": [[talk, () => ({ side: "buyer" }), "", written]],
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
      "reply.open": [ids.listing, null].map((about): Ask => [talk, () => ({ about })]),
      "reply.dismiss": [talk, ids.theirTalk].map((to): Ask => [
        to,
        () => ({ suggestionId: ids.suggestion }),
      ]),
      "reply.record": (
        [
          [talk, ids.listing],
          [talk, ids.secondListing],
          [ids.theirTalk, ids.theirListing],
        ] as const
      ).map(([to, listingId]): Ask => [
        to,
        () => ({
          ...press(),
          ...{ suggestionId: ids.suggestion, listingId, version: 1 },
          ...{ as: "offered", outcome: "PriceKept", price: null },
        }),
      ]),
      "reply.reading": [[]],
      [SWITCH]: [[undefined, () => ({ on: false })]],
      // Row ZL-8: units of here to a buyer of there, the other way round, and a message of here sent again.
      "units.send": [
        ...[
          [talk, ids.listing],
          [talk, ids.theirListing],
          [ids.theirTalk, ids.secondListing],
        ].map(([to, listing]): Ask => [
          to,
          () => ({ ...press(), listingIds: [listing], words: "chào", digest: "0".repeat(64) }),
          "",
          PUBLIC_UNIT_WORDS,
        ]),
        [talk, () => ({ ...press(), again: ids.line }), "", PUBLIC_UNIT_WORDS],
      ],
      "units.buyers": [
        [undefined, () => ({ words: "" })],
        [undefined, () => ({ contactId: ids.owner })],
      ],
      "units.sent": [[]],
      "units.one": [[ids.line]],
    };
    // These answer everybody, each with what is their own.
    const own = [
      ...["inbox.list", "assign.assignees", "people.result"],
      ...["ask.list", "ask.tasks", "ask.talks"],
      "reply.reading",
      ...["units.buyers", "units.sent"],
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
        if (door !== TYPED && door !== SWITCH)
          for (const [id, body, query, ...more] of times)
            await call(door, id, body?.(), query, ...more);
      for (const [door, status, text] of said) {
        expect(status, `${door} broke: ${text}`).toBeLessThan(500);
        for (const secret of secretsFor(who))
          expect(text, `${door} tells ${what} of another company something`).not.toContain(secret);
        if (door === "photos.picture")
          expect([403, 404], `${door} says there is one: ${text}`).toContain(status);
        // Reading is off in the brokerage beside, and then no id is looked at. With it on: goi-y-tra-loi-doc.db.test.ts.
        if (door === "reply.open")
          expect([200, JSON.parse(text)], `${door} says there is one`).toEqual([200, NOBODYS]);
        else if (!own.includes(door))
          expect(status, `${door} went through for ${what} of another company: ${text}`).not.toBe(
            200,
          );
      }
      // The switch is the admin's alone, and names no company: behind the real first door they turn their own, and nobody else any.
      const table = openDoors(w, who, said, { company: "B", tableAsks: true });
      const [none, turned] = asks[SWITCH]![0]!;
      await table.call(SWITCH, none, turned!());
      expect(said.at(-1)![1], `${SWITCH} for ${what}`).toBe(who === "X" ? 200 : 403);
      expect(await mine(), "Zalo is asked about somebody of another company").toEqual(tasks);
      expect(await digest(), "another company wrote something").toEqual(before);

      // Theirs is open to them, so none of the refusals above is only a door that is shut to everybody.
      if (who === BOTH) {
        await call("photos.picture", ids.theirPhoto, undefined, "", "small");
        expect(said.at(-1)![1], "their own photo").toBe(200);
      }
      // A team lead may look up any number they type themselves. The unit they name is not read: the task is of their own company
      // and stands beside no contact.
      const [id, body] = asks[TYPED]![0]!;
      const { taskId } = await call(TYPED, id, body!());
      expect(typeof taskId, what).toBe(who === "X" ? "undefined" : "string");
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
    photos_by_source: [
      "select * from app.photos_by_source($1::uuid[])",
      () => [[ids.photoKey]],
      [],
    ],
    photo_keys_of_removed_contact: [
      "select * from app.photo_keys_of_removed_contact($1)",
      () => [ids.removed],
      [],
    ],
    // Pure: it answers with a mark of what it is given.
    unit_card_listing_mark: [
      "select app.unit_card_listing_mark('Active', 1, null, null, null, null, null, null, null, null, null) as r",
      () => [],
      "B",
    ],
    unit_card_mark: [
      "select app.unit_card_mark($1, $2) as r",
      () => [w.A, ids.listing],
      [{ r: null }],
    ],
    unit_card_listing_refusal: [
      "select app.unit_card_listing_refusal($1, $2, $3, $4, repeat('0', 64)) as r",
      () => [w.A, w.id.LA, ids.owner, ids.listing],
      [{ r: "unit-not-kept" }],
    ],
    unit_card_refusal: [
      "select app.unit_card_refusal($1, $2, $3, $4, repeat('0', 64)) as r",
      () => [w.A, w.id.LA, ids.owner, ids.listing],
      [{ r: "unit-not-kept" }],
    ],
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
        for (const secret of secretsFor(who))
          expect(text, `${f} tells ${what} of another company something`).not.toContain(secret);
        // What they have of their own at B is theirs to read.
        const ofHere = Array.isArray(said)
          ? said.filter((row) => !JSON.stringify(row).includes(ids.theirTalk))
          : said;
        if (Array.isArray(want))
          expect([want, "42501"], `${f} answered ${what} of another company`).toContainEqual(
            ofHere,
          );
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

  it("one who works at both is told of at the other with the conversations of there, and no other", async () => {
    type Row = { conversation_id: string; in_charge: { userId: string; name: string }[] };
    const asked = async <T>(who: Person, company: "A" | "B", of: string) =>
      (await as(w, who, (c) => c.query(`select * from app.${of}()`), company)).rows as T[];
    // Here they are in charge of the owner of a unit they keep, beside the one who works here only: there is something to leak.
    const [here] = (await asked<Row>("TL", "A", "conversation_people")).filter(
      (row) => row.conversation_id === ids.conversation,
    );
    expect(new Set(here!.in_charge.map(({ userId }) => userId))).toEqual(
      new Set([w.id.LA, w.id[BOTH]]),
    );
    for (const who of ["Y", BOTH] as Person[]) {
      const said = await asked<Row>(who, "B", "conversation_people");
      expect(
        said.map((row) => row.conversation_id),
        "a conversation of the other company is told of",
      ).toEqual([ids.theirTalk]);
      expect(
        said[0]!.in_charge.map(({ name }) => name),
        "called as they are at the other company",
      ).toEqual([NAME_AT_B]);
    }
    // Who may be given a conversation: asked of the function, and through the door.
    const heard: Said[] = [];
    await openDoors(w, "Y", heard, { company: "B" }).call("assign.assignees");
    expect(heard[0]![1]).toBe(200);
    for (const said of [
      JSON.stringify(await asked("Y", "B", "conversation_assignees")),
      heard[0]![2],
    ]) {
      expect(said).toContain(w.id[BOTH]);
      for (const id of [w.id.LA, w.id.TL])
        expect(said, "somebody of the other company is offered").not.toContain(id);
    }
  });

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
    expect((await seen("B")).rows, "a conversation followed them to the other company").toEqual([
      { id: ids.theirTalk },
    ]);
    expect((await seen("A")).rows).toEqual([{ id: ids.conversation }]);
  });
});
