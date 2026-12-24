// Row 3i, AC-10: two edits of one unit that overlap on the inventory grid, and «Hoàn tác» after them. Every expected value
// is written here by hand; none is read from the code under test. The door holds each save until it is let go, checks the
// version as the server does, and stamps its own time, so a cell that shows the browser's time is caught.
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import type { FieldKey } from "@/components/candidate/column-kind";
import type { Listing } from "@/generated/ontology";
import { applyChange, type ListingChange, type ListingSaveDoor } from "@/modules/listings";
import { inventoryRows } from "@/modules/listings/ui";
import { GRID_ATTRIBUTES, attributeCellFields } from "@/modules/listings/ui/attribute-cells";
import { useListingCellEdit } from "@/modules/listings/ui/use-listing-cell-edit";

import { ATTRIBUTE_WORDS } from "../../src/app/(app)/unit-attribute-words";

import {
  DETAIL_WORDS,
  DIRECTION_FIELD,
  EDIT_LABELS,
  FLOOR_FIELD,
  HEADERS,
  LAND,
  TOWNHOUSE,
  TYPE,
  TYPE_WORD,
  VILLA,
  applyButton,
  choose,
  desktopBrowser,
  flat,
  gridOf,
  listingOf,
  openCell,
  own,
  pasteOn,
  valueText,
  type Case,
} from "./bang-hang-du-cot";

const AREA = "Unit.livingArea";
const BEDS = "Unit.bedroomsTotal";
const PRICE = "Listing.listPrice";
const CONFIRMED = "Listing.lastConfirmedAt";

/** Which value a cell holds: before both edits, the one the first edit gives, the second's, or someone else's. */
type Which = "goc" | "dau" | "sau" | "may";
interface Value {
  /** What the listing keeps itself; undefined: nothing of its own, it follows the catalog. */
  keeps: string | number | undefined;
  source?: string;
  shows: string;
  /** What a person types, picks or pastes. */
  typed: string;
}
interface Cell {
  name: string;
  field: string;
  part: keyof Listing;
  sourcePart?: keyof Listing;
  pick?: true;
  values: Record<Which, Value>;
}
const typed = (v: string | number, shows = String(v), words = shows): Value => ({
  keeps: v,
  source: "Typed",
  shows,
  typed: words,
});

export const CELLS: readonly Cell[] = [
  {
    name: "Loại hình",
    field: TYPE,
    part: "propertySubType",
    sourcePart: "propertySubTypeSource",
    pick: true,
    values: {
      goc: typed(TOWNHOUSE, TYPE_WORD[TOWNHOUSE]),
      dau: typed(VILLA, TYPE_WORD[VILLA]),
      sau: typed(LAND, TYPE_WORD[LAND]),
      may: typed(VILLA, TYPE_WORD[VILLA]),
    },
  },
  {
    name: "Tầng",
    field: FLOOR_FIELD,
    part: "floor",
    sourcePart: "floorSource",
    values: {
      goc: { keeps: undefined, shows: "10", typed: "10" },
      dau: typed("15"),
      sau: typed("16"),
      may: typed("18"),
    },
  },
  {
    name: "Hướng",
    field: DIRECTION_FIELD,
    part: "directionFaces",
    sourcePart: "directionFacesSource",
    pick: true,
    values: {
      goc: { keeps: undefined, shows: "Đông", typed: "Đông" },
      dau: typed("Tây"),
      sau: typed("Nam"),
      may: typed("Bắc"),
    },
  },
  {
    name: "Diện tích",
    field: AREA,
    part: "livingArea",
    sourcePart: "livingAreaSource",
    values: {
      goc: { keeps: 70, source: "File", shows: "70 m²", typed: "70" },
      dau: typed(75, "75 m²", "75"),
      sau: typed(80, "80 m²", "80"),
      may: typed(90, "90 m²", "90"),
    },
  },
  {
    name: "Phòng ngủ",
    field: BEDS,
    part: "bedroomsTotal",
    sourcePart: "bedroomsTotalSource",
    values: {
      goc: { keeps: undefined, shows: "2", typed: "2" },
      dau: typed(3),
      sau: typed(4),
      may: typed(5),
    },
  },
  {
    name: "Giá chào",
    field: PRICE,
    part: "listPrice",
    values: {
      goc: { keeps: 3_000_000_000, shows: "3 tỷ", typed: "3 tỷ" },
      dau: { keeps: 3_100_000_000, shows: "3,1 tỷ", typed: "3,1 tỷ" },
      sau: { keeps: 3_200_000_000, shows: "3,2 tỷ", typed: "3,2 tỷ" },
      may: { keeps: 3_400_000_000, shows: "3,4 tỷ", typed: "3,4 tỷ" },
    },
  },
];
const cellNamed = (name: string) => CELLS.find((c) => c.name === name)!;
/**
 * The second cell of the same unit: the cell itself, one of the other kind (the price beside an attribute, the direction
 * beside the price), or another attribute. An attribute beside an attribute is a case of its own: the five are drawn
 * together, so an edit of one may cover another still on its way.
 */
