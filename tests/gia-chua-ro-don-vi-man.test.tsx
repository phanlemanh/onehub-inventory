// @vitest-environment jsdom
// Row gia-chua-ro-don-vi, on the screens: a price with both marks is saved and sent from no place a person types one
// (AC-1), and the unit record says how it read a price and asks before a big change (AC-3). Made-up values only.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import type { GridRow } from "../src/components/candidate/data-region";
import { OWN_PRESS_MS } from "../src/components/candidate/own-press";
import type { Listing } from "../src/generated/ontology";
import { defaultFeeSchedule, label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import {
  aboutOf,
  markTable,
  matchColumns,
  NO_CHOICES,
  type Choices,
  type PriceUnit,
} from "../src/modules/imports";
import { ValueQuestions } from "../src/modules/imports/ui/value-questions";
import { applyChange, readPastePrice, sampleId, type ListingChange } from "../src/modules/listings";
import type { ListingSaveDoor, SaveRequest } from "../src/modules/listings/save-door";
import {
  DetailsEditProvider,
  ListingRecordFull,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";
import { CELL_EDIT_COPY as COPY, cellEditLabels } from "../src/modules/listings/ui/cell-edit-copy";
import { ListingCellEdit, StatusNeedsDialog } from "../src/modules/listings/ui/listing-cell-edit";
import { CALL_COPY } from "../src/modules/listings/ui/record-parts/call-copy";
import { CallResultPanel } from "../src/modules/listings/ui/record-parts/call-result";
import { checkDraft } from "../src/modules/listings/ui/record-parts/draft-rules";
import {
  enterCallMode,
  leaveCallMode,
} from "../src/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_CALL_MODE } from "../src/modules/listings/ui/record-parts/order";
import { useQuickEdit } from "../src/modules/listings/ui/record-parts/quick-edit";
import type { RecordPartProps } from "../src/modules/listings/ui/record-parts/types";

import { FRAME_MS, pressesKeepTime } from "./event-clock";
import { BASE, HEADER_UNIT, LAYER, shown } from "./support/doc-gia";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));

pressesKeepTime();
beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const body = url.includes("fee-schedule")
        ? { items: defaultFeeSchedule() }
        : url.includes("floor")
          ? { items: [] }
          : { events: [], calls: [], startedOn: "02/11/2026", truncated: false };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }),
  );
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

const MIXED = ["4.650.000,500", "4,650,000.500", "465.000,500", "4.650,000"].flatMap((t) => [
  t,
  `${t} đ`,
]);
/** The price every place already holds, and one a person may type for it without a second question. */
const NOW_PRICE = 4_500_000_000;
const GOOD = "4,65 tỷ";
const GOOD_VALUE = 4_650_000_000;
const NOW = new Date("2026-12-20T03:00:00Z");

const input = (selector: string) => {
  const el = document.querySelector<HTMLInputElement>(selector);
  if (!el) throw new Error(`no input ${selector}`);
  return el;
};
const typeIn = (el: HTMLElement, value: string) =>
  act(async () => void fireEvent.change(el, { target: { value } }));
const press = (el: Element | null) => act(async () => void fireEvent.click(el!));
const pageText = () => document.body.textContent ?? "";

// ---- the unit record -------------------------------------------------------------------------------------------------

