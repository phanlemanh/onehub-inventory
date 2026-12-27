// Row 14 (hom-nay), E10: the page family «Trang chủ» stands in every place that names families, and its file says
// both ways which task list moves which measure. Owner's words at the Scope Gate, ledger d-20261209T002953Z-42 (Hỏi-6).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

/** The rows of the markdown table that follows `heading` (the first table after it), as [left, right] cells. */
function tableAfter(text: string, heading: string): [string, string][] {
  const start = text.indexOf(heading);
  expect(start, `sau-ho-trang: thiếu «${heading}»`).toBeGreaterThan(-1);
  const lines = text.slice(start + heading.length).split("\n");
  const first = lines.findIndex((l) => l.startsWith("|"));
  const rows: [string, string][] = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith("|")) break;
    const [, a = "", b = ""] = line.split("|").map((c) => c.trim());
    rows.push([a, b]);
  }
  return rows;
}

describe("page family Trang chủ (row 14)", () => {
  it("sau-ho-trang", () => {
    const c7 = read("design/ia.md")
      .split("\n")
      .find((l) => l.startsWith("| C-7 |"));
    expect(c7, "sau-ho-trang: C-7 chưa nêu đủ họ").toMatch(/Bảy họ trang:.*Trang chủ, Hộp thư/);

    expect(read("design/screens/_shared.yaml"), "sau-ho-trang: families thiếu home").toMatch(
      /^ {2}home: Trang chủ$/m,
    );
    expect(read("design/screens/today.yaml"), "sau-ho-trang: today chưa thuộc họ home").toMatch(
      /^family: home$/m,
    );

    const page = read("design/patterns/trang-chu.md");
    expect(page).toMatch(/^nhom: trang-chu$/m);
    expect(page).toMatch(/^Màn: today$/m);
    const lists = tableAfter(page, "Danh sách việc kéo chỉ số nào lên:");
    const measures = tableAfter(page, "Chỉ số nào có danh sách việc kéo lên:");
    expect(lists.length, "sau-ho-trang: bảng danh sách rỗng").toBeGreaterThan(0);
    for (const [list, measure] of lists) {
      expect(
        measures.some(([m, l]) => m === measure && l === list),
        `sau-ho-trang: chỉ số không có danh sách (${measure} không trỏ lại ${list})`,
      ).toBe(true);
    }
    for (const [measure, list] of measures) {
      expect(
        lists.some(([l, m]) => l === list && m === measure),
        `sau-ho-trang: danh sách không có chỉ số (${list} không trỏ tới ${measure})`,
      ).toBe(true);
    }
  });
});
