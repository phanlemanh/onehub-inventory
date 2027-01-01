// Row ZL-3 (hop-thu-giao-va-quyen, evals E1, E4, E5), what the screen reads through the real doors on this lane's Postgres: who looks
// after a conversation, by whom it was given, and the units beside it, for each person who may open it.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readContactPhones } from "@/modules/contacts/briefs";
import { withCompany } from "@/modules/identity/with-company";
import type { ConversationView, InboxView } from "@/modules/messaging";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import {
  ask,
  changeContact,
  invite,
  lock,
  REMOVED,
  removeContact,
  removeMember,
  saveAs,
  stranger,
  without,
} from "./giao-world";
import {
  as,
  bring,
  carryOut,
  connect,
  contact,
  conversationOf,
  disconnect,
  disown,
  HASH_2,
  inbox,
  mergeContacts,
  message,
  one,
  PHONE,
  phones,
  send,
  talk,
  unit,
} from "./hop-thu-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`man_${suffix}`);
  worlds.push(w);
  return w;
}

const doors = (w: World, who: Person) =>
  createInboxHandlers({
    door: async () => ({
      pool: w.pool,
      ctx: { userId: w.id[who], companyId: w.A },
      scope: "own" as const,
    }),
    withCompany,
  });
const GET = () => new Request("http://127.0.0.1/x");
const list = async (w: World, who: Person) =>
  (await (await doors(w, who).list(GET())).json()) as InboxView;
const open = async (w: World, who: Person, contact: string) => {
  const res = await doors(w, who).open(GET(), contact);
  return { status: res.status, body: (await res.json()) as ConversationView };
};
const versionOf = async (w: World, contactId: string) =>
  (await one<{ version: number }>(w, "select version from contacts where id = $1", [contactId]))
    .version;
const give = async (w: World, conversation: string, to: Person | null, seen: string | null) =>
  (
    await ask<{ r: { assignment: string } }>(
      w,
      "TL",
      "select app.messaging_assign($1, $2, $3, $4) as r",
      [conversation, to && w.id[to], seen, randomUUID()],
    )
  ).r.assignment;

/** The code a person knows a unit by, as an import writes it. */
async function named(w: World, listing: string, code: string) {
  const { id } = await one<{ id: string }>(
    w,
    "insert into company_pending_units (company_id, raw_code) values ($1, $2) returning id",
    [w.A, code],
  );
  await w.db.owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
    [listing, w.A, id],
  );
}
/** The same list whatever its order. */
const sorted = (body: ConversationView): ConversationView => ({
  ...body,
  units: [...body.units].sort(),
  keptUnits: [...body.keptUnits].sort((a, b) => a.listingId.localeCompare(b.listingId)),
});