const WORDS: UnitAttributeWords = {
  names: {
    livingArea: label("LivingArea"),
    floor: label("UnitFloorLocation"),
    bedroomsTotal: label("BedroomsTotal"),
    directionFaces: label("DirectionFaces"),
    propertySubType: label("PropertySubType"),
  },
  subTypes: {
    Condominium: label("SubTypeCondominium"),
    Townhouse: label("SubTypeTownhouse"),
    "Single Family Residence": label("SubTypeSingleFamily"),
    "Unimproved Land": label("SubTypeLand"),
  },
  sources: {
    Typed: label("SourceTyped"),
    File: label("SourceFile"),
    Catalog: label("SourceCatalog"),
  },
  catalog: label("Catalog"),
  differs: label("DiffersFromCatalog"),
  revert: label("RevertToCatalog"),
  edit: label("Edit"),
  unit: label("Unit"),
};
const RECORD_LABELS: RecordLabels = {
  unit: label("Unit"),
  unitKind: label("UnitKind"),
  livingArea: label("LivingArea"),
  bedrooms: label("BedroomsTotal"),
  floor: label("UnitFloorLocation"),
  direction: label("DirectionFaces"),
  building: label("Building"),
  subdivision: label("Subdivision"),
  propertyType: label("PropertySubType"),
  listPrice: label("ListPrice"),
  completeness: label("Completeness"),
  currentListing: label("CurrentListing"),
  viewedListing: label("ViewedListing"),
  listingsOfUnit: label("ListingsOfUnit"),
  edit: label("Edit"),
  parts: {
    listPrice: label("ListPrice"),
    furnished: label("Furnished"),
    legalStatus: label("LegalStatus"),
    financing: label("Financing"),
    occupantType: label("OccupantType"),
  },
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
  propertyTypeValues: WORDS.subTypes,
  attributes: WORDS,
};
const HEADERS: Record<InventoryField, string> = {
  "Listing.unitNumber": label("Unit"),
  "Listing.buildingName": label("Building"),
  "Listing.subdivisionName": label("Subdivision"),
  "Listing.standardStatus": label("StandardStatus"),
  "Listing.listPrice": label("ListPrice"),
  "Unit.livingArea": label("LivingArea"),
  "Unit.bedroomsTotal": label("BedroomsTotal"),
  "Listing.lastConfirmedAt": label("LastConfirmedAt"),
};
const OPEN = sampleId(1, 2);

/**
 * The record of a unit at `price` (null: none yet), in its edit state, with every write it sends. `sent`: a price of an
 * earlier save still on its way as the edit opens, until `answered` says it failed.
 */
async function openRecord(price: number | null = NOW_PRICE, sent?: number) {
  const writes: ListingChange[] = [];
  let saved: Listing | undefined;
  const found = sampleInventoryListings().find((l) => l.id === OPEN)!;
  const { listPrice: _was, ...rest } = found;
  const base = (price === null ? rest : { ...rest, listPrice: price }) as Listing;
  const api: DetailsEditApi = {
    write: async (_id, change, at) => {
      writes.push(change);
      const next = applyChange(saved ?? base, change, at);
      if (next.ok) saved = next.listing;
      return next.ok ? "saved" : "fault";
    },
    saved: () => saved,
    refusal: () => null,
    changed: () => {},
    tick: 0,
  };
  const row = sampleInventoryRows().find((r) => r.id === OPEN) as GridRow;
  const data = sampleRecords(NOW)[OPEN]!;
  const page = (onWay: number | undefined) => (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider
        api={{
          ...api,
          onWay: () => (onWay === undefined ? undefined : { ...base, listPrice: onWay }),
        }}
      >
        <ListingRecordFull
          view={listingView({ ...row, "Listing.listPrice": price }, HEADERS)}
          data={{
            ...data,
            listings: data.listings.map((l) => {
              const { listPrice: _old, ...others } = l;
              return (price === null ? others : { ...others, listPrice: price }) as typeof l;
            }),
          }}
          labels={RECORD_LABELS}
        />
      </DetailsEditProvider>
    </SessionRoles>
  );
  const view = render(page(sent));
  await press(document.querySelector('[data-slot="record-edit"]'));
  return { writes, answered: () => act(async () => view.rerender(page(undefined))) };
}
const recordField = (key: string) => input(`input[data-edit-field="${key}"]`);
const recordSave = () => press(document.querySelector('[data-slot="record-edit-save"]'));
const recordAsk = () => document.querySelector<HTMLElement>('[data-slot="record-price-ask"]');
const priceLine = () =>
  document.querySelector('[data-slot="record-price-read"]')?.textContent ?? "";

// ---- the call --------------------------------------------------------------------------------------------------------

const w = (code: Parameters<typeof label>[0]) => label(code);
function callDoor() {
  const saves: SaveRequest[] = [];
  const door: ListingSaveDoor = {
    save: async (r) => {
      saves.push(r);
      return { kind: "saved", listing: { id: r.id } as Listing };
    },
  };
  return { door, saves };
}

