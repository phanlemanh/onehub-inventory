// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E2, E7, E8), Task 9: what row ZL-3 locks and reminds of, seen from Today's drawer and from the inbox
// at once. The rules themselves are ZL-3's (giao-gui-sau-tim.db.test.ts); here both places say the same, and a press does what they say.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { AsksView, TasksView } from "@/modules/messaging/ask";
import type { ConversationView, EntryView } from "@/modules/messaging/conversation";

import { dropWorld, type Person, type World } from "./bang-quyen-world";
import { openDoors } from "./giao-cua-world";
import { claim, find, owner, ownSide } from "./giao-goi-world";
import { age, assign, DAY, stranger } from "./giao-world";
import {
  ABLE,
  bring,
  carryOut,
  connect,
  contact,
  disconnect,
  disown,
  eraseContact,
  HASH_2,
  inbox,
  invite,
  look,
  lookUp,
  mergeContacts,
  message,
  nameOf,
  own,
  phones,
  poll,
  recognise,
  rows,
  saw,
  SCENE_PRICE,
  settle,
  talk,
  unit,
} from "./hop-thu-world";
import { ask, knock, open, press, written } from "./nhan-chu-nha-world";

const [Q, P] = ["0900000001", "0900000002"] as const;
const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await inbox(`hoi_khoa_${suffix}`);
  worlds.push(w);
  return w;
}
const inTheInbox = async (w: World, conversation: string, who: Person = "LA") => {
  const { call } = openDoors(w, who, [], { tableAsks: true });
  return (await call("inbox.read", conversation)) as unknown as ConversationView;
};

/** A friend found by P, who has never written, and an owner with the number Q nobody looked up: two contacts for one person. */
async function twoOfOne(w: World) {
  const { A, listing } = await owner(w, Q);
  const B = await contact(w, [P]);
  const theirs = await unit(w, "LA", B);
  await ownSide(w);
  await poll(w, ABLE);
  const conversation = await recognise(w, "LA", B, P, "x");
  await poll(w, ABLE);
  await look(w, "LA", B, P, saw("x", "friend"));
  expect((await open(w, theirs)).talk.block, "a friend before the merge").toBeNull();
  return { A, B, listing, theirs, conversation };
}

describe("vua gop thi khoa", () => {
  it.each([
    ["a friend merged into the owner", "gop", false],
    ["the owner merged into a friend", "gop_nguoc", true],
  ])(
    "%s: locked in both places with one reason, and nothing goes",
    async (_, name, keepsFriend) => {
      const w = await make(name);
      const { A, B, listing, theirs, conversation } = await twoOfOne(w);
      const [kept, gone] = keepsFriend ? [B, A] : [A, B];
      // As the product merges (contacts-http.ts): one leaves, the kept one takes the numbers, then the units.
      await mergeContacts(w, gone, kept);
      await phones(w, kept, keepsFriend ? [P, Q] : [Q, P]);
      await disown(w, gone);
      await own(w, kept, keepsFriend ? listing : theirs);
      await poll(w, ABLE);
      const { talk: shown } = await open(w, listing);
      expect(shown, "merged friend mark opened the composer").toMatchObject({
        ...{ conversationId: conversation, block: "locked" },
        lock: { why: "merged", find: "mine" },
      });
      const there = await inTheInbox(w, conversation);
      expect([there.block, there.lock]).toEqual([shown.block, shown.lock]);
      const before = await written(w);
      expect((await press(w, "LA", listing, kept)).body).toMatchObject({ why: "locked" });
      expect(await written(w)).toEqual(before);
    },
  );

  it("no number of the owner's own is left: the reason says so, nothing to look up and nobody to call", async () => {
    const w = await make("gop_het_so");
    const { A, B, listing, conversation } = await twoOfOne(w);
    // The friend owns nothing by then: their number says nothing of whoever owns the unit.
    await disown(w, B);
    await mergeContacts(w, B, A);
    await phones(w, A, [P]);
    await poll(w, ABLE);
    const { taskId } = await lookUp(w, "LA", P, { contactId: A });
    await carryOut(w, taskId, saw("x", "friend"));
    const { block, lock } = (await open(w, listing)).talk;
    expect([block, lock?.why, lock?.find]).toEqual(["locked", "merged-no-number", undefined]);
    // The call that opens a lock asks the owner about the message they wrote, and there is none.
    const [call] = await rows<{ why: string }>(w, "select why from app.messaging_callable($1)", [
      conversation,
    ]);
    expect(call!.why, "a call about no message").toBe("changed");
    const before = await written(w);
    expect((await press(w, "LA", listing, A)).body).toMatchObject({ why: "locked" });
    expect(await written(w)).toEqual(before);
  });

  it("each owned a unit, and only the friend's number is left: still closed, in both places", async () => {
    const w = await make("gop_hai_chu");
    const { A, B, listing, conversation } = await twoOfOne(w);
    await mergeContacts(w, B, A);
    await phones(w, A, [P]);
    await poll(w, ABLE);
    const { taskId } = await lookUp(w, "LA", P, { contactId: A });
    await carryOut(w, taskId, saw("x", "friend"));
    const { block, lock } = (await open(w, listing)).talk;
    // That number shows the friend again and says nothing of the other owner: a call to them, on a number from elsewhere.
    expect([block, lock?.why, lock?.call]).toEqual(["locked", "merged-late", undefined]);
    const there = await inTheInbox(w, conversation);
    expect([there.block, there.lock?.why]).toEqual(["locked", "merged-late"]);
    const before = await written(w);
    expect((await press(w, "LA", listing, A)).body).toMatchObject({ why: "locked" });
    expect(await written(w)).toEqual(before);
  });

  it("the number the owner had before shows the same friend: the box opens in both places", async () => {
    const w = await make("gop_tim_lai");
    const { A, B, listing, conversation } = await twoOfOne(w);
    await mergeContacts(w, B, A);
    await poll(w, ABLE);
    const { taskId } = await lookUp(w, "LA", Q, { contactId: A });
    await carryOut(w, taskId, saw("x", "friend"));
    expect((await open(w, listing)).talk.block).toBeNull();
    expect((await inTheInbox(w, conversation)).block).toBeNull();
    expect((await press(w, "LA", listing, A)).status).toBe(200);
  });
});

