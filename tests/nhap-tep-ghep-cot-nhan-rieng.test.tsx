// @vitest-environment jsdom
// Row NT-B kept row 11's word (nhap-excel, «nhãn riêng»): a header the company does not call a standard field yet —
// «Block» for the tower — is learned as the company's own word for it, ticked by default, and the person can untick it
// on the column step. The new table first lost this box; the re-pin of row 11 caught it in the browser (12/12).
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { matchColumns, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { ColumnMapping } from "@/modules/imports/ui/column-mapping";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

afterEach(cleanup);

const HEADERS = ["Mã căn", "Block", "Giá"];
const ROWS = Array.from({ length: 6 }, (_, k) => [`A0${k + 1}-12-03`, `A${k % 2}`, String(5 + k)]);
const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };

function step(choices: Choices = NO_CHOICES) {
  const columns = matchColumns(HEADERS, LAYER, choices, ROWS);
  const choose = vi.fn<(next: Choices) => void>();
  render(<ColumnMapping columns={columns} rows={ROWS} choices={choices} choose={choose} />);
  return { columns, choose };
}

describe("learning a header as the company's word (row 11, kept by NT-B)", () => {
  it("the mark this rests on: «Block» goes to the tower and is learnable", () => {
    const { columns } = step();
    expect([columns[1]!.target, columns[1]!.learnLabel]).toEqual([
      { standard: "Unit.buildingName" },
      true,
    ]);
  });

  it("the tower row has the box, ticked; unticking sends learnLabel false for that column", () => {
    const { choose } = step();
    const box = screen.getByRole("checkbox", { name: C.learnLabel("Block") });
    expect(box.getAttribute("aria-checked") ?? String((box as HTMLInputElement).checked)).toBe(
      "true",
    );
    fireEvent.click(box);
    expect(choose.mock.calls[0]![0].columns[1]).toEqual({
      target: { standard: "Unit.buildingName" },
      learnLabel: false,
    });
  });

  it("the person's untick shows at once", () => {
    step({
      ...NO_CHOICES,
      columns: { 1: { target: { standard: "Unit.buildingName" }, learnLabel: false } },
    });
    const box = screen.getByRole("checkbox", { name: C.learnLabel("Block") });
    expect(box.getAttribute("aria-checked") ?? String((box as HTMLInputElement).checked)).toBe(
      "false",
    );
  });
});
