// Row ZL-7, evals E4, E5, E7 and E8 in the database (_acceptance/the-can-va-anh-chu-gui; migration 081): a photo message keeps
// its two addresses and a key of its own, a photo of a unit remembers the message it came from, and both go with the person.
import { afterAll, describe, expect, it, vi } from "vitest";

import type { InboundMessage } from "@/modules/messaging/service-protocol";

import { dropWorld, joinB, type Person, type World } from "./bang-quyen-world";
import {
  as,
  bring,
  code,
  contact,
  eraseContact,
  inbox,
  mergeContacts,
  message,
  one,
  rows,
  talk,
  unit,
} from "./hop-thu-world";

vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterAll(async () => {
  for (const w of worlds) await dropWorld(w);
});

const SMALL = "https://example.zdn.vn/small.jpg";
const LARGE = "https://example.zdn.vn/large.jpg";
type Line = {
  id: string;
  photo_key: string | null;
  picture_small: string | null;
  picture_large: string | null;
  caption: string | null;
  photo_set: string | null;
  photo_index: number | null;
  picture_gone_at: Date | null;
};
/** A photo from this person of the chat, with its addresses unless said. */
async function photo(
  w: World,
  user = "u1",
  picture: object | null = { small: SMALL, large: LARGE },
) {
  const body = { kind: "photo", ...(picture && { picture }) } as InboundMessage["body"];
  const sent = await message(w, user, "", { body });
  await bring(w, sent);
  return one<Line>(w, "select * from conversation_entries where message_ref = $1", [
    sent.messageRef,
  ]);
}
async function start(suffix: string) {
  const w = await inbox(`anh_${suffix}`);
  worlds.push(w);
  return { w, ...(await talk(w)) };
}
/** Puts the photo of a line into a unit, as the door does: the photo first, then where it came from. */
const add = (w: World, who: Person, line: Line, listing: string, by: Person = who) =>
  as(w, who, async (c) => {
    const { rows: made } = await c.query(
      `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                   full_bytes, thumb_bytes, added_by, source_key)
       values ($1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, $4) returning id`,
      [w.A, listing, w.id[who], line.photo_key],
    );
    const { id } = made[0] as { id: string };
    await c.query(
      "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
      [w.A, line.id, id, w.id[by]],
    );
    return id;
  });
const erased = async (w: World, id: string) =>
  one<{ gone: boolean; source_key: string | null }>(
    w,
    "select erased_at is not null as gone, source_key from listing_photos where id = $1",
    [id],
  );

describe("a photo message", () => {
  it("with addresses has a key of its own; without them it is the photo it always was", async () => {
    const { w } = await start("dia_chi");
    const one_ = await photo(w, "u1", {
      small: SMALL,
      large: LARGE,
      caption: "phòng khách",
      set: { id: "g1", index: 2 },
    });
    const two = await photo(w);
    const none = await photo(w, "u1", null);
    expect(one_).toMatchObject({
      picture_small: SMALL,
      picture_large: LARGE,
      caption: "phòng khách",
      photo_set: "g1",
      photo_index: 2,
    });
    expect(two).toMatchObject({ photo_set: null, photo_index: null });
    expect(one_.photo_key).toMatch(/^[0-9a-f-]{36}$/);
    expect(two.photo_key).not.toBe(one_.photo_key);
    expect(none).toMatchObject({ picture_small: null, picture_large: null, photo_key: null });
  });

  it("«no longer there» is written once, by who reads it, and nothing else of a line can be", async () => {
    const { w, conversation } = await start("khong_con");
    const line = await photo(w);
    const mark = (who: Person, set = "picture_gone_at = now()", id = line.id) =>
      as(
        w,
        who,
        async (c) =>
          (await c.query(`update conversation_entries set ${set} where id = $1`, [id])).rowCount,
      ).catch(code);
    expect(await mark("X")).toBe(0);
    expect(await mark("LA", "caption = 'khác'")).toBe("42501");
    expect(await mark("LA", "picture_gone_at = null")).toBe("42501");
    const said = await one<{ id: string }>(
      w,
      "select id from conversation_entries where conversation_id = $1 and body = 'text' limit 1",
      [conversation],
    );
    expect(await mark("LA", undefined, said.id)).toBe(0);
    expect(await mark("LA"), "the first time").toBe(1);
    const first = (
      await one<Line>(w, "select * from conversation_entries where id = $1", [line.id])
    ).picture_gone_at;
    expect(await mark("LA"), "«no longer there» is written again").toBe(0);
    expect(
      (await one<Line>(w, "select * from conversation_entries where id = $1", [line.id]))
        .picture_gone_at,
    ).toEqual(first);
  });
});

