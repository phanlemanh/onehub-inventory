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
  as,
  bring,
  contact,
  conversationOf,
  inbox,
  mergeContacts,
  message,
  one,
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
const says = async (w: World, user: string, text: string) => bring(w, await message(w, user, text));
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