/** The call mode of a unit at `price` with a result picked, its fee schedule read. */
async function openCall(outcome: string, price: number | null = NOW_PRICE) {
  const { door, saves } = callDoor();
  enterCallMode("l-001");
  const { Component } = RECORD_CALL_MODE;
  render(
    <Component
      listing={{
        id: "l-001",
        version: 4,
        // «Details completed» is the word of a unit still waiting for its details; the others are of one on offer.
        standardStatus: outcome === "DetailsCompleted" ? "Incomplete" : "Active",
        ...(price === null ? {} : { listPrice: price }),
        feeInclusion: "Included",
        originalEntryTimestamp: "2026-11-02T03:00:00Z",
      }}
      unitName="[Toà] · A-01"
      w={w}
      many={false}
      door={door}
      now={() => NOW}
    />,
  );
  await waitFor(() => expect(document.querySelector('[data-call-field="net"]')).not.toBeNull());
  const button = () =>
    document.querySelector<HTMLElement>(`[data-slot=call-result] [data-call-outcome="${outcome}"]`);
  if (!button()) await press(document.querySelector('[data-call-choice="deal"]'));
  await press(button());
  return { saves };
}
const callField = (name: string) => input(`[data-call-field="${name}"]`);
const callSave = () => press(document.querySelector("[data-slot=call-save]"));

async function openSheet(outcome: "lower" | "SoldHere") {
  const { door, saves } = callDoor();
  render(
    <CallResultPanel
      listing={
        { id: "l-001", version: 4, standardStatus: "Active", listPrice: NOW_PRICE } as Listing
      }
      unitName="[Toà] · A-01"
      words={w}
      door={door}
      writes="call"
      open
      onClose={() => {}}
      onDone={() => {}}
    />,
  );
  const panel = screen.getByRole("dialog");
  if (outcome === "lower") await act(async () => void fireEvent.keyDown(panel, { key: "h" }));
  else {
    await act(async () => void fireEvent.keyDown(panel, { key: "b" }));
    await act(async () => void fireEvent.keyDown(panel, { key: "2" }));
  }
  return { saves, panel };
}

// ---- every place -----------------------------------------------------------------------------------------------------

interface Tried {
  sent: number;
  /** The words still in the box; null where the place has no box of its own. */
  kept: string | null;
  said: string;
}
const gridRow = (): GridRow => ({
  id: OPEN,
  "Listing.unitNumber": "1101",
  "Listing.listPrice": NOW_PRICE,
  "Listing.standardStatus": "Active",
});
const EDIT_LABELS = cellEditLabels((c, transaction) => label(c, { transaction }));

function Phone({ p }: { p: RecordPartProps }): ReactNode {
  const quick = useQuickEdit(p);
  return (
    <>
      {quick.price(<span>PRICE</span>)}
      {quick.layer}
    </>
  );
}

const callPlace =
  (field: string, outcome: string) =>
  async (text: string): Promise<Tried> => {
    const { saves } = await openCall(outcome);
    if (field === "floor") await press(document.querySelector('[data-call-tab="compare"]'));
    await waitFor(() =>
      expect(document.querySelector(`[data-call-field="${field}"]`)).not.toBeNull(),
    );
    await typeIn(callField(field), text);
    await callSave();
    return { sent: saves.length, kept: callField(field).value, said: pageText() };
  };

