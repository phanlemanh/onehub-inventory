// Row 3i (_acceptance/bang-hang-du-cot): the real inventory grid with every column the page gives it, a save door that
// keeps what it is sent, and the ways a person edits a cell. Shared by the unit cases of the row; a test file that uses it
// mocks next/navigation and sonner itself.
import { act, fireEvent, screen } from "@testing-library/react";
import { toast } from "sonner";
import { vi } from "vitest";

import { GRID_COPY } from "@/components/candidate/grid-copy";
import type { Listing } from "@/generated/ontology";
import { EMPTY } from "@/lib/format";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  applyChange,
  type CatalogAttributes,
  type ListingChange,
  type ListingSaveDoor,
  type UnitAttributeField,
} from "@/modules/listings";
import {
  COMPLEX_FIELD,
  InventoryGrid,
  cellEditLabels,
  inventoryRows,
  keeperLabels,
  type InventoryHeaders,
} from "@/modules/listings/ui";

import { feeHeaders } from "../../src/app/(app)/inventory-fees";
import { attributeHeaders } from "../../src/app/(app)/inventory/attribute-headers";
import { ATTRIBUTE_WORDS } from "../../src/app/(app)/unit-attribute-words";
import { tallGridViewport } from "../virtual-viewport";

/** The browser parts jsdom lacks, for a desktop: the grid draws its table and its cells open for editing. */
export function desktopBrowser() {
  tallGridViewport();
  // A desktop: the grid draws its table and its cells open for editing; the phone query does not match.
  window.matchMedia = ((query: string) => ({
    matches: /min-width/.test(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
}

export const KEEPER = "00000000-0000-4000-8000-0000000000b1";
export const TYPE = "Unit.propertySubType";
export const FLOOR_FIELD = "Unit.floor";
export const DIRECTION_FIELD = "Unit.directionFaces";

export const HEADERS: InventoryHeaders = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  [COMPLEX_FIELD]: label("Complex"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
};
export const DETAIL_WORDS = {
  furnished: label("Furnished"),
  legalStatus: label("LegalStatus"),
  financing: label("Financing"),
  occupantType: label("OccupantType"),
  furnishedValues: {
    Furnished: label("FurnishedFull"),
    Partially: label("FurnishedPartial"),
    Unfurnished: label("FurnishedNone"),
  },
  occupantValues: {
    Owner: label("OccupantOwner"),
    Tenant: label("OccupantTenant"),
    Vacant: label("OccupantVacant"),
  },
};
export const EDIT_LABELS = cellEditLabels((concept, transaction) =>
  label(concept, { transaction }),
);

/** One unit: what the listing holds itself, and what the shared catalog says (none: a unit the catalog lacks). */
export interface Case {
  code: string;
  own?: Partial<Listing>;
  catalog?: CatalogAttributes;
}
export const listingOf = ({ code, own }: Case): Listing => ({
  id: `id-${code}`,
  companyId: "c",
  buildingName: "[MAU] A",
  unitNumber: code,
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  version: 1,
  listAgentKey: KEEPER,
  listAgentFullName: "[Tên] P",
  ...own,
});

export type GridProps = Parameters<typeof InventoryGrid>[0];
export function gridOf(cases: readonly Case[], more: Partial<GridProps> = {}) {
  const listings = cases.map(listingOf);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <InventoryGrid
        title="Bảng hàng"
        headers={HEADERS}
        feeHeaders={feeHeaders()}
        detailWords={DETAIL_WORDS}
        keeperColumn={{
          header: label("ListAgent"),
          valueLabels: keeperLabels(listings, label("NoListAgent")),
        }}
        rows={inventoryRows({
          listings,
          listingUnits: cases.flatMap((c) =>
            c.catalog ? [{ listingId: `id-${c.code}`, upi: `upi-${c.code}` }] : [],
          ),
          units: cases.flatMap((c) => (c.catalog ? [{ upi: `upi-${c.code}`, ...c.catalog }] : [])),
        })}
        listings={listings}
        editLabels={EDIT_LABELS}
        state="ready"
        emptyWhy="x"
        reloadLabel="Tải lại"
        unitAttributes={{
          words: ATTRIBUTE_WORDS,
          headers: attributeHeaders({}),
          catalog: Object.fromEntries(
            cases.flatMap((c) => (c.catalog ? [[`id-${c.code}`, c.catalog]] : [])),
          ),
        }}
        {...more}
      />
    </SessionRoles>
  );
}

export const cellOf = (container: HTMLElement, code: string, field: string) =>
  container.querySelector<HTMLElement>(`tr[data-row-id="id-${code}"] td[data-col-id="${field}"]`)!;
export const MARK = '[data-slot="attribute-differs"]';
export const hasMark = (el: Element) => el.querySelector(MARK) !== null;
/** The value words alone: the mark, its kept room, the source and the reason of a lock are not the value. */
export function valueText(el: Element): string {
  const copy = el.cloneNode(true) as Element;
  for (const extra of copy.querySelectorAll(
    `${MARK}, [data-slot="attribute-differs-room"], [data-slot="attribute-source"], [data-slot="cell-lock-reason"]`,
  ))
    extra.remove();
  return copy.textContent?.trim() ?? "";
}

export const APARTMENT = "Condominium";
export const TOWNHOUSE = "Townhouse";
export const VILLA = "Single Family Residence";
export const LAND = "Unimproved Land";
export const TYPE_WORD = ATTRIBUTE_WORDS.subTypes;

export const own = (
  field: UnitAttributeField,
  value: string,
  source: string,
): Partial<Listing> => ({
  [field]: value,
  [`${field}Source`]: source,
});
export const flat = (rest: CatalogAttributes = {}): CatalogAttributes => ({
  propertySubType: APARTMENT,
  ...rest,
});

export const shownIn = (container: HTMLElement, code: string, field: string) => {
  const text = valueText(cellOf(container, code, field));
  return text === EMPTY ? "" : text;
};

/** A door that keeps what it is sent as the real one does; `answers` first, then every rule-abiding change is saved. */
export function keepingDoor(cases: readonly Case[], answers: ("fault" | "offline")[] = []) {
  const kept = new Map(cases.map((c) => [`id-${c.code}`, listingOf(c)]));
  const sent: ListingChange[] = [];
  const door: ListingSaveDoor = {
    save: async ({ id, change, at }) => {
      sent.push(change);
      const failed = answers.shift();
      if (failed) return { kind: failed };
      const next = applyChange(kept.get(id)!, change, at);
      if (!next.ok) return { kind: "invalid", why: next.why };
      kept.set(id, next.listing);
      return { kind: "saved", listing: next.listing };
    },
  };
  return { door, sent, kept };
}

export const editorOpen = () => document.querySelector('[data-slot="cell-editor"]') !== null;
export async function openCell(container: HTMLElement, code: string, field: string) {
  const cell = cellOf(container, code, field);
  await act(async () => {
    fireEvent.mouseDown(cell);
    fireEvent.mouseUp(cell);
    fireEvent.click(cell);
  });
  await act(async () => void fireEvent.keyDown(cell, { key: "Enter" }));
}
export async function choose(container: HTMLElement, code: string, field: string, word: string) {
  await openCell(container, code, field);
  await pick(word);
}
/** Picks a value in the open list. */
export async function pick(word: string) {
  const option = [
    ...document.querySelectorAll<HTMLElement>('[data-slot="cell-editor"] [role="option"]'),
  ].find((o) => o.textContent?.trim() === word);
  if (!option) throw new Error(`ô đang mở không có lựa chọn ${word}`);
  await act(async () => void fireEvent.click(option));
}
export const lockOf = (container: HTMLElement, code: string, field: string) =>
  cellOf(container, code, field)
    .querySelector('[data-slot="cell-lock-reason"]')
    ?.textContent?.replace(`${GRID_COPY.lockedPrefix}: `, "") ?? null;
/** Presses «Hoàn tác» of the last notice. */
export async function undoLast() {
  const options = vi.mocked(toast).mock.lastCall?.[1] as
    { action?: { onClick: () => void } } | undefined;
  if (!options?.action) throw new Error("không có Hoàn tác");
  await act(async () => options.action!.onClick());
}

/** Pastes text on a cell, as Excel hands it over; the grid opens its preview. */
export async function pasteOn(container: HTMLElement, code: string, field: string, text: string) {
  const cell = cellOf(container, code, field);
  await act(async () => {
    fireEvent.mouseDown(cell);
    fireEvent.mouseUp(cell);
    fireEvent.click(cell);
  });
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", {
    value: { getData: (type: string) => (type === "text/plain" ? text : "") },
  });
  await act(async () => void cell.dispatchEvent(event));
}

export const applyButton = () =>
  screen
    .getAllByRole("button")
    .find((b) => /^Áp \d+ ô$/.test(b.textContent?.trim() ?? "")) as HTMLButtonElement;
