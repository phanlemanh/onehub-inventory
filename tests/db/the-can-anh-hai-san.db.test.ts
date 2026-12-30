// Row ZL-7 (the-can-va-anh-chu-gui), its three migrations 080 and 081 on this lane's Postgres: two brokerages, and every function they
// write asked for one of them with something of the other. giao-san-khac asks the functions as they stand; this file takes them apart.
//   «as the migrations stand» — nothing of A shows in B, and nothing B does moves anything of A, or the other way round.
//   «taken out» — every condition on the brokerage is taken out, one at a time. Where something else says no as well, that is named,
//   taken out one after the other, and only without all of them does the leak show; the condition alone still holds.
//   «the rules of the tables» — what runs with the rights of whoever asks is given a brokerage by its caller: the rules of the tables
//   hold it. They are opened one after the other, and the leak shows.
// A row that joins two brokerages is refused by a key of the table, so such a scene can only be laid once the key is out.
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SET_CONTEXT_SQL } from "@/modules/identity/with-company";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import {
  as,
  connect,
  contact,
  eraseContact,
  HASH,
  message,
  one,
  removeContact,
  unit,
  type Company,
} from "./hop-thu-world";
import { kept } from "./the-can-anh-cua-world";
import { cardTalk, mayGo } from "./the-can-anh-world";

type Client = World["db"]["owner"];
let w: World;
/** Of each brokerage: a unit LA keeps there, its owner, its mark, a conversation, and a contact that was removed. */
const of = {} as Record<
  Company,
  { unit: string; owner: string; mark: string; talk: string; removed: string }
>;
/** A contact of each brokerage that was erased. */
const erased = {} as Record<Company, string>;

beforeAll(async () => {
  const made = await cardTalk("the_can_anh_hai_san");
  w = made.w;
  // One Zalo account in both, and LA and TL work at both: nothing but the brokerage keeps the two apart.
  await connect(w, HASH, "B");
  await joinB(w, "LA");
  await joinB(w, "TL");
  const owner = await contact(w, ["0900000007"], "B");
  const theirs = await unit(w, "LA", owner, "B");
  await mayGo(w, theirs, "MAU-B1");
  const removed = {
    A: await contact(w, ["0900000008"]),
    B: await contact(w, ["0900000008"], "B"),
  };
  await removeContact(w, removed.A);
  await as(
    w,
    "TL",
    (c) =>
      c.query(
        "update contacts set removed_at = now(), removed_by = $2, updated_by = $2, version = version + 1 where id = $1",
        [removed.B, w.id.TL],
      ),
    "B",
  );
  erased.A = await contact(w, ["0900000009"]);
  await eraseContact(w, erased.A);
  erased.B = await contact(w, ["0900000009"], "B");
  const { rows: said } = await as(
    w,
    "TL",
    async (c) => {
      await c.query("select app.mark_same_number_for_erase($1, null, current_date - 1)", [
        erased.B,
      ]);
      return c.query(
        "select code from app.erase_contact($1, (select version from contacts where id = $1), current_date - 1)",
        [erased.B],
      );
    },
    "B",
  );
  expect(said).toEqual([{ code: "ok" }]);
  const markOf = async (side: Company, id: string) =>
    (await one<{ mark: string }>(w, "select app.unit_card_mark($1, $2) as mark", [w[side], id]))
      .mark;
  of.A = {
    unit: made.listing,
    owner: made.owner,
    mark: await markOf("A", made.listing),
    talk: made.conversation,
    removed: removed.A,
  };
  of.B = {
    unit: theirs,
    owner,
    mark: await markOf("B", theirs),
    talk: await talkOf(w.db.owner, "B", owner),
    removed: removed.B,
  };
}, 300_000);
afterAll(() => dropWorld(w));

// What a scene is made of. Everything but the above is written by the case itself, and goes with its transaction.
const made = async (c: Client, sql: string, values: unknown[]) =>
  (await c.query<{ id: string }>(`${sql} returning id`, values)).rows[0]!.id;