/** Each box whose words reach the price reader: types the words, asks to save, and says what happened. */
const PLACES: Record<string, (text: string) => Promise<Tried>> = {
  "grid cell": async (text) => {
    const onSave = vi.fn();
    render(
      <ListingCellEdit
        labels={EDIT_LABELS}
        session={{ row: gridRow(), field: "Listing.listPrice", initialText: text, close: vi.fn() }}
        onSave={onSave}
        onAsk={vi.fn()}
      />,
    );
    const box = screen.getByRole<HTMLInputElement>("textbox");
    await act(async () => void fireEvent.keyDown(box, { key: "Enter" }));
    return { sent: onSave.mock.calls.length, kept: box.value, said: pageText() };
  },
  "paste from Excel": async (text) => {
    const cell = readPastePrice({ standardStatus: "Active", listPrice: NOW_PRICE }, text);
    // The paste step counts the wrong cells and says so in its own words (row 5).
    return {
      sent: cell.kind === "change" ? 1 : 0,
      kept: null,
      said: cell.kind === "wrong" ? COPY.notUnderstood(text) : cell.kind,
    };
  },
  "unit record": async (text) => {
    const { writes } = await openRecord();
    await typeIn(recordField("listPrice"), text);
    await recordSave();
    return {
      sent: writes.length,
      kept:
        document.querySelector<HTMLInputElement>('input[data-edit-field="listPrice"]')?.value ?? "",
      said: pageText(),
    };
  },
  "phone sheet": async (text) => {
    const write = vi.fn(async () => "saved" as const);
    const p = {
      view: {},
      data: { unit: { unitNumber: "1101" }, listings: [] },
      listing: { id: OPEN, standardStatus: "Active", listPrice: NOW_PRICE, transaction: "sale" },
      isNewest: true,
      open: true,
    } as unknown as RecordPartProps;
    const api = {
      write,
      saved: () => undefined,
      changed: () => {},
      tick: 0,
      editLabels: EDIT_LABELS,
    } as unknown as DetailsEditApi;
    render(
      <SessionRoles roles={["ListAgent"]}>
        <DetailsEditProvider api={api}>
          <Phone p={p} />
        </DetailsEditProvider>
      </SessionRoles>,
    );
    await press(screen.getByRole("button", { name: /^Đổi giá/ }));
    await typeIn(input('[data-slot="quick-edit-price-input"]'), text);
    await press(document.querySelector('[data-slot="quick-edit-save"]'));
    const box = document.querySelector<HTMLInputElement>('[data-slot="quick-edit-price-input"]');
    return { sent: write.mock.calls.length, kept: box?.value ?? "", said: pageText() };
  },
  "call sheet, new price": async (text) => {
    const { saves, panel } = await openSheet("lower");
    const box = panel.querySelector<HTMLInputElement>('input[inputmode="decimal"]')!;
    await typeIn(box, text);
    await press(screen.getByRole("button", { name: CALL_COPY.save }));
    return { sent: saves.length, kept: box.value, said: pageText() };
  },
  "call sheet, close price": async (text) => {
    const { saves, panel } = await openSheet("SoldHere");
    const box = panel.querySelector<HTMLInputElement>('input[inputmode="decimal"]')!;
    await typeIn(box, text);
    await press(screen.getByRole("button", { name: CALL_COPY.save }));
    return { sent: saves.length, kept: box.value, said: pageText() };
  },
  "call mode, new price": callPlace("price", "PriceLowered"),
  "call mode, price in the calculator": callPlace("gross", "PriceLowered"),
  "call mode, close price": callPlace("close-price", "SoldHere"),
  "call mode, floor price": callPlace("floor", "PriceKept"),
  "call mode, net to seller": callPlace("net", "PriceLowered"),
  "draft of a unit": async (text) => {
    const checked = checkDraft({ code: "A-01", buildingText: "", unitText: "A-01", price: text });
    return {
      sent: checked.ok ? 1 : 0,
      kept: null,
      said: checked.ok ? "" : checked.problems.map((p) => p.message).join(" "),
    };
  },
  "status dialog, close price": async (text) => {
    const onSave = vi.fn().mockResolvedValue("saved");
    render(
      <StatusNeedsDialog
        labels={EDIT_LABELS}
        ask={{ row: gridRow(), to: "Closed" }}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );
    const box = screen.getByDisplayValue<HTMLInputElement>("4.500.000.000");
    await typeIn(box, text);
    await press(screen.getByRole("button", { name: COPY.changeStatus }));
    return { sent: onSave.mock.calls.length, kept: box.value, said: pageText() };
  },
};

describe("a price with two readings (AC-1)", () => {
  describe.each(Object.keys(PLACES))("%s", (place) => {
    it.each(MIXED)("saves nothing from «%s» and keeps the words", async (text) => {
      const got = await PLACES[place]!(text);
      expect(got.sent, `a price with two readings was saved from: ${place}`).toBe(0);
      if (got.kept !== null) expect(got.kept, `the words typed were lost: ${place}`).toBe(text);
      expect(got.said, `nothing says the price is not understood: ${place}`).toContain(
        `Chưa hiểu «${text}»`,
      );
    });
    it("saves a price with one reading once", async () => {
      expect((await PLACES[place]!(GOOD)).sent, `a plain price was not saved: ${place}`).toBe(1);
    });
  });
});

