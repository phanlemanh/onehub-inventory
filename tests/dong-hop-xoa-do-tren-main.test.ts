// Row 18f (dong-hop-xoa-ca-lop, E7-do): the red directions of _acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs,
// the check that runs the close table on main's code. Each way the table could stop measuring is named in pinned words.
import { describe, expect, it } from "vitest";

// @ts-expect-error a plain .mjs grading script without types
import { giongMain, judge } from "../_acceptance/dong-hop-xoa-ca-lop/rang/do-tren-main.mjs";

const ROOT = "chờ trong hộp · mất · đã xoá · hết người · phép hỏi trả lời";
const cell = (title: string, status: "passed" | "failed") => ({ title, status });
const COUNT = cell("bảng đóng hộp đủ ô: 225 ô, 68 không thể, 157 chạy", "passed");

describe("đỏ trên main — phép đo của phép đo", () => {
  it("measures: the root family red, a listed cell green, the count case left out", () => {
    const { wrong, red, cells } = judge(
      [COUNT, cell(ROOT, "failed"), cell("Thôi trước khi gửi · chưa gửi", "passed")],
      { "Thôi trước khi gửi · chưa gửi": "chưa gửi gì" },
    );
    expect(wrong).toEqual([]);
    expect(red).toHaveLength(1);
    expect(cells).toHaveLength(2);
  });

  it("a cell green on main and not listed → 'green on main without a reason'", () => {
    const { wrong } = judge(
      [cell(ROOT, "failed"), cell("Esc sau câu trả lời · bản mới", "passed")],
      {},
    );
    expect(wrong).toEqual(["green on main without a reason: Esc sau câu trả lời · bản mới"]);
  });

  it("the whole table green on main → 'table green on main: measures nothing'", () => {
    const { wrong } = judge([cell(ROOT, "passed")], { [ROOT]: "x" });
    expect(wrong).toContain("table green on main: measures nothing");
  });

  it("a listed cell red on main, a listed cell with no reason, a listed cell that did not run", () => {
    const { wrong } = judge([cell(ROOT, "failed"), cell("a", "failed")], {
      a: "same",
      b: " ",
    });
    expect(wrong).toEqual([
      "GIONG_MAIN cell without a reason: b",
      "GIONG_MAIN names no cell that ran: b",
      "listed in GIONG_MAIN but red on main: a",
    ]);
  });

  it("the root family green on main → it is named", () => {
    const { wrong } = judge([cell(ROOT, "passed"), cell("other", "failed")], { [ROOT]: "x" });
    expect(wrong).toContain(
      "the root family «… · mất · đã xoá · hết người · …» is not red on main",
    );
  });

  it("reads GIONG_MAIN from the table's source, on one line or two", () => {
    const source = `export const GIONG_MAIN: Record<string, string> = {\n  "a · b":\n    "why one",\n  "c": "why two",\n};`;
    expect(giongMain(source)).toEqual({ "a · b": "why one", c: "why two" });
    expect(giongMain("export const GIONG_MAIN: Record<string, string> = {};")).toEqual({});
    expect(() => giongMain("nothing")).toThrow("GIONG_MAIN not found in the table");
  });
});
