// Row ZL-7 (the-can-va-anh-chu-gui, evals E1 to E8): what the doors of the card and of the photos do to the rows of this
// lane's Postgres. The handlers are the real ones, and so is the question which role may use a door; the place the photos are
// kept is a function that counts its calls. The rules under the doors have their own files: the-can-anh-tin, the-can-anh-anh.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { withCompany } from "@/modules/identity/with-company";
import { readInventory } from "@/modules/listings/inventory-read";
import { postgresPhotoStore, type PhotoStore } from "@/modules/listings/photo-store";
import { createPhotoHandlers } from "@/modules/listings/photos-http";
import { createInboxHandlers } from "@/modules/messaging/inbox-http";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import { assign, invite, setRoles, stranger } from "./giao-world";
import {
  as,
  bring,
  carryOut,
  contact,
  disown,
  eraseContact,
  handOver,
  mergeContacts,
  message,
  one,
  own,
  phones,
  poll,
  removeContact,
  rewrite,
  rows,
  talk,
  unit,
  type Company,
} from "./hop-thu-world";
import { change, doors, FULL, HOST, kept, looked, photo } from "./the-can-anh-cua-world";
import { cardTalk } from "./the-can-anh-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
  vi.restoreAllMocks();
});
async function start(suffix: string) {
  const made = await cardTalk(`cua_${suffix}`);
  worlds.push(made.w);
  return made;
}

const count = async (w: World, table: string) =>
  (await one<{ n: number }>(w, `select count(*)::int as n from ${table}`)).n;
/** The messages people sent, the work they left, the cards, the photos with a source and their bytes. */
const stored = async (w: World) => ({
  sent: await count(w, "conversation_entries where kind = 'out'"),
  tasks: await count(w, "messaging_tasks where kind = 'send-text'"),
  cards: await count(w, "conversation_cards"),
  photos: await count(w, "listing_photos where source_key is not null"),
});
const NOTHING = { sent: 0, tasks: 0, cards: 0, photos: 0 };
type Made = Awaited<ReturnType<typeof start>>;
/** What can happen to a unit between the look at its card and the press, and what is said then. */
const EVENTS: [string, (made: Made) => Promise<unknown>][] = [
  ["unit-changed", ({ w, listing }) => change(w, listing, "list_price = 3100000000")],
  ["unit-not-active", ({ w, listing }) => change(w, listing, "standard_status = 'Hold'")],
  ["unit-not-ready", ({ w, listing }) => change(w, listing, "legal_status = null")],
  ["unit-not-kept", ({ w, listing }) => handOver(w, listing, "X")],
  ["unit-not-theirs", ({ w, owner }) => disown(w, owner)],
];