describe("the net to seller of a call (AC-1)", () => {
  /** Types a text key by key, as a person does: every key moves the asking price. */
  const byKeys = async (name: string, text: string) => {
    for (let n = 1; n <= text.length; n += 1) await typeIn(callField(name), text.slice(0, n));
  };

  it.each(["DetailsCompleted", "PriceLowered", "PriceKept", "SoldHere", "NoAnswer"])(
    "a call that says %s is not sent while the net is not understood",
    async (outcome) => {
      const { saves } = await openCall(outcome, null);
      if (outcome === "SoldHere") await typeIn(callField("close-price"), GOOD);
      await byKeys("net", "4.650.000,500");
      expect(callField("gross").value, "a price of earlier keys was sent").toBe("");
      await callSave();
      expect(saves, "a call was sent without the price typed").toHaveLength(0);
      const box = callField("net").closest("label")!;
      expect(box.textContent).toContain("Chưa hiểu «4.650.000,500»");
    },
  );

  it("is sent once the asking price is typed instead, or the net is understood", async () => {
    const { saves } = await openCall("PriceLowered");
    await byKeys("net", "4.650.000,500");
    await typeIn(callField("gross"), GOOD);
    await callSave();
    expect(saves).toHaveLength(1);
    expect(saves[0]!.change).toMatchObject({ listPrice: GOOD_VALUE });
    cleanup();
    leaveCallMode();
    const again = await openCall("DetailsCompleted");
    await byKeys("net", "4.650.000,500");
    await typeIn(callField("net"), "4,4 tỷ");
    expect(callField("gross").value).not.toBe("");
    await callSave();
    expect(again.saves).toHaveLength(1);
  });

  it("an emptied net leaves no price behind and holds nothing", async () => {
    const { saves } = await openCall("DetailsCompleted");
    await byKeys("net", "4,4 tỷ");
    await typeIn(callField("net"), "");
    expect(callField("gross").value).toBe("");
    expect(pageText()).not.toContain("Chưa hiểu «»");
    await callSave();
    expect(saves).toHaveLength(1);
    expect(saves[0]!.change).not.toHaveProperty("listPrice");
  });
});

describe("every caller of the price reader is listed (AC-1)", () => {
  /** Each call of the reader in `src` and the place of PLACES that covers it, or why no typed word reaches it. */
  const CALLERS: Record<string, string> = {
    "modules/imports/price-question.ts · around":
      "an answer the machine words, read back to check it",
    "modules/listings/add-listing.ts · body.listPrice": "draft of a unit, on the server",
    "modules/listings/paste-rules.ts · raw": "paste from Excel",
    "modules/listings/save-door.ts · String(change.listPrice": "a number already read",
    "modules/listings/ui/listing-cell-edit.tsx · closePriceText": "status dialog, close price",
    "modules/listings/ui/listing-cell-edit.tsx · text": "grid cell",
    "modules/listings/ui/listing-record-edit.tsx · draft.listPrice": "unit record",
    "modules/listings/ui/record-parts/call-calc.tsx · calc.net": "call mode, net to seller",
    "modules/listings/ui/record-parts/call-calc.tsx · next.net": "call mode, net to seller",
    "modules/listings/ui/record-parts/call-calc.tsx · price": "call mode, price in the calculator",
    "modules/listings/ui/record-parts/call-calc.tsx · text": "call mode, net to seller",
    "modules/listings/ui/record-parts/call-mode-rules.ts · draft.closePrice":
      "call mode, close price",
    "modules/listings/ui/record-parts/call-mode-rules.ts · draft.price": "call mode, new price",
    "modules/listings/ui/record-parts/call-mode-rules.ts · net": "call mode, net to seller",
    "modules/listings/ui/record-parts/call-mode-rules.ts · text": "call mode, floor price",
    "modules/listings/ui/record-parts/call-mode.tsx · price": "call mode, new price",
    "modules/listings/ui/record-parts/call-result.tsx · closePriceText": "call sheet, close price",
    "modules/listings/ui/record-parts/call-result.tsx · priceText": "call sheet, new price",
    "modules/listings/ui/record-parts/call-result.tsx · text": "call sheet, new price",
    "modules/listings/ui/record-parts/draft-rules.ts · price": "draft of a unit",
    "modules/listings/ui/record-parts/draft-summary.ts · typed": "draft of a unit",
    "modules/listings/ui/record-parts/quick-edit.tsx · text": "phone sheet",
  };
  /** The import reads through one reader of its own, which asks (tests/gia-chua-ro-don-vi.test.ts); nobody goes around it. */
  const IMPORTS = "modules/imports/";
  const IMPORT_READER = `${IMPORTS}cell-readers.ts`;
  const TAKES_SHARED = /import \{[^}]*\breadPrice\b[^}]*\} from "@\/modules\/listings"/;

  it("by the words given to it, not by file", () => {
    const src = join(__dirname, "../src");
    const found = new Set<string>();
    for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
      const path = join(entry.parentPath, entry.name);
      const name = relative(src, path);
      if (!entry.isFile() || !/\.tsx?$/.test(name) || /\.test\.tsx?$/.test(name)) continue;
      if (name.startsWith("app/(app)/proto/")) continue;
      const code = readFileSync(path, "utf8").replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "");
      if (name.startsWith(IMPORTS)) {
        if (name !== IMPORT_READER && TAKES_SHARED.test(code)) found.add(`${name} · around`);
        continue;
      }
      for (const [, before, given] of code.matchAll(/(function )?\breadPrice\(\s*([^)]*)\)/g))
        if (!before) found.add(`${name} · ${given!.trim()}`);
    }
    const listed = Object.keys(CALLERS);
    expect(
      [...found].filter((f) => !listed.includes(f)),
      "a caller of the price reader is not listed",
    ).toEqual([]);
    expect(
      listed.filter((f) => !found.has(f)),
      "a listed caller is gone",
    ).toEqual([]);
    const places = new Set(Object.values(CALLERS));
    for (const place of Object.keys(PLACES)) expect(places, place).toContain(place);
  });
});

