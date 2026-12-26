// @vitest-environment jsdom
// VP10-4 (_acceptance/khuon-tao-moi-va-luat-truong), AC-5, AC-6 and AC-7 on the components: one «Sửa» at the head of
// the unit record turns it into its edit state in place (ten inputs, Toà, Dự án and Loại căn as read text, «Thôi» and
// «Lưu» at the foot, no dialog); one «Lưu» sends one record change and «Hoàn tác» one more; a part the server refuses
// says so under its input; leaving with a change asks «Bỏ thay đổi?». Each check is a function run on the real screen;
// its break case runs it on a copy and pins the message of evals.yaml (E5, E6, E7). The browser checks at four sizes
// are tests/e2e/sua-ca-ho-so.spec.ts.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  sampleInventoryListings,
  sampleInventoryRows,
} from "../src/app/(app)/inventory-sample-rows";
import { sampleRecords } from "../src/app/(app)/inventory-sample-rows";
import { GRID_COPY } from "../src/components/candidate/grid-copy";
import { RecordPanel } from "../src/components/candidate/record-panel";
import type { WriteOutcome } from "../src/components/candidate/use-change";
import { FRAME_COPY } from "../src/components/templates/frame-copy";
import { buttonVariants } from "../src/components/ui/button";
import type { Listing } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { SessionRoles } from "../src/modules/identity/ui";
import { applyChange, sampleId, type ListingChange } from "../src/modules/listings";
import { CELL_EDIT_COPY } from "../src/modules/listings/ui/cell-edit-copy";
import type { Invalid } from "../src/modules/listings/save-door";
import {
  DetailsEditProvider,
  ListingRecordFull,
  RECORD_COPY,
  listingView,
  type DetailsEditApi,
  type InventoryField,
  type RecordLabels,
  type UnitAttributeWords,
} from "../src/modules/listings/ui";

const toastMock = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({
  toast: Object.assign(toastMock, { error: vi.fn(), success: vi.fn() }),
}));

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  toastMock.mockReset();
});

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