it("nothing is left out in silence: whoever may read a conversation gets the same answer, the keeper all but the units of others", async () => {
  const w = await make("nhu_nhau");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner, listing } = await talk(w);
  const second = await unit(w, "X", owner);
  await named(w, listing, "MAU-01");
  await named(w, second, "MAU-02");
  await give(w, conversation, F, null);
  const requestId = randomUUID();
  const note = await doors(w, "TL").note(
    new Request("http://127.0.0.1/x", {
      method: "POST",
      body: JSON.stringify({ requestId, text: "ghi chú" }),
    }),
    conversation,
  );
  expect(note.status).toBeLessThan(300);

  // Two things are said to one reader alone (row ZL-7): which press made what they wrote, and which units they keep themself.
  const told = async (who: Person) => {
    const { myUnits, ...body } = sorted((await open(w, who, owner)).body);
    const presses = body.entries.flatMap((e) => ("press" in e ? [e.press] : []));
    const entries = body.entries.map((e) => {
      const { press: _, ...rest } = { press: undefined, ...e };
      return rest;
    });
    return { all: { ...body, entries }, presses, mine: myUnits?.map((unit) => unit.unitCode) };
  };
  const { all: lead, presses, mine } = await told("TL");
  expect(presses, "who wrote the note is not told of the press").toEqual([requestId]);
  expect(mine, "a unit is named as theirs that they do not keep").toEqual([]);
  // The answer itself is whole, so that four empty ones do not pass for the same.
  expect(lead.units).toEqual(["MAU-01", "MAU-02"]);
  expect(lead.keptUnits).toHaveLength(2);
  // Whose a unit is, seen by who keeps none of them (row ZL-6).
  expect(lead.keptUnits.map((u) => u.keeper)).toEqual(["other", "other"]);
  expect(lead.inCharge).toHaveLength(3);
  expect(lead.entries.map((e) => e.kind)).toEqual(["in", "assign", "note"]);
  for (const who of [F, "CA"] as const) {
    const said = await told(who);
    expect(said.presses, "the press of somebody else is said").toEqual([]);
    expect(said.mine, "a unit is named as theirs that they do not keep").toEqual([]);
    expect(said.all, who).toEqual(lead);
  }
  const keeper = await told("LA");
  expect(keeper.presses, "the press of somebody else is said").toEqual([]);
  expect(keeper.mine, "a unit is named as theirs that they do not keep").toEqual(["MAU-01"]);
  expect(keeper.all).toEqual({
    ...lead,
    units: ["MAU-01"],
    keptUnits: lead.keptUnits
      .filter((u) => u.listingId === listing)
      .map((u) => ({ ...u, keeper: "me" })),
  });

  const row = async (who: Person) => {
    const [{ givenBy: _, units, ...rest }] = (await list(w, who)).conversations as [
      InboxView["conversations"][number],
    ];
    return { ...rest, units: [...units].sort() };
  };
  const wanted = await row("TL");
  expect(wanted.units).toEqual(["MAU-01", "MAU-02"]);
  for (const who of [F, "CA"] as const) expect(await row(who), who).toEqual(wanted);
  expect(await row("LA")).toEqual({ ...wanted, units: ["MAU-01"] });
});

it("whoever it is no longer given to, is locked or has left reads the conversation and its units no more", async () => {
  const w = await make("het_giao");
  const { conversation, owner } = await talk(w);
  const people = [];
  for (const name of ["F", "H", "K"]) people.push(await invite(w, name, "ListAgent"));
  const [F, H, K] = people as [Person, Person, Person];
  // An answer that failed has no conversations either: what the door says is held first.
  const nothingLeft = async (who: Person, says: 200 | 403) => {
    const { status, body } = await open(w, who, owner);
    expect([403, 404], who).toContain(status);
    expect(body, who).not.toHaveProperty("keptUnits");
    expect(body, who).not.toHaveProperty("units");
    const res = await doors(w, who).list(GET());
    expect(res.status, who).toBe(says);
    const said = (await res.json()) as Partial<InboxView>;
    expect(said.conversations, who).toEqual(says === 200 ? [] : undefined);
  };
  let seen: string | null = null;
  const givenTo = async (who: Person) => {
    seen = await give(w, conversation, who, seen);
    expect((await open(w, who, owner)).body.keptUnits, who).toHaveLength(1);
  };
  await givenTo(F);
  await givenTo(H);
  await nothingLeft(F, 200);
  expect(await lock(w, H)).toBe("ok");
  await nothingLeft(H, 403);
  await givenTo(K);
  expect(await lock(w, K)).toBe("ok");
  expect(await removeMember(w, K)).toBe("ok");
  await nothingLeft(K, 403);
});