describe("the unit record reads the price back and asks (AC-3)", () => {
  it("says how it read the price while the person types", async () => {
    await openRecord();
    for (const [text, value] of [
      ["4,65 tỷ", 4_650_000_000],
      ["950 triệu", 950_000_000],
      ["4.650.000", 4_650_000],
    ] as const) {
      await typeIn(recordField("listPrice"), text);
      expect(priceLine()).toBe(COPY.readAs(value));
    }
    await typeIn(recordField("listPrice"), "4.650.000,500");
    expect(priceLine()).toBe(COPY.notUnderstood("4.650.000,500"));
    await typeIn(recordField("listPrice"), "");
    expect(priceLine()).toBe(COPY.hint);
  });

  it.each([
    ["within 20 percent", NOW_PRICE, "5 tỷ"],
    ["exactly 20 percent up", 1_000_000_000, "1.200.000.000"],
    ["exactly 20 percent down", 1_000_000_000, "800.000.000"],
    ["no price yet", null, GOOD],
  ])("saves once without asking: %s", async (_name, price, text) => {
    const { writes } = await openRecord(price);
    await typeIn(recordField("listPrice"), text);
    await recordSave();
    expect(recordAsk(), "asked at exactly 20 percent").toBeNull();
    expect(writes).toHaveLength(1);
  });

  it.each(["1.200.100.000", "799.900.000"])(
    "asks before %s for 1 tỷ, and saves nothing",
    async (text) => {
      const { writes } = await openRecord(1_000_000_000);
      const value = Number(text.replaceAll(".", ""));
      await typeIn(recordField("listPrice"), text);
      await typeIn(recordField("floor"), "12");
      await recordSave();
      expect(writes, "the record saved a big change without asking").toHaveLength(0);
      expect(recordAsk()?.textContent).toContain(
        COPY.ask(Math.round((value / 1_000_000_000 - 1) * 100)),
      );
      expect(recordAsk()?.textContent).toContain(COPY.askFromTo(1_000_000_000, value));

      await press(screen.getByRole("button", { name: COPY.cancel }));
      expect(recordAsk()).toBeNull();
      expect(recordField("listPrice").value, "a typed field was lost").toBe(text);
      expect(recordField("floor").value, "a typed field was lost").toBe("12");
      expect(writes).toHaveLength(0);

      await recordSave();
      await press(screen.getByRole("button", { name: COPY.changePrice }));
      expect(writes).toHaveLength(1);
      expect(writes[0]).toMatchObject({
        field: "record",
        listPrice: value,
        unitAttributes: { floor: "12" },
      });
    },
  );

  // «Đổi giá» stands where «Lưu» stood: the second half of a double press, a finger's, a mouse's or a key's, saved the price
  // before anybody read the question.
  describe("a double press on «Lưu»", () => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());
    const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    const point = (at: Element) =>
      act(async () => {
        fireEvent.pointerDown(at);
        fireEvent.click(at, { detail: 1 });
      });
    const key = (at: Element, name: string) =>
      act(async () => {
        // A browser presses the button for a key nobody stopped.
        if (fireEvent.keyDown(at, { key: name })) fireEvent.click(at, { detail: 0 });
      });
    const change = () => screen.getByRole("button", { name: COPY.changePrice });

    it.each([
      ["the pointer", point],
      ["Enter", (at: Element) => key(at, "Enter")],
      ["Space", (at: Element) => key(at, " ")],
    ])("is not the answer to the question, by %s", async (_name, again) => {
      const { writes } = await openRecord(1_000_000_000);
      await typeIn(recordField("listPrice"), "46,5 tỷ");
      await recordSave();
      for (const wait of [FRAME_MS, 150, 250]) {
        await pass(wait);
        await again(change());
        expect(writes, "the second press of «Lưu» changed the price").toHaveLength(0);
        expect(recordAsk(), "the question went away unread").not.toBeNull();
      }
      await pass(OWN_PRESS_MS);
      await again(change());
      expect(writes, "a press after reading is lost").toHaveLength(1);
      expect(writes[0]).toMatchObject({ listPrice: 46_500_000_000 });
    });
  });

  it("takes the question back when a field changes under it, and never asks for an untouched price", async () => {
    const { writes } = await openRecord(1_000_000_000);
    await typeIn(recordField("listPrice"), "2 tỷ");
    await recordSave();
    expect(recordAsk()).not.toBeNull();
    await typeIn(recordField("listPrice"), "1,1 tỷ");
    expect(recordAsk()).toBeNull();
    await recordSave();
    expect(writes).toHaveLength(1);
    expect(writes[0]).toMatchObject({ listPrice: 1_100_000_000 });
  });

  it("asks again from the price kept, when the one it asked from was on its way and failed", async () => {
    const { writes, answered } = await openRecord(2_000_000_000, 5_000_000_000);
    await typeIn(recordField("listPrice"), "1 tỷ");
    await recordSave();
    expect(recordAsk()?.textContent).toContain(COPY.askFromTo(5_000_000_000, 1_000_000_000));
    await answered();
    expect(recordAsk(), "the question kept a price that was not saved").toBeNull();
    expect(recordField("listPrice").value, "a typed field was lost").toBe("1 tỷ");
    await recordSave();
    expect(recordAsk()?.textContent).toContain(COPY.askFromTo(2_000_000_000, 1_000_000_000));
    expect(writes).toHaveLength(0);
  });
});

