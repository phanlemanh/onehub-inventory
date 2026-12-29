// Row ZL-7: the harms themselves, whatever a door answers. Where two layers hold one of them, the red side of this record
// (_acceptance/the-can-va-anh-chu-gui/rang/pha-bang.mjs) takes one layer away and asks this file to stay green, then takes all of
// them away and asks for the words below.
import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { postgresPhotoStore } from "@/modules/listings/photo-store";
import { readPhotoBytes, restorePhoto } from "@/modules/listings/photos-server";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import { assign, invite } from "./giao-world";
import { as, eraseContact, one, poll, rows, type Company } from "./hop-thu-world";
import { change, doors, looked, photo } from "./the-can-anh-cua-world";
import { cardTalk } from "./the-can-anh-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
  vi.restoreAllMocks();
});
async function start(suffix: string) {
  const made = await cardTalk(`hai_lop_${suffix}`);
  worlds.push(made.w);
  vi.spyOn(console, "error").mockImplementation(() => {});
  return made;
}
/** What a press gave is not asked here, only what it left. */
const pressed = (...presses: Promise<unknown>[]) => Promise.allSettled(presses);
const inUse = (w: World, listing: string) =>
  rows<{ permission: string }>(
    w,
    "select permission from listing_photos where listing_id = $1 and source_key is not null and removed_at is null",
    [listing],
  );
type Out = { text: string; request: string };
const wentOut = (w: World) =>
  rows<Out>(
    w,
    "select text, request_id::text as request from conversation_entries where kind = 'out'",
  );

