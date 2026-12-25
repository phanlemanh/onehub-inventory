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
  contact,
  disconnect,
  disown,
  eraseContact,
  inbox,
  look,
  lookUp,
  mergeContacts,
  message,
  nameOf,
  phones,
  poll,
  recognise,
  rows,
  saw,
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
  it("a friend merged into the owner: locked in both places with one reason, and nothing goes", async () => {
    const w = await make("gop");
    const { A, B, listing, conversation } = await twoOfOne(w);
    await mergeContacts(w, B, A);
    await poll(w, ABLE);
    const { talk: shown } = await open(w, listing);
    expect(shown, "merged friend mark opened the composer").toMatchObject({
      ...{ conversationId: conversation, block: "locked" },
      lock: { why: "merged", find: "mine" },
    });
    const there = await inTheInbox(w, conversation);
    expect([there.block, there.lock]).toEqual([shown.block, shown.lock]);
    const before = await written(w);
    expect((await press(w, "LA", listing, A)).body).toMatchObject({ why: "locked" });
    expect(await written(w)).toEqual(before);
  });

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
    expect((await press(w, "LA", listing, A)).body).toMatchObject({ why: "never-wrote" });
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
    for (const who of ["TL", "CA", "X"] as const) {
      const { entries } = await inTheInbox(w, conversation, who);
      const line = entries.find((e) => e.id === entryId) as Extract<EntryView, { kind: "out" }>;
      expect(line.ask, `${who} reads which unit it was about`).toMatchObject({ holder });
      const { status, body } = await knock(w, who, "tasks");
      const { tasks, keeps } = body as TasksView;
      expect([status, tasks], "next task shown to a non-holder").toEqual([200, {}]);
      expect(keeps, `${who}: a filter with nothing in it`).toBe(false);
      expect(
        (await press(w, who, listing, A)).status,
        `reader can send from today: ${who}`,
      ).not.toBe(200);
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
    const text = JSON.stringify(said).replaceAll(/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/g, "");
    expect(text).toContain("[Tên] Chủ");
    expect(text, "full phone in the page").not.toMatch(/\d{9}/);
  });

  it("no channel, or no owner with a number: no row has the button", async () => {
    const w = await make("nut");
    const { listing } = await talk(w);
    const gone = await contact(w, [P]);
    const theirs = await unit(w, "LA", gone);
    const list = async () => (await knock(w, "LA", "list")).body as AsksView;
    expect((await list()).reach.sort()).toEqual([listing, theirs].sort());
    await eraseContact(w, gone);
    expect((await list()).reach, "message button without a number").toEqual([listing]);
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