describe("who may", () => {
  // Written by hand: the card, a message with it, the small photo, the photo into the unit.
  it.each<[string, Person, Company, number[]]>([
    ["keeps the unit", "LA", "A", [200, 200, 200, 200]],
    ["another list agent", "X", "A", [404, 403, 404, 404]],
    ["assigned, keeps nothing", "F" as Person, "A", [409, 409, 200, 409]],
    ["team lead", "TL", "A", [403, 409, 200, 403]],
    ["company admin", "CA", "A", [403, 409, 200, 403]],
    // They have an inbox of their own since row ZL-8a: this conversation is not in it, and is answered as one that is not there.
    ["buyer's agent", "BA", "A", [403, 403, 404, 403]],
    ["the same person in another company", "LA", "B", [404, 403, 404, 404]],
  ])("%s", async (what, who, company, want) => {
    const { w, conversation, listing } = await start(`ai_${who}_${company}`);
    const line = await photo(w);
    if (company === "B") await joinB(w, "LA");
    if (what.startsWith("assigned")) {
      await invite(w, "F", "ListAgent");
      await assign(w, conversation, who);
    }
    const card = await looked(doors(w, "LA"), conversation, listing);
    const d = doors(w, who, { company });
    const got = [
      (await d.card(conversation, listing)).status,
      (await d.send(conversation, { card })).status,
      (await d.picture(line)).status,
      (await d.add(line, listing)).status,
    ];
    expect(got).toEqual(want);
    const mine = who === "LA" && company === "A" ? 1 : 0;
    expect(await stored(w)).toEqual({ sent: mine, tasks: mine, cards: mine, photos: mine });
    expect(d.calls).toHaveLength(want[2] === 200 ? 1 : 0);
    expect(d.said()).not.toContain(HOST);
  });

  it("the tab of another person or company: 409 at each door, no row, no call", async () => {
    const { w, conversation, listing } = await start("tab");
    const line = await photo(w);
    const card = await looked(doors(w, "LA"), conversation, listing);
    for (const tab of [`${w.id.X} ${w.A}`, `${w.id.LA} ${w.B}`]) {
      const d = doors(w, "LA", { tab });
      for (const res of [
        await d.card(conversation, listing),
        await d.send(conversation, { card }),
        await d.add(line, listing),
      ])
        expect(res).toMatchObject({ status: 409, body: { why: "another-owner" } });
      expect((await d.picture(line)).status).toBe(409);
      expect(d.calls).toEqual([]);
    }
    expect(await stored(w)).toEqual(NOTHING);
  });

  it("the role is taken away while the unit is still in their name, then given back", async () => {
    const { w, owner, conversation, listing } = await start("mat_vai");
    const line = await photo(w);
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    expect((await d.picture(line)).status).toBe(200);
    const all = async () => [
      (await d.open(owner)).status,
      (await d.picture(line, "small")).status,
      (await d.picture(line, "large")).status,
      (await d.card(conversation, listing)).status,
      (await d.send(conversation, { card })).status,
      (await d.add(line, listing)).status,
    ];
    expect(await setRoles(w, "LA", "BuyerAgent")).toBe("ok");
    // What they may read is a buyer's agent's now (row ZL-8a), and none of this is there for them.
    expect(await all()).toEqual([404, 404, 404, 403, 403, 403]);
    expect(d.calls).toHaveLength(1);
    expect(await setRoles(w, "LA", "TeamLead")).toBe("ok");
    expect(await all()).toEqual([200, 200, 200, 403, 409, 403]);
    expect(
      (await d.open(owner)).body.myUnits,
      "a unit to attach is named to who may attach none",
    ).toEqual([]);
    expect(await stored(w)).toEqual(NOTHING);
    expect(await setRoles(w, "LA", "ListAgent")).toBe("ok");
    expect(await all()).toEqual([200, 200, 200, 200, 200, 200]);
    expect(await stored(w)).toEqual({ sent: 1, tasks: 1, cards: 1, photos: 1 });
  });

  it("the units one may attach are one's own of this owner, also for who is assigned as well", async () => {
    const { w, owner, conversation, listing } = await start("can_cua_toi");
    const mine = async (keeper: Person, status: string) => {
      const { id } = await one<{ id: string }>(
        w,
        `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
         values (gen_random_uuid(), $1, $2, 3000000000, $3, '[Tên]') returning id`,
        [w.A, status, w.id[keeper]],
      );
      await own(w, owner, id);
      return id;
    };
    const held = await mine("LA", "Hold");
    await mine("X", "Active");
    const elsewhere = await talk(w, "u2", "0900000002");
    await assign(w, conversation, "LA");
    const { body } = await doors(w, "LA").open(owner);
    expect(
      Object.fromEntries((body.myUnits ?? []).map((u) => [u.listingId, u.notSendable ?? "may go"])),
    ).toEqual({ [listing]: "may go", [held]: "not-active" });
    expect(JSON.stringify(body.myUnits)).not.toContain(elsewhere.listing);
    expect((await doors(w, "TL").open(owner)).body.myUnits).toEqual([]);
  });

  it("given, then taken back or given to somebody else: the photo goes with the conversation (ZL-3)", async () => {
    const { w, conversation, listing } = await start("lay_lai");
    const line = await photo(w);
    const card = await looked(doors(w, "LA"), conversation, listing);
    const F = await invite(w, "F", "ListAgent");
    const G = await invite(w, "G", "ListAgent");
    const d = doors(w, F);
    const all = async () => [
      (await d.picture(line, "small")).status,
      (await d.picture(line, "large")).status,
      (await d.card(conversation, listing)).status,
      (await d.send(conversation, { card })).status,
      (await d.add(line, listing)).status,
    ];
    const closed = [404, 404, 404, 403, 404];
    expect(await all(), "read before it was given").toEqual(closed);
    await assign(w, conversation, F);
    expect(await all()).toEqual([200, 200, 409, 409, 409]);
    await assign(w, conversation, null);
    expect(await all(), "still read after it was taken back").toEqual(closed);
    await assign(w, conversation, F);
    await assign(w, conversation, G);
    expect(await all(), "still read after somebody else was given it").toEqual(closed);
    expect((await doors(w, G).picture(line)).status).toBe(200);
    expect(await stored(w)).toEqual(NOTHING);
  });

  it("a locked conversation: no card goes to who may be somebody else, whoever presses; it is read as before (ZL-3)", async () => {
    const { w, owner, listing } = await start("khoa");
    const other = await talk(w, "u2", "0900000002");
    const line = await photo(w, "u2");
    await mergeContacts(w, other.owner, owner);
    await phones(w, owner, ["0900000002", "0900000001"]);
    const { why } = await one<{ why: string | null }>(
      w,
      "select app.messaging_lock($1) ->> 'why' as why",
      [other.conversation],
    );
    expect(why, "the conversation of this case is not locked").not.toBeNull();
    const d = doors(w, "LA");
    const card = await looked(d, other.conversation, listing);
    expect(
      await d.send(other.conversation, { card }),
      "a card went to a person nobody is sure of",
    ).toMatchObject({ status: 409, body: { why: "locked" } });
    expect(await stored(w)).toEqual(NOTHING);
    for (const who of ["LA", "TL", "CA"] as const)
      expect((await doors(w, who).picture(line)).status, who).toBe(200);
    // The lock is about what goes out: the keeper may still take the photo, as the owner chose (contract.md).
    expect((await d.add(line, listing)).status).toBe(200);
  });

  it("a stranger who says a number of an owner: their photo is no photo of that owner (ZL-3)", async () => {
    const { w, listing } = await start("nguoi_la");
    const conversation = await stranger(w);
    const line = await photo(w, "u-la");
    await w.db.owner.query("update conversations set claimed_phone = $2 where id = $1", [
      conversation,
      "0900000001",
    ]);
    const keeper = doors(w, "LA");
    expect([
      (await keeper.picture(line)).status,
      (await keeper.card(conversation, listing)).status,
      (await keeper.add(line, listing)).status,
    ]).toEqual([404, 404, 404]);
    expect((await doors(w, "TL").picture(line)).status).toBe(200);
    // Given to the one who keeps the unit of that owner, it is read, and is still nobody's.
    await assign(w, conversation, "LA");
    expect((await keeper.picture(line)).status).toBe(200);
    expect(
      (await keeper.add(line, listing)).status,
      "a photo of a stranger went into the unit of an owner",
    ).toBe(409);
    expect((await keeper.card(conversation, listing)).status).toBe(409);
    expect(await stored(w)).toEqual(NOTHING);
  });
});

