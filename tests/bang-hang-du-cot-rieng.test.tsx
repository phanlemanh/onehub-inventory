// @vitest-environment jsdom
// Row 3i, AC-10 (E14): the overlaps the two grids do not reach: a type and a floor that stand on each other, a pasted
// block, the other kinds of cells, an undo that fails, three edits in a row, the record's own save, a page read again, and
// two units at once.
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { FieldKey } from "@/components/candidate/column-kind";
import { EMPTY_VIEW } from "@/components/candidate/grid-view";
import type { Listing } from "@/generated/ontology";
import { label } from "@/modules/company-config";
import { SavedViewState } from "@/modules/listings/saved-view";
import { inventoryRows } from "@/modules/listings/ui";
import { GRID_ATTRIBUTES, attributeCellFields } from "@/modules/listings/ui/attribute-cells";
import { storedView } from "@/modules/listings/ui/saved-view-api";
import { useListingCellEdit } from "@/modules/listings/ui/use-listing-cell-edit";

import { savedViewLabels } from "../src/app/(app)/saved-view-labels";
import { ATTRIBUTE_WORDS } from "../src/app/(app)/unit-attribute-words";
import {
  APARTMENT,
  DETAIL_WORDS,
  DIRECTION_FIELD,
  EDIT_LABELS,
  FLOOR_FIELD,
  HEADERS,
  MARK,
  TOWNHOUSE,
  TYPE,
  TYPE_WORD,
  cellOf,
  choose,
  desktopBrowser,
  flat,
  gridOf,
  listingOf,
  openCell,
  own,
  shownIn,
  type Case,
} from "./support/bang-hang-du-cot";
import { heldDoor, paste, typeIn, undosOffered } from "./support/bang-hang-du-cot-chong";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
beforeAll(desktopBrowser);
beforeEach(() => {
  vi.mocked(toast).mockClear();
  vi.mocked(toast.error).mockClear();
});
afterEach(cleanup);

const PRICE = "Listing.listPrice";
const STATUS = "Listing.standardStatus";
const CONFIRMED = "Listing.lastConfirmedAt";
const FEE = "Listing.feeInclusion";
const FURNISHED = "Listing.furnished";
const BEDS = "Unit.bedroomsTotal";
const NOTE = "custom.ghi_chu";

const A: Case = {
  code: "A",
  own: { ...own("floor", "12", "Typed"), lastConfirmedAt: "2026-11-01T02:00:00.000Z" },
  catalog: flat({ floor: "10", directionFaces: "Đông" }),
};
const N: Case = {
  code: "N",
  own: { lastConfirmedAt: "2026-11-01T02:00:00.000Z" },
  catalog: { propertySubType: TOWNHOUSE, directionFaces: "Đông" },
};
const undo = async (n: number) => act(async () => undosOffered()[n]!.onClick());
/** Opens a list cell and presses one of its options by its data attribute. */
async function press(container: HTMLElement, code: string, field: string, option: string) {
  await openCell(container, code, field);
  const found = document.querySelector<HTMLElement>(option);
  if (!found) throw new Error(`ô ${field} không có lựa chọn ${option}`);
  await act(async () => void fireEvent.click(found));
}
const shows = (container: HTMLElement, code: string, fields: readonly string[]) =>
  fields.map((f) => shownIn(container, code, f));

