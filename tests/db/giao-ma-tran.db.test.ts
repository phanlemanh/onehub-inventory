// Row ZL-3 (hop-thu-giao-va-quyen, E2): each work of the inbox belongs to the roles the owner chose, asked straight of the database as
// the API role, with no door in between. The six works a door measures too come from the one table of tests/support; the rest is written
// here by hand from AC-2. An open cell has to do the work; a refused one leaves every table of the inbox as it was.
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/with-company";

import { MAY, PEOPLE, TALKS } from "../support/giao-bang-quyen";
import { asPerson, dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors, type Said } from "./giao-cua-world";
import { assign, changeKeeper, invite, stranger } from "./giao-world";
import {
  ABLE,
  as,
  bring,
  contact,
  conversationOf,
  GREETING,
  inbox,
  look,
  message,
  one,
  poll,
  saw,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

// H is a list agent and a company admin at once, and keeps a unit of the owner of «theirs»: the wider of the two holds, cell by cell.
const WHO = [...PEOPLE, "H"] as const;
type Who = (typeof WHO)[number];
/** The four owners, somebody unknown who wrote, one who was given to F, and an owner who never wrote. */
const TALK = [
  ...(Object.keys(TALKS) as (keyof typeof TALKS)[]),
  "unknown",
  "unknownToF",
  "silent",
] as const;
type Talk = (typeof TALK)[number];
type Cells = Record<Talk, readonly Who[]>;

const more = (
  cells: Record<keyof typeof TALKS, readonly Who[]>,
  rest: Partial<Cells>,
  plus: readonly Talk[],
): Cells => {
  const all = { unknown: [], unknownToF: [], silent: [], ...cells, ...rest } as Cells;
  return Object.fromEntries(
    TALK.map((t) => [t, plus.includes(t) ? [...all[t], "H"] : all[t]]),
  ) as Cells;
};
const NONE = { kept: [], given: [], nobody: [], theirs: [] } as const;
const READERS = {
  unknown: ["G", "Q"],
  unknownToF: ["F", "G", "Q"],
  silent: ["D", "G", "Q"],
} as const;
const WANTED: Record<string, Cells> = {
  view: more(MAY.view, READERS, TALK),
  // Nobody writes first: the owner who never wrote is refused to all, whoever keeps the unit.
  reply: more(
    MAY.reply,
    { ...READERS, silent: [] },
    TALK.filter((t) => t !== "silent"),
  ),
  note: more(MAY.note, READERS, TALK),
  done: more(MAY.done, READERS, TALK),
  assign: more(
    MAY.assign,
    { unknown: ["G", "Q"], unknownToF: ["G", "Q"], silent: ["G", "Q"] },
    TALK,
  ),
  // Somebody unknown who gave no number has nothing to look up; H looks up the owner of their own unit only.
  find: more(MAY.find, { silent: ["D", "G"] }, ["theirs"]),
  invite: more(MAY.find, { silent: ["D", "G"] }, ["theirs"]),
  // Only somebody unknown is saved, by the team lead or by whoever has them.
  save: more(NONE, { unknown: ["G"], unknownToF: ["F", "G"] }, []),
};
type Work = keyof typeof WANTED;

const PERSON: Record<Who, Person> = {
  D: "LA",
  E: "X",
  F: "F" as Person,
  K: "BA",
  G: "TL",
  Q: "CA",
  H: "H" as Person,
};
const PHONE: Partial<Record<Talk, string>> = {
  kept: "0900000001",
  given: "0900000002",
  nobody: "0900000003",
  theirs: "0900000004",
  silent: "0900000005",
};

let w: World;
const ids = {} as Record<Talk, { id: string; contactId: string | null }>;

beforeAll(async () => {
  w = await inbox("ma_tran");
  await invite(w, "F", "ListAgent");
  await invite(w, "H", "ListAgent", "CompanyAdmin");
  for (const [talk, phone] of Object.entries(PHONE) as [Talk, string][]) {
    const contactId = await contact(w, [phone]);
    const listing = await unit(w, talk === "theirs" ? "X" : "LA", contactId);
    if (talk === "theirs") await unit(w, PERSON.H, contactId);
    await look(w, talk === "theirs" ? "X" : "LA", contactId, phone, saw(`u-${talk}`, "none"));
    if (talk !== "silent") await bring(w, await message(w, `u-${talk}`, `chữ của ${talk}`));
    if (talk === "nobody") await changeKeeper(w, listing, null);
    ids[talk] = { id: (await conversationOf(w, `u-${talk}`)).id, contactId };
  }
  for (const talk of ["unknown", "unknownToF"] as const)
    ids[talk] = { id: await stranger(w, `u-${talk}`, `chữ của ${talk}`), contactId: null };
  for (const talk of ["given", "unknownToF"] as const) await assign(w, ids[talk].id, PERSON.F);
  await poll(w, ABLE);
}, 120_000);
afterAll(() => dropWorld(w));

const first = async <T>(c: DbClient, sql: string, values: unknown[]) =>
  (await c.query(sql, values)).rows[0] as T;
const task = async (c: DbClient, body: object) =>
  (
    await first<{ r: { taskId?: string } }>(c, "select app.messaging_place_task($1) as r", [
      JSON.stringify({ requestId: randomUUID(), ...body }),
    ])
  ).r.taskId !== undefined;

/** Whoever was invited has a name of their own; a line signed with another is refused for that, whatever the right. */
const signature = (who: Who) => (who === "F" || who === "H" ? `[Tên] ${who}` : "[Tên]");

/** Does the work as the product's own statements do; true when it happened. */
const DO: Record<Work, (c: DbClient, who: Who, talk: Talk) => Promise<boolean>> = {
  view: async (c, _who, talk) => {
    const seen = await c.query("select 1 from conversations where id = $1", [ids[talk].id]);
    const lines = await c.query(
      "select 1 from conversation_entries where conversation_id = $1 and kind = 'in'",
      [ids[talk].id],
    );
    expect(lines.rows.length, "the lines and the conversation disagree").toBe(
      talk === "silent" ? 0 : seen.rows.length,
    );
    return seen.rows.length === 1;
  },
  reply: (c, who, talk) =>
    task(c, {
      kind: "send-text",
      conversationId: ids[talk].id,
      text: "chào",
      author: signature(who),
    }),
  note: async (c, who, talk) =>
    (
      await c.query(
        `insert into conversation_entries (company_id, conversation_id, kind, author_user_id, author_name, text, request_id)
         values ($1, $2, 'note', $3, $4, 'ghi', gen_random_uuid())`,
        [w.A, ids[talk].id, w.id[PERSON[who]], signature(who)],
      )
    ).rowCount === 1,
  done: async (c, _who, talk) =>
    (await c.query("update conversations set status = 'done' where id = $1", [ids[talk].id]))
      .rowCount === 1,
  assign: async (c, _who, talk) => {
    const { seen } = await one<{ seen: string | null }>(
      w,
      "select assignment as seen from conversations where id = $1",
      [ids[talk].id],
    );
    const { r } = await first<{ r: { assignment?: string } }>(
      c,
      "select app.messaging_assign($1, $2, $3, gen_random_uuid()) as r",
      [ids[talk].id, w.id.X, seen],
    );
    return r.assignment !== undefined;
  },
  find: (c, _who, talk) =>
    task(c, {
      kind: "find-user",
      ...(ids[talk].contactId
        ? { contactId: ids[talk].contactId, phone: PHONE[talk] }
        : { conversationId: ids[talk].id }),
    }),
  invite: (c, _who, talk) =>
    task(c, { kind: "ask-friend", conversationId: ids[talk].id, greeting: GREETING }),
  save: async (c, _who, talk) =>
    (
      await first<{ r: string }>(c, "select app.messaging_claim($1, '0900000009') as r", [
        ids[talk].id,
      ])
    ).r === "saved",
};

const digest = async () =>
  (
    await one<{ sum: string }>(
      w,
      `select ${[
        "conversations",
        "conversation_entries",
        "conversation_sides",
        "messaging_tasks",
        "messaging_relations",
        "contacts",
        "contact_numbers",
        "number_lookups",
      ]
        .map(
          (t) =>
            `(select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from ${t} x)`,
        )
        .join(" || ")} as sum`,
    )
  ).sum;

const CELLS = Object.keys(WANTED).flatMap((work) =>
  TALK.flatMap((talk) => WHO.map((who) => ({ work, talk, who }))),
);

it(
  `${CELLS.length} cells: open where the owner said so, and nowhere else`,
  { timeout: 180_000 },
  async () => {
    let ran = 0;
    const wrong: string[] = [];
    for (const { work, talk, who } of CELLS) {
      const open = WANTED[work]![talk].includes(who);
      const cell = `${who} ${work} ${talk}`;
      const run = (c: DbClient) => DO[work]!(c, who, talk);
      // An open one is taken back, so that no cell opens or shuts the next; a refused one is committed, so that a write would stay.
      const before = open ? "" : await digest();
      const did = await (open ? asPerson(w, PERSON[who], w.A, run) : as(w, PERSON[who], run)).catch(
        (error: { code?: string }) => {
          if (error.code === "42501") return false;
          throw error;
        },
      );
      if (did !== open) wrong.push(`${cell} ${open ? "was refused" : "went through"}`);
      if (!open && (await digest()) !== before) wrong.push(`${cell} wrote something`);
      ran += 1;
    }
    expect(wrong, "the database and the table of the owner disagree").toEqual([]);
    expect(ran).toBe(8 * 7 * 7);
  },
);

/** The same works at the doors of the product: which one, and what the screen sends it. */
const PRESS: Record<Work, (talk: Talk) => Promise<[door: string, id?: string, body?: object]>> = {
  view: async (talk) => ["inbox.read", ids[talk].id],
  reply: async (talk) => ["inbox.send", ids[talk].id, { requestId: randomUUID(), text: "chào" }],
  note: async (talk) => ["inbox.note", ids[talk].id, { requestId: randomUUID(), text: "ghi" }],
  // The screen says how far it has read: a newer message would keep the conversation open.
  done: async (talk) => {
    const { seq } = await one<{ seq: string | null }>(
      w,
      "select last_in_seq as seq from conversations where id = $1",
      [ids[talk].id],
    );
    return ["inbox.mark", ids[talk].id, { status: "done", seenSeq: Number(seq ?? 0) }];
  },
  assign: async (talk) => {
    const { seen } = await one<{ seen: string | null }>(
      w,
      "select assignment as seen from conversations where id = $1",
      [ids[talk].id],
    );
    return ["assign.assign", ids[talk].id, { requestId: randomUUID(), to: w.id.X, seen }];
  },
  find: async (talk) => [
    "inbox.find",
    undefined,
    {
      requestId: randomUUID(),
      ...(ids[talk].contactId
        ? { contactId: ids[talk].contactId, phone: 0 }
        : { conversationId: ids[talk].id }),
    },
  ],
  invite: async (talk) => [
    "people.invite",
    undefined,
    { requestId: randomUUID(), conversationId: ids[talk].id, greeting: GREETING },
  ],
  save: async (talk) => [
    "sender.save",
    ids[talk].id,
    {
      requestId: randomUUID(),
      name: "[Tên] Khách",
      phone: "0900000009",
      contactType: "Seller",
    },
  ],
};

it(
  `${CELLS.length} cells at the doors: the same answers, and a refused one writes nothing`,
  { timeout: 180_000 },
  async () => {
    const wrong: string[] = [];
    const said: Said[] = [];
    for (const { work, talk, who } of CELLS) {
      // Row ZL-8a: «Xong» is of the lines on a side. Where nobody wrote there is none, so nothing is done with and the screen has no
      // button (buyer-inbox.test.tsx).
      const open = WANTED[work]![talk].includes(who) && `${work} ${talk}` !== "done silent";
      const cell = `${who} ${work} ${talk}`;
      const before = await digest();
      const { call } = openDoors(w, PERSON[who], said, { tableAsks: true, isTakenBack: open });
      const [door, id, body] = await PRESS[work]!(talk);
      await call(door, id, body);
      const [, status, text] = said.at(-1)!;
      if ((status === 200) !== open) wrong.push(`${cell}: ${status} ${text.slice(0, 80)}`);
      // Refused is an answer of the door, never a failure of it.
      if (!open && ![403, 404, 409].includes(status)) wrong.push(`${cell}: failed with ${status}`);
      if ((await digest()) !== before) wrong.push(`${cell} wrote something`);
    }
    expect(wrong, "a door and the table of the owner disagree").toEqual([]);
    expect(said).toHaveLength(8 * 7 * 7);
  },
);

it("what is known of the Zalo relation: whoever keeps the unit and the team lead, nobody else", async () => {
  const seen: Record<string, string[]> = {};
  for (const who of WHO) {
    const { rows } = await as(w, PERSON[who], (c) =>
      c.query("select conversation_id as id from messaging_relations"),
    );
    const got = (rows as { id: string }[]).map((r) => r.id);
    seen[who] = TALK.filter((t) => got.includes(ids[t].id));
  }
  const all = ["kept", "given", "nobody", "theirs", "silent"];
  expect(seen, "relation table open to assignee or admin").toEqual({
    D: ["kept", "given", "silent"],
    E: ["theirs"],
    F: [],
    K: [],
    G: all,
    Q: [],
    H: ["theirs"],
  });
});
