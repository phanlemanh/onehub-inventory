// @vitest-environment jsdom
// Words typed in the unit record, and the width going past the phone's 768 px and back (a tablet turned, a window made
// narrow). The record panel draws one tree below 768 and another from it, so what a body keeps in its own state is at
// stake. Three bodies, each the real one: the record's edit state, the call mode, the draft of a new unit.
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { StrictMode, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
  sampleRecords,
} from "../src/app/(app)/inventory-sample-rows";
import { RecordPanel } from "../src/components/candidate/record-panel";
import { LABELS as LABEL_BOOK, type ConceptCode } from "../src/generated/labels";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { sampleId } from "../src/modules/listings";
import {
  DetailsEditProvider,
  ListingRecordFull,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type RecordLabels,
} from "../src/modules/listings/ui";
import { listingDraftView } from "../src/modules/listings/ui/listing-record-draft";
import {
  enterCallMode,
  leaveCallMode,
} from "../src/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_CALL_MODE } from "../src/modules/listings/ui/record-parts/order";

vi.mock("next/navigation", () => ({
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(""),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

let width = 800;
const heard = new Set<() => void>();
async function setWidth(next: number) {
  await act(async () => {
    width = next;
    Object.defineProperty(window, "innerWidth", { configurable: true, value: next });
    for (const listener of [...heard]) listener();
  });
}

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    return {
      get matches() {
        return max ? width <= Number(max[1]) : false;
      },
      media: query,
      addEventListener: (_: string, f: () => void) => heard.add(f),
      removeEventListener: (_: string, f: () => void) => heard.delete(f),
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    };
  }) as unknown as typeof window.matchMedia;
});
beforeEach(async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({ events: [], calls: [], startedOn: null, truncated: false, items: [] }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
    ),
  );
  await setWidth(800);
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

const w = (code: ConceptCode) => (LABEL_BOOK[code] as { pref: string }).pref;
const NOW = new Date("2026-12-04T03:00:00Z");
const ID = sampleId(1, 2);
const HEADERS = new Proxy({}, { get: (_, k) => String(k) }) as Record<InventoryField, string>;
const WORDS = {
  names: {},
  subTypes: {},
  sources: {},
  catalog: "c",
  differs: "d",
  revert: "r",
  edit: label("Edit"),
  unit: label("Unit"),
};
const LABELS = {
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
  parts: {},
  furnishedValues: {},
  occupantValues: {},
  propertyTypeValues: {},
  attributes: WORDS,
} as unknown as RecordLabels;
const api: DetailsEditApi = {
  write: async () => "saved",
  saved: () => undefined,
  refusal: () => null,
  changed: () => {},
  tick: 0,
};

function Panel({ body }: { body: ReactNode }) {
  return (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <RecordPanel
          ids={[ID]}
          openId={ID}
          onNavigate={() => {}}
          render={() => ({ title: "[Toà] · A-01", body })}
        />
      </DetailsEditProvider>
    </SessionRoles>
  );
}
const layout = () =>
  document.querySelector('[data-slot="record-panel"]')?.getAttribute("data-record-layout") ??
  "none";
const question = () => document.querySelector('[data-slot="record-leave"]');
const settle = () =>
  act(async () => {
    await new Promise((r) => setTimeout(r, 30));
  });

/** The two ways past the width and back: from a column to the full screen of a phone, and the other way round. */
const WAYS = [
  [800, 700, 800],
  [700, 800, 700],
] as const;

/** What the field `read` finds at each width of `way`; it was typed in at the first. */
async function there(way: readonly number[], read: () => string | null) {
  const out: string[] = [];
  for (const next of way) {
    await setWidth(next);
    await settle();
    out.push(`${next} ${layout()}: ${read() ?? "không còn ô"}${question() ? " · có hỏi" : ""}`);
  }
  return out;
}
const value = (selector: string) => () =>
  document.querySelector<HTMLInputElement>(selector)?.value ?? null;
const TYPED = "2 tỷ 8";
const kept = (seen: string[]) => seen.every((s) => s.includes(TYPED));

