// Row NT-B, GH5 (AC-5): a unit code composed from tower, floor and stack columns, accepted only when exactly one form
// of the shared catalog reads back the same three parts on every tried row (the first ten rows with values).
import { describe, expect, it } from "vitest";

import { codeOf, composeUnitCode, TRIED_ROWS } from "./compose";

const AT = { tower: 0, floor: 1, stack: 2 };
const rows = (n: number, make: (k: number) => string[]) =>
  Array.from({ length: n }, (_, k) => make(k));
const gach = (k: number) => [
  `A0${(k % 3) + 1}`,
  String((k % 25) + 2).padStart(2, "0"),
  String((k % 12) + 1).padStart(2, "0"),
];

describe("composeUnitCode (GH5)", () => {
  it("A01 · 12 · 05 composes A01-12-05, read back by the form gach", () => {
    expect(composeUnitCode(rows(20, gach), AT)).toEqual({ joiner: "-", form: "gach" });
    expect(codeOf(["A01", "12", "05"], AT, "-")).toBe("A01-12-05");
  });

  it("a floor written as a bare digit is padded to the form's two digits", () => {
    expect(codeOf(["A01", "7", "05"], AT, "-")).toBe("A01-07-05");
    expect(
      composeUnitCode(
        rows(12, (k) => [`A0${(k % 3) + 1}`, String((k % 8) + 2), "05"]),
        AT,
      ),
    ).toEqual({
      joiner: "-",
      form: "gach",
    });
  });

  it("a tried row that no form reads makes it a question, never a half-composed code", () => {
    const bad = rows(20, gach);
    bad[4] = ["Ngoài dạng", "12", "05"];
    expect(composeUnitCode(bad, AT)).toBeNull();
  });

  it("only the first ten rows with values are tried", () => {
    const r = rows(30, gach);
    r[TRIED_ROWS + 3] = ["Ngoài dạng", "12", "05"];
    expect(composeUnitCode(r, AT)).toEqual({ joiner: "-", form: "gach" });
    const blanks = [["", "", ""], ["", "", ""], ...rows(10, gach)];
    expect(composeUnitCode(blanks, AT)).toEqual({ joiner: "-", form: "gach" });
  });

  it("parts no form reads with either joiner compose nothing", () => {
    expect(
      composeUnitCode(
        rows(12, (k) => [`Block ${k}`, "3", "1"]),
        AT,
      ),
    ).toBeNull();
  });

  it("rows that two forms read back, each a part of the rows, make it a question (S4-r1 t7)", () => {
    const two = [
      { id: "mot", re: /^(A\d)-(\d{2})-(\d{2})$/ },
      { id: "hai", re: /^(B\d)-(\d{2})-(\d{2})$/ },
    ];
    const mixed = rows(12, (k) => [k % 2 ? "B1" : "A1", "12", "05"]);
    expect(composeUnitCode(mixed, AT, two), "two forms composed").toBeNull();
    // Control: the same forms, rows only the first reads.
    expect(
      composeUnitCode(
        rows(12, () => ["A1", "12", "05"]),
        AT,
        two,
      ),
    ).toEqual({ joiner: "-", form: "mot" });
  });

  it("rows that both joiners read back make it a question (S4-r1 t7)", () => {
    const both = [
      { id: "gach-x", re: /^([A-Z]\d)-(\d{2})-(\d{2})$/ },
      { id: "cham-x", re: /^([A-Z]\d)\.(\d{2})\.(\d{2})$/ },
    ];
    expect(
      composeUnitCode(
        rows(12, () => ["A1", "12", "05"]),
        AT,
        both,
      ),
      "two joiners composed",
    ).toBeNull();
    // Control: only the dash form, the same rows compose with a dash.
    expect(
      composeUnitCode(
        rows(12, () => ["A1", "12", "05"]),
        AT,
        both.slice(0, 1),
      ),
    ).toEqual({ joiner: "-", form: "gach-x" });
  });

  it("a tower the dot form reads composes with a dot", () => {
    expect(
      composeUnitCode(
        rows(12, (k) => [`S${(k % 3) + 1}`, "15", "08"]),
        AT,
      ),
    ).toEqual({
      joiner: ".",
      form: "cham",
    });
  });
});