const talkOf = (c: Client, side: Company, person: string) =>
  made(
    c,
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
     select company_id, id, account, 'zalo-' || gen_random_uuid(), $2 from messaging_channels where company_id = $1`,
    [w[side], person],
  );
/** A photo somebody sent, as a line of this brokerage. */
const sent = (c: Client, side: Company, talk: string, key: string) =>
  made(
    c,
    `insert into conversation_entries (company_id, conversation_id, kind, body, message_ref, picture_small, picture_large, photo_key)
     values ($1, $2, 'in', 'photo', 'tin-' || gen_random_uuid(), $3, $4, $5)`,
    [w[side], talk, kept("small"), kept("large"), key],
  );
/** The photo of a unit that came from such a line; without a key, one that stayed when its sender was erased. */
const hung = (c: Client, side: Company, listing: string, key: string | null) =>
  made(
    c,
    `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                 full_bytes, thumb_bytes, added_by, source_key, sender_erased)
     values ($1, $2, case when $4::uuid is null then 'Public' else 'Private' end, 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, $4, $4::uuid is null)`,
    [w[side], listing, w.id.LA, key],
  );
const ownedBy = (c: Client, side: Company, person: string, listing: string) =>
  made(
    c,
    `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
     values ($1, $2, $3, 'Seller', $4)`,
    [w[side], person, listing, w.id.TL],
  );
/** A message LA wrote in this very transaction. */
const written = (c: Client, side: Company) =>
  made(
    c,
    `insert into conversation_entries (company_id, conversation_id, kind, text, author_user_id, author_name, delivery, request_id, wrote_at)
     values ($1, $2, 'out', '[lời]', $3, '[Tên]', 'sending', gen_random_uuid(), now())`,
    [w[side], of[side].talk, w.id.LA],
  );
const CARD =
  "insert into conversation_cards (company_id, entry_id, listing_id, text, mark) values ($1, $2, $3, 'Căn hộ', repeat('0', 64))";

/** A question under one of the roles of the product, in the session of somebody who has B open; then the owner of the tables goes on. */
async function ask(
  c: Client,
  role: string,
  who: Person,
  sql: string,
  values: unknown[],
  side: Company = "B",
) {
  await c.query(SET_CONTEXT_SQL, [w.id[who], w[side]]);
  await c.query(`set local role ${role}`);
  const answer = JSON.stringify((await c.query(sql, values)).rows);
  await c.query("reset role");
  return answer;
}
const API = "quy_hang_app";
const is = async (c: Client, sql: string, id: string) => (await c.query(sql, [id])).rows.length > 0;
const isErased = (c: Client, photo: string) =>
  is(c, "select from listing_photos where id = $1 and erased_at is not null", photo);
/** Whether this transaction locked the row: whoever else wants it waits. */
const isHeld = (c: Client, table: string, id: string) =>
  is(c, `select from ${table} where id = $1 and xmax = pg_current_xact_id()::xid`, id);

/** What else says no, how it is taken out, and what is seen while it stands: the name of the refusal, or `APART`. */
interface Layer {
  out: string | { of: string; without: number };
  seen: string;
  /** It refuses what the function does, not the scene: with the condition in its place the function never comes to it. */
  after?: true;
}
const APART = "apart";
const key = (table: string, name: string): Layer => ({
  out: `alter table ${table} drop constraint ${name}`,
  seen: `refused by ${name}`,
});
const PHOTO_KEY = key("listing_photos", "listing_photos_listing");
const LINE_KEY = key("conversation_entries", "conversation_entries_conversation");
/** Opens the boundary between brokerages of one table and leaves its other rules as they are. */
const open = (table: string) =>
  `create policy opened_for_the_test on ${table} for select using (true)`;

interface Condition {
  /** As the function writes it. */
  is: string;
  /** What a person of the product would say went wrong, once nothing holds it. */
  leak: string;
  behind: readonly Layer[];
  /** Lays the scene, asks, and says whether anything of the other brokerage showed or moved. */
  leaks: (c: Client) => Promise<boolean>;
}
const refusalOfUnit = (c: Client, who: Person, person: string, listing: string, mark: string) =>
  ask(
    c,
    "quy_hang_identity",
    who,
    "select app.unit_card_listing_refusal($1, $2, $3, $4, $5) as why",
    [w.B, w.id[who], person, listing, mark],
  );
const erase = (c: Client, keys: string[]) =>
  c.query("select app.erase_photos_by_source($1, $2, $3)", [w.B, keys, w.id.LA]);
const whereIs = (c: Client, photoKey: string) =>
  ask(c, API, "LA", "select * from app.photos_by_source($1)", [[photoKey]]);
const photosOf = (c: Client, person: string) =>
  ask(c, API, "TL", "select app.photo_keys_of_removed_contact($1) as key", [person]);
const isToldOf = async (told: Promise<string>, what: string) => (await told).includes(what);

/** The functions of the three migrations, with their conditions on the brokerage in the order they are written. */
const FUNCTIONS: Record<string, readonly Condition[]> = {
  // Reads no table: it answers with a mark of what it is given.
  unit_card_listing_mark: [],
  unit_card_mark: [
    {
      is: "l.company_id = p_company",
      leak: "B gets the mark of a unit of A",
      behind: [{ out: open("listings"), seen: APART }],
      leaks: async (c) =>
        (await ask(c, API, "LA", "select app.unit_card_mark($1, $2) as mark", [w.B, of.A.unit])) !==
        JSON.stringify([{ mark: null }]),
    },
  ],
  unit_card_listing_refusal: [
    {
      is: "l.company_id = p_company",
      leak: "B is told of a unit of A",
      behind: [],
      leaks: async (c) =>
        (await refusalOfUnit(c, "LA", of.A.owner, of.A.unit, of.A.mark)) !==
        (await refusalOfUnit(c, "LA", of.A.owner, randomUUID(), of.A.mark)),
    },
    {
      is: "m.company_id = p_company",
      leak: "a role held in A lets a card of B go",
      behind: [],
      leaks: async (c) => {
        // X is a list agent in A only, and a unit of B is in their name.
        await c.query("alter table listings disable trigger user");
        await c.query("update listings set list_agent_user_id = $2 where id = $1", [
          of.B.unit,
          w.id.X,
        ]);
        return !(await isToldOf(
          refusalOfUnit(c, "X", of.B.owner, of.B.unit, of.B.mark),
          "unit-not-kept",
        ));
      },
    },
    {
      is: "o.company_id = p_company",
      leak: "an owner written down in A gets a card of a unit of B",
      behind: [key("listing_owners", "listing_owners_listing")],
      leaks: async (c) => {
        await ownedBy(c, "A", of.A.owner, of.B.unit);
        return !(await isToldOf(
          refusalOfUnit(c, "LA", of.A.owner, of.B.unit, of.B.mark),
          "unit-not-theirs",
        ));
      },
    },
  ],
  // Both of its questions are put to the two functions above, with the brokerage it was given.
  unit_card_refusal: [],
  unit_card_refusal_at_grant: [
    {
      is: "c.company_id = p_company",
      leak: "the card of a message of A is looked at for B",
      behind: [],
      leaks: async (c) => {
        const entry = await written(c, "A");
        await c.query(CARD, [w.A, entry, of.A.unit]);
        const told = (id: string) =>
          ask(
            c,
            "quy_hang_messaging",
            "LA",
            "select app.unit_card_refusal_at_grant($1, $2, $3, $4) as why",
            [w.B, w.id.LA, of.A.owner, id],
          );
        return (await told(entry)) !== (await told(randomUUID()));
      },
    },
  ],
  messaging_refusal: [
    {
      is: "v.company_id = p_channel.company_id",
      leak: "B is told of a conversation of A",
      behind: [],
      leaks: async (c) => {
        const told = (talk: string) =>
          ask(
            c,
            "quy_hang_messaging",
            "TL",
            `select app.messaging_refusal(m, $1, 'send-text', null, null, $2) as why from messaging_channels m where m.company_id = $3`,
            [w.id.TL, talk, w.B],
          );
        return (await told(of.A.talk)) !== (await told(randomUUID()));
      },
    },
  ],
  erase_photos_by_source: [
    {
      is: "p.company_id = p_company",
      leak: "an erase in B holds a photo of A",
      behind: [],
      leaks: async (c) => {
        const photoKey = randomUUID();
        const photo = await hung(c, "A", of.A.unit, photoKey);
        await erase(c, [photoKey]);
        return isHeld(c, "listing_photos", photo);
      },
    },
    {
      is: "p.company_id = p_company",
      leak: "an erase in B erases a photo of A",
      behind: [],
      leaks: async (c) => {
        const photoKey = randomUUID();
        const photo = await hung(c, "A", of.A.unit, photoKey);
        await erase(c, [photoKey]);
        return isErased(c, photo);
      },
    },
    {
      is: "l.company_id = p.company_id",
      leak: "a unit of A decides over a photo of B",
      behind: [PHOTO_KEY],
      leaks: async (c) => {
        const photoKey = randomUUID();
        const photo = await hung(c, "B", of.A.unit, photoKey);
        await erase(c, [photoKey]);
        return isErased(c, photo);
      },
    },
  ],
  photos_by_source: [
    {
      is: "l.company_id = p.company_id",
      leak: "B reads the id of a unit of A",
      behind: [PHOTO_KEY],
      leaks: async (c) => {
        const photoKey = randomUUID();
        await hung(c, "B", of.A.unit, photoKey);
        return isToldOf(whereIs(c, photoKey), of.A.unit);
      },
    },
    {
      is: "p.company_id = app.current_company_id()",
      leak: "B reads where a photo of A hangs",
      behind: [],
      leaks: async (c) => {
        const photoKey = randomUUID();
        await hung(c, "A", of.A.unit, photoKey);
        return isToldOf(whereIs(c, photoKey), of.A.unit);
      },
    },
  ],
  listing_photos_go_with_listing: [
    {
      is: "p.company_id = new.company_id",
      leak: "a unit removed in B erases a photo of A",
      behind: [PHOTO_KEY],
      leaks: async (c) => {
        const photo = await hung(c, "A", of.B.unit, null);
        const said = await ask(
          c,
          API,
          "TL",
          "select code from app.remove_listing($1, (select version from listings where id = $1))",
          [of.B.unit],
        );
        expect(said, "the unit was not removed").toBe(JSON.stringify([{ code: "ok" }]));
        return isErased(c, photo);
      },
    },
  ],
  messaging_store_message: [
    {
      // A channel is of one brokerage: this is what keeps the conversations of two apart.
      is: "v.channel_id = v_channel.id",
      leak: "a message to B is written into a conversation of A",
      behind: [{ ...LINE_KEY, after: true }],
      leaks: async (c) => {
        const { rows: from } = await c.query<{ zalo_user: string }>(
          "select zalo_user from conversations where id = $1",
          [of.A.talk],
        );
        const picture = { small: kept("small-b"), large: kept("large-b") };
        const said = await message(
          w,
          from[0]!.zalo_user,
          "",
          { body: { kind: "photo", picture } as never },
          "B",
        );
        await ask(
          c,
          "quy_hang_messaging",
          "TL",
          `select app.messaging_store_message(m.lease_instance, $1::jsonb) from messaging_channels m where m.company_id = $2`,
          [JSON.stringify(said), w.B],
        );
        const { rows: lines } = await c.query<{ company_id: string; conversation_id: string }>(
          "select company_id, conversation_id from conversation_entries where message_ref = $1",
          [said.messageRef],
        );
        expect(
          lines.map((line) => line.company_id),
          "the message was not stored for B",
        ).toEqual([w.B]);
        return lines[0]!.conversation_id === of.A.talk;
      },
    },
  ],
  contact_photos_erased: [
    {
      is: "c.company_id = old.company_id",
      leak: "a person erased in A takes the photos of B",
      behind: [],
      leaks: async (c) => {
        const { photo, talk } = await photoOfTalk(c, "B", erased.A);
        await c.query("delete from conversations where id = $1", [talk]);
        return isErased(c, photo);
      },
    },
    {
      is: "e.company_id = old.company_id",
      leak: "a person erased in B holds a line of A",
      behind: [LINE_KEY],
      leaks: async (c) => {
        const talk = await talkOf(c, "B", erased.B);
        const line = await sent(c, "A", talk, randomUUID());
        await c.query("delete from conversations where id = $1", [talk]);
        return isHeld(c, "conversation_entries", line);
      },
    },
    {
      is: "e.company_id = old.company_id",
      leak: "a person erased in B takes a photo of A",
      behind: [LINE_KEY, { out: { of: "erase_photos_by_source", without: 1 }, seen: APART }],
      leaks: async (c) => {
        const photoKey = randomUUID();
        const talk = await talkOf(c, "B", erased.B);
        await sent(c, "A", talk, photoKey);
        const photo = await hung(c, "A", of.A.unit, photoKey);
        await c.query("delete from conversations where id = $1", [talk]);
        return isErased(c, photo);
      },
    },
  ],
  photo_keys_of_removed_contact: [
    {
      is: "c.company_id = app.current_company_id()",
      leak: "B reads the photos of somebody removed in A",
      behind: [{ out: { of: "photo_keys_of_removed_contact", without: 2 }, seen: APART }],
      leaks: async (c) => {
        const photoKey = randomUUID();
        await sent(c, "A", await talkOf(c, "A", of.A.removed), photoKey);
        return isToldOf(photosOf(c, of.A.removed), photoKey);
      },
    },
    {
      is: "m.company_id = app.current_company_id()",
      leak: "B reads the photos of somebody of A, merged into one of B",
      behind: [
        key("contacts", "contacts_merged_into"),
        { out: { of: "photo_keys_of_removed_contact", without: 2 }, seen: APART },
      ],
      leaks: async (c) => {
        const photoKey = randomUUID();
        const person = await made(
          c,
          `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source,
                                 merged_into, removed_at, removed_by)
           values ($1, '[Tên]', '{Seller}', '0900000006', '0900000006', $2, 'Referral', $3, now(), $2)`,
          [w.A, w.id.TL, of.B.removed],
        );
        await sent(c, "A", await talkOf(c, "A", person), photoKey);
        return isToldOf(photosOf(c, of.B.removed), photoKey);
      },
    },
    {
      is: "v.company_id = app.current_company_id()",
      leak: "B reads the photos of a conversation of A",
      behind: [],
      leaks: async (c) => {
        const photoKey = randomUUID();
        await sent(c, "A", await talkOf(c, "A", of.B.removed), photoKey);
        return isToldOf(photosOf(c, of.B.removed), photoKey);
      },
    },
    {
      is: "e.company_id = v.company_id",
      leak: "B reads the photo of a line of A",
      behind: [LINE_KEY],
      leaks: async (c) => {
        const photoKey = randomUUID();
        await sent(c, "A", await talkOf(c, "B", of.B.removed), photoKey);
        return isToldOf(photosOf(c, of.B.removed), photoKey);
      },
    },
  ],
};
/** A conversation of this person, with a photo of it in a unit, all of one brokerage. */
async function photoOfTalk(c: Client, side: Company, person: string) {
  const photoKey = randomUUID();
  const talk = await talkOf(c, side, person);
  await sent(c, side, talk, photoKey);
  return { talk, photo: await hung(c, side, of[side].unit, photoKey) };
}

const CONDITION =
  /\b\w+\.company_id = (?:\w+\.company_id\b|p_company\b|v_company\b|app\.current_company_id\(\))|\bv\.channel_id = v_channel\.id\b/g;
const bodyOf = async (c: Client, name: string) =>
  (await c.query<{ d: string }>("select pg_get_functiondef(('app.' || $1)::regproc) as d", [name]))
    .rows[0]!.d;
/** Writes the function again without these conditions, by their place among those that say the same. */
async function takeOut(c: Client, name: string, without: ReadonlySet<number>): Promise<void> {
  const listed = FUNCTIONS[name]!.map((condition) => condition.is);
  const body = await bodyOf(c, name);
  const found = body.match(CONDITION) ?? [];
  const places = [...without].map((n) => {
    const same = (all: readonly string[]) =>
      all.flatMap((one, at) => (one === listed[n] ? [at] : []));
    // Once one of two that say the same is gone from the migration, nobody can tell which one is left.
    if (same(found).length !== same(listed).length)
      expect.fail(
        `${name}: «${listed[n]}» is not there as it is listed, so it cannot be taken out`,
      );
    return same(found)[same(listed).indexOf(n)]!;
  });
  let at = -1;
  await c.query(body.replace(CONDITION, (one) => (places.includes((at += 1)) ? "true" : one)));
}
/** Everything in one transaction that never commits: the scene, what is taken out, and what was told. */
async function undone<T>(run: (c: Client) => Promise<T>): Promise<T> {
  const c = w.db.owner;
  await c.query("begin");
  try {
    return await run(c);
  } finally {
    await c.query("rollback");
  }
}
/** What this gives, or the name of what the database refused it by. */
async function orRefused(run: Promise<string>): Promise<string> {
  try {
    return await run;
  } catch (error) {
    const {
      code,
      constraint,
      message: text,
    } = error as {
      code?: string;
      constraint?: string;
      message: string;
    };
    // Only what the database refuses is an answer; a scene that is wrong is not.
    const name = constraint ?? /policy "(\w+)"/.exec(text)?.[1];
    if (!name || !["23503", "23514", "42501"].includes(code ?? "")) throw error;
    return `refused by ${name}`;
  }
}
/** What is seen of one condition with `layers` of what stands behind it out, and itself in or out. */
const seen = (name: string, n: number, { alone, layers }: { alone: boolean; layers: number }) =>
  undone(async (c) => {
    const { behind, leaks, leak } = FUNCTIONS[name]![n]!;
    const without = new Map<string, Set<number>>();
    const drop = (from: string, which: number) =>
      without.set(from, new Set([...(without.get(from) ?? []), which]));
    if (!alone) drop(name, n);
    for (const { out } of behind.slice(0, layers))
      if (typeof out === "string") await c.query(out);
      else drop(out.of, out.without);
    for (const [from, which] of without) await takeOut(c, from, which);
    return orRefused(leaks(c).then((yes) => (yes ? leak : APART)));
  });
/** Says in full what was seen: the runner would cut a long sentence short. */
const saw = (got: string, want: string, when: string) => {
  if (got !== want) expect.fail(`${when}: ${got} (it should be: ${want})`);
};
/** What has to be seen then. */
const due = (name: string, n: number, { alone, layers }: { alone: boolean; layers: number }) => {
  const { behind, leak } = FUNCTIONS[name]![n]!;
  const next = behind[layers];
  if (next && !(alone && next.after)) return next.seen;
  return alone ? APART : leak;
};
const CASES = Object.entries(FUNCTIONS).flatMap(([name, conditions]) =>
  conditions.map(({ is: condition, leak }, n) => ({ name, n, condition, leak })),
);

describe("as the migrations stand", () => {
  it.each(CASES)("$name, condition $n: never «$leak»", async ({ name, n }) => {
    const whole = { alone: true, layers: 0 };
    saw(await seen(name, n, whole), due(name, n, whole), name);
  });
});

describe("taken out", () => {
  it("every function the three migrations write is above, with every condition on the brokerage it has", async () => {
    const dir = join(process.cwd(), "db/migrations");
    const files = readdirSync(dir).filter((f) =>
      /^08[01]_(nguon_anh_the_can_va_anh_chu_gui|hop_thu_the_can_va_anh_chu_gui|the_can_hoi_qua_ham)\.sql$/.test(
        f,
      ),
    );
    expect(files).toHaveLength(3);
    const names = files.flatMap((f) =>
      [
        ...readFileSync(join(dir, f), "utf8").matchAll(
          /^create (?:or replace )?function app\.(\w+)\(/gm,
        ),
      ].map((m) => m[1]!),
    );
    expect([...new Set(names)].sort()).toEqual(Object.keys(FUNCTIONS).sort());
    // One written another way would be taken out by nobody. These name the brokerage besides, to hand it on or to write it down.
    const besides: Record<string, string[]> = {
      messaging_refusal: ["p_channel.company_id"],
      messaging_store_message: ["company_id", "v_channel.company_id"],
      contact_photos_erased: ["old.company_id"],
    };
    for (const [name, conditions] of Object.entries(FUNCTIONS)) {
      const body = await bodyOf(w.db.owner, name);
      expect(body.match(CONDITION) ?? [], `${name}: its conditions on the brokerage`).toEqual(
        conditions.map((condition) => condition.is),
      );
      const left = body.replace(CONDITION, "").match(/\b(?:\w+\.)?company_id\b/g) ?? [];
      expect(
        [...new Set(left)].sort(),
        `${name}: names the brokerage outside its conditions`,
      ).toEqual(besides[name] ?? []);
    }
  });

  it.each(CASES)(
    "$name, condition $n («$condition»): without it and all that stands behind it, «$leak»",
    async ({ name, n }) => {
      const { behind } = FUNCTIONS[name]![n]!;
      // The condition in its place first: were it gone from the migration, this says what leaks. Then the same without it.
      for (const alone of [true, false])
        for (let layers = 0; layers <= behind.length; layers += 1)
          saw(
            await seen(name, n, { alone, layers }),
            due(name, n, { alone, layers }),
            `${name}, ${alone ? "with" : "without"} the condition, ${layers} of ${behind.length} behind it out`,
          );
    },
  );
});

describe("the rules of the tables", () => {
  const why = (reason: string | null) => JSON.stringify([{ why: reason }]);
  /** The whole of A in hand: its id, who keeps the unit there, its owner, the unit and the mark it has. */
  const ofUnit = (name: string) => (c: Client, side: Company) =>
    ask(
      c,
      API,
      "LA",
      `select app.${name}($1, $2, $3, $4, $5) as why`,
      [w.A, w.id.LA, of.A.owner, of.A.unit, of.A.mark],
      side,
    );
  interface Rule {
    asks: (c: Client, side: Company) => Promise<string>;
    /** What A itself is told: with every rule open, B is told the same. */
    here: () => string;
    /** What B is told while everything stands; then each thing taken out, and what B is told from there on. */
    first: string;
    then: readonly (readonly [out: string, told: string | null])[];
  }
  const RULES: Record<string, Rule> = {
    unit_card_mark: {
      asks: (c, side) =>
        ask(
          c,
          API,
          "LA",
          "select left(app.unit_card_mark($1, $2), 32) as why",
          [w.A, of.A.unit],
          side,
        ),
      here: () => why(of.A.mark.slice(0, 32)),
      first: why(null),
      then: [[open("listings"), null]],
    },
    unit_card_listing_refusal: {
      asks: ofUnit("unit_card_listing_refusal"),
      here: () => why(null),
      first: why("unit-not-kept"),
      then: [
        [open("listings"), why("unit-not-kept")],
        [open("company_members"), why("unit-not-theirs")],
        [open("listing_owners"), null],
      ],
    },
    unit_card_refusal: {
      asks: ofUnit("unit_card_refusal"),
      here: () => why(null),
      first: why("unit-not-kept"),
      then: [
        [open("listings"), why("unit-not-kept")],
        [open("company_members"), why("unit-not-theirs")],
        [open("listing_owners"), why("unit-not-ready")],
        [open("listing_units"), null],
      ],
    },
  };
  it.each(Object.keys(RULES))(
    "%s, asked from B with everything of A in hand: the rules say no, not the function",
    async (name) => {
      const { asks, here, first, then } = RULES[name]!;
      // Each in a transaction of its own: a function in SQL keeps the plan it made before a rule was opened.
      const told = (side: Company, opened: number) =>
        undone(async (c) => {
          for (const [out] of then.slice(0, opened)) await c.query(out);
          return asks(c, side);
        });
      saw(await told("A", 0), here(), `${name}: A is told of its own unit`);
      saw(await told("B", 0), first, `${name}: B is told how a unit of A stands`);
      for (const [n, [out, want]] of then.entries())
        saw(await told("B", n + 1), want ?? here(), `${name}, after «${out}»`);
    },
  );

  it("a card (081_the_can_hoi_qua_ham): a unit of A does not go into a message of B, though the same person keeps both", async () => {
    const steps = [
      [null, "refused by conversation_cards_insert_by_permission"],
      [open("listings"), "refused by conversation_cards_listing"],
      ["alter table conversation_cards drop constraint conversation_cards_listing", "stored"],
    ] as const;
    const store = (listing: string, layers: number) =>
      undone(async (c) => {
        for (const [out] of steps.slice(0, layers + 1)) if (out) await c.query(out);
        const entry = await written(c, "B");
        return orRefused(ask(c, API, "LA", CARD, [w.B, entry, listing]).then(() => "stored"));
      });
    saw(await store(of.B.unit, 0), "stored", "a unit of B in a message of B");
    for (const [n, [, told]] of steps.entries())
      saw(await store(of.A.unit, n), told, `a unit of A in a message of B, ${n} out`);
  });
});
