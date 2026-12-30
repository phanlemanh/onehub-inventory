#!/usr/bin/env node
// 48 stories of a buyer, each with the answer written down, run through the pure lock rule of ZL-3. This row has no lock
// of its own (Hỏi-7): when ZL-3 changes its rule, a story here turns red and khop-zl3.md is read again. No database.
// Exit 0: every story gives its answer. Exit 1: one does not, a story cannot happen, or the rule of ZL-3 is not in the tree.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const type = (c, n) => ["type", c, n];
const look = (c, n) => ["look", c, n];
const write = (person) => ["write", person];
const merge = (from, into) => ["merge", from, into];
const edit = (c, n, next) => ["edit", c, n, next];
const takeOff = (c, n) => ["takeOff", c, n];
const remove = (c) => ["remove", c];
const account = ["changeAccount", 2];

// Contacts: M the buyer, B another record of a buyer, N and K records made later, U once an owner, A an owner now.
// People on Zalo: X writes, Y is somebody else. A number answers as in ZALO unless the story says otherwise.
export const ZALO = { m1: "X", m2: "Y", b1: "X", a1: "A" };

const found = [type("M", "m1"), look("M", "m1"), write("X")];
const viaB = [type("M", "m1"), type("B", "b1"), write("X"), look("B", "b1")];
const mergedAfter = [...found, type("B", "b2"), merge("B", "M")];
const mergedBefore = [type("M", "m1"), type("B", "b2"), merge("B", "M")];
const firstFromNew = [...mergedBefore, write("X"), type("M", "m9"), look("M", "m9")];
const ownRecord = [type("N", "m9"), look("N", "m9")];
const advised = [...mergedAfter, ...ownRecord, merge("N", "M")];
const yWroteToo = [...found, write("Y")];
const ownRecordY = [type("K", "m2"), look("K", "m2")];
const changedAfterMerge = [...mergedAfter, edit("M", "m1", "m9"), look("M", "m9")];
const twoNumbers = [
  ...[type("M", "m1"), type("M", "m2"), look("M", "m1"), look("M", "m2"), write("X"), write("Y")],
  ...[edit("M", "m1", "m9"), look("M", "m9")],
];
const onceOwner = [type("U", "m2"), ["unit", "U"], ["unitOff", "U"], ...viaB.slice(1), merge("B", "U")];
const deadOld = { m1: null, b2: null, m9: "X" };
const newIsX = { m9: "X", b2: null };