describe("a message with a card", () => {
  it("says what the inventory says, carries the unit, and its keeper alone reads which one", async () => {
    const { w, owner, conversation, listing } = await start("gui");
    const d = doors(w, "LA");
    const { body: card } = await d.card(conversation, listing);
    const sent = await d.send(conversation, {
      text: "Chào anh",
      card: { listingId: listing, digest: card.digest },
    });
    expect(sent.status).toBe(200);
    expect(sent.body).toMatchObject({
      text: `Chào anh\n\n${card.text}`,
      card: { listingId: listing, code: card.code },
    });
    expect(await rows(w, "select entry_id, listing_id, text from conversation_cards")).toEqual([
      { entry_id: sent.body.id, listing_id: listing, text: card.text },
    ]);
    const { granted } = await poll(w);
    expect(JSON.stringify(granted ?? [])).not.toContain(listing);
    const lineOf = async (who: Person) =>
      (await doors(w, who).open(owner)).body.entries.find((e) => e.id === sent.body.id);
    expect(await lineOf("LA")).toMatchObject({ card: { listingId: listing, code: card.code } });
    expect(await lineOf("TL")).toMatchObject({ card: {} });
    expect(JSON.stringify(await lineOf("TL"))).not.toContain(listing);
  });

  it("which press made a message or a note is said to the one who pressed alone, and to nobody of the owner's", async () => {
    const { w, owner, conversation, listing } = await start("lan_bam");
    const d = doors(w, "LA");
    await bring(w, await message(w, "u1", "Dạ"));
    const [words, withCard, note] = [randomUUID(), randomUUID(), randomUUID()];
    const card = await looked(d, conversation, listing);
    await d.send(conversation, { requestId: words, text: "Vâng ạ" });
    await d.send(conversation, { requestId: withCard, card });
    await d.note(conversation, { requestId: note, text: "Vâng ạ" });
    const pressesOf = async (who: Person) => {
      const { status, body } = await doors(w, who).open(owner);
      expect(status).toBe(200);
      expect(body.entries.length, `${who} reads fewer lines`).toBeGreaterThanOrEqual(4);
      return body.entries.flatMap((e) => ("press" in e ? [e.press] : []));
    };
    expect(await pressesOf("LA"), "a lost press is not found again").toEqual([
      words,
      withCard,
      note,
    ]);
    expect(await pressesOf("TL"), "the press of somebody else is said").toEqual([]);
    await joinB(w, "LA");
    const there = await doors(w, "LA", { company: "B" }).open(owner);
    expect(there.status, "the same person reads it from another company").toBe(404);
    // Who takes the unit over reads the same lines, and is not told which press they were.
    await handOver(w, listing, "X");
    expect(await pressesOf("X"), "the press of who had the unit before is said").toEqual([]);
  });

  it("no list agent any more: which unit it was, and which one a photo is in, is not said to who still keeps it", async () => {
    const { w, owner, conversation, listing } = await start("thoi_vai");
    const line = await photo(w);
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    const sent = await d.send(conversation, { card });
    const { units } = (await d.add(line, listing)).body;
    const seen = async () => {
      const { entries } = (await d.open(owner)).body;
      return [sent.body.id, line].map((id) => entries.find((e) => e.id === id));
    };
    const named = [{ card: { listingId: listing } }, { photo: { units } }];
    expect(await seen()).toMatchObject(named);
    expect(await setRoles(w, "LA", "TeamLead")).toBe("ok");
    const [message, picture] = await seen();
    expect(message).toMatchObject({ card: {} });
    expect(picture).toMatchObject({ photo: { units: [], elsewhere: true } });
    expect(JSON.stringify([message, picture])).not.toContain(listing);
    expect(await setRoles(w, "LA", "ListAgent", "TeamLead")).toBe("ok");
    expect(await seen()).toMatchObject(named);
  });

  it.each(EVENTS)("%s between the look and the press: nothing is stored", async (why, happens) => {
    const made = await start(`truoc_${why.replaceAll("-", "_")}`);
    const { w, conversation, listing } = made;
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    await happens(made);
    const said = await d.send(conversation, { card });
    // Without the unit the conversation is not theirs to read either, so nothing is said of it.
    if (why === "unit-not-kept" || why === "unit-not-theirs") expect(said.status).toBe(403);
    else expect(said).toMatchObject({ status: 409, body: { why } });
    expect(Boolean(said.body.card)).toBe(why === "unit-changed");
    if (said.body.card) expect(said.body.card.digest).not.toBe(card.digest);
    expect(await stored(w)).toEqual(NOTHING);
  });

  // The scene of AC-3: they keep a second unit of this owner, so the conversation stays open and the unit alone is the reason.
  it.each<[string, (made: Made) => Promise<unknown>]>([
    ["unit-not-kept", ({ w, listing }) => handOver(w, listing, "X")],
    [
      "unit-not-theirs",
      ({ w, owner, listing }) =>
        w.db.owner.query(
          "update listing_owners set removed_at = now(), removed_by = $3 where contact_id = $1 and listing_id = $2",
          [owner, listing, w.id.TL],
        ),
    ],
  ])("%s, with another unit of the owner still theirs: the door names it", async (why, happens) => {
    const made = await start(`con_can_${why.replaceAll("-", "_")}`);
    const { w, owner, conversation, listing } = made;
    const { id: second } = await one<{ id: string }>(
      w,
      `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
       values (gen_random_uuid(), $1, 'Active', 3000000000, $2, '[Tên]') returning id`,
      [w.A, w.id.LA],
    );
    await own(w, owner, second);
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    await happens(made);
    const said = await d.send(conversation, { card });
    expect(said).toMatchObject({ status: 409, body: { why } });
    expect(said.body.card).toBeUndefined();
    expect(await d.card(conversation, listing)).toMatchObject({ status: 409, body: { why } });
    expect(await stored(w)).toEqual(NOTHING);
  });

  it.each(EVENTS)("stored, the answer lost, then %s: the stored message", async (why, happens) => {
    const made = await start(`sau_${why.replaceAll("-", "_")}`);
    const { w, conversation, listing } = made;
    // Assigned too, so that the conversation stays theirs whatever happens to the unit.
    await assign(w, conversation, "LA");
    const d = doors(w, "LA");
    const press = {
      requestId: randomUUID(),
      card: await looked(d, conversation, listing),
    };
    const first = await d.send(conversation, press);
    expect(first.status).toBe(200);
    await happens(made);
    const second = await d.send(conversation, press);
    expect([second.status, second.body.id]).toEqual([200, first.body.id]);
    expect(await stored(w)).toEqual({ sent: 1, tasks: 1, cards: 1, photos: 0 });
  });

  it("two equal presses at once: one message, and both are told of it", async () => {
    const { w, conversation, listing } = await start("hai_lan");
    const d = doors(w, "LA");
    const press = { requestId: randomUUID(), card: await looked(d, conversation, listing) };
    const both = await Promise.all([d.send(conversation, press), d.send(conversation, press)]);
    expect(both.map((one_) => one_.status)).toEqual([200, 200]);
    expect(new Set(both.map((one_) => one_.body.id)).size).toBe(1);
    expect(await stored(w)).toEqual({ sent: 1, tasks: 1, cards: 1, photos: 0 });
  });

  it("the first still running, the price changed, pressed again: the second waits for the first", async () => {
    const { w, conversation, listing } = await start("dang_chay");
    const d = doors(w, "LA");
    const press = { requestId: randomUUID(), card: await looked(d, conversation, listing) };
    let letGo = () => {};
    const held = new Promise<void>((go) => (letGo = go));
    let placed = () => {};
    const reached = new Promise<void>((go) => (placed = go));
    const ctx = { userId: w.id.LA, companyId: w.A };
    const slow = createInboxHandlers({
      door: async () => ({ pool: w.pool, ctx, scope: "own" as const }),
      withCompany: (pool, who, run) =>
        withCompany(pool, who, async (c) => {
          const out = await run(c);
          placed();
          await held;
          return out;
        }),
    });
    const body = JSON.stringify({ text: "", ...press });
    const first = slow.send(
      new Request("http://127.0.0.1/x", { method: "POST", body }),
      conversation,
      PUBLIC_UNIT_WORDS,
    );
    await reached;
    await change(w, listing, "list_price = 3100000000");
    let over = false;
    const second = d.send(conversation, press).finally(() => (over = true));
    await expect
      .poll(async () => (await rows(w, "select 1 from pg_locks where not granted")).length > 0)
      .toBe(true);
    expect(over).toBe(false);
    letGo();
    const { id } = (await (await first).json()) as { id: string };
    expect((await second).body.id).toBe(id);
    expect(await stored(w)).toEqual({ sent: 1, tasks: 1, cards: 1, photos: 0 });
  });

  it("the unit cannot be written beside it: no message and no work either", async () => {
    const { w, conversation, listing } = await start("khong_ghi");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    await w.db.owner.query("revoke insert on conversation_cards from quy_hang_app");
    expect((await d.send(conversation, { card })).status).toBe(500);
    expect(await stored(w)).toEqual(NOTHING);
  });

  describe("sent again", () => {
    /** A message with a card that did not go. */
    async function failed(suffix: string) {
      const made = await start(`lai_${suffix}`);
      const { w, conversation, listing } = made;
      await assign(w, conversation, "LA");
      const d = doors(w, "LA");
      const { body } = await d.send(conversation, {
        text: "Chào anh",
        card: await looked(d, conversation, listing),
      });
      const { id } = await one<{ id: string }>(
        w,
        "select id from messaging_tasks where entry_id = $1",
        [body.id],
      );
      await carryOut(w, id, { outcome: "not-done", why: "refused" });
      return { ...made, d, first: body };
    }

    it("the unit as it was: the stored text, with a card of its own", async () => {
      const { w, conversation, d, first, listing } = await failed("nhu_cu");
      const next = await d.send(conversation, { text: "chữ khác", again: first.id });
      expect(next).toMatchObject({
        status: 200,
        body: { text: first.text, card: { listingId: listing } },
      });
      expect(next.body.id).not.toBe(first.id);
      expect(await stored(w)).toEqual({ sent: 2, tasks: 2, cards: 2, photos: 0 });
    });

    it.each(EVENTS)("%s: one sentence, and nothing goes", async (why, happens) => {
      const made = await failed(why.replaceAll("-", "_"));
      await happens(made);
      const said = await made.d.send(made.conversation, { text: "x", again: made.first.id });
      expect(said).toMatchObject({ status: 409, body: { error: "conflict", why: "card-moved" } });
      expect(said.body.card).toBeUndefined();
      expect(await stored(made.w)).toEqual({ sent: 1, tasks: 1, cards: 1, photos: 0 });
    });

    // A tab opened before this row sends the words it reads, and names nothing: no unit would be looked at.
    it("its words alone, as an older tab sends them: refused, whoever sends them, and nothing goes", async () => {
      const { w, conversation, d, first } = await failed("tab_cu");
      const whole = first.text as string;
      const once = { sent: 1, tasks: 1, cards: 1, photos: 0 };
      for (const text of [whole, `${whole}\n`]) {
        const said = await d.send(conversation, { text });
        expect(said, "the words of a card went alone").toMatchObject({
          status: 409,
          body: { error: "conflict", why: "has-units" },
        });
      }
      await assign(w, conversation, "X");
      expect((await doors(w, "X").send(conversation, { text: whole })).body.why).toBe("has-units");
      expect(await stored(w)).toEqual(once);
      // The control: any other words go.
      expect((await doors(w, "X").send(conversation, { text: "Chào anh" })).status).toBe(200);
      expect(await stored(w)).toEqual({ ...once, sent: 2, tasks: 2 });
    });

    it("a press stored before is told of its message, though it says the words of a card", async () => {
      const { w, conversation, d, first } = await failed("lan_cu");
      const press = { requestId: randomUUID(), text: "chữ khác" };
      const before = await d.send(conversation, press);
      expect(before.status).toBe(200);
      // As the product stored it before this rule: the words of the card, and no unit beside them.
      await w.db.owner.query("update conversation_entries set text = $2 where id = $1", [
        before.body.id,
        first.text,
      ]);
      const again = await d.send(conversation, { ...press, text: first.text });
      expect([again.status, again.body.id], "a stored press is refused").toEqual([
        200,
        before.body.id,
      ]);
      expect((await stored(w)).sent).toBe(2);
    });

    it("the same words in another conversation are words like any other", async () => {
      const { w, first } = await failed("cuoc_khac");
      const other = await talk(w, "u-khac", "0900000005");
      const d = doors(w, "LA");
      expect((await d.send(other.conversation, { text: first.text })).status).toBe(200);
    });

    it("stored, the answer lost, then the unit changed: the stored message", async () => {
      const { w, conversation, d, first, listing } = await failed("mat_tin");
      const press = { requestId: randomUUID(), text: "x", again: first.id };
      const stored_ = await d.send(conversation, press);
      expect(stored_.status).toBe(200);
      await change(w, listing, "list_price = 3100000000");
      expect((await d.send(conversation, press)).body.id).toBe(stored_.body.id);
      expect((await stored(w)).sent).toBe(2);
    });
  });
});

