// Row IA-3 — the second column's fold and width persist in two cookies (Hỏi-2: the width lives in
// `app_shell_cot2_rong`). A width the cookie cannot vouch for falls back to the initial width; a width the
// handle writes is clamped to 192–320 before it reaches the cookie.
import { describe, expect, it } from "vitest";

import {
  COLUMN_WIDTH,
  COLUMN_WIDTH_COOKIE,
  clampColumnWidth,
  columnOpenFromCookie,
  columnWidthCookie,
  columnWidthFromCookie,
} from "../src/components/templates/app-shell/column-cookie";

describe("column width cookie", () => {
  it("falls back to the initial width when the cookie is missing, empty or not a number", () => {
    for (const value of [undefined, "", "abc", "NaN", "Infinity"]) {
      expect(columnWidthFromCookie(value), `cookie ${String(value)}`).toBe(COLUMN_WIDTH.initial);
    }
  });

  it("falls back to the initial width when the cookie holds a width outside 192–320", () => {
    expect(columnWidthFromCookie("191")).toBe(COLUMN_WIDTH.initial);
    expect(columnWidthFromCookie("321")).toBe(COLUMN_WIDTH.initial);
    expect(columnWidthFromCookie("-224")).toBe(COLUMN_WIDTH.initial);
  });

  it("reads a width inside the range, edges included, rounded to a whole pixel", () => {
    expect(columnWidthFromCookie("192")).toBe(192);
    expect(columnWidthFromCookie("320")).toBe(320);
    expect(columnWidthFromCookie("250.6")).toBe(251);
  });

  it("clamps a dragged width to the range before it is written", () => {
    expect(clampColumnWidth(100)).toBe(COLUMN_WIDTH.min);
    expect(clampColumnWidth(999)).toBe(COLUMN_WIDTH.max);
    expect(clampColumnWidth(240.4)).toBe(240);
  });

  it("writes the clamped width to app_shell_cot2_rong for a year, on the whole site", () => {
    expect(COLUMN_WIDTH_COOKIE).toBe("app_shell_cot2_rong");
    expect(columnWidthCookie(400)).toBe(
      "app_shell_cot2_rong=320; path=/; max-age=31536000; samesite=lax",
    );
    expect(columnWidthCookie(150)).toBe(
      "app_shell_cot2_rong=192; path=/; max-age=31536000; samesite=lax",
    );
  });

  it("a written width reads back as the same width", () => {
    for (const width of [100, 192, 224, 263.7, 320, 999]) {
      const written = columnWidthCookie(width).split(";")[0]!.split("=")[1];
      expect(columnWidthFromCookie(written), `width ${width}`).toBe(clampColumnWidth(width));
    }
  });
});

describe("column fold cookie", () => {
  it("only the value 0 folds the column; anything else keeps it open", () => {
    expect(columnOpenFromCookie("0")).toBe(false);
    for (const value of [undefined, "", "1", "abc"]) {
      expect(columnOpenFromCookie(value), `cookie ${String(value)}`).toBe(true);
    }
  });
});
