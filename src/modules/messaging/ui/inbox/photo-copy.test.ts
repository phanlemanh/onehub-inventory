// Row ZL-7: every sentence about a photo, held against the state table the owner approved (design.md, part 3).
import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { LABELS } from "@/generated/labels";
import { PHOTO_LIMITS } from "@/modules/listings";

import type { AddProblem, PhotoProblem } from "./photo-doors";
import { PHOTO_WORDS, problemSentence } from "./photo-copy";

const table = readFileSync("_acceptance/the-can-va-anh-chu-gui/design.md", "utf8")
  .split("<!-- <<<UX-STATE-TABLE -->")[1]!
  .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
const inTable = (sentence: string) => expect(table).toContain(sentence);
const UNIT = "S1.01-0905";
const W = PHOTO_WORDS;

it("word for word as approved", () => {
  for (const sentence of [
    `«${W.addAll(3, UNIT)}»`,
    `«${W.addAll(3, null)}»`,
    `«${W.addThis(UNIT)}»`,
    `«${W.adding(2, 3)}»`,
    `«${W.allIn}${UNIT}»`,
    `«${W.someIn(2, 3)}${UNIT}»`,
    `«${W.elsewhere}»`,
    `«${W.added(3, UNIT)}»`,
    `«${W.notMine}»`,
    `«${W.partly(2, 3)}»`,
    `«${W.again}»`,
    `«${W.full}»`,
  ])
    inTable(sentence);
  expect(PHOTO_LIMITS.maxPrivate).toBe(20);
});
// A problem added to the type and not here does not compile.
const PROBLEMS: Record<PhotoProblem, true> = {
  gone: true,
  failed: true,
  bad: true,
  "too-large": true,
};
it.each(Object.keys(PROBLEMS) as PhotoProblem[])("a photo that is %s", (why) =>
  inTable(`«${problemSentence(why)}»`),
);
it("an answer that was lost: never that the photo is not in (beside the table; the owner reads these on the card)", () => {
  const unsure: AddProblem = "unsure";
  expect(problemSentence(unsure)).toBe("Chưa rõ ảnh đã vào chưa.");
  expect(W.notMineUnsure).toBe("Bạn không còn giữ căn này. Chưa rõ ảnh đã vào chưa.");
});
it("one photo is «this one», and a unit without a code is still said", () => {
  expect(W.addAll(1, UNIT)).toBe(W.addThis(UNIT));
  expect(W.addAll(1, null)).toBe(`${LABELS.AddPhotos.pref} này vào căn…`);
  expect(W.addAll(2, "")).toBe("Thêm 2 ảnh vào căn chưa có mã");
});
it("a picture is named by its place and its hour, never by what it shows", () => {
  expect(W.name(0, 3, "2026-12-25T01:10:00.000Z")).toBe("Ảnh 1/3 chủ nhà gửi lúc 08:10");
});