describe("where a photo of a unit came from", () => {
  it("is written by who keeps the unit, in their own name, for the photo of that very line", async () => {
    const { w, listing } = await start("tu_dau");
    const line = await photo(w);
    const other = await photo(w);
    const id = await add(w, "LA", line, listing);
    expect(await rows(w, "select entry_id, photo_id, added_by from conversation_photos")).toEqual([
      { entry_id: line.id, photo_id: id, added_by: w.id.LA },
    ]);
    // In a colleague's name.
    expect(await add(w, "LA", other, listing, "X").catch(code)).toBe("42501");
    // The photo of one line, written down as from another.
    const wrong = as(w, "LA", (c) =>
      c.query(
        "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
        [w.A, other.id, id, w.id.LA],
      ),
    );
    expect(await wrong.catch(code)).toBe("42501");
    for (const sql of [
      "delete from conversation_photos",
      "update conversation_photos set added_at = now()",
    ])
      expect(await as(w, "LA", (c) => c.query(sql)).catch(code)).toBe("42501");
  });

  it("is read by who reads the line, and by nobody of another company", async () => {
    const { w, listing } = await start("doc");
    await add(w, "LA", await photo(w), listing);
    const seen = async (who: Person, company: "A" | "B" = "A") =>
      (await as(w, who, (c) => c.query("select 1 from conversation_photos"), company)).rows.length;
    expect(await seen("LA"), "where a photo came from is hidden from its reader").toBe(1);
    expect(await seen("X")).toBe(0);
    await joinB(w, "LA");
    expect(await seen("LA", "B")).toBe(0);
  });

  it("without the role «ListAgent» nothing is written, though the unit is still in their name", async () => {
    const { w, listing } = await start("mat_vai");
    const line = await photo(w);
    await w.db.owner.query(
      "update company_members set roles = '{BuyerAgent}' where company_id = $1 and user_id = $2",
      [w.A, w.id.LA],
    );
    expect(await add(w, "LA", line, listing).catch(code)).toBe("42501");
    expect(await rows(w, "select 1 from listing_photos where source_key is not null")).toEqual([]);
  });
});