it("whoever it was given to is told the name of the owner and nothing else about them", async () => {
  const w = await make("chi_cai_ten");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner, listing } = await talk(w);
  await give(w, conversation, F, null);
  const { body } = await open(w, F, owner);
  expect(Object.keys(body).sort()).toEqual(
    [
      "assignedTo",
      "assignment",
      "block",
      "contactId",
      "entries",
      "id",
      "inCharge",
      "keptUnits",
      "more",
      "myUnits",
      "name",
      "recorded",
      "unkept",
      "status",
      "units",
      "waiting",
    ].sort(),
  );
  // They keep none of the units: the field of ZL-7 is there, and says nothing.
  expect(body.myUnits, "a unit is named as theirs that they do not keep").toEqual([]);
  expect(body.keptUnits.map((u) => Object.keys(u).sort())).toEqual([
    ["keeper", "lastConfirmedAt", "listPrice", "listingId", "status", "unitCode"],
  ]);
  const keys = (of: object) => Object.keys(of).sort();
  expect(body.inCharge.map(keys)).toEqual(body.inCharge.map(() => ["how", "name", "userId"]));
  expect(Object.fromEntries(body.entries.map((entry) => [entry.kind, keys(entry)]))).toEqual({
    in: ["body", "id", "kind", "seq", "text", "wroteAt"],
    assign: ["at", "author", "id", "kind", "seq", "to"],
  });
  const { conversations } = await list(w, F);
  expect(conversations.map(keys)).toEqual([
    [
      "contactId",
      "givenBy",
      "id",
      "inCharge",
      "last",
      "lastAt",
      "name",
      "status",
      "units",
      "waiting",
    ],
  ]);
  // The number of the owner, and which row says they own the unit, are nowhere in what is sent.
  const row = await one<{ id: string }>(w, "select id from listing_owners where listing_id = $1", [
    listing,
  ]);
  for (const said of [JSON.stringify(body), JSON.stringify(await list(w, F))])
    for (const secret of [PHONE, PHONE.slice(1), row.id]) expect(said).not.toContain(secret);
});

