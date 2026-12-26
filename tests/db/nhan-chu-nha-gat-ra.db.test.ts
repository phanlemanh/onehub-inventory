// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E2, E6): two people stood at one owner and a team lead's call said which of them it is. Whoever
// was set aside can still write; Today must not call their words the owner's answer, nor open the drawer on them.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { AsksView } from "@/modules/messaging/ask";
import { readZaloPeople } from "@/modules/messaging/relation-store";

import { dropWorld, type World } from "./bang-quyen-world";
import { card, claim, confirm, find, lock, owner, ownSide } from "./giao-goi-world";
import { age, DAY, stranger } from "./giao-world";
import {
  accountOf,
  as,
  bring,
  connect,
  contact,
  conversationOf,
  disconnect,
  HASH,
  HASH_2,
  inbox,
  mergeContacts,
  message,
  one,
  phones,
  poll,
  unit,
} from "./hop-thu-world";
import { ask, knock, open } from "./nhan-chu-nha-world";

const [Q, P] = ["0900000001", "0900000002"] as const;
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`gat_ra_${suffix}`);
  worlds.push(w);
  return w;
}
const markOf = async (w: World, listing: string) =>
  ((await knock(w, "LA", "list")).body as AsksView).marks[listing];
const says = async (w: World, user: string, text: string, account = HASH) =>
  bring(w, await message(w, user, text, await accountOf(w, account)));
/** Where the question about the unit went. */
const askedIn = async (w: World, entry: string) =>
  (
    await one<{ talk: string }>(
      w,
      "select conversation_id as talk from conversation_entries where id = $1",
      [entry],
    )
  ).talk;

/** The owner's number showed «cu» first and shows «x» now; the call said that x is the owner. Both stand under the one contact. */
async function setAside(w: World) {
  const { A, listing } = await owner(w, Q);
  await find(w, A, Q, "cu");
  await says(w, "cu", "Chào sàn");
  await age(w, DAY);
  const real = await stranger(w, "x");
  await find(w, A, Q, "x");
  expect(await confirm(w, "TL", real, (await card(w, "TL", real)).number)).toEqual({
    confirmed: true,
  });
  const old = await conversationOf(w, "cu");
  expect(old.contact_id, "the scene: whoever was set aside left the contact").toBe(A);
  expect(await lock(w, "LA", old.id as string)).toMatchObject({ why: "other-confirmed" });
  expect(await lock(w, "LA", real), "the scene: the owner is locked").toBeNull();
  await poll(w);
  return { A, listing, real, old: old.id as string };
}

describe("nguoi bi gat ra", () => {
  it("their words after the question are no answer of the owner; the owner's are", async () => {
    const w = await make("tra_loi");
    const { A, listing, real } = await setAside(w);
    const entry = await ask(w, listing, A);
    expect(await askedIn(w, entry)).toBe(real);
    expect(await markOf(w, listing)).toMatchObject({ kind: "waiting" });

    await says(w, "cu", "Bán rồi em ơi");
    expect(
      await markOf(w, listing),
      "words of somebody set aside told as the owner's",
    ).toMatchObject({ kind: "waiting" });

    await says(w, "x", "Còn em nhé");
    expect(await markOf(w, listing), "the owner's own answer is not told").toMatchObject({
      kind: "replied",
      reply: { text: "Còn em nhé" },
    });
    // They write once more, after the owner: the owner's words stay on the row.
    await says(w, "cu", "Đừng gọi nữa");
    expect(
      await markOf(w, listing),
      "words of somebody set aside told as the owner's",
    ).toMatchObject({ kind: "replied", reply: { text: "Còn em nhé" } });
  });

  it("the drawer opens on the owner, though whoever was set aside wrote last", async () => {
    const w = await make("ngan");
    const { A, listing, real, old } = await setAside(w);
    await says(w, "cu", "Tôi mới là chủ");
    const { talk } = await open(w, listing, A);
    expect(talk.conversationId, "the drawer opened on somebody set aside").not.toBe(old);
    expect([talk.conversationId, talk.block]).toEqual([real, null]);
    expect(JSON.stringify(talk.entries)).not.toContain("Tôi mới là chủ");
    expect(await askedIn(w, await ask(w, listing, A)), "the question went elsewhere").toBe(real);
  });

  it("a record opens the conversation of the owner, though whoever was set aside wrote last", async () => {
    const w = await make("ho_so");
    const { A, listing, real } = await setAside(w);
    await says(w, "cu", "Tôi mới là chủ");
    const opened = { talks: [{ contactId: A, conversationId: real }] };
    for (const query of [`?contact=${A}`, `?listing=${listing}`])
      expect(
        (await knock(w, "LA", "talks", { query })).body,
        `the record opened on somebody set aside, ${query.slice(0, 8)}`,
      ).toEqual(opened);
    expect(
      (await as(w, "LA", (c) => readZaloPeople(c)))!.talks,
      "the page of contacts opened on somebody set aside",
    ).toEqual({ [A]: real });
  });

  it("one of two who gave the owner's number is set aside: their words are nobody's answer", async () => {
    const w = await make("tu_khai");
    const { A, listing } = await owner(w, Q);
    await find(w, A, Q, null);
    const real = await stranger(w, "x");
    const other = await stranger(w, "la");
    for (const talk of [real, other]) expect(await claim(w, "TL", talk, Q)).toBe("saved");
    expect(await confirm(w, "TL", real, (await card(w, "TL", real)).number)).toEqual({
      confirmed: true,
    });
    await poll(w);
    const entry = await ask(w, listing, A);
    expect(await askedIn(w, entry)).toBe(real);
    await says(w, "la", "Bán rồi em ơi");
    expect(
      await markOf(w, listing),
      "words of somebody set aside told as the owner's",
    ).toMatchObject({ kind: "waiting" });
    expect((await open(w, listing, A)).talk.conversationId).toBe(real);
    await says(w, "x", "Còn em nhé");
    expect(await markOf(w, listing)).toMatchObject({
      kind: "replied",
      reply: { text: "Còn em nhé" },
    });
  });
});

