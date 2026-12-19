// Row NT-K2 (nap-tep-ai-siet-bai-canh): each tightened check of what the column guess sends to Claude, run on a broken
// subject. A check counts only when breaking exactly what it guards turns it red with the pinned message. The real runs
// live in the suites they tighten; the subject here is passed in, the rule's source is never touched.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { redactCell, VIET_SURNAMES } from "@/modules/imports/redact";

import { surnameCases, surnameLeaks, surnameListMismatch } from "./support/siet-bai";

/** Cases of the surname matrix, pinned from the first run: a matrix that shrinks fails here. */
const SURNAME_CASES = 5232;

describe("AC-1 break trials", () => {
  it("counts the surname matrix", () => {
    const cases = surnameCases().length;
    console.info(`[E1] ${cases} ca`);
    expect(cases).toBe(SURNAME_CASES);
  });
  it("names the surname a rule without it misses", () =>
    expect(surnameListMismatch(VIET_SURNAMES.filter((s) => s !== "Phạm"))).toEqual([
      "surname missing from the rule: Phạm",
    ]));
  it("names a surname the rule holds and the test list does not", () =>
    expect(surnameListMismatch([...VIET_SURNAMES, "Đinh"])).toEqual([
      "surname not in the test list: Đinh",
    ]));
  it("names a word of the name a mask leaves beside its mark", () =>
    expect(surnameLeaks((s) => redactCell(s).replace("[Tên]", "[Tên] Mẫu"))[0]).toMatch(
      /^original word survived: mẫu/,
    ));
  it("names a surname the mask does not read at all", () =>
    expect(surnameLeaks((s) => s)[0]).toBe("not masked: Nguyễn (title) «Nguyễn Mẫu»"));
});