const secondOf = (cell: Cell, on: "same" | "other" | "attribute"): Cell =>
  on === "same"
    ? cell
    : on === "other"
      ? cellNamed(cell.field === PRICE ? "Hướng" : "Giá chào")
      : cellNamed(cell.field === DIRECTION_FIELD || cell.field === PRICE ? "Diện tích" : "Hướng");

export const OVERLAPS = [
  { name: "sửa ô khác", paste: false, on: "other" },
  { name: "sửa ô thông tin khác", paste: false, on: "attribute" },
  { name: "sửa lại chính ô", paste: false, on: "same" },
  { name: "dán ô khác", paste: true, on: "other" },
  { name: "dán ô thông tin khác", paste: true, on: "attribute" },
  { name: "dán chính ô", paste: true, on: "same" },
] as const;
type Overlap = (typeof OVERLAPS)[number];

type Answer = "saved" | "fault" | "offline" | "conflict";
/** The day the listing says it was confirmed: before both edits, or the n-th save of the server's own clock. */
const DAY = { goc: "01", mot: "02", hai: "03", ba: "04", may: "20" } as const;
type Day = keyof typeof DAY;
const isoOf = (day: Day) => `2026-11-${DAY[day]}T02:00:00.000Z`;
const dayShown = (day: Day) => `09:00 ${DAY[day]}/11/2026`;
const SAVES: readonly Day[] = ["mot", "hai", "ba"];

interface Undo {
  /** Which notice's «Hoàn tác»: the first edit's or the second's. */
  of: "dau" | "sau";
  other: readonly [Which, Which];
  same: Which;
  day: Day;
}
interface Outcome {
  name: string;
  answers: readonly Answer[];
  /** The first cell and the second once every answer is in, when the second edit is on another cell. */
  other: readonly [Which, Which];
  /** The one cell, when the second edit is on it too. */
  same: Which;
  day: Day;
  undo: readonly Undo[];
}
export const OUTCOMES: readonly Outcome[] = [
  {
    name: "lưu–lưu",
    answers: ["saved", "saved"],
    other: ["dau", "sau"],
    same: "sau",
    day: "hai",
    undo: [
      { of: "sau", other: ["dau", "goc"], same: "dau", day: "ba" },
      { of: "dau", other: ["goc", "sau"], same: "goc", day: "ba" },
    ],
  },
  {
    name: "lỗi–lưu",
    answers: ["fault", "saved"],
    other: ["goc", "sau"],
    same: "sau",
    day: "mot",
    undo: [{ of: "sau", other: ["goc", "goc"], same: "goc", day: "hai" }],
  },
  {
    name: "mạng–lưu",
    answers: ["offline", "saved"],
    other: ["goc", "sau"],
    same: "sau",
    day: "mot",
    undo: [{ of: "sau", other: ["goc", "goc"], same: "goc", day: "hai" }],
  },
  {
    name: "lưu–lỗi",
    answers: ["saved", "fault"],
    other: ["dau", "goc"],
    same: "dau",
    day: "mot",
    undo: [{ of: "dau", other: ["goc", "goc"], same: "goc", day: "hai" }],
  },
  {
    name: "lỗi–lỗi",
    answers: ["fault", "fault"],
    other: ["goc", "goc"],
    same: "goc",
    day: "goc",
    undo: [],
  },
  {
    name: "xung đột",
    answers: ["conflict"],
    other: ["may", "may"],
    same: "may",
    day: "may",
    undo: [],
  },
];

/** The listing with a cell's value as it keeps it, source included. */
function holding(listing: Listing, cell: Cell, which: Which): Listing {
  const { keeps, source } = cell.values[which];
  const next = { ...listing } as Record<string, unknown>;
  for (const [part, value] of [
    [cell.part, keeps],
    [cell.sourcePart, source],
  ] as const) {
    if (part === undefined) continue;
    if (value === undefined) delete next[part];
    else next[part] = value;
  }
  return next as unknown as Listing;
}