describe("a photo of an owner", () => {
  it("each size from its own address; gone is kept once and not asked for again", async () => {
    const { w, owner } = await start("xem");
    const line = await photo(w);
    const d = doors(w, "LA");
    expect(await d.picture(line, "small")).toEqual({ status: 200, bytes: FULL.length });
    expect(await d.picture(line, "large")).toEqual({ status: 200, bytes: FULL.length });
    expect(d.calls).toEqual([kept("small"), kept("large")]);
    const shown = async () => {
      const entry = (await d.open(owner)).body.entries.find((e) => e.id === line);
      return entry?.kind === "in" ? entry.photo : undefined;
    };
    expect(await shown()).toEqual({ units: [] });
    d.answers(() => new Response("", { status: 404 }));
    expect((await d.picture(line)).status).toBe(410);
    expect((await d.picture(line)).status).toBe(410);
    expect(d.calls).toHaveLength(3);
    expect(await shown()).toEqual({ units: [], gone: true });
    expect(d.said()).not.toContain(HOST);
  });

  it("a line of text and a photo without an address have nothing to give, to look at or to add", async () => {
    const { w, conversation, listing } = await start("khong_anh");
    const text = await one<{ id: string }>(
      w,
      "select id from conversation_entries where conversation_id = $1 and kind = 'in' limit 1",
      [conversation],
    );
    const d = doors(w, "LA");
    for (const id of [text.id, randomUUID()]) {
      expect((await d.picture(id)).status).toBe(404);
      expect((await d.add(id, listing)).status).toBe(404);
    }
    expect(d.calls).toEqual([]);
    expect(await stored(w)).toEqual(NOTHING);
  });

  it("into the Private photos, once however often it is pressed; the mark goes and comes with the photo", async () => {
    const { w, owner, listing } = await start("them");
    const line = await photo(w);
    const d = doors(w, "LA");
    const first = await d.add(line, listing);
    expect(first).toMatchObject({ status: 200, body: { units: [{ listingId: listing }] } });
    expect(
      (await Promise.all([d.add(line, listing), d.add(line, listing)])).map((r) => r.status),
    ).toEqual([200, 200]);
    expect(
      await rows(w, "select permission, is_cover from listing_photos where source_key is not null"),
      "a photo of a message is not Private",
    ).toEqual([{ permission: "Private", is_cover: false }]);
    expect(await count(w, "conversation_photos")).toBe(1);
    const mark = async (who: Person) => {
      const entry = (await doors(w, who).open(owner)).body.entries.find((e) => e.id === line);
      return entry?.kind === "in" ? entry.photo : undefined;
    };
    expect(await mark("LA")).toEqual(first.body);
    const removed = (at: string) =>
      w.db.owner.query(
        `update listing_photos set removed_at = ${at}, removed_by = ${at === "null" ? "null" : "added_by"} where source_key is not null`,
      );
    await removed("now()");
    expect(await mark("LA")).toEqual({ units: [] });
    await removed("null");
    expect(await mark("LA")).toEqual(first.body);
  });

  it("who reads the line and does not keep the unit learns only that it is in one", async () => {
    const { w, owner, conversation, listing } = await start("noi_khac");
    const line = await photo(w);
    const { body } = await doors(w, "LA").add(line, listing);
    const F = await invite(w, "F", "ListAgent");
    await assign(w, conversation, F);
    const d = doors(w, F);
    const entry = (await d.open(owner)).body.entries.find((e) => e.id === line);
    expect(entry).toMatchObject({ photo: { units: [], elsewhere: true } });
    expect(JSON.stringify(entry)).not.toContain(listing);
    expect(JSON.stringify(entry)).not.toContain(body.units[0]!.code);
  });

  it("not into a unit of another owner, nor one that was handed over at the same moment", async () => {
    const { w, conversation, listing } = await start("ban_giao");
    const line = await photo(w);
    await assign(w, conversation, "LA");
    const other = await talk(w, "u2", "0900000002");
    const d = doors(w, "LA");
    expect(await d.add(line, other.listing)).toMatchObject({
      status: 409,
      body: { why: "not-kept" },
    });
    const o = w.db.owner;
    await o.query("begin");
    await o.query("update listings set list_agent_user_id = $2 where id = $1", [listing, w.id.X]);
    const adding = d.add(line, listing);
    await expect
      .poll(async () => (await rows(w, "select 1 from pg_locks where not granted")).length > 0)
      .toBe(true);
    await o.query("commit");
    expect(await adding).toMatchObject({ status: 409, body: { why: "not-kept" } });
    expect(await stored(w)).toEqual(NOTHING);
  });

  it("the twenty-first Private photo is refused", async () => {
    const { w, listing } = await start("hai_muoi");
    await w.db.owner.query(
      `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                   full_bytes, thumb_bytes, added_by)
       select $1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3 from generate_series(1, 20)`,
      [w.A, listing, w.id.LA],
    );
    expect(await doors(w, "LA").add(await photo(w), listing)).toMatchObject({
      status: 409,
      body: { why: "photo-too-many" },
    });
    expect(await stored(w)).toEqual(NOTHING);
  });
});