describe("ly do tren man la ly do cua cua", () => {
  it("in every state of an owner, before and after the brokerage changes its account", async () => {
    const w = await make("ly_do");
    const wrote = await talk(w);
    await poll(w, ABLE);
    /** An owner of their own number and person, whom the network says this of. */
    const known = async (n: number, says: "friend" | "none" | "unknown") => {
      const [phone, user] = [`09000000${10 + n}`, `v${n}`];
      const contactId = await contact(w, [phone]);
      const listing = await unit(w, "LA", contactId);
      const conversation = await recognise(w, "LA", contactId, phone, user);
      await look(w, "LA", contactId, phone, saw(user, says));
      return { owner: contactId, listing, conversation };
    };
    const invitedNow = async (n: number, now: "asked" | "friend") => {
      const one = await known(n, "none");
      const { taskId } = await invite(w, "LA", one.conversation);
      await settle(w, taskId, { outcome: "done", kind: "ask-friend", now });
      return one;
    };
    /** One of them writes to the brokerage, whatever the network says of the two. */
    const writes = async <T>(n: number, one: T) => {
      await bring(w, await message(w, `v${n}`, "Căn này còn không?"));
      return one;
    };
    const renumbered = await known(6, "friend");
    await phones(w, renumbered.owner, ["0900000019"]);
    const never = await contact(w, ["0900000020"]);
    const [into, from] = [await known(7, "none"), await known(8, "friend")];
    await mergeContacts(w, from.owner, into.owner);
    await poll(w, ABLE);
    const states = {
      "has written": wrote,
      "has written, no friend": await writes(11, await known(11, "none")),
      "has written, invited": await writes(12, await invitedNow(12, "asked")),
      "a friend": await known(1, "friend"),
      "no friend": await known(2, "none"),
      "nobody knows": await known(3, "unknown"),
      invited: await invitedNow(4, "asked"),
      "a friend by an invitation alone": await invitedNow(5, "friend"),
      // Nobody was found for them, so the press can only name somebody else.
      "never looked up": {
        ...{ owner: never, listing: await unit(w, "LA", never) },
        names: wrote.conversation,
      },
      "another number since": renumbered,
      "just merged": into,
    };
    const seen = async () => {
      const said: Record<string, string | null> = {};
      for (const [what, { owner: to, listing, ...of }] of Object.entries(states)) {
        const { block } = (await open(w, listing, to)).talk;
        const names = "names" in of ? { conversationId: of.names } : {};
        const { status, body } = await press(w, "LA", listing, to, names);
        const door = status === 200 ? null : (body as { why: string }).why;
        expect(door, `drawer and door disagree: ${what}`).toBe(block);
        said[what] = block;
      }
      return said;
    };
    const closed = {
      ...{ "no friend": "never-wrote", "nobody knows": "never-wrote", invited: "never-wrote" },
      ...{ "a friend by an invitation alone": "never-wrote", "never looked up": "never-wrote" },
      ...{ "another number since": "number-changed", "just merged": "locked" },
    };
    const first = await seen();
    const wroteToo = ["has written, no friend", "has written, invited"] as const;
    for (const what of wroteToo)
      expect(first[what], `closed to somebody who wrote: ${what}`).toBeNull();
    const opened = { "has written": null, "a friend": null };
    expect(first).toEqual({
      ...opened,
      ...{ "has written, no friend": null, "has written, invited": null },
      ...closed,
    });
    await connect(w, HASH_2);
    await poll(w, ABLE);
    expect(await seen()).toMatchObject({
      ...{ "has written": "old-account", "a friend": "old-account" },
      ...{ "has written, no friend": "old-account", "has written, invited": "old-account" },
    });
  });

  it("a friend by the answer to an invitation alone: one look opens the box", async () => {
    const w = await make("loi_moi_bao_ban");
    await poll(w, ABLE);
    const contactId = await contact(w, [Q]);
    const listing = await unit(w, "LA", contactId);
    const conversation = await recognise(w, "LA", contactId, Q, "x");
    await look(w, "LA", contactId, Q, saw("x", "none"));
    const { taskId } = await invite(w, "LA", conversation);
    await settle(w, taskId, { outcome: "done", kind: "ask-friend", now: "friend" });
    const { talk: before, zalo } = await open(w, listing);
    expect(before.block).toBe("never-wrote");
    // The drawer draws its button to look by this (tests/nhan-chu-nha-chua-nhan.test.tsx).
    expect(zalo?.relations?.[contactId]).toMatchObject({
      ...{ known: "person", relation: "friend" },
      invitation: { state: "asked", lookedSince: false },
    });
    await look(w, "LA", contactId, Q, saw("x", "friend"));
    expect((await open(w, listing)).talk.block).toBeNull();
    expect((await press(w, "LA", listing, contactId)).status).toBe(200);
  });
});