/**
 * A door that holds each save until it is let go, answers as told, and keeps what it saved with its own time. `stale`:
 * the broken door of the red twin, which says «saved» with the listing as it was before the change.
 */
export function heldDoor(
  cases: readonly Case[],
  answers: Answer[],
  taken?: (l: Listing) => Listing,
  stale = false,
) {
  const kept = new Map(cases.map((c) => [`id-${c.code}`, listingOf(c)]));
  const sent: ListingChange[] = [];
  const waiting: (() => void)[] = [];
  let saves = 0;
  const door: ListingSaveDoor = {
    save: async ({ id, version, change }) => {
      await new Promise<void>((go) => waiting.push(go));
      sent.push(change);
      const answer = answers.shift() ?? "saved";
      const current = kept.get(id)!;
      if (answer === "conflict") {
        const theirs = {
          ...(taken?.(current) ?? current),
          version: current.version + 1,
          lastConfirmedAt: isoOf("may"),
        };
        kept.set(id, theirs);
        return { kind: "conflict", current: theirs };
      }
      if (answer !== "saved") return { kind: answer };
      if (version !== current.version) return { kind: "conflict", current };
      const next = applyChange(current, change, isoOf(SAVES[saves]!));
      if (!next.ok) return { kind: "invalid", why: next.why };
      saves += 1;
      kept.set(id, next.listing);
      return {
        kind: "saved",
        listing: stale ? { ...current, version: next.listing.version } : next.listing,
      };
    },
  };
  /** Lets the oldest save go; `letGo`: one by one, until none waits. */
  const one = () => act(async () => waiting.shift()!());
  const letGo = async () => {
    while (waiting.length > 0) await one();
  };
  return { door, sent, kept, one, letGo };
}

export async function typeIn(container: HTMLElement, code: string, field: string, words: string) {
  await openCell(container, code, field);
  const input = document.querySelector<HTMLInputElement>('[data-slot="cell-editor"] input')!;
  await act(async () => void fireEvent.change(input, { target: { value: words } }));
  await act(async () => void fireEvent.keyDown(input, { key: "Enter" }));
}
const edit = (container: HTMLElement, cell: Cell, which: Which) =>
  (cell.pick ? choose : typeIn)(container, "A", cell.field, cell.values[which].typed);
export async function paste(container: HTMLElement, code: string, field: string, words: string) {
  await pasteOn(container, code, field, words);
  await act(async () => void fireEvent.click(applyButton()));
}

/** Every «Hoàn tác» offered since the notices were cleared, oldest first. */
export const undosOffered = () =>
  vi.mocked(toast).mock.calls.flatMap((call) => {
    const action = (call[1] as { action?: { onClick: () => void } } | undefined)?.action;
    return action ? [action] : [];
  });

/** What every cell of the unit shows, by column. */
const rowShown = (container: HTMLElement) =>
  new Map(
    [...container.querySelectorAll<HTMLElement>('tr[data-row-id="id-A"] td[data-col-id]')].map(
      (td) => [td.getAttribute("data-col-id")!, valueText(td)],
    ),
  );

