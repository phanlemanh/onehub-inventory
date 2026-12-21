// nap-tep-co-khong-giu-chu: a cell of an own yes-or-no field gives its yes or no to the field and keeps every other word,
// in the listing's note or in a question about the whole cell (contract AC-1 to AC-6). Written before the code.
import { describe, expect, it } from "vitest";

import {
  NO_WORDS,
  readYesNo,
  readYesNoPart,
  readYesNoWhole,
  YES_WORDS,
} from "@/modules/imports/guess";

describe("readYesNoPart", () => {
  it.each([
    { raw: "có", field: "Có sổ", value: true, read: "có", rest: "" },
    { raw: "k", field: "Có sổ", value: false, read: "k", rest: "" },
    { raw: "có ảnh", field: "Có ảnh", value: true, read: "có ảnh", rest: "" },
    { raw: "chưa có ảnh", field: "Có ảnh", value: false, read: "chưa có ảnh", rest: "" },
    { raw: "CÓ SỔ", field: "Có sổ", value: true, read: "CÓ SỔ", rest: "" },
    { raw: "có.", field: "Có sổ", value: true, read: "có.", rest: "" },
    { raw: "có 2 ảnh", field: "Có ảnh", value: true, read: "có", rest: "2 ảnh" },
    { raw: "có ảnh đẹp", field: "Có ảnh", value: true, read: "có", rest: "ảnh đẹp" },
    {
      raw: "Có, chủ k nghe máy",
      field: "Có sổ",
      value: true,
      read: "Có",
      rest: ", chủ k nghe máy",
    },
    { raw: "  rồi đấy ", field: "Có sổ", value: true, read: "rồi", rest: "đấy" },
  ])("$raw in field «$field» → $value, read «$read», rest «$rest»", ({ raw, field, ...want }) => {
    expect(readYesNoPart(raw, field)).toEqual(want);
  });

  it.each([
    ["chủ nói có", "Có sổ"],
    ["", "Có sổ"],
    [", có", "Có sổ"],
  ])("«%s» does not start with a yes or no word: null", (raw, field) => {
    expect(readYesNoPart(raw, field)).toBeNull();
  });
});

describe("readYesNoWhole", () => {
  it.each([
    ["có ảnh", "Có ảnh", true],
    ["chưa có ảnh", "Có ảnh", false],
    ["có 2 ảnh", "Có ảnh", null],
    ["Có, 0900 000 001", "Có sổ", null],
    ["Có, chủ k nghe máy", "Có sổ", null],
    ["chủ nói có", "Có sổ", null],
  ])("«%s» in field «%s» → %s", (raw, field, want) => {
    expect(readYesNoWhole(raw, field)).toBe(want);
  });

  it("reads every single yes or no word as readYesNo does", () => {
    const words = [...YES_WORDS, ...NO_WORDS];
    expect(words.length).toBeGreaterThan(10);
    for (const word of words) expect(readYesNoWhole(word, "X"), word).toBe(readYesNo(word));
  });
});