describe("so vao so sau", () => {
  it("the reminder stands in both places until the brokerage has sent something, from Today or not", async () => {
    const w = await make("nhac");
    const conversation = await stranger(w, "x");
    await age(w, DAY);
    const A = await contact(w, [Q]);
    const listing = await unit(w, "LA", A);
    await find(w, A, Q, "x");
    const reminded = async () => [
      (await open(w, listing)).talk.lateNumber,
      (await inTheInbox(w, conversation)).lateNumber,
    ];
    expect(await reminded(), "Today sent without the reminder").toEqual([true, true]);
    expect((await open(w, listing)).talk.block).toBeNull();
    await ask(w, listing, A);
    expect(await reminded()).toEqual([undefined, undefined]);
  });
});

describe("so ho tu khai", () => {
  it("somebody unknown who says the owner's number is nobody the owner has written as", async () => {
    const w = await make("khai");
    const { A, listing } = await owner(w, Q);
    const conversation = await stranger(w, "x", "chữ của người lạ");
    expect(await claim(w, "TL", conversation, Q)).toBeTruthy();
    await poll(w, ABLE);
    const view = await open(w, listing);
    expect([view.talk.block, view.talk.entries]).toEqual(["never-wrote", []]);
    expect(view.zalo?.relations?.[A]?.known).toBe("never");
    expect(JSON.stringify(view), "words of somebody unknown").not.toContain("người lạ");
    // Not even by name: the stranger's own conversation is not one of the owner's.
    const pressed = await press(w, "LA", listing, A, { conversationId: conversation });
    expect(pressed.body).toMatchObject({ why: "never-wrote" });
  });
});