const LABELS: RecordLabels = {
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

const NOW = new Date("2026-12-04T03:00:00Z");
const rows = sampleInventoryRows();
const records = sampleRecords(NOW);
const listings = sampleInventoryListings();
/** Open listings, each the newest of its unit, with no own attribute (sample.ts), and one sold. */
const PLAIN = sampleId(1, 2);
const OTHER = sampleId(1, 3);
const SOLD = sampleId(1, 9);

/** A write that keeps listings like the save door does; `refusal` says why it refused the last write. */
function fakeApi(answers: WriteOutcome[] = [], why: Invalid | null = null) {
  const saved = new Map<string, Listing>();
  const writes: ListingChange[] = [];
  let refused: Invalid | null = null;
  const api: DetailsEditApi = {
    write: async (id, change, at) => {
      writes.push(change);
      const answer = answers.shift() ?? "saved";
      refused = answer === "fault" ? why : null;
      if (answer !== "saved") return answer;
      const next = applyChange(saved.get(id) ?? listings.find((l) => l.id === id)!, change, at);
      if (next.ok) saved.set(id, next.listing);
      return next.ok ? "saved" : "fault";
    },
    saved: (id) => saved.get(id),
    refusal: () => refused,
    changed: () => {},
    tick: 0,
  };
  return { api, writes, saved };
}

function Record({
  id,
  api,
  role = "ListAgent",
}: {
  id: string;
  api: DetailsEditApi | null;
  role?: string;
}): ReactNode {
  return (
    <SessionRoles roles={[role as "ListAgent"]}>
      <DetailsEditProvider api={api}>
        <ListingRecordFull
          view={listingView(
            rows.find((r) => r.id === id)!,
            HEADERS,
          )}
          data={records[id]!}
          labels={LABELS}
        />
      </DetailsEditProvider>
    </SessionRoles>
  );
}

const body = () => document.querySelector<HTMLElement>('[data-slot="listing-record"]')!;
const editButton = () => document.querySelector<HTMLElement>('[data-slot="record-edit"]');
const field = (key: string) =>
  document.querySelector<HTMLInputElement>(`input[data-edit-field="${key}"]`)!;
const startEdit = () => act(async () => fireEvent.click(editButton()!));
const type = (key: string, text: string) =>
  act(async () => fireEvent.change(field(key), { target: { value: text } }));
const pressSave = () =>
  act(async () => fireEvent.click(document.querySelector('[data-slot="record-edit-save"]')!));

/**
 * «Lưu» after a price more than 20 percent away, then «Đổi giá» once: the record asks before it sends any part since row
 * gia-chua-ro-don-vi (AC-3, approved by the owner 2026-12-26). `sent` counts the requests so far.
 */
const pressSaveAsked = async (sent: () => number) => {
  const before = sent();
  await pressSave();
  const ask = document.querySelector('[data-slot="record-price-ask"]');
  expect(ask, "a big change of price was not asked about").not.toBeNull();
  expect(sent(), "a part was sent before the answer").toBe(before);
  const confirm = [...ask!.querySelectorAll("button")].find(
    (b) => b.textContent === CELL_EDIT_COPY.changePrice,
  );
  await act(async () => fireEvent.click(confirm!));
};

/** The ten inputs of the edit state, in the record's order (T6). */
// DT-7 (AC-1): the unit's inputs in the model's order for an apartment.
const TEN = [
  "listPrice",
  "propertySubType",
  "livingArea",
  "directionFaces",
  "floor",
  "bedroomsTotal",
  "legalStatus",
  "furnished",
  "financing",
  "occupantType",
];

/** The classes only the outline variant adds (against the ghost one, which shares its size and base). */
const OUTLINE_ONLY = buttonVariants({ variant: "outline", size: "sm" })
  .split(" ")
  .filter((c) => !buttonVariants({ variant: "ghost", size: "sm" }).split(" ").includes(c));

// ---- E5 · «một Sửa» --------------------------------------------------------------------------------------------------

/** What is wrong with the record's «Sửa» in read state, or null: one outline button at the head of the body. */
function oneEditWrong(root: Element): string | null {
  const edits = [...root.querySelectorAll("button")].filter(
    (b) => b.textContent?.trim() === LABELS.edit,
  );
  if (edits.length !== 1) return `record holds ${edits.length} «Sửa» buttons, wants 1`;
  const button = edits[0]!;
  if (!button.closest('[data-slot="record-edit-bar"]')) return "«Sửa» not at the head of the body";
  if (root.firstElementChild !== button.closest('[data-slot="record-edit-bar"]'))
    return "«Sửa» not at the head of the body";
  if (!OUTLINE_ONLY.every((c) => button.classList.contains(c)))
    return "«Sửa» is not an outline button";
  return null;
}

/** What is wrong with the edit state, or null: ten inputs, three lines of read text, no dialog, «Thôi» and «Lưu». */
function editStateWrong(root: Element): string | null {
  for (const [key, name] of [
    ["Listing.buildingName", LABELS.building],
    ["Listing.subdivisionName", LABELS.subdivision],
    ["Unit.unitKind", LABELS.unitKind],
  ] as const) {
    const line = root.querySelector(`[data-field="${key}"]`);
    if (!line) return `${name} missing`;
    if (line.querySelector("input, [role=combobox]")) return `${name} is an input`;
  }
  const inputs = [...root.querySelectorAll("[data-edit-field]")].map((el) =>
    el.getAttribute("data-edit-field"),
  );
  if (inputs.length !== 10) return `edit state holds ${inputs.length} inputs, wants 10`;
  if (inputs.join() !== TEN.join()) return "inputs out of the record's order";
  if (document.querySelector('[role="dialog"]')) return "edit opened a dialog";
  for (const part of ["listing-unit", "listing-offer"]) {
    const head = root.querySelector(`[data-slot="${part}"] [data-slot="record-section-header"]`);
    if ([...(head?.querySelectorAll("button") ?? [])].some((b) => b.textContent === LABELS.edit))
      return `«Sửa» at the head of ${part}`;
  }
  const foot = [...root.querySelectorAll('[data-slot="record-edit-foot"] button')].map(
    (b) => b.textContent,
  );
  if (foot.join() !== [FRAME_COPY.confirm.cancel, RECORD_COPY.detailsSubmit].join())
    return "foot without «Thôi» and «Lưu»";
  return null;
}

describe("E5 · một Sửa", () => {
  it("one outline «Sửa» at the head of the body; pressed, ten inputs in place, Toà, Dự án, Loại căn as text, «Thôi» and «Lưu»", async () => {
    render(<Record id={PLAIN} api={fakeApi().api} />);
    expect(oneEditWrong(body())).toBeNull();
    expect(body().querySelectorAll("input")).toHaveLength(0);
    await startEdit();
    expect(body().getAttribute("data-record-mode")).toBe("edit");
    expect(editStateWrong(body())).toBeNull();
    // Entering puts the focus on the first input, the asking price.
    expect(document.activeElement).toBe(field("listPrice"));
    // Each input's label is the read record's label, in its column (RecordField, T1).
    const price = body().querySelector('[data-field="Listing.listPrice"] label');
    expect(price?.textContent).toBe(LABELS.listPrice);
  });

  it("a sold listing has no «Sửa» but its reason line; a company admin has neither", () => {
    render(<Record id={SOLD} api={fakeApi().api} />);
    expect(editButton()).toBeNull();
    expect(document.querySelector('[data-slot="record-edit-locked"]')?.textContent).toBe(
      RECORD_COPY.blocked(LABELS.unit, label("StatusClosed"), LABELS.edit!),
    );
    cleanup();
    render(<Record id={PLAIN} api={fakeApi().api} role="CompanyAdmin" />);
    expect(editButton()).toBeNull();
    expect(document.querySelector('[data-slot="record-edit-locked"]')).toBeNull();
  });

  it("break: a second «Sửa» left on the unit section, or Toà drawn as an input, is named", async () => {
    render(<Record id={PLAIN} api={fakeApi().api} />);
    const copy = body().cloneNode(true) as Element;
    const extra = document.createElement("button");
    extra.textContent = LABELS.edit!;
    copy
      .querySelector('[data-slot="listing-unit"] [data-slot="record-section-header"]')!
      .append(extra);
    expect(oneEditWrong(copy)).toBe("record holds 2 «Sửa» buttons, wants 1");
    await startEdit();
    const edited = body().cloneNode(true) as Element;
    edited
      .querySelector('[data-field="Listing.buildingName"] [data-slot="record-field-text"]')!
      .append(document.createElement("input"));
    expect(editStateWrong(edited)).toBe("Toà is an input");
  });
});

// ---- E6 · «một Lưu» --------------------------------------------------------------------------------------------------

/** What is wrong with the writes one «Lưu» sent, or null: one record change. */
function oneSaveWrong(writes: readonly ListingChange[]): string | null {
  if (writes.length !== 1) return `save sent ${writes.length} requests, wants 1`;
  if (writes[0]!.field !== "record") return "save is not one record change";
  return null;
}

/** Whether a refused part's reason stands under that part's input, or the message that says where it went instead. */
function refusedPlaceWrong(root: Element, key: string): string | null {
  const under = root
    .querySelector(`[data-edit-field="${key}"]`)
    ?.closest('[data-slot="record-field"]');
  if (
    under?.querySelector('[data-slot="record-field-error"]')?.textContent ===
    RECORD_COPY.editPartRefused
  )
    return null;
  return "attribute error not under its input";
}

describe("E6 · một Lưu", () => {
  it("price, an attribute and a detail changed: one request with the three parts; «Hoàn tác» one more that puts back all three", async () => {
    const { api, writes, saved } = fakeApi();
    const before = listings.find((l) => l.id === PLAIN)!;
    render(<Record id={PLAIN} api={api} />);
    await startEdit();
    await type("listPrice", "4,65 tỷ");
    await type("livingArea", "70,5");
    await type("legalStatus", "Sổ hồng [MAU]");
    await pressSaveAsked(() => writes.length);
    expect(oneSaveWrong(writes)).toBeNull();
    expect(writes[0]).toEqual({
      field: "record",
      listPrice: 4_650_000_000,
      unitAttributes: { livingArea: 70.5 },
      details: { legalStatus: "Sổ hồng [MAU]" },
    });
    // Back to reading, the focus on «Sửa».
    expect(body().getAttribute("data-record-mode")).toBeNull();
    expect(document.activeElement).toBe(editButton());
    // The toast's «Hoàn tác» sends the one record change that puts the three parts back.
    const [, options] = toastMock.mock.calls.at(-1)!;
    await act(async () => (options as { action: { onClick: () => void } }).action.onClick());
    await vi.waitFor(() => expect(writes).toHaveLength(2));
    expect(writes[1]).toEqual({
      field: "record",
      ...(before.listPrice === undefined ? {} : { listPrice: before.listPrice }),
      unitAttributes: { livingArea: before.livingArea ?? null },
      details: { legalStatus: before.legalStatus ?? null },
    });
    expect(saved.get(PLAIN)?.legalStatus).toBe(before.legalStatus);
  });

  it("the server refuses the attributes: the reason under that input, every word kept, still editing", async () => {
    const why: Invalid = { rule: "record", part: "unitAttributes", why: { rule: "attributes" } };
    const { api } = fakeApi(["fault"], why);
    render(<Record id={PLAIN} api={api} />);
    await startEdit();
    await type("floor", "15A");
    await type("financing", "Không vay [MAU]");
    await pressSave();
    expect(refusedPlaceWrong(body(), "floor")).toBeNull();
    expect(document.querySelector('[data-slot="record-edit-error"]')).toBeNull();
    expect(field("floor").value).toBe("15A");
    expect(field("financing").value).toBe("Không vay [MAU]");
    expect(body().getAttribute("data-record-mode")).toBe("edit");
  });

  it("offline: one line right above the foot's buttons, every word kept", async () => {
    const { api, writes } = fakeApi(["offline"]);
    render(<Record id={PLAIN} api={api} />);
    await startEdit();
    await type("listPrice", "5 tỷ");
    await pressSaveAsked(() => writes.length);
    const line = document.querySelector('[data-slot="record-edit-error"]')!;
    expect(line.textContent).toBe(RECORD_COPY.editFailed("offline"));
    expect(line.nextElementSibling?.querySelector('[data-slot="record-edit-save"]')).not.toBeNull();
    expect(field("listPrice").value).toBe("5 tỷ");
  });

  it("only what the person changed is sent: a price-only «Lưu» leaves an own area of 1.200 m² alone", async () => {
    // S4 round 1: the area input showed «1.200» (vi-VN grouping), read back as 1,2 and rewritten on every save.
    const { api, writes } = fakeApi();
    await api.write(PLAIN, { field: "unitAttributes", livingArea: 1200 }, NOW.toISOString());
    render(<Record id={PLAIN} api={api} />);
    await startEdit();
    expect(field("livingArea").value).toBe("1200");
    await type("listPrice", "5 tỷ");
    await pressSaveAsked(() => writes.length);
    expect(writes.at(-1)).toEqual({ field: "record", listPrice: 5_000_000_000 });
  });

  it("after a conflict «Lưu» is gone: only «Thôi», which shows the new version", async () => {
    // S4 round 1: a second «Lưu» after a conflict sent the other person's changed fields back with the old values.
    const { api, writes } = fakeApi(["conflict"]);
    render(<Record id={PLAIN} api={api} />);
    await startEdit();
    await type("listPrice", "5 tỷ");
    await pressSaveAsked(() => writes.length);
    expect(document.querySelector('[data-slot="record-edit-error"]')?.textContent).toBe(
      RECORD_COPY.editFailed("conflict"),
    );
    expect(document.querySelector('[data-slot="record-edit-save"]')).toBeNull();
    expect(document.querySelector('[data-slot="record-edit-cancel"]')).not.toBeNull();
    expect(writes).toHaveLength(1);
  });

  it("break: a save split into three writes, or the refused part's reason moved above the buttons, is named", async () => {
    const split: ListingChange[] = [
      { field: "listPrice", listPrice: 4_650_000_000 },
      { field: "unitAttributes", livingArea: 70.5 },
      { field: "details", legalStatus: "Sổ hồng [MAU]" },
    ];
    expect(oneSaveWrong(split)).toBe("save sent 3 requests, wants 1");
    const why: Invalid = { rule: "record", part: "unitAttributes", why: { rule: "attributes" } };
    render(<Record id={PLAIN} api={fakeApi(["fault"], why).api} />);
    await startEdit();
    await type("floor", "15A");
    await pressSave();
    const copy = body().cloneNode(true) as Element;
    const error = copy.querySelector('[data-slot="record-field-error"]')!;
    copy.querySelector('[data-slot="record-edit-foot"]')!.prepend(error);
    expect(refusedPlaceWrong(copy, "floor")).toBe("attribute error not under its input");
  });
});

// ---- E7 · «rời khi đang sửa» -----------------------------------------------------------------------------------------

/** The record panel over two rows, the record in it as the inventory grid draws it. */
function Panel({ api, bodyOf }: { api: DetailsEditApi; bodyOf?: (id: string) => ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(PLAIN);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <DetailsEditProvider api={api}>
        <RecordPanel
          ids={[PLAIN, OTHER]}
          openId={openId}
          onNavigate={setOpenId}
          render={(id) => ({
            title: id,
            body: bodyOf?.(id) ?? (
              <ListingRecordFull
                key={id}
                view={listingView(
                  rows.find((r) => r.id === id)!,
                  HEADERS,
                )}
                data={records[id]!}
                labels={LABELS}
              />
            ),
          })}
        />
      </DetailsEditProvider>
    </SessionRoles>
  );
}

const shownId = () =>
  document.querySelector('[data-slot="record-panel"]')?.getAttribute("data-record-id") ?? null;
const headButton = (name: string) =>
  document.querySelector<HTMLElement>(
    `[data-slot="record-panel-header"] button[aria-label="${name}"]`,
  )!;

/** What leaving by «Sau» did after a change, or null when it asked «Bỏ thay đổi?» and stayed on the record. */
function leaveWrong(from: string): string | null {
  const ask = document.querySelector('[data-slot="record-leave"]');
  if (shownId() !== from || !ask) return "left with changes by «Sau» without asking";
  if (!ask.textContent?.includes(FRAME_COPY.discard.title))
    return "the question is not «Bỏ thay đổi?»";
  const names = [...ask.querySelectorAll("button")].map((b) => b.textContent);
  if (names.join() !== [FRAME_COPY.discard.discard, FRAME_COPY.discard.stay].join())
    return "the question without «Bỏ thay đổi» and «Ở lại»";
  return null;
}

describe("E7 · rời khi đang sửa", () => {
  it("a changed price: «Sau» asks; «Ở lại» keeps the words; «Bỏ thay đổi» walks on, reading", async () => {
    render(<Panel api={fakeApi().api} />);
    await startEdit();
    await type("listPrice", "5 tỷ");
    await act(async () => fireEvent.click(headButton(GRID_COPY.record.next)));
    expect(leaveWrong(PLAIN)).toBeNull();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.stay })),
    );
    await vi.waitFor(() => expect(document.querySelector('[data-slot="record-leave"]')).toBeNull());
    expect(field("listPrice").value).toBe("5 tỷ");
    await act(async () => fireEvent.click(headButton(GRID_COPY.record.next)));
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard })),
    );
    expect(shownId()).toBe(OTHER);
    expect(body().getAttribute("data-record-mode")).toBeNull();
  });

  it("«Thôi» and Esc ask the same; nothing changed leaves at once, no question", async () => {
    render(<Panel api={fakeApi().api} />);
    await startEdit();
    await type("financing", "Vay 50% [MAU]");
    await act(async () =>
      fireEvent.click(document.querySelector('[data-slot="record-edit-cancel"]')!),
    );
    expect(document.querySelector('[data-slot="record-leave"]')).not.toBeNull();
    await act(async () =>
      fireEvent.click(screen.getByRole("button", { name: FRAME_COPY.discard.discard })),
    );
    expect(body().getAttribute("data-record-mode")).toBeNull();
    // Unchanged: «Sửa», then «Sau» walks at once.
    await startEdit();
    await act(async () => fireEvent.click(headButton(GRID_COPY.record.next)));
    expect(document.querySelector('[data-slot="record-leave"]')).toBeNull();
    expect(shownId()).toBe(OTHER);
    // Changed again, Esc asks.
    await startEdit();
    await type("listPrice", "5 tỷ");
    await act(async () => fireEvent.keyDown(field("listPrice"), { key: "Escape" }));
    expect(document.querySelector('[data-slot="record-leave"]')).not.toBeNull();
  });

  it("break: a body that keeps its change to itself walks away by «Sau» without asking", async () => {
    // A copy of the edit body without the panel's question: a bare input.
    render(<Panel api={fakeApi().api} bodyOf={() => <input data-edit-field="listPrice" />} />);
    await type("listPrice", "5 tỷ");
    await act(async () => fireEvent.click(headButton(GRID_COPY.record.next)));
    expect(leaveWrong(PLAIN)).toBe("left with changes by «Sau» without asking");
  });
});
