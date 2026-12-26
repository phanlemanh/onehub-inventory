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
  ABLE,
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
  invite,
  look,
  mergeContacts,
  message,
  one,
  phones,
  poll,
  saw,
  send,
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

  it("the lock says both: not to be invited, and not the owner's words; of the owner it says neither", async () => {
    const w = await make("hai_dau");
    const { real, old } = await setAside(w);
    const both = { aside: true, unsure: "other-confirmed" };
    expect(await lock(w, "LA", old)).toMatchObject({ why: "other-confirmed", ...both });
    expect(await lock(w, "LA", real)).toBeNull();
    // The reason speaks of the account from now on; both marks still speak of the person.
    await disconnect(w);
    await connect(w, HASH_2);
    expect(await lock(w, "LA", old)).toMatchObject({ why: "old-account", ...both });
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
    expect(doubt).toMatchObject({ unsure: "once-set-aside" });
    await poll(w);
    expect(
      (await open(w, listing, A)).talk.conversationId,
      "the drawer opened on somebody in doubt",
    ).toBe(known);
    expect(await askedIn(w, await ask(w, listing, A)), "the scene: whom was asked").toBe(known);
    await says(w, "y2", "Bán rồi em ơi", HASH_2);
    expect
      .soft(await markOf(w, listing), "words of somebody in doubt told as the owner's")
      .toMatchObject({ kind: "waiting" });
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on somebody in doubt",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: known }] });
    await phones(w, A, ["0900000009"]);
    expect
      .soft(await markOf(w, listing), "words of somebody in doubt told as the owner's")
      .toMatchObject({ kind: "waiting" });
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
    expect(
      await markOf(w, listing),
      "words of somebody set aside told as the owner's",
    ).toMatchObject({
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

describe("con ngo ma chua ai goi", () => {
  it.each([
    ["a number is taken off", "so", (w: World, A: string) => phones(w, A, ["0900000009"])],
    [
      "then the brokerage has another account",
      "tk",
      async (w: World) => {
        await disconnect(w);
        await connect(w, HASH_2);
      },
    ],
  ])(
    "%s: the merged side still answers nothing, and whoever was asked still does",
    async (_, name, change) => {
      const w = await make(`gop_doi_${name}`);
      const { A, listing } = await owner(w, Q);
      const B = await contact(w, [P]);
      await age(w, DAY);
      await find(w, A, Q, "x");
      await says(w, "x", "Chào sàn");
      await find(w, B, P, "b");
      await says(w, "b", "Chào em");
      await poll(w);
      const asked = await askedIn(w, await ask(w, listing, A));
      await mergeContacts(w, B, A);
      await says(w, "b", "Nhà này bán rồi");
      expect(await markOf(w, listing), "the scene: hidden before the change").toMatchObject({
        kind: "waiting",
      });

      await change(w, A);
      await poll(w);
      expect
        .soft(await markOf(w, listing), "words of the merged side told as the owner's")
        .toMatchObject({ kind: "waiting" });
      expect
        .soft(
          (await open(w, listing, A)).talk.conversationId,
          "the drawer opened on the merged side",
        )
        .toBe(asked);
      expect
        .soft(
          (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
          "the record opened on the merged side",
        )
        .toEqual({ talks: [{ contactId: A, conversationId: asked }] });
      // A message to the former account comes no more.
      if (name === "tk") return;
      await says(w, "x", "Còn em nhé");
      expect
        .soft(await markOf(w, listing), "an answer hidden by a change of the number")
        .toMatchObject({ kind: "replied", reply: { text: "Còn em nhé" } });
    },
  );

  it("a wrong number is corrected: whoever was behind it answers nothing, and nothing opens on them", async () => {
    const w = await make("so_nham");
    const A = await contact(w, [Q, P]);
    const listing = await unit(w, "LA", A);
    await ownSide(w);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await poll(w);
    const asked = await askedIn(w, await ask(w, listing, A));
    await find(w, A, P, "b");
    await says(w, "b", "Ai đấy");
    await phones(w, A, [Q]);
    await says(w, "b", "Nhà này bán rồi");
    const wrong = (await conversationOf(w, "b")).id as string;
    expect(await lock(w, "LA", wrong), "the scene").toMatchObject({ unsure: "number-changed" });
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "waiting" });
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on a wrong number",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: asked }] });
    expect
      .soft((await open(w, listing, A)).talk.conversationId, "the drawer opened on a wrong number")
      .toBe(asked);
  });

  it("the number was wrong and the owner is asked again: the words of whoever was asked first answer no more", async () => {
    const w = await make("nham_hoi_lai");
    const { A, listing } = await owner(w, Q);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await poll(w);
    const first = await askedIn(w, await ask(w, listing, A));
    await says(w, "x", "Nhầm số rồi em");
    await phones(w, A, [P]);
    await find(w, A, P, "u");
    await says(w, "u", "Chào em");
    await poll(w);
    const again = await askedIn(w, await ask(w, listing, A));
    expect(again, "the scene: the second question went to somebody else").not.toBe(first);
    expect(await lock(w, "LA", first), "the scene").toMatchObject({ unsure: "number-changed" });
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "replied", reply: { text: "Chào em" } });
    await says(w, "x", "Nhà này bán rồi");
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "replied", reply: { text: "Chào em" } });
    await says(w, "u", "Còn em nhé");
    await says(w, "x", "Đừng nhắn nữa");
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "replied", reply: { text: "Còn em nhé" } });
  });

  it("the number was wrong and the owner is found: their words come before those of whoever was asked, asked again or not", async () => {
    const w = await make("nham_tim_ra");
    const { A, listing } = await owner(w, Q);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await poll(w);
    await ask(w, listing, A);
    await phones(w, A, [P]);
    await says(w, "x", "Nhầm số rồi em");
    expect
      .soft(await markOf(w, listing), "whoever was asked, and nobody else is known: not told")
      .toMatchObject({ kind: "replied", reply: { text: "Nhầm số rồi em" } });
    await find(w, A, P, "u");
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "waiting" });
    await says(w, "u", "Còn em nhé");
    await says(w, "x", "Đừng nhắn nữa");
    expect
      .soft(await markOf(w, listing), "words of a wrong number told as the owner's")
      .toMatchObject({ kind: "replied", reply: { text: "Còn em nhé" } });
  });

  it("who is certain on the former account, and who is in doubt since a merge was undone: the record opens the first", async () => {
    const w = await make("tach_ra");
    const { A } = await owner(w, Q);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await age(w, DAY);
    await disconnect(w);
    await connect(w, HASH_2);
    await find(w, A, Q, "x2");
    await says(w, "x2", "Chào em", HASH_2);
    const [x, x2] = [await conversationOf(w, "x"), await conversationOf(w, "x2")];
    // As the database writes it when one of two merged contacts is taken away, and the number was typed later.
    await w.db.owner.query("update conversations set left_merge_at = '2020-01-01' where id = $1", [
      x2.id,
    ]);
    expect(await lock(w, "LA", x2.id as string), "the scene").toMatchObject({ why: "merged-late" });
    expect(
      (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
      "the record opened on somebody in doubt",
    ).toEqual({ talks: [{ contactId: A, conversationId: x.id }] });
  });

  it("the wrong number on one account and the owner on the other: the record and the page of contacts open the owner", async () => {
    const w = await make("nham_hai_tk");
    const A = await contact(w, [Q, P]);
    const listing = await unit(w, "LA", A);
    await ownSide(w);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await disconnect(w);
    await connect(w, HASH_2);
    await find(w, A, P, "b");
    await says(w, "b", "Ai đấy", HASH_2);
    await phones(w, A, [Q]);
    await says(w, "b", "Nhà này bán rồi", HASH_2);
    const [x, b] = [await conversationOf(w, "x"), await conversationOf(w, "b")];
    expect(await lock(w, "LA", b.id as string), "the scene").toMatchObject({
      unsure: "number-changed",
    });
    await poll(w);
    expect.soft((await open(w, listing, A)).talk.conversationId, "the drawer").toBe(x.id);
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on a wrong number",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: x.id }] });
    expect(
      (await as(w, "LA", (c) => readZaloPeople(c)))!.talks![A],
      "the page of contacts opened on a wrong number",
    ).toBe(x.id);
  });

  it("merged after the brokerage changed its account: the record and the drawer stay with the owner", async () => {
    const w = await make("doi_roi_gop");
    const { A, listing } = await owner(w, Q);
    const B = await contact(w, [P]);
    await age(w, DAY);
    await find(w, A, Q, "x");
    await says(w, "x", "Chào sàn");
    await poll(w);
    const asked = await askedIn(w, await ask(w, listing, A));
    await disconnect(w);
    await connect(w, HASH_2);
    await find(w, B, P, "b");
    await says(w, "b", "Chào em", HASH_2);
    await mergeContacts(w, B, A);
    await says(w, "b", "Nhà này bán rồi", HASH_2);
    await poll(w);
    expect
      .soft(await markOf(w, listing), "words of the merged side told as the owner's")
      .toMatchObject({ kind: "waiting" });
    expect
      .soft(
        (await knock(w, "LA", "talks", { query: `?contact=${A}` })).body,
        "the record opened on the merged side",
      )
      .toEqual({ talks: [{ contactId: A, conversationId: asked }] });
    expect
      .soft((await open(w, listing, A)).talk.conversationId, "the drawer opened on the merged side")
      .toBe(asked);
  });
});