describe("the harm itself", () => {
  it("one photo of a message is once in a unit, pressed again and by two at once", async () => {
    const { w, listing } = await start("mot_anh");
    const line = await photo(w);
    const d = doors(w, "LA");
    await pressed(d.add(line, listing));
    expect(await inUse(w, listing), "the first press left nothing").toHaveLength(1);
    await pressed(d.add(line, listing));
    for (let n = 0; n < 10; n += 1) await pressed(d.add(line, listing), d.add(line, listing));
    expect(await inUse(w, listing), "duplicate photo").toHaveLength(1);
  });

  it("no photo of a message comes into the tab for customers, whatever the caller names", async () => {
    const { w, listing } = await start("ngan");
    const line = await photo(w);
    const d = doors(w, "LA");
    for (const name of ["tab", "permission"])
      await pressed(d.add(line, listing, { [name]: "Public" }));
    const open = (await inUse(w, listing)).filter(({ permission }) => permission === "Public");
    expect(open, "public photo from chat").toEqual([]);
    await pressed(d.add(line, listing));
    expect(await inUse(w, listing), "the photo never comes in").toHaveLength(1);
  });

  it("whoever may not read the conversation gets no byte of its photo", async () => {
    const { w } = await start("nguoi_la");
    await joinB(w, "LA");
    const line = await photo(w);
    expect((await doors(w, "LA").picture(line)).bytes, "nobody gets it").toBeGreaterThan(0);
    const strangers: [Person, Company][] = [
      ["X", "A"],
      ["BA", "A"],
      ["LA", "B"],
    ];
    const got: string[] = [];
    for (const [who, company] of strangers)
      if ((await doors(w, who, { company }).picture(line)).bytes > 0)
        got.push(`${who} in ${company}`);
    expect(got, "picture read by a stranger").toEqual([]);
  });

  it("a list agent the conversation is assigned to, who does not keep the unit, sends no card of it and puts no photo in it", async () => {
    const { w, conversation, listing } = await start("khong_giu");
    const line = await photo(w);
    const keeper = doors(w, "LA");
    const { digest } = await looked(keeper, conversation, listing);
    await invite(w, "F", "ListAgent");
    await assign(w, conversation, "F" as Person);
    const theirs = doors(w, "F" as Person);
    expect((await theirs.picture(line)).bytes, "the photo is not theirs to see").toBeGreaterThan(0);
    // What a card says may depend on who asks: they press with what they were shown, if they were shown anything.
    const shown = (await theirs.card(conversation, listing)).body.digest ?? digest;
    await pressed(theirs.send(conversation, { card: { listingId: listing, digest: shown } }));
    expect(await wentOut(w), "a card of a unit that is not theirs went out").toEqual([]);
    await pressed(theirs.add(line, listing));
    expect(await inUse(w, listing), "a photo went into a unit that is not theirs").toEqual([]);
    // The same two by who keeps it, so that nothing above was refused for another reason.
    await pressed(keeper.send(conversation, { card: { listingId: listing, digest } }));
    expect(await wentOut(w), "nobody sends it").toHaveLength(1);
    await pressed(keeper.add(line, listing));
    expect(await inUse(w, listing), "nobody adds it").toHaveLength(1);
  });

  it("the same person at another company: no mark of a photo is read, written or changed there", async () => {
    const { w, listing } = await start("dau_san_kia");
    await joinB(w, "LA");
    const kept = await photo(w);
    const bare = await photo(w);
    await doors(w, "LA").add(kept, listing);
    await doors(w, "LA").add(bare, listing);
    const { photo_id } = await one<{ photo_id: string }>(
      w,
      "delete from conversation_photos where entry_id = $1 returning photo_id",
      [bare],
    );
    const marks = async (company: Company) =>
      (await as(w, "LA", (c) => c.query("select 1 from conversation_photos"), company)).rows.length;
    const write = (company: Company) =>
      as(
        w,
        "LA",
        (c) =>
          c.query(
            "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
            [w.A, bare, photo_id, w.id.LA],
          ),
        company,
      );
    // No line is named: a named one would be asked of the rules for reading too, and they would hide a hole here.
    const gone = (company: Company) =>
      as(
        w,
        "LA",
        (c) => c.query("update conversation_entries set picture_gone_at = now()"),
        company,
      );
    const all = () =>
      rows(w, "select 1 from conversation_photos where entry_id = $1", [bare]).then(
        (r) => r.length,
      );
    const called = () =>
      rows(w, "select 1 from conversation_entries where picture_gone_at is not null").then(
        (r) => r.length,
      );
    expect(await marks("B"), "a mark of another company is read").toBe(0);
    await pressed(write("B"));
    expect(await all(), "a mark is written for another company").toBe(0);
    await pressed(gone("B"));
    expect(await called(), "a photo of another company is called gone").toBe(0);
    // The same three at home, so that nothing above was refused for another reason.
    expect(await marks("A"), "nobody reads it").toBe(1);
    await write("A");
    expect(await all(), "nobody writes it").toBe(1);
    await gone("A");
    expect(await called(), "nobody calls it gone").toBe(2);
  });

  it("a photo erased with the person is read by nobody, not even after an undo", async () => {
    const { w, owner, listing } = await start("da_xoa");
    const line = await photo(w);
    expect((await doors(w, "LA").add(line, listing)).status).toBe(200);
    const { id } = await one<{ id: string }>(
      w,
      "select id from listing_photos where source_key is not null",
    );
    const read = async (who: Person) => {
      const actor = {
        userId: w.id[who],
        scope: who === "TL" ? ("company" as const) : ("own" as const),
      };
      try {
        const { bytes } = await as(w, who, (c) =>
          readPhotoBytes(c, postgresPhotoStore(c), actor, id, "full"),
        );
        return bytes.length;
      } catch {
        return 0;
      }
    };
    expect(await read("LA"), "nobody gets it").toBeGreaterThan(0);
    await eraseContact(w, owner);
    const got: string[] = [];
    for (const who of ["LA", "TL"] as const) {
      const actor = {
        userId: w.id[who],
        scope: who === "TL" ? ("company" as const) : ("own" as const),
      };
      if ((await read(who)) > 0) got.push(`${who}, before an undo`);
      await pressed(as(w, who, (c) => restorePhoto(c, postgresPhotoStore(c), actor, id)));
      if ((await read(who)) > 0) got.push(`${who}, after an undo`);
    }
    expect(got, "erased photo still readable").toEqual([]);
  });

  it("one press is one message, sent again with the same id and twice at once", async () => {
    const { w, conversation, listing } = await start("mot_tin");
    const d = doors(w, "LA");
    const card = await looked(d, conversation, listing);
    const press = { requestId: randomUUID(), text: "chữ", card };
    await pressed(d.send(conversation, press));
    expect(await wentOut(w), "the first press left nothing").toHaveLength(1);
    await pressed(d.send(conversation, press));
    await pressed(d.send(conversation, press), d.send(conversation, press));
    expect(await wentOut(w), "sent twice").toHaveLength(1);
  });

  it("the card that goes is the card that was looked at, whenever the unit changed", async () => {
    const { w, conversation, listing } = await start("the_da_xem");
    const d = doors(w, "LA");
    const press = async (between?: () => Promise<unknown>) => {
      const { body } = await d.card(conversation, listing);
      const requestId = randomUUID();
      await between?.();
      const card = { listingId: listing, digest: body.digest };
      await pressed(d.send(conversation, { requestId, card }));
      return { requestId, looked: body.text };
    };
    /** Whether the service was given the message; what it was given it sends at once, or the next would wait for that one. */
    const granted = async (requestId: string) => {
      const [task] = await rows<{ id: string }>(
        w,
        "select id from messaging_tasks where request_id = $1",
        [requestId],
      );
      if (!task) return [];
      const given = (await poll(w, { claims: [task.id] })).granted ?? [];
      const sent = { outcome: "done", kind: "send-text", messageRef: `r-${task.id}` } as const;
      for (const { taskId } of given) await poll(w, { results: [{ taskId, ...sent }] });
      return given;
    };
    const unmoved = await press();
    expect(await granted(unmoved.requestId), "nothing ever goes").toHaveLength(1);

    const before = await press(() => change(w, listing, "list_price = 3100000000"));
    const went = (await wentOut(w)).filter(({ request }) => request === before.requestId);
    expect(
      went.filter(({ text }) => text !== before.looked),
      "sent a card nobody saw: changed before the press",
    ).toEqual([]);

    const after = await press();
    await change(w, listing, "list_price = 3200000000");
    expect(
      await granted(after.requestId),
      "sent a card nobody saw: changed after the press",
    ).toEqual([]);
    // The same way as the one that was stopped, so that nothing else had stopped it.
    const last = await press();
    expect(await granted(last.requestId), "nothing goes any more").toHaveLength(1);
  });
});