describe("what an erase takes and leaves, before it is pressed", () => {
  const NONE = { internal: 0, kept: [] };
  /** Four photos in units: one Private, one Public, one taken down, and one Public in a unit that was removed. */
  async function four(suffix: string) {
    const made = await start(suffix);
    const { w, owner, listing } = made;
    const second = await unit(w, "LA", owner);
    const d = doors(w, "LA");
    const lines: string[] = [];
    const ids: string[] = [];
    for (const to of [listing, listing, listing, second]) {
      const line = await photo(w);
      lines.push(line);
      expect((await d.add(line, to)).status).toBe(200);
      const made = "select photo_id as id from conversation_photos where entry_id = $1";
      ids.push((await one<{ id: string }>(w, made, [line])).id);
    }
    const [, open, down, elsewhere] = ids;
    await w.db.owner.query(
      "update listing_photos set permission = 'Public' where id = any($1::uuid[])",
      [[open, elsewhere]],
    );
    await w.db.owner.query(
      "update listing_photos set removed_at = now(), removed_by = added_by where id = $1",
      [down],
    );
    const { rows: gone } = await as(w, "LA", (c) =>
      c.query(
        "select code from app.remove_listing($1, (select version from listings where id = $1))",
        [second],
      ),
    );
    expect(gone).toEqual([{ code: "ok" }]);
    // As the inventory names it, where the way of the box leads; the inbox has a name of its own for a unit.
    const { current } = await as(w, "TL", (c) => readInventory(c, w.id.TL));
    const unitCode = current.find(({ id }) => id === listing)!.unitNumber;
    expect(unitCode, "a unit without a code").toBeTruthy();
    const said = {
      internal: 1,
      kept: [
        {
          photoId: open,
          unitCode,
          href: `/inventory?record=${listing}&photo=${open}`,
          thumb: `/api/v1/listing-photos/${open}/thumb`,
        },
      ],
    };
    return { ...made, said, lines, second };
  }

  it("the team lead reads which go and which stay; a photo of a removed unit is not said to stay", async () => {
    const { w, owner, listing, said, second, lines } = await four("truoc_xoa");
    // Somebody else's photo in the same unit is not this person's.
    const other = await talk(w, "u2", "0900000002");
    await own(w, other.owner, listing);
    expect((await doors(w, "LA").add(await photo(w, "u2"), listing)).status).toBe(200);
    const d = doors(w, "TL");
    const answer = await d.beforeErase(owner);
    expect(JSON.stringify(answer.body), "a photo of a removed unit is said to stay").not.toContain(
      second,
    );
    expect(answer).toEqual({ status: 200, body: said });
    // Neither the line a photo came by nor the key that ties it to the person leaves with it.
    const keys = await rows<{ key: string }>(
      w,
      "select photo_key::text as key from conversation_entries where photo_key is not null",
    );
    for (const secret of [...lines, ...keys.map(({ key }) => key)])
      expect(d.said()).not.toContain(secret);
    expect(await d.beforeErase(randomUUID())).toMatchObject({ status: 404 });
  });

  it("who may not erase does not read it, nor does another company or another tab", async () => {
    const { w, owner } = await four("ai_doc");
    for (const who of ["LA", "BA", "CA"] as const)
      expect((await doors(w, who).beforeErase(owner)).status, "read by who may not erase").toBe(
        403,
      );
    // The same person leads a team there too.
    await joinB(w, "TL");
    expect((await doors(w, "TL", { company: "B" }).beforeErase(owner)).status).toBe(404);
    const tab = `${w.id.LA} ${w.A}`;
    expect((await doors(w, "TL", { tab }).beforeErase(owner)).status).toBe(409);
  });

  it("merged into another contact: that one has them, and the first has nothing left to erase", async () => {
    const { w, owner, said } = await four("da_gop");
    const into = await contact(w, ["0900000009"]);
    await mergeContacts(w, owner, into);
    expect((await doors(w, "TL").beforeErase(into)).body).toEqual(said);
    expect((await doors(w, "TL").beforeErase(owner)).body).toEqual(NONE);
  });

  it("a removed contact: the same list; once erased there is none", async () => {
    const { w, owner, said } = await four("da_go");
    await removeContact(w, owner);
    expect((await doors(w, "TL").beforeErase(owner)).body, "said to have none").toEqual(said);
    await eraseContact(w, owner);
    expect((await doors(w, "TL").beforeErase(owner)).body).toEqual(NONE);
  });
});

