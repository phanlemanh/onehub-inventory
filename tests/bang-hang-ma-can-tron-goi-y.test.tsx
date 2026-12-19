// @vitest-environment jsdom
// Row BH-2 (bang-hang-ma-can-tron), E10, finding t6 of round 1: the top-bar ⌘K palette as drawn — two low-rise units
// with one code in two projects are two items, each naming its project, each going to its own unit.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { GridRow } from "@/components/candidate/data-region";
import { UnitJump } from "@/modules/listings/ui";
import { searchHref } from "@/modules/listings/ui/inventory-rows";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
});
beforeEach(() => push.mockReset());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const twin = (id: string, project: string): GridRow => ({
  id,
  "Listing.unitNumber": "LK01-04",
  "Listing.buildingName": "LK01",
  "Listing.subdivisionName": project,
  "Unit.propertySubType": "Townhouse",
  findBy: { codes: ["LK01-04"], bare: "04" },
});
const B = "[MAU] Dự án B";
const C = "[MAU] Dự án C";
const ROWS = [twin("r6", B), twin("r7", C)];
const WORDS = { unit: "Căn", building: "Toà", subdivision: "Dự án", inventory: "Bảng hàng" };

describe("goi y thap tang (E10)", () => {
  it("draws two low-rise twins as two items, each naming its project and going to its own unit", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<UnitJump rows={ROWS} words={WORDS} />);
    fireEvent.click(screen.getByRole("button", { name: /^Gõ mã căn/ }));
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "LK01-04" } });
    const items = screen.getAllByRole("option").map((o) => o.textContent ?? "");
    const twins = items.filter((t) => t.includes("LK01-04"));
    if (twins.length !== 2 || !twins[0]!.includes(B) || !twins[1]!.includes(C))
      throw new Error(`low-rise twins indistinguishable: ${JSON.stringify(items)}`);
    const sameKey = errors.mock.calls.some((c) => String(c[0]).includes("same key"));
    expect(sameKey, "two items share one React key").toBe(false);
    fireEvent.click(screen.getAllByRole("option").find((o) => o.textContent?.includes(C))!);
    expect(push).toHaveBeenCalledWith(searchHref("unit", "LK01-04", C));
  });
});