// Four functions of earlier rows are written anew by this one, and rows beside it write some of them anew too. Whoever
// copies the wrong body last drops these lines in silence, so they are asked of the functions the database really has.
describe("what this row adds to the functions of other rows", () => {
  /** The body as the database has it, by the name of the function and never by the migration it came from. */
  const reader = (w: Awaited<ReturnType<typeof start>>["w"]) => async (name: string) => {
    const found = await rows<{ prosrc: string }>(
      w,
      "select prosrc from pg_proc where pronamespace = 'app'::regnamespace and proname = $1",
      [name],
    );
    expect(found, name).toHaveLength(1);
    return found[0]!.prosrc.replace(/--.*$/gm, "").replace(/\s+/g, " ");
  };

  it("messaging_refusal still refuses for every reason of the rows before it, in their order", async () => {
    const { w } = await start("ly_do");
    // What is asked, and what is answered then. A reason that is taken away or added on purpose is written here.
    const reasons: [asked: string, answer: string][] = [
      // Row ZL-5: a question from Today, once somebody else keeps its unit.
      ["app.messaging_ask_refusal(", "'unit-moved'"],
      ["app.unit_card_refusal_at_grant(", "v_unit"],
      ["app.messaging_task_still_stands(p_task)", "'not-allowed'"],
      ["v_talk.last_in_seq is null", "'never-wrote'"],
      ["v_talk.phone_changed_at is not null", "'number-changed'"],
      ["v_talk.account <> p_channel.account", "'old-account'"],
      // Row ZL-3: nobody set aside by a call is invited again, nor somebody who may not be the owner.
      [
        "p_kind = 'ask-friend' then",
        "coalesce(app.messaging_invite_refusal(v_talk, p_task), case when app.messaging_not_surely_owner(v_talk) then 'locked' end)",
      ],
      ["app.messaging_ground(v_talk.id) is null", "'locked'"],
      ["app.messaging_task_still_stands(p_task)", "'not-allowed'"],
      [
        "app.messaging_contact_for_phone(p_channel.company_id, p_phone, p_contact) is null",
        "'number-changed'",
      ],
      ["", "null"],
    ];
    const body = await reader(w)("messaging_refusal");
    const found = [...body.matchAll(/(.*?)\breturn ([^;]+);/g)].map(([, asked, answer]) => [
      asked!,
      answer!,
    ]);
    expect(
      found.map(([, answer]) => answer),
      "copied short: a reason to refuse is lost",
    ).toEqual(reasons.map(([, answer]) => answer));
    for (const [n, [asked, answer]] of reasons.entries())
      expect(found[n]![0], `copied short: ${answer} is not asked as it was`).toContain(asked);
  });

  it("stands in each of the four once every migration has run", async () => {
    const { w } = await start("than_ham");
    const bodyOf = reader(w);

    const refusal = await bodyOf("messaging_refusal");
    const asked = refusal.indexOf(
      "if v_talk.id is not null and p_kind = 'send-text' and p_task is not null then " +
        "select app.unit_card_refusal_at_grant(p_channel.company_id, p_user, v_talk.contact_id, t.entry_id) into v_unit " +
        "from public.messaging_tasks t where t.id = p_task; if v_unit is not null then return v_unit; end if; end if;",
    );
    expect(asked, "copied short: the refusal of a unit is not asked").toBeGreaterThan(-1);
    expect(
      refusal.indexOf("return 'not-allowed'"),
      "copied out of order: «not-allowed» comes before the reason of the unit",
    ).toBeGreaterThan(asked);

    const store = await bodyOf("messaging_store_message");
    const [, columns = ""] =
      /insert into public\.conversation_entries \(([^)]*)\)/.exec(store) ?? [];
    expect(columns.split(", "), "copied short: what a photo carries is not stored").toEqual(
      expect.arrayContaining([
        "picture_small",
        "picture_large",
        "caption",
        "photo_set",
        "photo_index",
        "photo_key",
      ]),
    );
    expect(store, "copied short: the photo of a message is not read").toContain(
      "v_picture jsonb := case when p_message -> 'body' ->> 'kind' = 'photo' then",
    );

    const erase = await bodyOf("erase_photos_by_source");
    expect(erase, "copied short: a photo that stays forgets that its sender was erased").toContain(
      "sender_erased = (p.permission = 'Public' and p.removed_at is null and l.removed_at is null)",
    );
    const where = await bodyOf("photos_by_source");
    expect(where, "copied short: the unit is named to who is no list agent any more").toContain(
      "and (select app.allowed('addPhotoFromConversation')) = 'own' then p.listing_id",
    );
  });
});
