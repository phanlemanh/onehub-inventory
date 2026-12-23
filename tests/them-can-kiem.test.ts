// Row 12 (them-can), E10 (AC-7): the draft's own checks, on the rule the draft itself runs
// (src/modules/listings/ui/record-parts/draft-rules.ts). The table is written before the code: nine cases, each a value
// typed in one input and what the draft says — valid, or the problem's code and its sentence under that input. The
// price sentence is row 4's, imported from its copy file, never typed again here.
import { describe, expect, it } from "vitest";

import { CELL_EDIT_COPY } from "../src/modules/listings/ui/cell-edit-copy";
import {
  checkDraft,
  DRAFT_TEXT_LIMIT,
  offlineRefusal,
  type DraftProblem,
} from "../src/modules/listings/ui/record-parts/draft-rules";

const CODE = "S1.05-1260";
const LONG = "x".repeat(81);

interface Case {
  name: string;
  typed: { code?: string; buildingText?: string; unitText?: string; price?: string };
  expected:
    | { valid: true; code: string; listPrice?: string }
    | { valid: false; problem: DraftProblem; message: string };
}

/** Written before the code (evals.yaml, E10). */
const CASES: readonly Case[] = [
  {
    name: "empty code",
    typed: { code: "   " },
    expected: { valid: false, problem: "code-empty", message: "Gõ hoặc chọn căn." },
  },
  {
    name: "code of 81 characters",
    typed: { code: LONG },
    expected: { valid: false, problem: "code-too-long", message: "Dài quá 80 ký tự." },
  },
  {
    name: "tower of 81 characters",
    typed: { buildingText: LONG },
    expected: { valid: false, problem: "building-too-long", message: "Dài quá 80 ký tự." },
  },
  {
    name: "unit of 81 characters",
    typed: { unitText: LONG },
    expected: { valid: false, problem: "unit-too-long", message: "Dài quá 80 ký tự." },
  },
  {
    name: "price 'abc'",
    typed: { price: "abc" },
    expected: {
      valid: false,
      problem: "price-unread",
      message: CELL_EDIT_COPY.notUnderstood("abc"),
    },
  },
  {
    name: "price '4ty65'",
    typed: { price: "4ty65" },
    expected: { valid: true, code: CODE, listPrice: "4ty65" },
  },
  {
    name: "price '950tr'",
    typed: { price: "950tr" },
    expected: { valid: true, code: CODE, listPrice: "950tr" },
  },
  { name: "empty price (optional)", typed: { price: "" }, expected: { valid: true, code: CODE } },
  {
    name: "code with spaces at both ends",
    typed: { code: `  ${CODE}  ` },
    expected: { valid: true, code: CODE },
  },
];

const CASE_COUNT = 9;

const run = (typed: Case["typed"]) =>
  checkDraft({ code: CODE, buildingText: "", unitText: "", price: "", ...typed });

describe("them-can-kiem · E10 · the draft's checks (AC-7)", () => {
  it("the table holds the nine cases written before the code", () => {
    expect(CASES).toHaveLength(CASE_COUNT);
    expect(DRAFT_TEXT_LIMIT).toBe(80);
  });

  it.each(CASES)("$name", ({ typed, expected }) => {
    const result = run(typed);
    if (expected.valid) {
      expect(result).toEqual({
        ok: true,
        value: {
          code: expected.code,
          ...(expected.listPrice ? { listPrice: expected.listPrice } : {}),
        },
      });
      return;
    }
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.problems).toHaveLength(1);
    expect(result.problems[0]).toMatchObject({
      problem: expected.problem,
      message: expected.message,
    });
  });

  it("80 characters pass where 81 fail, for the code, the tower and the unit", () => {
    const fits = "x".repeat(80);
    expect(run({ code: fits, buildingText: fits, unitText: fits }).ok).toBe(true);
  });

  it("offline: nothing is sent and the line says the network is needed; online: no line", () => {
    expect(offlineRefusal(false)).toBe("Cần mạng để thêm căn");
    expect(offlineRefusal(true)).toBeNull();
  });
});