describe("moi ket ban va gui tin", () => {
  const doors = async (w: World, id: string) => ({
    send: (await send(w, "LA", id, "Chào anh")).why ?? "sent",
    invite: (await invite(w, "LA", id)).why ?? "invited",
  });
  /** Whom the block of a person offers to invite. */
  const offered = async (w: World, contactId: string) => {
    const people = await as(w, "LA", (c) => readZaloPeople(c));
    const known = people?.relations?.[contactId];
    return known?.known === "person" ? known.conversationId : known?.known;
  };
  /** As the block of a person looks up: what the network says of whoever it shows is kept. */
  const shows = async (w: World, contactId: string, phone: string, user: string) => {
    await poll(w, ABLE);
    await look(w, "LA", contactId, phone, saw(user, "none"));
  };
  const SHUT = { send: "locked", invite: "locked" };

  it("neither goes to whoever a call set aside, though the owner's number shows them again", async () => {
    const w = await make("tim_lai");
    const { A, real, old } = await setAside(w);
    expect.soft(await doors(w, old), "reached somebody set aside").toEqual(SHUT);
    await shows(w, A, Q, "x");
    await age(w, DAY);
    await shows(w, A, Q, "cu");
    expect.soft(await doors(w, old), "reached somebody set aside").toEqual(SHUT);
    expect.soft(await offered(w, A), "offers to invite somebody set aside").toBe(real);
    expect.soft((await doors(w, real)).invite, "the owner cannot be invited").toBe("invited");
  });

  it("nor when the number shows somebody who stands at another contact by now", async () => {
    const w = await make("nguoi_khac");
    const { A, real, old } = await setAside(w);
    const other = await contact(w, [P]);
    await find(w, other, P, "u9");
    await find(w, A, Q, "u9");
    expect(
      (await conversationOf(w, "u9")).contact_id,
      "the scene: they left their own contact",
    ).toBe(other);
    expect.soft(await doors(w, old), "reached somebody set aside").toEqual(SHUT);
    expect.soft(await offered(w, A), "offers to invite somebody set aside").toBe(real);
  });
});
