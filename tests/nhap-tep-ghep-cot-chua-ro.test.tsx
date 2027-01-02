// @vitest-environment jsdom
// Row NT-B, S4-r1 t5 (AC-7): every column the step cannot place still has a row a person answers in one touch — a column
// no rule could name (a header past 40 letters is no field name), and an owner column a remembered template sends into a
// field. Before this fix both fell into no section of the step and the import could not be unblocked.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { templateSignature } from "@/modules/company-config";
import { matchColumns, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { ColumnMapping } from "@/modules/imports/ui/column-mapping";
import { HELD_COPY as H, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

import { heldRow } from "./cot-cho-man";

afterEach(cleanup);

const LONG = "Lời dặn riêng dành cho người đi xem lần đầu tiên nhé";
const HEADERS = ["Mã căn", "Tên chủ", LONG];
const ROWS = Array.from({ length: 12 }, (_, k) => [
  `A0${(k % 3) + 1}-1${k % 9}-0${(k % 8) + 1}`,
  "[Tên]",
  `lời dặn số ${k}`,
]);
const LAYER: LayerView = {
  labels: [],
  fields: [{ code: "f1", name: "Người liên hệ", kind: "text", options: [] }],
  aliases: [],
  templates: [
    {
      id: "t1",
      signature: templateSignature(["Mã căn", "Tên chủ"]),
      columns: [{ standard: "Unit.unitNumber" }, { custom: "f1" }],
    },
  ],
};

function step(choices: Choices = NO_CHOICES) {
  const columns = matchColumns(HEADERS, LAYER, choices, ROWS);
  const choose = vi.fn<(next: Choices) => void>();
  render(<ColumnMapping columns={columns} rows={ROWS} choices={choices} choose={choose} />);
  return { columns, choose };
}

const rowNamed = (name: string) =>
  [...document.querySelectorAll('[data-slot="cot-chua-ro"]')].find(
    (r) => r.firstElementChild?.textContent === name,
  ) as HTMLElement | undefined;

describe("columns the step cannot place (S4-r1 t5)", () => {
  it("the marks this case rests on: the long header waits, the owner column blocked by the template", () => {
    const { columns } = step();
    expect([columns[1]!.why, columns[1]!.mark]).toEqual(["owner-column", "block"]);
    expect([columns[2]!.why, columns[2]!.target]).toEqual(["new-field", null]);
    expect(columns[2]!.proposed).toBeDefined();
  });

  it("a column no rule names waits in a yellow row: keep it as a custom field or drop it", () => {
    const { choose } = step();
    expect(heldRow(LONG), "unknown column has no row").toBeDefined();
    // Its name speaks of a person («người»), so it is asked by itself.
    expect(heldRow(LONG)!.getAttribute("data-state")).toBe("can-nguoi");
    fireEvent.click(screen.getByRole("button", { name: H.keepOf(LONG) }));
    const kept = choose.mock.calls[0]![0].columns[2]!.target;
    expect("newField" in kept && kept.newField.name.length).toBe(40);
    fireEvent.click(screen.getByRole("button", { name: H.dropOf(LONG) }));
    expect(choose.mock.calls[1]![0].columns[2]).toEqual({ target: { skip: true } });
  });

  it("an owner column a template sends into a field has a row whose one answer is to drop it", () => {
    const { choose } = step();
    const row = rowNamed("Tên chủ");
    expect(row, "blocked owner column has no row").toBeDefined();
    expect(row!.textContent).toContain(M.ownerBlocked);
    const buttons = [...row!.querySelectorAll("button")].map((b) => b.textContent);
    expect(buttons).toEqual([M.dropColumn]);
    fireEvent.click(row!.querySelector("button")!);
    expect(choose.mock.calls[0]![0].columns[1]).toEqual({ target: { skip: true } });
  });

  it("answered, the rows leave: dropping both columns unblocks the step", () => {
    const choices: Choices = {
      ...NO_CHOICES,
      columns: { 1: { target: { skip: true } }, 2: { target: { skip: true } } },
    };
    const { columns } = step(choices);
    expect(document.querySelectorAll('[data-slot="cot-chua-ro"]')).toHaveLength(0);
    expect(columns.some((c) => c.mark === "block")).toBe(false);
    expect(screen.getByText(M.open(0))).toBeDefined();
  });
});
