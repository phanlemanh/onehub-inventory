// Roadmap row 12 (them-can), AC-11 / E17: «Có phải căn này?». A typed code that finds no unit offers the units one
// keystroke away — one character added, removed or replaced, or two neighbours swapped — at most five; two keystrokes
// away offers nothing. The table is written before the rule runs: for each code, its one-keystroke variants must offer
// it, its two-keystroke variants must not.
import { describe, expect, it } from "vitest";

import { NEAR_LIMIT, foldCode, nearCodes, oneKeystrokeApart } from "@/modules/catalog";

/** Codes the rule searches: three catalog codes of the sample and one pending unit of a company. */
const CANDIDATES = [
  { key: "unt_a", code: "S1.05-1206" },
  { key: "unt_b", code: "E1-1206" },
  { key: "unt_c", code: "C1-1708" },
  { key: "pdu_1", code: "ZZ-12.08" },
];

/** Hằng GAN_DUNG: the variants of each code, by kind, written by hand. */
const GAN_DUNG: Record<string, { one: Record<string, string>; two: string[] }> = {
  "S1.05-1206": {
    one: { them: "S1.05-12066", bot: "S1.05-126", thay: "S1.05-1207", doi_cho: "S1.05-1260" },
    two: ["S1.05-1277", "S1.05-2160"],
  },
  "E1-1206": {
    one: { them: "E11-1206", bot: "E-1206", thay: "F1-1206", doi_cho: "1E-1206" },
    two: ["F1-1207", "E1-6012"],
  },
  "C1-1708": {
    one: { them: "C1-17088", bot: "C1-178", thay: "C1-1709", doi_cho: "C1-7108" },
    two: ["C2-1709", "C1-8017"],
  },
  "ZZ-12.08": {
    one: { them: "ZZ-12.088", bot: "ZZ-12.0", thay: "ZZ-12.09", doi_cho: "ZZ-21.08" },
    two: ["ZY-12.09", "ZZ-80.21"],
  },
};

const codes = (typed: string) => nearCodes(typed, CANDIDATES).map((c) => c.code);

describe("them-can · mã gần đúng (AC-11)", () => {
  it("folds case and the separators people type differently", () => {
    expect(foldCode(" s1.05-1206 ")).toBe("S1051206");
    expect(foldCode("zz_12/08")).toBe("ZZ1208");
  });

  for (const [code, v] of Object.entries(GAN_DUNG)) {
    for (const [kind, typed] of Object.entries(v.one)) {
      it(`${code}: ${kind} «${typed}» offers it`, () => {
        expect(codes(typed)).toContain(code);
      });
    }
    for (const typed of v.two) {
      it(`${code}: two keystrokes «${typed}» does not offer it`, () => {
        expect(codes(typed), "near match beyond one edit").not.toContain(code);
      });
    }
  }

  it("the same code is not near itself, and an empty code offers nothing", () => {
    expect(oneKeystrokeApart("S1051206", "S1051206")).toBe(false);
    expect(codes("   ")).toEqual([]);
  });

  it(`offers at most ${NEAR_LIMIT}`, () => {
    const many = Array.from({ length: 9 }, (_, i) => ({ key: `u${i}`, code: `A-10${i}` }));
    expect(nearCodes("A-109", many)).toHaveLength(NEAR_LIMIT);
  });
});
