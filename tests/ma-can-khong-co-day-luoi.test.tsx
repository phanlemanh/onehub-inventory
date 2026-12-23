// @vitest-environment jsdom
// Row DT-9 (ma-can-khong-co-day), the grid drawn while grouped by building with units in none. Filter of
// _acceptance/ma-can-khong-co-day/rang/chay.sh: «dong nhom» — E7, the drawn half: where the name of a group stands, what a
// copy of its row carries, and that it still shows with a column hidden. Sample names only: [MAU].
// decision:group-name-of-an-empty-cell
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { FieldKey } from "@/components/candidate/column-kind";
import { DataRegion, GRID_COPY, type GridRow } from "@/components/candidate/data-region";
import {
  COMPLEX_FIELD,
  INVENTORY_FIELDS,
  INVENTORY_GROUP_BY,
  inventoryColumns,
  placeGroupOf,
  type InventoryHeaders,
} from "@/modules/listings/ui/inventory-rows";

import { tallGridViewport } from "./virtual-viewport";

vi.setConfig({ testTimeout: 20_000 });

let phone = false;
const setPhone = (on: boolean) => {
  phone = on;
  Object.defineProperty(window, "innerWidth", { configurable: true, value: on ? 360 : 1440 });
};
beforeAll(() => {
  const base = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const { x, y, width, height, top, right, bottom, left } = base.call(this);
    const plain = { x, y, width, height, top, right, bottom, left };
    return { ...plain, toJSON: () => plain } as DOMRect;
  };
  tallGridViewport();
  window.matchMedia = ((query: string) => ({
    matches: phone && query.includes("max-width"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
});
afterEach(() => {
  cleanup();
  setPhone(false);
});

const PROJECT = "Listing.subdivisionName";
const CODE = "Listing.unitNumber";
const COLUMNS = inventoryColumns({
  ...Object.fromEntries(INVENTORY_FIELDS.map((f) => [f, f])),
  [COMPLEX_FIELD]: COMPLEX_FIELD,
} as unknown as InventoryHeaders);

const row = (id: string, complex: string | null, building: string, project = "[MAU] Dự án P") =>
  ({
    id,
    [CODE]: id,
    [PROJECT]: project,
    [COMPLEX_FIELD]: complex,
    [INVENTORY_GROUP_BY]: building,
  }) as GridRow;
const ROWS = [
  row("a1", "[MAU] Khu A", ""),
  row("a2", "[MAU] Khu A", ""),
  row("s1", null, "S1"),
  row("n1", "S1", ""),
  row("x1", null, "", ""),
];

const show = (hidden: readonly FieldKey[] = []) =>
  render(
    <DataRegion
      title="Hàng"
      columns={COLUMNS}
      rows={ROWS}
      emptyWhy="x"
      groupBy={INVENTORY_GROUP_BY}
      emptyGroup={placeGroupOf(ROWS)}
      phoneList={{ label: (r) => r.id, card: (r) => <span>{r.id}</span> }}
      initialView={{ filters: {}, sort: [], grouped: true, hidden }}
    />,
  );
/** Each group row, its cells that say something: the column and the words. */
const groupRows = () =>
  [...document.querySelectorAll('tbody tr[data-row-id^="nhom:"]')].map((tr) =>
    [...tr.querySelectorAll<HTMLElement>("td[data-col-id]")]
      .map((td) => [td.dataset["colId"], td.textContent?.trim() ?? ""])
      .filter(([, text]) => text !== ""),
  );

describe("dong nhom (E7)", () => {
  it("dong nhom: the name stands with the count in the column after the building's, whose own cell says «—»", () => {
    show();
    const next = COLUMNS[COLUMNS.findIndex((c) => c.field === INVENTORY_GROUP_BY) + 1]!.field;
    expect(groupRows(), "group name not beside its count").toEqual([
      [
        [INVENTORY_GROUP_BY, "S1"],
        [next, "1 dòng"],
      ],
      [
        [INVENTORY_GROUP_BY, "—"],
        [next, "[MAU] Khu A2 dòng"],
      ],
      [
        [INVENTORY_GROUP_BY, "—"],
        [next, "S11 dòng"],
      ],
      [
        [INVENTORY_GROUP_BY, GRID_COPY.sheet.groupEmpty],
        [next, "1 dòng"],
      ],
    ]);
    // Every group folds from the same place.
    for (const tr of document.querySelectorAll('tbody tr[data-row-id^="nhom:"]'))
      expect(
        tr
          .querySelector(`td[data-col-id="${INVENTORY_GROUP_BY}"] button`)
          ?.getAttribute("aria-label"),
      ).toBeTruthy();
  });

  it("dong nhom: a copy of the group's row carries its name once", async () => {
    const copied: string[] = [];
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (t: string) => void copied.push(t) },
    });
    show();
    const tr = document.querySelectorAll('tbody tr[data-row-id^="nhom:"]')[1]!;
    const next = COLUMNS[COLUMNS.findIndex((c) => c.field === INVENTORY_GROUP_BY) + 1]!.field;
    const from = tr.querySelector(`td[data-col-id="${INVENTORY_GROUP_BY}"]`)!;
    const to = tr.querySelector(`td[data-col-id="${next}"]`)!;
    fireEvent.mouseDown(from, { button: 0 });
    fireEvent.mouseUp(from, { button: 0 });
    fireEvent.mouseDown(to, { button: 0, shiftKey: true });
    fireEvent.mouseUp(to, { button: 0 });
    fireEvent.keyDown(document.querySelector('table[data-slot="data-grid-table"]')!, {
      key: "c",
      ctrlKey: true,
    });
    await waitFor(() => expect(copied).toHaveLength(1));
    expect(copied[0], "copied group row lost its name").toBe("\t[MAU] Khu A");
  });

  it.each([[[INVENTORY_GROUP_BY]], [[PROJECT]], [[INVENTORY_GROUP_BY, PROJECT]]] as [FieldKey[]][])(
    "dong nhom: with %s hidden the name still shows (Review Focus 4)",
    (hidden) => {
      show(hidden);
      expect(
        groupRows().map((cells) => cells.some(([, text]) => text!.startsWith("[MAU] Khu A"))),
        "group name lost with a hidden column",
      ).toEqual([false, true, false, false]);
    },
  );

  it("dong nhom: on a phone each group has its own heading, the unnamed one «Chưa ghi»", () => {
    setPhone(true);
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    show();
    expect(
      [...document.querySelectorAll('[data-slot="phone-group"] h3 span:first-child')].map(
        (el) => el.textContent,
      ),
    ).toEqual(["S1", "[MAU] Khu A", "S1", GRID_COPY.sheet.groupEmpty]);
    expect(
      said.mock.calls.filter((c) => String(c[0]).includes("same key")),
      "two groups share one key",
    ).toEqual([]);
    said.mockRestore();
  });
});