describe("the bytes go with the person", () => {
  const bytes = (w: World) => count(w, "photo_bytes");
  /** What the route of the erase does after an erase that went through. */
  const purge = (w: World, store: (c: Parameters<typeof postgresPhotoStore>[0]) => PhotoStore) => {
    const ctx = { userId: w.id.TL, companyId: w.A };
    return createPhotoHandlers({
      door: async () => ({ pool: w.pool, ctx, scope: "company" }),
      withCompany,
      store,
    }).purgeDue(new Request("http://127.0.0.1/x"));
  };

  it("erased and purged: no byte is left; a store that fails leaves none that can be read", async () => {
    const { w, owner, listing } = await start("xoa_byte");
    const line = await photo(w);
    expect((await doors(w, "LA").add(line, listing)).status).toBe(200);
    expect(await bytes(w)).toBeGreaterThan(0);
    await eraseContact(w, owner);
    vi.spyOn(console, "error").mockImplementation(() => {});
    await purge(w, (c) => ({
      ...postgresPhotoStore(c),
      remove: async () => {
        throw new Error("the store is away");
      },
    }));
    const readable = await as(w, "LA", (c) =>
      c.query("select 1 from listing_photos where listing_id = $1 and removed_at is null", [
        listing,
      ]),
    );
    expect(readable.rows).toEqual([]);
    expect((await doors(w, "LA").picture(line)).status).toBe(404);
    await purge(w, postgresPhotoStore);
    expect(await bytes(w)).toBe(0);
  });
});

describe("the measures can fail", () => {
  it("«a unit kept without the role» is seen", async () => {
    const { w, conversation, listing } = await start("pha");
    expect(await setRoles(w, "LA", "TeamLead")).toBe("ok");
    const why = async () =>
      as(w, "LA", async (c) => {
        const { rows: said } = await c.query(
          "select app.unit_card_listing_refusal($1, $2, (select contact_id from conversations where id = $3), $4, 'x') as why",
          [w.A, w.id.LA, conversation, listing],
        );
        return (said[0] as { why: string | null }).why;
      });
    expect(await why()).toBe("unit-not-kept");
    await rewrite(w, "app.unit_card_listing_refusal", (body) =>
      body.replace("'ListAgent' = any (m.roles)", "true"),
    );
    expect(await why()).toBe("unit-changed");
  });
});