describe("vua gop", () => {
  it.each([
    ["the other side owns no unit", false],
    ["both sides own a unit", true],
  ])("an answer stays an answer after a merge: %s", async (_name, both) => {
    const w = await make(both ? "gop_hai" : "gop_mot");
    const { A, listing } = await owner(w, Q);
    const B = await contact(w, [P]);
    if (both) {
      await unit(w, "LA", B);
      await ownSide(w);
    }
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await find(w, B, P, "b");
    await says(w, "b", "Chào em");
    await poll(w);
    const asked = await askedIn(w, await ask(w, listing, A));
    await mergeContacts(w, B, A);
    const why = async (talk: string) => (await lock(w, "LA", talk))?.why;
    expect(await why((await conversationOf(w, "b")).id as string)).toBe("merged-other");
    expect(await why(asked), "the scene: who was asked").toBe(both ? "merged-other" : undefined);
    await says(w, "b", "Nhà này bán rồi");
    expect(await markOf(w, listing), "words of the merged side told as the owner's").toMatchObject({
      kind: "waiting",
    });
    await says(w, "x", "Còn em nhé");
    expect(await markOf(w, listing), "an answer hidden by a merge").toMatchObject({
      kind: "replied",
      reply: { text: "Còn em nhé" },
    });
  });
});

describe("goi phan biet hai nguoi, roi san doi tai khoan", () => {
  it("whoever is in doubt answers nothing and is opened last, though they wrote last", async () => {
    const w = await make("ngo");
    const { A, listing } = await owner(w, Q);
    const named = await stranger(w, "x");
    // Whoever is not the owner gave a number that was typed only after they wrote, so no call can be made to it.
    await stranger(w, "y");
    await phones(w, A, [Q, P]);
    await find(w, A, P, "y");
    await find(w, A, Q, "x");
    expect(await confirm(w, "TL", named, (await card(w, "TL", named)).number)).toEqual({
      confirmed: true,
    });
    await disconnect(w);
    await connect(w, HASH_2);
    await find(w, A, Q, "x2");
    await says(w, "x2", "Tài khoản mới à em", HASH_2);
    await find(w, A, P, "y2");
    await says(w, "y2", "Chào sàn mới", HASH_2);
    const [known, other] = [
      (await conversationOf(w, "x2")).id as string,
      (await conversationOf(w, "y2")).id as string,
    ];
    expect((await lock(w, "LA", known))?.why, "the scene: the owner is locked").toBeUndefined();
    const doubt = await lock(w, "LA", other);
    expect(doubt).toMatchObject({ why: "once-set-aside" });
    expect(doubt, "in doubt is not set aside").not.toHaveProperty("aside");
    await poll(w);
    expect(await askedIn(w, await ask(w, listing, A)), "the scene: whom was asked").toBe(known);
    await says(w, "y2", "Bán rồi em ơi", HASH_2);
    expect
      .soft(await markOf(w, listing), "words of somebody in doubt told as the owner's")
      .toMatchObject({ kind: "waiting" });
    expect
      .soft(
        (await open(w, listing, A)).talk.conversationId,
        "the drawer opened on somebody in doubt",
      )
      .toBe(known);
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on somebody in doubt",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: known }] });
  });
});

describe("nguoi bi gat ra, roi so hay tai khoan doi", () => {
  it.each([
    [
      "the owner's number is corrected",
      "so",
      (w: World, A: string) => phones(w, A, ["0900000009"]),
    ],
    [
      "the brokerage changes its account",
      "tai_khoan",
      async (w: World) => {
        await disconnect(w);
        await connect(w, HASH_2);
      },
    ],
  ])("%s: whoever was set aside stays set aside", async (_, name, change) => {
    const w = await make(`doi_${name}`);
    const { A, listing, real } = await setAside(w);
    expect(await askedIn(w, await ask(w, listing, A))).toBe(real);
    await says(w, "cu", "Bán rồi em ơi");
    expect(await markOf(w, listing), "the scene: hidden before the change").toMatchObject({
      kind: "waiting",
    });

    await change(w, A);
    await poll(w);
    expect
      .soft(await markOf(w, listing), "words of somebody set aside told as the owner's")
      .toMatchObject({ kind: "waiting" });
    expect
      .soft(
        (await open(w, listing, A)).talk.conversationId,
        "the drawer opened on somebody set aside",
      )
      .toBe(real);
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on somebody set aside",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: real }] });
  });
});

describe("chu nha that da duoc goi xac nhan, roi gop", () => {
  it("their answer stays an answer, and the record still opens on them", async () => {
    const w = await make("that_roi_gop");
    const { A, listing, real } = await setAside(w);
    const B = await contact(w, [P]);
    expect(await askedIn(w, await ask(w, listing, A))).toBe(real);
    await says(w, "x", "Còn em nhé");
    await says(w, "cu", "Tôi mới là chủ");
    expect(await markOf(w, listing), "the scene").toMatchObject({
      kind: "replied",
      reply: { text: "Còn em nhé" },
    });

    await mergeContacts(w, B, A);
    expect
      .soft(await markOf(w, listing), "an answer hidden by a merge")
      .toMatchObject({ kind: "replied", reply: { text: "Còn em nhé" } });
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on somebody set aside",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: real }] });
  });
});