describe("ai chi doc", () => {
  it("whoever reads the conversation reads the question and its unit, and has nothing of Today", async () => {
    const w = await make("chi_doc");
    const { owner: A, listing, conversation } = await talk(w);
    const entryId = await ask(w, listing, A);
    await assign(w, conversation, "X");
    await bring(w, await message(w, "u1", "Còn em nhé"));
    const holder = await nameOf(w, "LA");
    for (const [who, refusal] of [
      ["TL", [404, undefined]],
      ["CA", [404, undefined]],
      ["X", [409, "unit-moved"]],
    ] as const) {
      const { entries } = await inTheInbox(w, conversation, who);
      const line = entries.find((e) => e.id === entryId) as Extract<EntryView, { kind: "out" }>;
      expect(line.ask, `${who} reads which unit it was about`).toMatchObject({ holder });
      const { status, body } = await knock(w, who, "tasks");
      const { tasks, keeps } = body as TasksView;
      expect([status, tasks], "next task shown to a non-holder").toEqual([200, {}]);
      expect(keeps, `${who}: a filter with nothing in it`).toBe(false);
      const pressed = await press(w, who, listing, A, { conversationId: conversation });
      expect(
        [pressed.status, (pressed.body as { why?: string }).why],
        `reader can send from today: ${who}`,
      ).toEqual(refusal);
    }
  });
});

describe("cai gi khong ra khoi cua", () => {
  it("no door of Today gives a whole number, and each says something", async () => {
    const w = await make("so_day_du");
    const { owner: A, listing } = await talk(w);
    const said = [
      await knock(w, "LA", "list"),
      await knock(w, "LA", "open", { id: listing }),
      await press(w, "LA", listing, A),
      await knock(w, "LA", "tasks"),
      await knock(w, "LA", "talks", { query: `?contact=${A}` }),
    ];
    expect(said.map(({ status }) => status)).toEqual([200, 200, 200, 200, 200]);
    // About three random ids in a hundred have nine digits in a row, as a phone number has.
    const text = JSON.stringify(said)
      .replaceAll(/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/g, "")
      .replaceAll(SCENE_PRICE, "");
    expect(text).toContain("[Tên] Chủ");
    expect(text, "full phone in the page").not.toMatch(/\d{9}/);
  });

  it("the search passes over the scene's price in the field of the price, and nowhere else", () => {
    const left = (said: object) => JSON.stringify(said).replaceAll(SCENE_PRICE, "");
    expect(left({ listPrice: 3000000000, keeper: "me" })).not.toMatch(/\d{9}/);
    for (const said of [
      { unitCode: "3000000000" },
      { phone: 3000000000 },
      { listPrice: "3000000000" },
      { listPrice: 30000000001 },
      { listPrice: 3000000001 },
      { lastListPrice: 3000000000 },
    ])
      expect(left(said), `passed over in ${JSON.stringify(said)}`).toMatch(/\d{9}/);
  });

  it("no channel, or no owner with a number: no row has the button", async () => {
    const w = await make("nut");
    const { listing } = await talk(w);
    const gone = await contact(w, [P]);
    const theirs = await unit(w, "LA", gone);
    const codes = new Map([
      [listing, "SA5 12.08"],
      [theirs, "S2 03.11"],
    ]);
    const list = async () => (await knock(w, "LA", "list")).body as AsksView;
    const reached = async () => (await list()).reach.map((id) => codes.get(id) ?? id).sort();
    expect((await reached()).join()).toBe("S2 03.11,SA5 12.08");
    await eraseContact(w, gone);
    expect((await reached()).join(), "message button without a number").toBe("SA5 12.08");
    await disconnect(w);
    expect(await list(), "message button without a channel").toMatchObject({
      zalo: null,
      reach: [],
    });
  });

  it("a record opens the conversation of its own owner, whoever else has the same name", async () => {
    const w = await make("trung_ten");
    const { owner: A, conversation } = await talk(w);
    const namesake = await contact(w, [P]);
    await unit(w, "LA", namesake);
    const talks = async (of: string) =>
      (await knock(w, "LA", "talks", { query: `?contact=${of}` })).body;
    expect(await talks(A)).toEqual({ talks: [{ contactId: A, conversationId: conversation }] });
    expect(await talks(namesake), "the conversation of a namesake").toEqual({ talks: [] });
  });
});