describe("typed words and the width past 768", () => {
  it("the control: a body typed in keeps its words while the width stays above 768", async () => {
    const row = sampleInventoryRows().find((r) => r.id === ID)!;
    expect(sampleInventoryListings().some((l) => l.id === ID)).toBe(true);
    render(
      <Panel
        body={
          <ListingRecordFull
            view={listingView(row, HEADERS)}
            data={sampleRecords(NOW)[ID]!}
            labels={LABELS}
          />
        }
      />,
    );
    await act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit"]')!));
    const price = document.querySelector<HTMLInputElement>('input[data-edit-field="listPrice"]')!;
    await act(async () => fireEvent.change(price, { target: { value: TYPED } }));
    await setWidth(900);
    await settle();
    expect(value('input[data-edit-field="listPrice"]')()).toBe(TYPED);
  });

  it.each(WAYS)("the record's edit state, %i → %i → %i", async (...way) => {
    await setWidth(way[0]);
    const row = sampleInventoryRows().find((r) => r.id === ID)!;
    render(
      <Panel
        body={
          <ListingRecordFull
            view={listingView(row, HEADERS)}
            data={sampleRecords(NOW)[ID]!}
            labels={LABELS}
          />
        }
      />,
    );
    await act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit"]')!));
    await act(async () =>
      fireEvent.change(document.querySelector('input[data-edit-field="listPrice"]')!, {
        target: { value: TYPED },
      }),
    );
    const seen = await there(way, value('input[data-edit-field="listPrice"]'));
    expect(kept(seen), `mất chữ ở ô sửa: ${seen.join(" | ")}`).toBe(true);
  });

  it("the field typed in keeps the focus at each width, and Esc still asks from there", async () => {
    const row = sampleInventoryRows().find((r) => r.id === ID)!;
    // Strict, as the app runs in development: each ref is given twice, and the second must not move the body again.
    render(
      <StrictMode>
        <Panel
          body={
            <ListingRecordFull
              view={listingView(row, HEADERS)}
              data={sampleRecords(NOW)[ID]!}
              labels={LABELS}
            />
          }
        />
      </StrictMode>,
    );
    await act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit"]')!));
    const price = document.querySelector<HTMLInputElement>('input[data-edit-field="listPrice"]')!;
    await act(async () => {
      price.focus();
      fireEvent.change(price, { target: { value: TYPED } });
    });
    for (const next of [700, 800]) {
      await setWidth(next);
      await settle();
      expect(document.activeElement, `tiêu điểm rời ô đang gõ ở ${next}`).toBe(price);
      expect(question()).toBeNull();
    }
    await act(async () => fireEvent.keyDown(price, { key: "Escape" }));
    expect(question(), "Esc trong hồ sơ không hỏi trước khi bỏ chữ").not.toBeNull();
    expect(price.value).toBe(TYPED);
  });

  it.each(WAYS)("the call mode, %i → %i → %i", async (...way) => {
    await setWidth(way[0]);
    enterCallMode(ID);
    const { Component } = RECORD_CALL_MODE;
    render(
      <Panel
        body={
          <Component
            listing={{
              id: ID,
              version: 4,
              listPrice: 3_000_000_000,
              feeInclusion: "Included",
              originalEntryTimestamp: "2026-11-02T03:00:00Z",
            }}
            unitName="[Toà] · A-01"
            w={w}
            many={false}
            now={() => NOW}
          />
        }
      />,
    );
    await waitFor(() => expect(document.querySelector('[data-call-field="note"]')).not.toBeNull());
    await act(async () =>
      fireEvent.change(document.querySelector('[data-call-field="note"]')!, {
        target: { value: TYPED },
      }),
    );
    const seen = await there(way, value('[data-call-field="note"]'));
    expect(kept(seen), `mất chữ ở ghi cuộc gọi: ${seen.join(" | ")}`).toBe(true);
  });

  it.each(WAYS)("the draft of a new unit, %i → %i → %i", async (...way) => {
    await setWidth(way[0]);
    const view = listingDraftView(LABELS, { title: "t", badge: "b", question: "q", discard: "x" });
    render(
      <SessionRoles roles={["ListAgent"]}>
        <RecordPanel
          ids={[]}
          openId={null}
          onNavigate={() => {}}
          render={() => view}
          draft={{ open: true, onClose: () => {}, render: () => view }}
        />
      </SessionRoles>,
    );
    const inputs = [
      ...document.querySelectorAll<HTMLInputElement>(
        '[data-slot="record-panel"] input:not([type=hidden])',
      ),
    ];
    const price = inputs.find(
      (i) =>
        i.id.includes("rice") ||
        i.name.includes("rice") ||
        /[Gg]iá/.test(i.labels?.[0]?.textContent ?? ""),
    );
    expect(
      price,
      `ô của bản nháp: ${inputs.map((i) => `${i.id}/${i.labels?.[0]?.textContent}`).join(", ")}`,
    ).toBeTruthy();
    const label0 = price!.labels?.[0]?.textContent;
    await act(async () => fireEvent.change(price!, { target: { value: TYPED } }));
    const seen = await there(
      way,
      () =>
        [...document.querySelectorAll<HTMLInputElement>('[data-slot="record-panel"] input')].find(
          (i) => i.labels?.[0]?.textContent === label0,
        )?.value ?? null,
    );
    expect(kept(seen), `mất chữ ở bản nháp: ${seen.join(" | ")}`).toBe(true);
  });
});