it("one conversation is given, not the owner: the one on a new account stays with whoever keeps a unit", async () => {
  const w = await make("doi_tai_khoan");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner } = await talk(w);
  await give(w, conversation, F, null);
  await disconnect(w);
  await connect(w, HASH_2);
  await w.db.owner.query(
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
     select company_id, channel_id, $2, 'v1', contact_id from conversations where id = $1`,
    [conversation, HASH_2],
  );
  await bring(w, { ...(await message(w, "v1", "chào")), account: HASH_2 });
  expect((await list(w, "TL")).conversations).toHaveLength(2);
  expect((await list(w, "LA")).conversations).toHaveLength(2);
  expect((await list(w, F)).conversations.map((c) => c.id)).toEqual([conversation]);
  // What they are told is true of the conversation they have, and names no other.
  expect((await open(w, F, owner)).body).toMatchObject({
    id: conversation,
    block: "old-account",
    closed: "old-account",
  });
  expect((await open(w, F, owner)).body.wroteElsewhere).toBeUndefined();
});

it("the keeper, the one it was given to, the team lead and the admin read one conversation, each with their units", async () => {
  const w = await make("bon_nguoi");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner, listing } = await talk(w);
  const second = await unit(w, "X", owner);
  expect((await open(w, F, owner)).status).toBe(404);
  expect((await list(w, F)).conversations).toEqual([]);

  const assignment = await give(w, conversation, F, null);
  const both = [listing, second].sort();
  for (const [who, units] of [
    ["LA", [listing]],
    [F, both],
    ["TL", both],
    ["CA", both],
  ] as const) {
    const { status, body } = await open(w, who, owner);
    expect(status, who).toBe(200);
    expect(body.keptUnits.map((u) => u.listingId).sort(), who).toEqual(units);
    expect(body, who).toMatchObject({
      id: conversation,
      name: "[Tên] Chủ",
      assignedTo: w.id[F],
      assignment,
    });
    const charge = body.inCharge.map((p) => `${p.userId} ${p.how}`).sort();
    expect(charge, who).toEqual(
      [`${w.id.LA} unit`, `${w.id.X} unit`, `${w.id[F]} assigned`].sort(),
    );
    const [row, ...rest] = (await list(w, who)).conversations;
    expect(rest, who).toEqual([]);
    expect(row, who).toMatchObject({ id: conversation, name: "[Tên] Chủ" });
    expect(row!.inCharge, who).toEqual(body.inCharge);
  }
  // Reading a unit beside a conversation is not looking its owner up: only a keeper has owners to look up.
  expect((await list(w, F)).owners).toEqual([]);
  expect((await list(w, "LA")).owners.map((o) => o.contactId)).toEqual([owner]);
});

it("giving is a line of the conversation, and neither the last message nor a reason to wait", async () => {
  const w = await make("dong_giao");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner } = await talk(w);
  const before = (await list(w, "TL")).conversations[0]!;
  const first = await give(w, conversation, F, null);
  await give(w, conversation, null, first);
  const { body } = await open(w, "TL", owner);
  expect(body.entries.map((e) => (e.kind === "assign" ? [e.kind, e.to] : [e.kind]))).toEqual([
    ["in"],
    ["assign", "[Tên] F"],
    ["assign", null],
  ]);
  expect(body.assignedTo).toBeNull();
  const after = (await list(w, "TL")).conversations[0]!;
  expect([after.last, after.lastAt, after.waiting]).toEqual([
    before.last,
    before.lastAt,
    before.waiting,
  ]);
});

it("says who gave it to the person it was given to, until they open it", async () => {
  const w = await make("giao_cho_ban");
  const F = await invite(w, "F", "ListAgent");
  const { conversation } = await talk(w);
  await give(w, conversation, F, null);
  const by = async (who: Person) => (await list(w, who)).conversations[0]?.givenBy;
  const giver = await by(F);
  expect(giver).toEqual(expect.stringContaining("["));
  expect(await by("LA")).toBeUndefined();
  expect(await by("TL")).toBeUndefined();
  await ask(w, "LA", "select app.messaging_here($1, false)", [conversation]);
  expect(await by(F)).toBe(giver);
  await ask(w, F, "select app.messaging_here($1, false)", [conversation]);
  expect(await by(F)).toBeUndefined();
});

it("somebody unknown who wrote stands in the list of a team lead beside the owners", async () => {
  const w = await make("nguoi_la");
  const { conversation } = await talk(w);
  const unknown = await stranger(w);
  const { conversations } = await list(w, "TL");
  expect(new Set(conversations.map((c) => c.id))).toEqual(new Set([conversation, unknown]));
  expect(conversations.find((c) => c.id === unknown)).toMatchObject({
    contactId: null,
    name: null,
  });
});

// Row ZL-8a, the owner's word of 26/12/2026 («Vào thẳng»): Zalo shows the number of who wrote, and it is one buyer's, so the
// conversation is theirs at once. Row ZL-3 left them unknown. Nobody looks after this buyer, so the team lead still answers.
it("a buyer of the contacts who writes is known by the number Zalo shows, and is answered (AC-6)", async () => {
  const w = await make("khach_mua");
  const phone = "0900000008";
  const buyer = await contact(w, [phone]);
  await changeContact(w, buyer, "contact_types = $2", "{Buyer}");
  /** They write, and Zalo gives the number of their profile: the number of that contact. */
  const shows = async (user: string, number = phone) => {
    const id = await stranger(w, user);
    const profile = await one<{ id: string }>(
      w,
      "select id from messaging_tasks where kind = 'read-profile' and zalo_user = $1",
      [user],
    );
    await carryOut(w, profile.id, { outcome: "done", kind: "read-profile", phone: number });
    return { id, of: (await conversationOf(w, user)).contact_id };
  };
  const { id: talked, of } = await shows("u-mua");
  expect(of, "the number leads to nobody").toBe(buyer);
  const { conversations } = await list(w, "TL");
  expect(conversations, "a buyer who wrote is nowhere").toHaveLength(1);
  expect(conversations[0]).toMatchObject({
    ...{ id: talked, contactId: buyer, inCharge: [], waiting: true },
  });
  expect((await list(w, "X")).conversations, "a list agent reads a buyer").toEqual([]);
  expect(await send(w, "TL", talked, "Chào anh/chị")).toMatchObject({
    taskId: expect.any(String),
  });
  // Row ZL-3 asked here whether whoever shows the number is recognised once the contact owns a unit. They are recognised already, so a
  // second person with the same number is nobody's until somebody says who they are, as 076 has it, and the question goes to a
  // contact nobody stands at yet.
  await unit(w, "LA", buyer);
  expect(
    (await shows("u-chu")).of,
    "two people stand at one buyer and nobody was asked",
  ).toBeNull();
  const number = "0900000009";
  const both = await contact(w, [number]);
  await changeContact(w, both, "contact_types = $2", "{Buyer}");
  await unit(w, "LA", both);
  expect((await shows("u-ca-hai", number)).of, "the number leads to nobody").toBe(both);
  const plain = "0900000010";
  await contact(w, [plain]);
  expect(
    (await shows("u-khong-can", plain)).of,
    "somebody who owns nothing and buys nothing is recognised",
  ).toBeNull();
});

it("a contact that was removed takes its conversation out of every list, as before this row", async () => {
  const w = await make("lien_he_da_go");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner } = await talk(w);
  await give(w, conversation, F, null);
  // A contact is removed once it owns nothing; whoever it was given to and whoever reads them all still had the conversation.
  await disown(w, owner);
  const readers: Person[] = [F, "TL", "CA"];
  const seenBy = async (who: Person) => (await list(w, who)).conversations.map((row) => row.id);
  const inTable = async (who: Person) =>
    (await as(w, who, (c) => c.query("select id from conversations"))).rowCount;
  for (const who of readers) expect(await seenBy(who), who).toEqual([conversation]);
  await removeContact(w, owner);
  for (const who of readers) {
    expect(await seenBy(who), who).toEqual([]);
    expect((await open(w, who, owner)).status, who).toBe(404);
    expect(await inTable(who), who).toBe(0);
    // A statement that reads no row first is held by the rule of changing alone.
    const all = await as(w, who, (c) => c.query("update conversations set status = 'done'"));
    expect(all.rowCount, who).toBe(0);
  }
  // Their own company alone hears which ones they are.
  const closed = (who: Person, company: "A" | "B") =>
    as(
      w,
      who,
      (c) => c.query("select app.conversations_of_removed_contacts() as id"),
      company,
    ).then((r) => r.rows);
  expect(await closed("CA", "A")).toEqual([{ id: conversation }]);
  expect(await closed("Y", "B")).toEqual([]);
  // Nobody's session, or a session that has chosen no company: not one row.
  const client = await w.pool.connect();
  try {
    await client.query("begin");
    await client.query("set local role quy_hang_app");
    const { rows } = await client.query("select app.conversations_of_removed_contacts() as id");
    expect(rows).toEqual([]);
  } finally {
    await client.query("rollback");
    client.release();
  }
  // The functions that name people and units go round the row rules, so they close it by themselves. A unit is put beside the
  // removed contact, which the product never does: without it there would be no unit to hide.
  await w.db.owner.query("alter table listing_owners disable trigger user");
  await w.db.owner.query(
    "update listing_owners set removed_at = null, removed_by = null where contact_id = $1",
    [owner],
  );
  await w.db.owner.query("alter table listing_owners enable trigger user");
  const beside = async (who: Person, what: "people" | "units") =>
    (
      await as(w, who, (c) =>
        c.query(`select * from app.conversation_${what}() where conversation_id = $1`, [
          conversation,
        ]),
      )
    ).rowCount;
  for (const who of readers)
    for (const what of ["people", "units"] as const)
      expect(await beside(who, what), `${who}, ${what}`).toBe(0);
  // The rule that does it is this one: without it the conversation is back.
  await without(
    w,
    "app.readable_conversations()",
    "where r.id not in (select app.conversations_of_removed_contacts())",
  );
  for (const who of readers) {
    expect(await inTable(who), who).toBe(0);
    for (const what of ["people", "units"] as const)
      expect(await beside(who, what), `${who}, ${what}, open`).toBe(1);
  }
  await without(w, ...REMOVED.read);
  for (const who of readers) expect(await inTable(who), who).toBe(1);
});

describe("the conversation of a removed contact, open on a screen when they were removed", () => {
  const post = (body: object) =>
    new Request("http://127.0.0.1/x", { method: "POST", body: JSON.stringify(body) });
  const written = () => post({ requestId: randomUUID(), text: "viết dở" });
  type Scene = { w: World; F: Person; conversation: string; given: string };
  // Until 076 a message asks for a unit of one's own, so whoever it was given to cannot send at all: here the team lead does.
  it.each<[string, (keyof typeof REMOVED)[], unknown, unknown, (scene: Scene) => Promise<unknown>]>(
    [
      [
        "send",
        // The door reads back the line it wrote, so the rule on reading stands in the way too; and 076 put two more behind them.
        ["act", "read", "number", "lock"],
        403,
        200,
        async ({ w, conversation }) => (await doors(w, "TL").send(written(), conversation)).status,
      ],
      [
        "note",
        ["read"],
        404,
        200,
        async ({ w, F, conversation }) => (await doors(w, F).note(written(), conversation)).status,
      ],
      [
        "done",
        ["read"],
        404,
        200,
        async ({ w, F, conversation }) =>
          (await doors(w, F).mark(post({ status: "done", seenSeq: 1000 }), conversation)).status,
      ],
      [
        "give",
        ["act"],
        { why: "not-allowed" },
        { assignment: expect.any(String) },
        async ({ w, conversation, given }) =>
          (
            await ask<{ r: unknown }>(
              w,
              "TL",
              "select app.messaging_assign($1, null, $2, $3) as r",
              [conversation, given, randomUUID()],
            )
          ).r,
      ],
      [
        "have it open",
        ["act"],
        null,
        [],
        async ({ w, F, conversation }) =>
          (await ask<{ r: unknown }>(w, F, "select app.messaging_here($1) as r", [conversation])).r,
      ],
    ],
  )("%s: refused, and no row changes", async (path, rules, refused, goes, press) => {
    const w = await make(`go_${path.replaceAll(" ", "_")}`);
    const F = await invite(w, "F", "ListAgent");
    const { conversation, owner } = await talk(w);
    const given = await give(w, conversation, F, null);
    await removeContact(w, owner);
    const rowsNow = () =>
      one(
        w,
        `select (select to_jsonb(v) from conversations v where v.id = $1) as talk,
                (select jsonb_agg(s order by s.transaction_side) from conversation_sides s where s.conversation_id = $1) as sides,
                (select count(*)::int from conversation_entries where conversation_id = $1) as lines,
                (select count(*)::int from conversation_viewers where conversation_id = $1) as viewers,
                (select count(*)::int from messaging_tasks where company_id = $2) as tasks`,
        [conversation, w.A],
      );
    const before = await rowsNow();
    const scene = { w, F, conversation, given };
    expect(await press(scene)).toEqual(refused);
    expect(await rowsNow()).toEqual(before);
    // The measure sees it: without the rule the same press goes through and leaves its row.
    for (const rule of rules) await without(w, ...REMOVED[rule]);
    expect(await press(scene)).toEqual(goes);
    expect(await rowsNow()).not.toEqual(before);
  });
});

it("somebody unknown, saved as a contact that was then removed, is closed like any removed contact; one never saved is not", async () => {
  const w = await make("la_luu_roi_go");
  const F = await invite(w, "F", "ListAgent");
  await talk(w);
  const [saved, never] = [await stranger(w, "u-luu"), await stranger(w, "u-chua")];
  const phone = "0900000061";
  const kept = await contact(w, [phone]);
  await saveAs(w, saved, kept, phone);
  const given = await give(w, saved, F, null);
  await give(w, never, F, null);
  const post = (body: object) =>
    new Request("http://127.0.0.1/x", { method: "POST", body: JSON.stringify(body) });
  const readers: Person[] = [F, "TL", "CA"];
  const strangers = async (who: Person) =>
    (await as(w, who, (c) => c.query("select id from conversations where contact_id is null"))).rows
      .map((r) => (r as { id: string }).id)
      .sort();
  const note = async (who: Person, conversation: string) =>
    (await doors(w, who).note(post({ requestId: randomUUID(), text: "viết dở" }), conversation))
      .status;
  const done = async (who: Person, conversation: string) =>
    (await doors(w, who).mark(post({ status: "done", seenSeq: 1000 }), conversation)).status;
  const here = async (who: Person, conversation: string) =>
    (await ask<{ r: unknown }>(w, who, "select app.messaging_here($1) as r", [conversation])).r;
  const rowsNow = () =>
    one(
      w,
      `select (select to_jsonb(v) from conversations v where v.id = $1) as talk,
              (select count(*)::int from conversation_entries where conversation_id = $1) as lines,
              (select count(*)::int from conversation_viewers where conversation_id = $1) as viewers`,
      [saved],
    );
  for (const who of readers) expect(await strangers(who), who).toEqual([never, saved].sort());

  await removeContact(w, kept);
  const before = await rowsNow();
  for (const who of readers) {
    expect(await strangers(who), who).toEqual([never]);
    expect(await note(who, saved), who).toBe(404);
    expect(await done(who, saved), who).toBe(404);
    expect(await here(who, saved), who).toBeNull();
  }
  expect(
    await ask(w, "TL", "select app.messaging_assign($1, null, $2, $3) as r", [
      saved,
      given,
      randomUUID(),
    ]),
  ).toEqual({ r: { why: "not-allowed" } });
  expect(await rowsNow()).toEqual(before);
  // The other one is as open as it was.
  expect(await note(F, never)).toBe(200);
  expect(await here(F, never)).toEqual([]);

  // Attached to an owner who is still in the book, it follows that owner and not the contact it was once saved as.
  const at = (to: string | null) =>
    w.db.owner.query("update conversations set contact_id = $2 where id = $1", [saved, to]);
  const open = await contact(w, ["0900000062"]);
  await at(open);
  expect(await note("TL", saved)).toBe(200);
  await at(null);
  expect(await note("TL", saved)).toBe(404);

  // The measure sees it, one rule after the other: a rule that looks only at the contact it is attached to.
  await without(
    w,
    "app.conversations_of_removed_contacts()",
    "coalesce(v.contact_id, v.saved_contact)",
    "v.contact_id",
  );
  expect(await strangers("TL")).toEqual([never, saved].sort());
  expect(await here("TL", saved)).toBeNull();
  await without(w, REMOVED.act[0], "coalesce(v.contact_id, v.saved_contact)", "v.contact_id");
  expect(await here("TL", saved)).toEqual([]);
});

it("somebody unknown, saved as a contact that was then merged, stays open: merged is not removed", async () => {
  const w = await make("la_luu_roi_gop");
  await talk(w);
  const into = await contact(w, ["0900000060"]);
  /** Somebody unknown, saved as a contact of their own, which is then merged into another: is the conversation still there? */
  const savedThenMerged = async (user: string, phone: string) => {
    const saved = await stranger(w, user);
    const from = await contact(w, [phone]);
    await saveAs(w, saved, from, phone);
    await mergeContacts(w, from, into);
    const seen = await as(w, "TL", (c) =>
      c.query("select id from conversations where id = $1", [saved]),
    );
    return seen.rowCount;
  };
  expect(await savedThenMerged("u-1", "0900000061")).toBe(1);
  // Two rules hold it: what somebody was saved as follows the merge (076), and merged is told apart from removed. Without the
  // first the second still does; without both the conversation is gone.
  await without(
    w,
    "app.messaging_follow_contact()",
    "set saved_contact = new.merged_into",
    "set saved_contact = v.saved_contact",
  );
  expect(await savedThenMerged("u-2", "0900000062")).toBe(1);
  await without(w, "app.conversations_of_removed_contacts()", " and c.merged_into is null");
  expect(await savedThenMerged("u-3", "0900000063")).toBe(0);
});

it("whoever may look the owner up again is told by how many numbers, and nobody else is; the door agrees", async () => {
  const w = await make("ai_duoc_tim");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner } = await talk(w);
  await give(w, conversation, F, null);
  await changeContact(w, owner, "owner_member = $2", w.id[F]);
  for (const who of ["LA", "TL", F, "CA"] as const)
    expect((await open(w, who, owner)).body, `${who}, before`).not.toHaveProperty("find");
  await phones(w, owner, ["0900000009", "0900000008"]);
  const press = async (who: Person) => {
    const body = JSON.stringify({ requestId: randomUUID(), contactId: owner, phone: 0 });
    return (await doors(w, who).find(new Request("http://127.0.0.1/x", { method: "POST", body })))
      .status;
  };
  for (const who of [F, "CA"] as const) {
    const { body } = await open(w, who, owner);
    expect(body.block, who).toBe("number-changed");
    expect(body, who).not.toHaveProperty("find");
    expect(await press(who), who).toBe(403);
  }
  for (const who of ["LA", "TL"] as const) {
    const { body } = await open(w, who, owner);
    expect(body.find, who).toEqual({ phones: 2, version: await versionOf(w, owner) });
    expect(JSON.stringify(body), who).not.toContain("0900000009");
    expect(await press(who), who).toBe(200);
  }
  // Without a unit F, who looks after the contact, reads its numbers: that is still not the right to look the owner up.
  await disown(w, owner);
  expect(await as(w, F, (c) => readContactPhones(c, owner))).toHaveLength(2);
  expect((await open(w, F, owner)).body).not.toHaveProperty("find");
  expect(await press(F)).toBe(403);
  expect((await open(w, "TL", owner)).body.find).toEqual({
    phones: 2,
    version: await versionOf(w, owner),
  });
});

it("another version after every edit of the owner, for whoever may look them up and in nobody else's answer", async () => {
  const w = await make("dau_doi_so");
  const F = await invite(w, "F", "ListAgent");
  const { conversation, owner } = await talk(w);
  await give(w, conversation, F, null);
  await changeContact(w, owner, "owner_member = $2", w.id[F]);
  const seen = async (who: Person) => {
    const listed = await (
      await doors(w, who).list(new Request("http://127.0.0.1/x?owners=all"))
    ).text();
    const opened = await (await doors(w, who).open(GET(), owner)).text();
    const inList = (JSON.parse(listed) as InboxView).owners.find((o) => o.contactId === owner);
    return {
      text: listed + opened,
      list: inList?.version,
      talk: (JSON.parse(opened) as ConversationView).find?.version,
    };
  };
  let before = await versionOf(w, owner);
  for (const number of ["0900000009", "0900000008"]) {
    await phones(w, owner, [number]);
    const now = await versionOf(w, owner);
    expect(now, "an edit without a trace").toBeGreaterThan(before);
    for (const who of ["LA", "TL"] as const) {
      const { list, talk: opened } = await seen(who);
      expect({ list, opened }, `${who} is not told that the number changed`).toEqual({
        list: now,
        opened: now,
      });
    }
    for (const who of [F, "CA"] as const) {
      const { text } = await seen(who);
      expect(text, `${who} read nothing`).toContain(conversation);
      expect(text, `${who} learns that the owner was edited`).not.toContain("version");
    }
    before = now;
  }
});

it("whoever the table shows the owners to and gives no lookup: the owner is listed, and not that they were edited", async () => {
  const w = await make("dau_khong_quyen_tim");
  const { owner } = await talk(w);
  await unit(w, "CA", owner);
  // No role is like this today: the two rights stand in the same rows of the table.
  await w.db.owner.query(
    `insert into app.permissions (action, role, scope) values ('viewOwnerPhone', 'CompanyAdmin', 'company'),
                                                              ('viewContacts', 'CompanyAdmin', 'company')`,
  );
  await phones(w, owner, ["0900000009"]);
  const text = await (await doors(w, "CA").list(GET())).text();
  const inList = (JSON.parse(text) as InboxView).owners.map((o) => o.contactId);
  expect(inList, "nobody was listed, so nothing was measured").toEqual([owner]);
  expect(text, "told of an edit without the right to look up").not.toContain("version");
});
