// Row ZL-8a (ket-ban-va-nhan-tin-khach, E12): somebody a team lead's call set aside, where buyers come in. Today must not say that their
// words wait to be placed, as if the owner had answered; and the record of a buyer must not open on them, to whoever looks after the
// buyer either, who is told only that a conversation is locked. For whoever keeps the unit it is nhan-chu-nha-gat-ra.db.test.ts (ZL-5).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { AsksView } from "@/modules/messaging/ask";
import { readRelation, readTalksOf, readZaloPeople } from "@/modules/messaging/relation-store";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { card, confirm, find, lock, owner, sent } from "./giao-goi-world";
import { age, changeContact, DAY, stranger } from "./giao-world";
import {
  as,
  bring,
  conversationOf,
  disown,
  inbox,
  message,
  one,
  phones,
  poll,
  rows,
} from "./hop-thu-world";
import { ask, knock } from "./nhan-chu-nha-world";

const NUMBER = "0900000001";
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
const says = async (w: World, user: string, text: string) => bring(w, await message(w, user, text));
const sideOf = async (w: World, text: string) =>
  (
    await one<{ side: string }>(
      w,
      "select transaction_side as side from conversation_entries where text = $1",
      [text],
    )
  ).side;

/** The number showed «cu» first and shows «x» now; the call said that x is the one of the book. Both stand under the one contact. */
async function setAside(suffix: string) {
  const w = await inbox(`khach_gat_ra_${suffix}`);
  worlds.push(w);
  const { A, listing } = await owner(w, NUMBER);
  await find(w, A, NUMBER, "cu");
  await says(w, "cu", "Chào sàn");
  await age(w, DAY);
  const real = await stranger(w, "x");
  await find(w, A, NUMBER, "x");
  expect(await confirm(w, "TL", real, (await card(w, "TL", real)).number)).toEqual({
    confirmed: true,
  });
  const old = (await conversationOf(w, "cu")).id as string;
  expect(await lock(w, "LA", old), "the scene").toMatchObject({ why: "other-confirmed" });
  await poll(w);
  return { w, A, listing, real, old };
}

/** The unit is no longer theirs, and BA looks after them as a buyer: from here on every line is of the buying. */
async function onlyBuys(w: World, contact: string) {
  await disown(w, contact);
  await changeContact(w, contact, "contact_types = $2", "{Buyer}");
  await changeContact(w, contact, "owner_member = $2", w.id.BA);
}

describe("tin cua nguoi bi gat ra", () => {
  it("Today does not say that a line of theirs waits to be placed, and says it of the owner's", async () => {
    const { w, A, listing, old } = await setAside("hom_nay");
    const mark = async () => ((await knock(w, "LA", "list")).body as AsksView).marks[listing];
    // They own the unit and buy as well: nothing says which of the two a line is about.
    await changeContact(w, A, "contact_types = $2", "{Seller,Buyer}");
    await ask(w, listing, A);
    expect(await mark(), "the scene").toMatchObject({ kind: "waiting" });

    await says(w, "cu", "Bán rồi em ơi");
    expect(await sideOf(w, "Bán rồi em ơi"), "the scene: the line has a side").toBe("unclear");
    expect(await mark(), "a line of somebody set aside is announced").toMatchObject({
      kind: "waiting",
    });
    // Placed with the unit it is no answer either: the row says the same before and after.
    await rows(
      w,
      "update conversation_entries set transaction_side = 'list' where conversation_id = $1 and transaction_side = 'unclear'",
      [old],
    );
    expect(await mark(), "a line of somebody set aside is the owner's answer").toMatchObject({
      kind: "waiting",
    });

    await says(w, "x", "Còn em nhé");
    expect(await mark(), "the owner wrote and nobody is told").toMatchObject({ kind: "held" });
  });
});

describe("ho so cua nguoi mua", () => {
  it.each<[string, Person]>([
    ["whoever looks after them", "BA"],
    ["the team lead", "TL"],
  ])("opens on them, though whoever was set aside wrote last: %s", async (_, who) => {
    const { w, A, real, old } = await setAside(`ho_so_${who.toLowerCase()}`);
    await onlyBuys(w, A);
    await says(w, "x", "Anh muốn xem căn khác");
    await says(w, "cu", "Tôi mới là người mua");
    expect(await sideOf(w, "Tôi mới là người mua"), "the scene").toBe("buyer");
    expect((await lock(w, who, real))?.why, "the scene: the buyer is locked").toBeUndefined();
    expect((await lock(w, who, old))?.why, "the scene").toBe(
      who === "TL" ? "other-confirmed" : "locked",
    );
    const opens = await as(w, who, async (c) => ({
      page: (await readZaloPeople(c))?.talks?.[A],
      record: (await readRelation(c, A))?.talk,
      door: (await readTalksOf(c, [A]))[A],
    }));
    expect(opens, "the record of a buyer opened on somebody set aside").toEqual({
      ...{ page: real, record: real, door: real },
    });
  });

  // Granted that way: whoever looks after a buyer hears that a conversation is locked, and never that a call told two people apart.
  it("whoever looks after them is told no reason, and can send whoever was set aside nothing", async () => {
    const { w, A, old } = await setAside("khong_gui");
    await onlyBuys(w, A);
    await says(w, "cu", "Tôi mới là người mua");
    const told = () => lock(w, "BA", old);
    expect(await told(), "why it is locked was told").toEqual({ why: "locked" });
    expect(await sent(w, "BA", old), "a message went to somebody set aside").toBe("locked");
    // The number of the buyer is corrected: two reasons at once, and still nothing can be sent.
    await phones(w, A, ["0900000009"]);
    expect(await told(), "why it is locked was told").toEqual({ why: "number-changed" });
    expect(await sent(w, "BA", old), "a message went to somebody set aside").toBe("number-changed");
  });
});
