// @vitest-environment jsdom
// Row 19b (lich-su-muc-thue-phi), E5 / AC-5 in the record: part 3 shows the line the page composed, with the «old
// schedule» mark, no button; nothing — no element at all — without a line or on an earlier listing of the unit.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { NetBasis } from "./inventory-rows";
import type { ListingView } from "./listing-record";
import { RecordNet } from "./record-parts/net";
import type { RecordPartProps } from "./record-parts/types";

afterEach(cleanup);

const VIEW: ListingView = {
  id: "x",
  unitNumber: "0602",
  place: "S1.02",
  status: "Active",
  price: 3_000_000_000,
  fields: [],
  facts: [],
};
const props = (netBasis: NetBasis | null | undefined, isNewest = true): RecordPartProps =>
  ({
    view: { ...VIEW, ...(netBasis === undefined ? {} : { netBasis }) },
    data: { unit: {}, listings: [] },
    listing: { id: "x" },
    isNewest,
    open: true,
  }) as unknown as RecordPartProps;

const X: NetBasis = { text: "[dòng X]", old: true, oldWord: "[mức cũ]" };
const Y: NetBasis = { text: "[dòng Y]", old: false, oldWord: null };

describe("dong-ve-tay-trong-ho-so (E5)", () => {
  it("shows the composed words, with the mark only when the schedule is old, and no button", () => {
    const { container, rerender } = render(<RecordNet {...props(X)} />);
    const line = container.querySelector('[data-slot="record-net-line"]')!;
    expect(line.textContent, "dong-ve-tay-trong-ho-so: X").toBe("[dòng X][mức cũ]");
    expect(container.querySelector("button")).toBeNull();
    rerender(<RecordNet {...props(Y)} />);
    expect(container.textContent, "dong-ve-tay-trong-ho-so: Y").toBe("[dòng Y]");
  });

  it("leaves no trace without a line, before any row fills it, or on an earlier listing", () => {
    for (const [name, p] of [
      ["W (no line)", props(null)],
      ["template untouched", props(undefined)],
      ["earlier listing", props(X, false)],
    ] as const) {
      const { container } = render(<RecordNet {...p} />);
      expect(container.innerHTML, `dong-ve-tay-trong-ho-so: ${name}`).toBe("");
      cleanup();
    }
  });
});