describe("one question for a whole column of prices, on the import screen (AC-10)", () => {
  let current: Choices = NO_CHOICES;
  let table: ReturnType<typeof markTable>;
  /** The questions of a file with one asking price column, marked again after every answer as the wizard does. */
  function File({ cells, person }: { cells: readonly string[]; person?: PriceUnit }): ReactNode {
    const [choices, setChoices] = useState<Choices>({
      ...NO_CHOICES,
      columns: { 1: { target: { standard: "Listing.listPrice" } } },
    });
    const headers = [HEADER_UNIT, "Giá"];
    const rows = cells.map((c, i) => [`A1-${String(i + 1).padStart(2, "0")}`, c]);
    const about = aboutOf(
      {
        origin: { fileName: "a.xlsx", sheets: [] },
        ...(person
          ? { contexts: [{ scope: "file" as const, priceUnit: person, source: "person" as const }] }
          : {}),
      },
      {
        columns: matchColumns(headers, LAYER, choices, rows),
        rows,
        units: new Map(),
        names: { projects: [], complexes: [], areas: [] },
      },
    );
    const marked = markTable({ headers, rows }, { ...BASE, about }, choices);
    useEffect(() => {
      current = choices;
      table = marked;
    });
    return <ValueQuestions marked={marked} rows={rows} choices={choices} choose={setChoices} />;
  }
  const readings = () => table.cells.map((_, i) => shown(table, i)).join(" ");
  const box = () => document.querySelector<HTMLElement>('[data-slot="gia-ca-cot"]');
  const pressUnit = (name: string) => press(screen.getByRole("button", { name }));
  const answerOne = async (raw: string, value: string) => {
    const one = screen.getByRole("textbox", { name: raw, hidden: true });
    await act(async () => {
      fireEvent.change(one, { target: { value } });
      fireEvent.blur(one);
    });
  };
  const SIX = ["8,000", "4.650", "12000", "9,500", "10.250", "7655"];

  it("asks once, names the first cell, and one press settles the column either way", async () => {
    render(<File cells={SIX} />);
    expect(document.querySelectorAll('[data-slot="gia-ca-cot"]')).toHaveLength(1);
    expect(screen.getByRole("group", { name: "«8,000» là 8 triệu hay 8 tỷ?" })).toBe(box());
    expect(box()!.querySelector("details")!.open, "six prices bury the question").toBe(false);
    expect(box()!.textContent).toContain("áp cho 6 giá, từ 4.650 tới 12000");
    await pressUnit("8 triệu");
    expect(readings(), "a cell of the column still asks").toBe(
      "8tr 4.65tr 12tr 9.5tr 10.25tr 7.655tr",
    );
    expect(screen.getByRole("button", { name: "8 triệu" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await pressUnit("8 tỷ");
    expect(readings()).toBe("8ty 4.65ty 12ty 9.5ty 10.25ty 7.655ty");
    expect(
      Object.values(current.values).some((v) => v.remember),
      "the next file was not asked",
    ).toBe(false);
  });

  it("leaves the prices outside the group to their own question", async () => {
    render(<File cells={[...SIX, "4.650,000", "4.650.000", "80,000"]} />);
    await pressUnit("8 tỷ");
    const left = readings().split(" ").slice(6);
    expect(left.slice(0, 2), "an answer reached a cell outside the group").toEqual(["hỏi", "hỏi"]);
    expect(left[2]).toMatch(/hỏi|xa/);
    for (const raw of ["4.650,000", "4.650.000", "80,000"]) {
      const own = screen.getByRole("textbox", { name: raw });
      expect(own.closest('[data-slot="gia-ca-cot"]')).toBeNull();
    }
  });

  it("keeps an answer for one price under the shared one, and passing through a box says nothing", async () => {
    render(<File cells={["4,650", "8,000", "5,200"]} />);
    expect(box()!.querySelector("details")!.open, "three prices are hidden").toBe(true);
    await pressUnit("4,65 tỷ");
    // Through a box without typing: the price stays with the column.
    await act(
      async () => void fireEvent.blur(screen.getByRole("textbox", { name: "5,200", hidden: true })),
    );
    await answerOne("8,000", "8 triệu");
    expect(readings()).toBe("4.65ty 8tr 5.2ty");
    await pressUnit("4,65 triệu");
    expect(readings(), "an answer for one price was lost").toBe("4.65tr 8tr 5.2tr");
    await pressUnit("4,65 tỷ");
    expect(readings(), "an answer for one price was lost").toBe("4.65ty 8tr 5.2ty");
  });

  it("keeps an answer typed in the unit of the file, or in full, under the shared one", async () => {
    const view = render(<File cells={["4,650", "8,000", "5,200"]} person="Million" />);
    await answerOne("8,000", "8");
    await pressUnit("4,65 tỷ");
    expect(readings(), "an answer for one price was lost").toBe("4.65ty 8tr 5.2ty");
    view.unmount();
    render(<File cells={["8.000", "9.000", "12.000"]} />);
    await answerOne("8.000", "8.000.000");
    await pressUnit("8 tỷ");
    expect(readings(), "an own answer was asked again").toBe("8tr 9ty 12ty");
  });

  it("gives way to a unit picked for the file afterwards", async () => {
    const view = render(<File cells={["4,650", "8,000", "5,200"]} />);
    await pressUnit("4,65 triệu");
    view.rerender(<File cells={["4,650", "8,000", "5,200"]} person="Billion" />);
    expect(readings()).toBe("4.65ty 8ty 5.2ty");
    expect(box()).toBeNull();
    expect(screen.queryAllByRole("textbox", { hidden: true })).toHaveLength(0);
  });

  it("asks one price the old way", () => {
    render(<File cells={["8,000", "8,000"]} />);
    expect(box()).toBeNull();
    expect(screen.getByRole("textbox", { name: "8,000" })).toBeTruthy();
  });
});
