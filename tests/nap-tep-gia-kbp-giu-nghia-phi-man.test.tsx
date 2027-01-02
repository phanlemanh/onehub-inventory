// @vitest-environment jsdom
// Row nap-tep-gia-kbp-giu-nghia-phi (AC-4) on the column step itself: the box «Gọi cột này là … trên bảng» of a price column named
// «Giá KBP» or «Giá BP» is there and not ticked; every other box is as it was (the owner's word of 2027-01-02).
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { matchColumns, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";
import { ColumnMapping } from "@/modules/imports/ui/column-mapping";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

afterEach(cleanup);

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const PRICE = { standard: "Listing.listPrice" } as const;

function step(header: string, choices: Choices = NO_CHOICES, layer = LAYER) {
  const rows = Array.from({ length: 6 }, (_, k) => [
    `A0${k + 1}-12-03`,
    `A${k % 2}`,
    String(5 + k),
  ]);
  const columns = matchColumns(["Mã căn", "Block", header], layer, choices, rows);
  const choose = vi.fn<(next: Choices) => void>();
  render(<ColumnMapping columns={columns} rows={rows} choices={choices} choose={choose} />);
  return choose;
}
const box = (header: string) => screen.queryByRole("checkbox", { name: C.learnLabel(header) });
const isTicked = (header: string) => box(header)?.getAttribute("aria-checked");

describe.each(["Giá KBP", "Giá BP"])("the box of «%s»", (header) => {
  it("stands there not ticked, and the other boxes are ticked as before", () => {
    step(header);
    expect(isTicked(header), "the box of the fee header is ticked").toBe("false");
    expect([isTicked("Mã căn"), isTicked("Block")]).toEqual(["true", "true"]);
  });
  it("a press ticks it and sends the person's word, and shows at once", () => {
    const choose = step(header);
    fireEvent.click(box(header)!);
    const next = choose.mock.calls[0]![0];
    expect(next.columns[2]).toEqual({ target: PRICE, learnLabel: true });
    cleanup();
    step(header, next);
    expect(isTicked(header)).toBe("true");
  });
});
describe("every box unticked by hand: what the step sends still says the fee", () => {
  it.each([
    ["Giá KBP", "Excluded"],
    ["Giá BP", "Included"],
  ])("«%s»: %s", (header, fee) => {
    const headers = ["Mã căn", header];
    const rows = Array.from({ length: 6 }, (_, k) => [`A0${k + 1}-12-03`, String(5 + k)]);
    let choices: Choices = NO_CHOICES;
    // The price's box starts empty, so it takes two presses to send «no» for it; the unit code's takes one.
    for (const name of [header, header, "Mã căn"]) {
      const choose = vi.fn<(next: Choices) => void>();
      const columns = matchColumns(headers, LAYER, choices, rows);
      render(<ColumnMapping columns={columns} rows={rows} choices={choices} choose={choose} />);
      fireEvent.click(box(name)!);
      choices = choose.mock.calls[0]![0];
      cleanup();
    }
    expect(Object.values(choices.columns).map((c) => c.learnLabel)).toEqual([false, false]);
    const price = matchColumns(headers, LAYER, choices, rows)[1]!;
    expect(price.implies?.feeInclusion, "a file with every box unticked lost the fee").toBe(fee);
  });
});
it("the company calls its price column «Giá KBP» already: no box for it", () => {
  step("Giá KBP", NO_CHOICES, { ...LAYER, labels: [{ concept: "ListPrice", label: "Giá KBP" }] });
  expect(box("Giá KBP")).toBeNull();
});
it("a plain price header keeps its tick", () => {
  step("Giá bán");
  expect(isTicked("Giá bán")).toBe("true");
});