/** `[name, story, open by «lookup» or «stranger», or the reason it is locked, whose conversation (X), other answers of Zalo]`. */
export const CASES = [
  ["found, then writes", found, "lookup"],
  ["writes, then found", [type("M", "m1"), write("X"), look("M", "m1")], "lookup"],
  ["number changed, not looked up again", [...found, edit("M", "m1", "m9")], "number-changed"],
  ["number changed, the new one shows X", [...found, edit("M", "m1", "m9"), look("M", "m9")], "lookup", "X", { m9: "X" }],
  ["checked at B, B merged into M", [...viaB, merge("B", "M")], "lookup", "X", { m1: null }],
  ["checked at B, M merged into B", [...viaB, merge("M", "B")], "lookup", "X", { m1: null }],
  ["the same, the old number of M is Y's", [...viaB, merge("B", "M"), look("M", "m1")], "lookup", "X", { m1: "Y" }],
  ["the second number shows Y, who wrote before", [type("M", "m1"), type("M", "m2"), look("M", "m1"), write("X"), write("Y"), look("M", "m2")], "stranger", "Y"],
  ["the second number shows Y, who writes after", [type("M", "m1"), type("M", "m2"), look("M", "m1"), look("M", "m2"), write("Y")], "lookup", "Y"],
  ["M moves to a Zalo that wrote before", [...yWroteToo, edit("M", "m1", "m2"), look("M", "m2")], "stranger", "Y"],
  ["the brokerage changes its Zalo, M found and writes there", [...found, account, look("M", "m1"), write("X")], "lookup"],
  ["M found, then an owner", [...found, ["unit", "M"]], "lookup"],
  ["checked at B, merged into an owner", [type("A", "a1"), ["unit", "A"], ...viaB.slice(1), merge("B", "A")], "merged"],
  ["once an owner, checked by their own number", [type("U", "m1"), ["unit", "U"], look("U", "m1"), write("X"), ["unitOff", "U"]], "lookup"],
  ["checked at B, merged into one who was an owner", onceOwner, "merged"],
  ["a stranger gives the number of M", [type("M", "m1"), write("X"), ["save", "X", "K", "m1"]], "stranger"],
  ["the same, somebody stands at M already", [type("M", "m1"), look("M", "m1"), write("Y"), write("X"), ["save", "X", "K", "m1"]], "stranger", "X", { m1: "Y" }],

  ["the number of Y typed at M, who is X", [...yWroteToo, type("M", "m2"), look("M", "m2")], "stranger", "Y"],
  ["that number taken off, a record of its own", [...yWroteToo, type("M", "m2"), look("M", "m2"), takeOff("M", "m2"), ...ownRecordY], "lookup", "Y"],
  ["that record merged into M: Y", [...yWroteToo, ...ownRecordY, merge("K", "M")], "lookup", "Y"],
  ["that record merged into M: X", [...yWroteToo, ...ownRecordY, merge("K", "M")], "lookup"],
  ["checked at B, merged, the old number of M is dead", [...viaB, merge("B", "M"), look("M", "m1")], "lookup", "X", { m1: null }],
  ["the same, M was an owner once", [type("U", "m1"), ["unit", "U"], ["unitOff", "U"], ...viaB.slice(1), merge("B", "U"), look("U", "m1")], "merged-nobody", "X", { m1: null }],
  ["the brokerage changes its Zalo, M found, not written yet", [...found, account, look("M", "m1")], "never-wrote"],
  ["merged, then a number changed", changedAfterMerge, "merged", "X", { m9: "X" }],
  ["merged before anyone was found, a number typed after", [type("M", "m1"), type("B", "b2"), write("X"), merge("B", "M"), type("M", "m9"), look("M", "m9")], "merged", "X", deadOld],
  ["merged, a number changed, every number looked up", [...changedAfterMerge, look("M", "b2")], "merged-late", "X", newIsX],

  ["wrote, merged, a number changed and found", changedAfterMerge, "merged", "X", newIsX],
  ["the same, M removed and recorded anew", [...changedAfterMerge, remove("M"), ...ownRecord], "lookup", "X", newIsX],
  ["M merged once, first message from a new number typed at M", firstFromNew, "merged", "X", deadOld],
  ["the same, the number moved to a record of its own", [...firstFromNew, takeOff("M", "m9"), ...ownRecord], "number-changed", "X", deadOld],
  ["the same, M removed and recorded anew", [...firstFromNew, remove("M"), ...ownRecord], "merged-late", "X", deadOld],
  ["the same, then merged into another", [...firstFromNew, remove("M"), ...ownRecord, type("K", "k1"), merge("N", "K")], "merged", "X", deadOld],
  ["the same, the brokerage changes its Zalo", [...firstFromNew, account, look("M", "m9"), write("X")], "merged", "X", deadOld],
  ["never merged, first message from a new number", [type("M", "m1"), write("X"), type("M", "m9"), look("M", "m9")], "lookup", "X", deadOld],
  ["merged once, in the advised order", [...mergedBefore, write("X"), ...ownRecord, merge("N", "M")], "lookup", "X", deadOld],
  ["two numbers X and Y, the one of X changed", twoNumbers, "claimed-other-person", "X", { m9: "X" }],
  ["the same, both looked up again: X", [...twoNumbers, look("M", "m2")], "claimed-other-person", "X", { m9: "X" }],
  ["the same, M removed and recorded anew", [...twoNumbers, remove("M"), ...ownRecord], "lookup", "X", { m9: "X" }],
  ["the same, both looked up again: Y", [...twoNumbers, look("M", "m2")], "lookup", "Y", { m9: "X" }],
  ["merged with one who was an owner, whose number is dead", onceOwner, "merged", "X", { m2: null }],
  ["the same, removed and recorded anew", [...onceOwner, remove("U"), type("N", "b1"), look("N", "b1")], "merged-late", "X", { m2: null }],

  ["merged and answered, a new number in the advised order", advised, "lookup", "X", newIsX],
  ["the same, the old number taken off", [...advised, takeOff("M", "m1")], "number-changed", "X", newIsX],
  ["the same, looked up again", [...advised, takeOff("M", "m1"), look("M", "m9")], "lookup", "X", newIsX],
  ["merged once, found before the first message", [...mergedBefore, type("M", "m9"), look("M", "m9"), write("X")], "lookup", "X", deadOld],
  ["the advised order, the new number is Y's: Y", [...mergedAfter, write("Y"), ...ownRecord, merge("N", "M")], "lookup", "Y", { m9: "Y", b2: null }],
  ["the advised order, the new number is Y's: X", [...mergedAfter, write("Y"), ...ownRecord, merge("N", "M")], "lookup", "X", { m9: "Y", b2: null }],
];

/** What the rule of ZL-3 says of a story; `call`: a team lead could open it by calling, which no buyer's story allows. */
export async function answers(folder) {
  const [{ start, story, connected, convOf }, { ground, why, callable }] = await Promise.all(
    ["viec.mjs", "luat.mjs"].map((file) => import(pathToFileURL(join(folder, file)).href)),
  );
  return CASES.map(([name, steps, , person = "X", zalo = {}]) => {
    try {
      const state = story(connected(start({ ...ZALO, ...zalo })), ...steps);
      const conversation = convOf(state, person);
      const answer = ground(state, conversation) ?? why(state, conversation);
      return { name, answer, call: Boolean(callable(state, conversation)) };
    } catch (error) {
      return { name, answer: `the story cannot happen: ${error.message}`, call: false };
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const folder = join(dirname(fileURLToPath(import.meta.url)), "../../hop-thu-giao-va-quyen/rang/khoa");
  const missing = ["luat.mjs", "viec.mjs"].filter((file) => !existsSync(join(folder, file)));
  if (missing.length) {
    console.error(`the lock rule of ZL-3 is not in this tree: ${missing.join(", ")} of ${folder}`);
    process.exit(1);
  }
  const wrong = (await answers(folder)).flatMap(({ name, answer, call }, i) => [
    ...(answer === CASES[i][2] ? [] : [`${i + 1} ${name}: ${CASES[i][2]} written, ${answer} given`]),
    ...(call ? [`${i + 1} ${name}: a call opens it`] : []),
  ]);
  for (const line of wrong) console.error(line);
  console.log(`khoa-khach: ${CASES.length} stories, ${wrong.length} wrong`);
  process.exit(wrong.length || CASES.length !== 48 ? 1 : 0);
}