describe("the photos go with the person", () => {
  it("erased: no line, no address, no mark, and the photo is erased; another owner's photo in the same unit stays", async () => {
    const { w, owner, listing } = await start("xoa");
    const mine = await add(w, "LA", await photo(w), listing);
    const theirs = await talk(w, "u2", "0900000002");
    const kept = await add(w, "LA", await photo(w, "u2"), theirs.listing);
    await eraseContact(w, owner);
    expect(await erased(w, mine), "the photo stays when its owner is erased").toEqual({
      gone: true,
      source_key: null,
    });
    expect((await erased(w, kept)).gone).toBe(false);
    expect(await rows(w, "select photo_id from conversation_photos")).toEqual([{ photo_id: kept }]);
    expect(
      await rows(w, "select 1 from conversation_entries where picture_small is not null"),
    ).toHaveLength(1);
  });

  it("a conversation of an erased person deleted by itself: the same five photos, the same end", async () => {
    const { w, owner, listing, conversation } = await start("mot_cuoc");
    const o = w.db.owner;
    // The database's own way of taking the conversations along is off: what is left is the delete of one conversation.
    await o.query("alter table contacts disable trigger messaging_follow_contact");
    const away = await unit(w, "LA", owner);
    const put = async (into: string, more = "") => {
      const id = await add(w, "LA", await photo(w), into);
      if (more) await o.query(`update listing_photos set ${more} where id = $1`, [id]);
      return id;
    };
    const five = {
      inside: await put(listing),
      down: await put(listing, `removed_at = now(), removed_by = '${w.id.LA}'`),
      gone: await put(away, "permission = 'Public'"),
      shown: await put(listing, "permission = 'Public'"),
      byHand: await put(listing),
    };
    // As if a person had added the fifth from their own machine: no line, no source.
    await o.query("delete from conversation_photos where photo_id = $1", [five.byHand]);
    await o.query("update listing_photos set source_key = null where id = $1", [five.byHand]);
    const removed = await as(w, "LA", (c) =>
      c.query(
        "select r.code from listings l, app.remove_listing(l.id, l.version) r where l.id = $1",
        [away],
      ),
    );
    expect(removed.rows).toEqual([{ code: "ok" }]);
    const line = await photo(w); // came, and nobody added it
    await eraseContact(w, owner);
    const ends = async () =>
      Object.fromEntries(
        await Promise.all(
          Object.entries(five).map(async ([name, id]) => [name, (await erased(w, id)).gone]),
        ),
      );
    const nobody = { inside: false, down: false, gone: false, shown: false, byHand: false };
    expect(await ends(), "something else erased them").toEqual(nobody);
    await o.query("delete from conversations where id = $1", [conversation]);
    expect(await ends(), "the photos stay when their conversation is deleted").toEqual({
      ...nobody,
      ...{ inside: true, down: true, gone: true },
    });
    expect(await rows(w, "select 1 from conversation_photos")).toEqual([]);
    expect(await rows(w, `select 1 from conversation_entries where id = '${line.id}'`)).toEqual([]);
  });

  it("merged into another contact, and that one erased: the same", async () => {
    const { w, owner, listing } = await start("gop");
    const id = await add(w, "LA", await photo(w), listing);
    const into = await contact(w, ["0900000009"]);
    await mergeContacts(w, owner, into);
    expect((await erased(w, id)).gone).toBe(false);
    await eraseContact(w, into);
    expect((await erased(w, id)).gone).toBe(true);
  });

  it("a conversation that comes to the person while they are being erased: it and its photo go, or both stay", async () => {
    const { w, owner, listing } = await start("chen_giua");
    const id = await add(w, "LA", await photo(w), listing);
    const other = await contact(w, ["0900000008"]);
    // On its way: the conversation stands with somebody else until just before the erase commits.
    await w.db.owner.query("update conversations set contact_id = $1 where contact_id = $2", [
      other,
      owner,
    ]);
    const { version } = await one<{ version: number }>(
      w,
      "select version from contacts where id = $1",
      [owner],
    );
    await as(w, "TL", async (c) => {
      const { rows: done } = await c.query(
        "select code from app.erase_contact($1, $2, current_date - 1)",
        [owner, version],
      );
      expect(done).toEqual([{ code: "ok" }]);
      // A look-up that ends now, on another connection, after everything the erase did at once.
      await w.db.owner.query("update conversations set contact_id = $1 where contact_id = $2", [
        owner,
        other,
      ]);
    });
    const left = await rows(w, "select 1 from conversations where contact_id = $1", [owner]);
    expect(left).toEqual([]);
    expect((await erased(w, id)).gone).toBe(true);
  });

  it("a colleague's add in flight is waited for, and its photo goes too", async () => {
    const { w, owner, listing } = await start("dang_them");
    const line = await photo(w);
    const o = w.db.owner;
    await o.query("begin");
    const { rows: made } = await o.query<{ id: string }>(
      `insert into listing_photos (company_id, listing_id, permission, mime_type, width, height, thumb_width, thumb_height,
                                   full_bytes, thumb_bytes, added_by, source_key)
       values ($1, $2, 'Private', 'image/jpeg', 1, 1, 1, 1, 1, 1, $3, $4) returning id`,
      [w.A, listing, w.id.LA, line.photo_key],
    );
    await o.query(
      "insert into conversation_photos (company_id, entry_id, photo_id, added_by) values ($1, $2, $3, $4)",
      [w.A, line.id, made[0]!.id, w.id.LA],
    );
    let over = false;
    const erase = eraseContact(w, owner).finally(() => (over = true));
    await expect
      .poll(
        async () => (await o.query("select 1 from pg_locks where not granted")).rows.length > 0,
        { message: "an add in flight is not waited for" },
      )
      .toBe(true);
    expect(over, "an add in flight is not waited for").toBe(false);
    await o.query("commit");
    await erase;
    expect((await erased(w, made[0]!.id)).gone, "an add in flight is not waited for").toBe(true);
  });

  it("a stranger's conversation that ran out of time touches no photo of a unit", async () => {
    const { w, listing } = await start("het_han");
    const id = await add(w, "LA", await photo(w), listing);
    await photo(w, "nguoi-la");
    await w.db.owner.query(
      "update conversation_entries e set arrived_at = now() - interval '31 days' from conversations v where v.id = e.conversation_id and v.contact_id is null",
    );
    await w.db.owner.query("select app.messaging_tidy($1)", [w.A]);
    expect(await rows(w, "select 1 from conversations where contact_id is null")).toEqual([]);
    expect((await erased(w, id)).gone).toBe(false);
  });
});