describe("overlaps of their own (E14)", () => {
  it("rieng-loai-sau-tang: a new type over a floor on its way empties the floor, and gives back the saved one", async () => {
    for (const [answers, type, floor, kept] of [
      [["saved", "saved"], TYPE_WORD[TOWNHOUSE], "", "15"],
      [["saved", "fault"], TYPE_WORD[APARTMENT], "15", "15"],
      [["fault", "saved"], TYPE_WORD[TOWNHOUSE], "", "12"],
      [["fault", "fault"], TYPE_WORD[APARTMENT], "12", "12"],
    ] as const) {
      const held = heldDoor([A], [...answers]);
      const { container } = render(gridOf([A], { door: held.door }));
      await typeIn(container, "A", FLOOR_FIELD, "15");
      await choose(container, "A", TYPE, TYPE_WORD[TOWNHOUSE]);
      expect(shows(container, "A", [TYPE, FLOOR_FIELD])).toEqual([TYPE_WORD[TOWNHOUSE], ""]);
      await held.letGo();
      expect(shows(container, "A", [TYPE, FLOOR_FIELD]), answers.join()).toEqual([type, floor]);
      expect(held.kept.get("id-A")?.floor, answers.join()).toBe(kept);
      cleanup();
    }
  });

  it("rieng-dan-loai-tang: a block with a type and a floor pasted while the direction is on its way", async () => {
    const held = heldDoor([N], []);
    const { container } = render(gridOf([N], { door: held.door }));
    const row = () => shows(container, "N", [TYPE, FLOOR_FIELD, DIRECTION_FIELD]);
    await choose(container, "N", DIRECTION_FIELD, "Tây");
    await paste(container, "N", TYPE, "Căn hộ\t12");
    expect(row()).toEqual([TYPE_WORD[APARTMENT], "12", "Tây"]);
    await held.letGo();
    expect(row()).toEqual([TYPE_WORD[APARTMENT], "12", "Tây"]);
    expect(held.kept.get("id-N")).toMatchObject({
      propertySubType: APARTMENT,
      floor: "12",
      directionFaces: "Tây",
    });
  });

  it("rieng-dan-tang-loai-loi: a floor pasted on a type that then is not saved is not written", async () => {
    const held = heldDoor([N], ["fault"]);
    const { container } = render(gridOf([N], { door: held.door }));
    await choose(container, "N", TYPE, TYPE_WORD[APARTMENT]);
    await paste(container, "N", FLOOR_FIELD, "12");
    await held.letGo();
    expect(shows(container, "N", [TYPE, FLOOR_FIELD])).toEqual([TYPE_WORD[TOWNHOUSE], ""]);
    expect(held.kept.get("id-N")?.floor ?? null).toBeNull();
    expect(undosOffered()).toEqual([]);
  });

  it("rieng-trang-thai: two status moves in a row; undo goes to the saved one before", async () => {
    const held = heldDoor([A], []);
    const { container } = render(gridOf([A], { door: held.door }));
    const at = () => shownIn(container, "A", STATUS);
    const first = at();
    await press(container, "A", STATUS, '[data-status-option="Hold"]');
    const hold = at();
    expect(hold).not.toBe(first);
    await press(container, "A", STATUS, '[data-status-option="Active"]');
    expect(at()).toBe(first);
    await held.letGo();
    expect([at(), held.kept.get("id-A")?.standardStatus]).toEqual([first, "Active"]);
    await undo(1);
    await held.letGo();
    expect([at(), held.kept.get("id-A")?.standardStatus]).toEqual([hold, "Hold"]);
    cleanup();

    // The first move is not saved: the second starts from a status the listing never had, and the server refuses it.
    const refused = heldDoor([A], ["fault"]);
    const again = render(gridOf([A], { door: refused.door }));
    await press(again.container, "A", STATUS, '[data-status-option="Pending"]');
    await press(again.container, "A", STATUS, '[data-status-option="Active"]');
    await refused.letGo();
    expect(shows(again.container, "A", [STATUS, CONFIRMED])).toEqual([first, "09:00 01/11/2026"]);
  });

  it("rieng-bao-phi: two fee edits in a row; undo goes to the saved one before", async () => {
    const F: Case = { ...A, own: { ...A.own, feeInclusion: "Included" } };
    const held = heldDoor([F], []);
    // A saved view shows the column, which starts hidden.
    const everyColumn = {
      id: "00000000-0000-4000-8000-0000000000a7",
      screen: "inventory",
      name: "[MAU] mọi cột",
      view: SavedViewState.parse(storedView(EMPTY_VIEW)),
    } as const;
    const { container } = render(
      gridOf([F], {
        door: held.door,
        live: true,
        savedViews: [everyColumn],
        openView: everyColumn,
        viewLabels: savedViewLabels(),
      }),
    );
    const at = () => shownIn(container, "A", FEE);
    const included = label("FeeIncluded");
    await press(container, "A", FEE, '[data-fee-option="Excluded"]');
    const excluded = at();
    expect(excluded).not.toBe(included);
    await press(container, "A", FEE, '[data-fee-option="Included"]');
    await held.letGo();
    expect(at()).toBe(included);
    await undo(1);
    await held.letGo();
    expect([at(), held.kept.get("id-A")?.feeInclusion]).toEqual([excluded, "Excluded"]);
  });

  it("rieng-truong-rieng, rieng-chi-tiet: the company's own field and a detail, the first edit not saved, then undone", async () => {
    const C: Case = { ...A, own: { ...A.own, customFields: { ghi_chu: "cũ" } } };
    const held = heldDoor([C], ["fault"]);
    const { container } = render(
      gridOf([C], {
        door: held.door,
        customColumns: [{ code: "ghi_chu", header: "Ghi chú", kind: "text", fieldKind: "text" }],
      }),
    );
    await typeIn(container, "A", NOTE, "một");
    await typeIn(container, "A", NOTE, "hai");
    await held.letGo();
    expect(shownIn(container, "A", NOTE)).toBe("hai");
    await undo(0);
    await held.letGo();
    expect(shownIn(container, "A", NOTE)).toBe("cũ");
    expect(held.kept.get("id-A")?.customFields).toEqual({ ghi_chu: "cũ" });
    cleanup();

    vi.mocked(toast).mockClear();
    const detail = heldDoor([A], ["fault"]);
    const grid = render(gridOf([A], { door: detail.door }));
    await choose(grid.container, "A", FURNISHED, DETAIL_WORDS.furnishedValues.Furnished);
    await choose(grid.container, "A", FURNISHED, DETAIL_WORDS.furnishedValues.Partially);
    await detail.letGo();
    expect(shownIn(grid.container, "A", FURNISHED)).toBe(DETAIL_WORDS.furnishedValues.Partially);
    await undo(0);
    await detail.letGo();
    expect(shownIn(grid.container, "A", FURNISHED)).toBe("");
    expect(detail.kept.get("id-A")?.furnished ?? null).toBeNull();
  });

  it("rieng-hoan-tac-loi: an undo that is not saved leaves the saved value, and says it is still there", async () => {
    const held = heldDoor([A], ["saved", "fault"]);
    const { container } = render(gridOf([A], { door: held.door }));
    await typeIn(container, "A", FLOOR_FIELD, "15");
    await held.letGo();
    await undo(0);
    await held.letGo();
    expect(shows(container, "A", [FLOOR_FIELD, CONFIRMED])).toEqual(["15", "09:00 02/11/2026"]);
    expect(held.kept.get("id-A")?.floor).toBe("15");
    expect(String(vi.mocked(toast.error).mock.lastCall?.[0])).toContain("Chưa hoàn tác được");
    expect(String(vi.mocked(toast.error).mock.lastCall?.[0])).toContain("15");
  });

  it("rieng-ba-lan: three edits of one cell, the middle one not saved; the notice names what undo goes back to", async () => {
    const held = heldDoor([A], ["saved", "fault", "saved"]);
    const { container } = render(gridOf([A], { door: held.door }));
    for (const price of ["3,1 tỷ", "3,2 tỷ", "3,3 tỷ"]) await typeIn(container, "A", PRICE, price);
    expect(shownIn(container, "A", PRICE)).toBe("3,3 tỷ");
    await held.letGo();
    expect(shownIn(container, "A", PRICE)).toBe("3,3 tỷ");
    await undo(1);
    await held.letGo();
    expect(shownIn(container, "A", PRICE)).toBe("3,1 tỷ");
    expect(held.kept.get("id-A")?.listPrice).toBe(3_100_000_000);
    expect(String(vi.mocked(toast).mock.lastCall?.[0])).toContain("3,1 tỷ");
  });

  it("rieng-gia-chua-tung-co: a price typed over a first one that was not saved cannot be undone, and says so", async () => {
    const P: Case = { ...A, own: { ...A.own, listPrice: undefined } as Partial<Listing> };
    const held = heldDoor([P], ["fault", "saved"]);
    const { container } = render(gridOf([P], { door: held.door }));
    await typeIn(container, "A", PRICE, "3,1 tỷ");
    await typeIn(container, "A", PRICE, "3,2 tỷ");
    await held.letGo();
    expect(shownIn(container, "A", PRICE)).toBe("3,2 tỷ");
    expect(undosOffered()).toEqual([]);
    expect(String(vi.mocked(toast).mock.lastCall?.[0])).toContain("Không hoàn tác được");
  });

  it("rieng-hai-can: two units at once, one not saved; neither touches the other", async () => {
    const B: Case = { ...A, code: "B" };
    const held = heldDoor([A, B], ["fault", "saved"]);
    const { container } = render(gridOf([A, B], { door: held.door }));
    await typeIn(container, "A", FLOOR_FIELD, "15");
    await typeIn(container, "B", FLOOR_FIELD, "16");
    await held.letGo();
    expect(shows(container, "A", [FLOOR_FIELD, CONFIRMED])).toEqual(["12", "09:00 01/11/2026"]);
    expect(shows(container, "B", [FLOOR_FIELD, CONFIRMED])).toEqual(["16", "09:00 02/11/2026"]);
  });

  // The record and a page read again reach the grid through its hook, not through a cell.
  const hookOf = (held: ReturnType<typeof heldDoor>) => {
    const words = {
      fields: attributeCellFields(GRID_ATTRIBUTES, ATTRIBUTE_WORDS),
      words: ATTRIBUTE_WORDS,
      catalogOf: () => A.catalog,
    };
    const headerOf = (field: FieldKey) => field;
    const onServerWork = () => {};
    const pageOf = (listing: Listing) => {
      const listings = [listing];
      const [row] = inventoryRows({
        listings,
        listingUnits: [{ listingId: "id-A", upi: "u" }],
        units: [{ upi: "u", ...A.catalog! }],
      });
      return { listings, rows: [row!] };
    };
    const view = renderHook(
      (page: ReturnType<typeof pageOf>) =>
        useListingCellEdit({
          ...page,
          headers: HEADERS,
          labels: EDIT_LABELS,
          door: held.door,
          headerOf,
          onServerWork,
          detailWords: DETAIL_WORDS,
          attributes: words,
        }),
      { initialProps: pageOf(listingOf(A)) },
    );
    const at = (field: string) => view.result.current.rows[0]![field as FieldKey];
    return { ...view, at, pageOf };
  };

  it("rieng-chi-tiet-can: the record's save, answered while a cell waits, does not cover the cell", async () => {
    const held = heldDoor([A], []);
    const { result, at } = hookOf(held);
    let record!: Promise<unknown>;
    act(() => {
      record = result.current.writeListing(
        "id-A",
        { field: "listPrice", listPrice: 3_100_000_000 },
        "2026-12-24T00:00:00.000Z",
      );
    });
    await act(async () => result.current.revertAttribute("id-A", FLOOR_FIELD as FieldKey));
    expect(at(FLOOR_FIELD)).toBe("10");
    // Only the record's save is answered; the cell's is still on its way.
    await held.one();
    expect([at(PRICE), at(FLOOR_FIELD)]).toEqual([3_100_000_000, "10"]);
    await held.letGo();
    await record;
    expect([at(PRICE), at(FLOOR_FIELD), at(CONFIRMED)]).toEqual([
      3_100_000_000,
      "10",
      "2026-11-03T02:00:00.000Z",
    ]);
  });

  it("rieng-doc-lai-trang: a page read again while a cell waits shows the page's values and the cell's own", async () => {
    for (const [answer, floor] of [
      ["saved", "10"],
      ["fault", "12"],
    ] as const) {
      const held = heldDoor([A], [answer]);
      const { result, at, rerender, pageOf, unmount } = hookOf(held);
      await act(async () => result.current.revertAttribute("id-A", FLOOR_FIELD as FieldKey));
      const read = { ...listingOf(A), listPrice: 3_200_000_000 };
      held.kept.set("id-A", read);
      await act(async () => rerender(pageOf(read)));
      expect([at(PRICE), at(FLOOR_FIELD)], answer).toEqual([3_200_000_000, "10"]);
      await held.letGo();
      expect([at(PRICE), at(FLOOR_FIELD)], answer).toEqual([3_200_000_000, floor]);
      unmount();
    }
  });

  it("rieng-ve-danh-muc: «theo danh mục» chosen, and a cell cleared, while the value typed before is on its way", async () => {
    const follows = label("SourceCatalog");
    for (const [answers, face] of [
      [["saved", "saved"], undefined],
      [["fault", "saved"], undefined],
      [["saved", "fault"], "Tây"],
    ] as const) {
      const held = heldDoor([A], [...answers]);
      const { container } = render(gridOf([A], { door: held.door }));
      const at = () => shownIn(container, "A", DIRECTION_FIELD);
      await choose(container, "A", DIRECTION_FIELD, "Tây");
      await choose(container, "A", DIRECTION_FIELD, follows);
      expect(at(), answers.join()).toBe("Đông");
      await held.letGo();
      expect(held.sent, "rieng-ve-danh-muc: lần chọn sau không gửi").toHaveLength(2);
      expect(at(), answers.join()).toBe(face ?? "Đông");
      expect(held.kept.get("id-A")?.directionFaces).toBe(face);
      cleanup();
    }
    const held = heldDoor([A], []);
    const { container } = render(gridOf([A], { door: held.door }));
    const catalogs = shownIn(container, "A", BEDS);
    await typeIn(container, "A", BEDS, "4");
    await typeIn(container, "A", BEDS, "");
    await held.letGo();
    expect(shownIn(container, "A", BEDS)).toBe(catalogs);
    expect(held.sent, "rieng-ve-danh-muc: lần xoá không gửi").toHaveLength(2);
    expect(held.kept.get("id-A")?.bedroomsTotal).toBeUndefined();
  });

  it("rieng-dau: the mark of a value unlike the catalog's goes with the value the cell shows, while the save is on its way too", async () => {
    const held = heldDoor([A], ["fault"]);
    const { container } = render(gridOf([A], { door: held.door }));
    const marked = () => cellOf(container, "A", FLOOR_FIELD).querySelector(MARK) !== null;
    expect(marked(), "tầng 12 khác danh mục 10").toBe(true);
    await choose(container, "A", TYPE, TYPE_WORD[TOWNHOUSE]);
    expect([shownIn(container, "A", FLOOR_FIELD), marked()], "đang chờ").toEqual(["", false]);
    await held.letGo();
    expect([shownIn(container, "A", FLOOR_FIELD), marked()], "không lưu được").toEqual([
      "12",
      true,
    ]);
  });

  it("rieng-dan-xung-dot: a block on a unit someone else just changed writes nothing over their change", async () => {
    const held = heldDoor([A], ["conflict"], (l) => ({
      ...l,
      directionFaces: "Nam",
      directionFacesSource: "Typed",
    }));
    const { container } = render(gridOf([A], { door: held.door }));
    await paste(container, "A", FLOOR_FIELD, "15\tTây");
    expect(shows(container, "A", [FLOOR_FIELD, DIRECTION_FIELD])).toEqual(["15", "Tây"]);
    await held.letGo();
    expect(held.sent, "rieng-dan-xung-dot: ô sau vẫn gửi").toHaveLength(1);
    expect(shows(container, "A", [FLOOR_FIELD, DIRECTION_FIELD])).toEqual(["12", "Nam"]);
    expect(undosOffered()).toEqual([]);
  });
});