/** One case: the first edit on its way, the second over it, the answers, then perhaps one «Hoàn tác». Its faults, named. */
export async function overlapCase(
  cell: Cell,
  overlap: Overlap,
  outcome: Outcome,
  undo?: Undo,
  stale = false,
): Promise<string[]> {
  const name = [
    `chong: ${cell.name}`,
    overlap.name,
    outcome.name,
    ...(undo ? [`Hoàn tác lần ${undo.of === "dau" ? "đầu" : "sau"}`] : []),
  ].join(" › ");
  const same = overlap.on === "same";
  const second = secondOf(cell, overlap.on);
  const base: Case = {
    code: "A",
    own: {
      ...(cell.field === TYPE ? own("propertySubType", TOWNHOUSE, "Typed") : {}),
      ...own("livingArea", 70 as never, "File"),
      listPrice: 3_000_000_000,
      lastConfirmedAt: isoOf("goc"),
    },
    catalog: flat({ floor: "10", directionFaces: "Đông", bedroomsTotal: 2, livingArea: 68 }),
  };
  const { door, kept, letGo } = heldDoor(
    [base],
    [...outcome.answers],
    (l) => holding(holding(l, cell, "may"), second, "may"),
    stale,
  );
  vi.mocked(toast).mockClear();
  const { container } = render(gridOf([base], { door }));
  const before = rowShown(container);
  const faults: string[] = [];
  const see = (when: string, want: ReadonlyMap<string, string>) => {
    const got = rowShown(container);
    for (const [field, shows] of new Map([...before, ...want])) {
      // While a save waits, the confirmed time is the browser's; only the end is held to the server's.
      if (when === "đang chờ" && field === CONFIRMED) continue;
      if (got.get(field) !== shows)
        faults.push(`${name} › ${when}: ${field} hiện «${got.get(field)}», chờ «${shows}»`);
    }
  };
  const words = (first: Which, last: Which) =>
    new Map([
      [cell.field, cell.values[first].shows],
      [second.field, second.values[last].shows],
    ]);
  const holds = (when: string, first: Which, last: Which, day: Day) => {
    const got = kept.get("id-A")!;
    let want: Listing = { ...got, lastConfirmedAt: isoOf(day) };
    want = holding(want, cell, first);
    want = holding(want, second, last);
    for (const part of [
      cell.part,
      cell.sourcePart,
      second.part,
      second.sourcePart,
      "lastConfirmedAt",
    ])
      if (part && got[part as keyof Listing] !== want[part as keyof Listing])
        faults.push(`${name} › ${when}: cửa giữ ${part}=${String(got[part as keyof Listing])}`);
  };
  const end = (when: string, other: readonly [Which, Which], alone: Which, day: Day) => {
    const [first, last] = same ? [alone, alone] : other;
    see(when, new Map([...words(first, last), [CONFIRMED, dayShown(day)]]));
    holds(when, first, last, day);
  };

  await edit(container, cell, "dau");
  if (overlap.paste) await paste(container, "A", second.field, second.values.sau.typed);
  else await edit(container, second, "sau");
  see("đang chờ", words(same ? "sau" : "dau", "sau"));
  await letGo();
  end("xong", outcome.other, outcome.same, outcome.day);
  if (undo) {
    const offered = undosOffered();
    // After a save and a fault, or a fault and a save, one notice offers it; after two saves, both do, in order.
    const action = outcome.undo.length === 2 ? offered[undo.of === "dau" ? 0 : 1] : offered[0];
    if (!action) faults.push(`${name}: không có Hoàn tác`);
    else {
      await act(async () => action.onClick());
      await letGo();
      end("sau Hoàn tác", undo.other, undo.same, undo.day);
    }
  }
  cleanup();
  return faults;
}

/** Red with every fault by name: an assertion of the runner would cut the list short. */
export function noFault(faults: readonly string[]) {
  if (faults.length > 0) throw new Error(faults.join("\n"));
}

/**
 * The grid of cases over some of the cells: every overlap × every way the answers come, and with `undo` every «Hoàn tác»
 * those offer, each on a grid of its own. It counts what it ran: a case that fell out is red.
 */
export function overlapGrid(names: readonly string[], undo: boolean) {
  const name = undo ? "luoi-hoan-tac" : "luoi-chong";
  vi.setConfig({ testTimeout: 180_000 });
  beforeAll(desktopBrowser);
  afterEach(cleanup);
  describe(undo ? "undo after edits that overlapped (E14)" : "edits that overlap (E14)", () => {
    let ran = 0;
    for (const cell of names.map(cellNamed))
      it(`${name}: ${cell.name} on its way, every edit over it and every answer`, async () => {
        const faults: string[] = [];
        for (const overlap of OVERLAPS)
          for (const outcome of OUTCOMES)
            for (const one of undo ? outcome.undo : [undefined]) {
              faults.push(...(await overlapCase(cell, overlap, outcome, one)));
              ran += 1;
            }
        noFault(faults);
      });
    it(`${name}-du: every case of the grid ran`, () => {
      expect(ran).toBe(names.length * 6 * (undo ? 5 : 6));
    });
  });
}

/** The grid's hook over one unit: the record and a page read again reach it here, not through a cell. */
export const hookOf = (of: Case, held: { door: ListingSaveDoor }) => {
  const words = {
    fields: attributeCellFields(GRID_ATTRIBUTES, ATTRIBUTE_WORDS),
    words: ATTRIBUTE_WORDS,
    catalogOf: () => of.catalog,
  };
  const headerOf = (field: FieldKey) => field;
  const onServerWork = () => {};
  const pageOf = (listing: Listing) => {
    const listings = [listing];
    const [row] = inventoryRows({
      listings,
      listingUnits: [{ listingId: `id-${of.code}`, upi: "u" }],
      units: [{ upi: "u", ...of.catalog! }],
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
    { initialProps: pageOf(listingOf(of)) },
  );
  const at = (field: string) => view.result.current.rows[0]![field as FieldKey];
  return { ...view, at, pageOf };
};
