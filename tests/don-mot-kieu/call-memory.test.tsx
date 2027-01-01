// @vitest-environment jsdom
// Row NQ-C, AC-6: every place that records a call × everything that draws its screen again. The inventory page draws its
// grid anew when the person goes to another address (GridVisits), and Today is another page: a mark kept inside either was
// lost on the way, the page then read the unit at the version the lost call left, and the server kept a second call without a
// word. The memory stands in the frame of the signed-in pages; it goes with the person and the company.
// From Today a call is recorded in the unit's record beside the list, and on a phone in a sheet (0110): both are places here.
// Where the page is not read again for the address (row BL-1) the grid stays, and only its list is drawn anew.
// The server here judges by version, as /api/v1 does.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { RecordPanel } from "@/components/candidate/record-panel";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { notifyResult } from "@/components/templates/notify";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { holdBack, type TodayQueue } from "@/modules/listings";
import { UNHEARD_HEADER } from "@/modules/listings/owner-call";
import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import { geoTree } from "@/modules/listings/ui/geo-tree";
import { GridVisits } from "@/modules/listings/ui/grid-visit";
import type { InventoryField } from "@/modules/listings/ui/inventory-rows";
import { inventoryOpening } from "@/modules/listings/ui/opening-filters";
import { QUERY_WORD } from "@/modules/listings/ui/query-words";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import { CALL_COPY as C, callFailed } from "@/modules/listings/ui/record-parts/call-copy";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import {
  enterCallMode,
  leaveCallMode,
  useCallModeOf,
} from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";
import { useListingCellEdit } from "@/modules/listings/ui/use-listing-cell-edit";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "../hom-nay-kho";
import { emptyRecord, leaveRecord, unitsFor } from "../support/today-units";
import { CALLED_AT, PressBook } from "../mot-lan-luu/press-book";

const news = vi.hoisted(() => ({ hear: new Set<() => void>() }));
vi.mock("@/modules/identity", async (original) => ({
  ...(await original<typeof import("@/modules/identity")>()),
  onSessionChanged: (hear: () => void) => {
    news.hear.add(hear);
    return () => news.hear.delete(hear);
  },
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
const address = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(address.search),
}));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("@/modules/identity/server", () => ({
  currentSession: async () => ({
    userId: "u-1",
    name: "[Tên]",
    email: "dau-chu@example.test",
    company: { id: "co-1", name: "[Sàn]" },
    companies: [{ id: "co-1", name: "[Sàn]" }],
    roles: ["ListAgent"],
  }),
  databaseConfigured: () => false,
}));
vi.mock("@/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
// What the page's reading of its units brings in beside the pure rules used here.
vi.mock("@/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));
vi.setConfig({ testTimeout: 20_000 });

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const HERE = "l-001";
const UNIT = "[Toà] · A-01";
const LOOK = callFailed("offline", w, true);
const NO_ROWS: never[] = [];
const NO_HEADERS = {} as Record<InventoryField, string>;

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

let server: {
  status: "Active" | "Hold";
  version: number;
  kept: number;
  sent: number;
  answer: (lost: boolean) => void;
  /** Set: it knows a press it kept, as the server does since row mot-lan-luu-mot-dong. */
  book: PressBook | null;
};
const listing = (): Listing => ({
  id: HERE,
  companyId: "co-1",
  buildingName: "[Toà]",
  unitNumber: "A-01",
  standardStatus: server.status,
  listPrice: 3_000_000_000,
  feeInclusion: "Included",
  listAgentKey: "agent-a",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
  version: server.version,
});

beforeEach(() => {
  setWidth(false);
  sessionStorage.clear();
  vi.mocked(notifyResult).mockClear();
  server = { status: "Active", version: 4, kept: 0, sent: 0, answer: () => {}, book: null };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method !== "PATCH")
        return String(input).includes("fee-schedule")
          ? Response.json({ items: defaultFeeSchedule() })
          : emptyRecord();
      server.sent += 1;
      const again = server.book?.again(String(input), init, listing());
      if (again) return again;
      const { version } = JSON.parse(String(init.body)) as { version: number };
      // With the book it goes over the calls the page says it never heard of, as movedByOwnCalls does: all are its own here.
      const unheard = server.book ? Number(new Headers(init.headers).get(UNHEARD_HEADER) ?? 0) : 0;
      if (version > server.version || server.version - version > unheard)
        return Response.json({ error: "conflict", current: listing() }, { status: 409 });
      server.kept += 1;
      server.book?.keep(String(input), init);
      server.version += 1;
      const kept = listing();
      // Kept at once; the answer comes, or is lost, when the test says so.
      return new Promise<Response>((done, fail) => {
        server.answer = (lost) =>
          lost ? fail(new TypeError("Failed to fetch")) : done(Response.json({ listing: kept }));
      });
    }),
  );
});
afterEach(() => {
  cleanup();
  leaveRecord();
  vi.unstubAllGlobals();
});

type GridPlace = "the call mode" | "the sheet of the record";
type TodayPlace = "Today" | "Today's reminders";
type Place = GridPlace | TodayPlace | `${TodayPlace}, on a phone`;
const GRID: Place[] = ["the call mode", "the sheet of the record"];
const TODAY: Place[] = [
  "Today",
  "Today's reminders",
  "Today, on a phone",
  "Today's reminders, on a phone",
];
const PLACES = [...GRID, ...TODAY];
const isToday = (place: Place | null) => place?.startsWith("Today") === true;
const isPhone = (place: Place | null) => place?.endsWith(", on a phone") === true;
/** Recorded in the record's own call mode, beside a grid or a list; else in a sheet. */
const inRecord = (place: Place) => place === "the call mode" || (isToday(place) && !isPhone(place));

/** How many grids there were: a person who goes on in the same one has what it knows. */
let grids = 0;
/**
 * The grid's side of the inventory page: it reads its listings as it is drawn, and lends its records its write. Its list,
 * with the open record, is drawn anew at another address the grid opens in place; what the grid itself holds stays.
 */
function Grid({ place }: { place: Place }) {
  useState(() => ++grids);
  const { reopened } = usePlaceChange();
  const [listings] = useState(() => [listing()]);
  const [tick, setTick] = useState(0);
  const [door] = useState(() => httpSaveDoor());
  const edit = useListingCellEdit({
    rows: NO_ROWS,
    listings,
    headers: NO_HEADERS,
    labels: undefined,
    door,
  });
  const api: DetailsEditApi = {
    write: edit.writeListing,
    saved: edit.savedListing,
    refusal: edit.refusalOf,
    changed: () => setTick((n) => n + 1),
    tick,
  };
  const calling = useCallModeOf(HERE);
  const { Component } = RECORD_CALL_MODE;
  const body = calling ? (
    <Component listing={listings[0]!} unitName={UNIT} w={w} many={false} />
  ) : place === "the sheet of the record" ? (
    <CallResultPanel
      listing={listings[0]!}
      unitName={UNIT}
      words={w}
      open
      onClose={() => {}}
      onDone={() => {}}
    />
  ) : null;
  return (
    <DetailsEditProvider api={api}>
      <RecordPanel
        key={reopened}
        ids={[HERE]}
        openId={HERE}
        onNavigate={() => {}}
        render={(id) => ({ title: id, body })}
      />
    </DetailsEditProvider>
  );
}

function Today() {
  const [state] = useState(() => {
    const seen = { listing: listing(), revealedAt: null };
    const due = server.status === "Active";
    const queue: TodayQueue = {
      held: Number(due),
      due: Number(due),
      items: due ? [{ ...seen, heldDays: null, reason: "never-confirmed" }] : [],
      reminders: due
        ? { items: [], kept: 0, asked: 0 }
        : { items: [{ ...seen, status: "Hold", days: 40 }], kept: 1, asked: 0 },
    };
    return { kind: "ready" as const, data: { queue } };
  });
  const [units] = useState(() => unitsFor(state.data.queue));
  return <TodayScreen state={state} units={units} dial={() => {}} />;
}

interface At {
  owner?: string;
  /** The query of the inventory's address. */
  search?: string;
  /** Null: a page with no call on it. */
  place: Place | null;
}
const ROWS = [
  {
    id: HERE,
    "Listing.unitNumber": "A-01",
    "Listing.buildingName": "[Toà]",
    "Listing.subdivisionName": "[Dự án]",
  },
];
const TREE = geoTree(ROWS, []);
const BUILDING = TREE[0]!.children[0]!.key;
/** The filters the inventory page opens its grid with for an address, as the page reads them. */
function openingOf(at: URLSearchParams) {
  if (at.has(QUERY_WORD.view)) return undefined;
  return inventoryOpening(at, ROWS, TREE).filters;
}
/** What Next was told when the page was last read, and the filters it was read with; null on another page. */
let read: { told: string; filters: ReturnType<typeof openingOf> } | null = null;
/** The page is read again only where Next is told another address (src/proxy.ts): a place or a status it never hears of. */
function filtersAt(search: string) {
  const at = new URLSearchParams(search);
  const told = String(holdBack(at)?.told ?? at);
  if (read?.told !== told) read = { told, filters: openingOf(at) };
  return read.filters;
}

/** The frame of the signed-in pages, and the page of the moment at its address and the width it is seen at. */
function page({ owner = "u-1 co-1", search = "", place }: At) {
  setWidth(isPhone(place));
  address.search = search;
  const onGrid = place !== null && !isToday(place);
  if (!onGrid) read = null;
  return (
    <SessionRoles roles={["ListAgent"]}>
      <LostCallMemory owner={owner}>
        {place === null ? (
          <p>[Trang khác]</p>
        ) : onGrid ? (
          <GridVisits filters={filtersAt(search)}>
            <Grid place={place} />
          </GridVisits>
        ) : (
          <Today key={place} />
        )}
      </LostCallMemory>
    </SessionRoles>
  );
}

const click = (el: Element) => act(async () => void fireEvent.click(el));
const dialog = () => screen.getByRole("dialog", { name: C.title(UNIT) });

/** Opens the call of the unit where it stands and picks «Giữ giá», or on a paused unit that the owner was talked to. */
async function open(place: Place) {
  if (place === "the call mode") await act(async () => enterCallMode(HERE));
  if (isToday(place))
    await click(document.querySelector(`[data-listing="${HERE}"]`)!.querySelector("button")!);
  const modes = document.querySelectorAll('[data-slot="record-panel"] [data-record-mode="call"]');
  if (isToday(place))
    expect(modes, "the one place of the call").toHaveLength(isPhone(place) ? 0 : 1);
  await click(document.querySelector('[data-call-choice="keep"], [data-call-outcome="Talked"]')!);
}
const save = (place: Place) =>
  click(
    inRecord(place)
      ? document.querySelector("[data-slot=call-save]")!
      : within(dialog()).getByRole("button", { name: C.save }),
  );
const says = () =>
  document.querySelector("[data-slot=call-problem], [data-slot=call-failed]")?.textContent ?? "";

const query = (word: string, value: string) => String(new URLSearchParams({ [word]: value }));
/**
 * What a person does between two calls, and where each takes the page: another address, another page, or both. `stays`:
 * the page is not read again, so the grid is the one it was and only its list is drawn anew.
 */
const TURNS: Record<string, { places: Place[]; stays?: true; steps: (from: Place) => At[] }> = {
  "looks a unit up": {
    places: GRID,
    steps: (place) => [{ place, search: query(QUERY_WORD.unit, "A-01") }],
  },
  "goes to a building of the tree": {
    places: GRID,
    stays: true,
    steps: (place) => [{ place, search: query(QUERY_WORD.place, BUILDING) }],
  },
  "presses a status shortcut": {
    places: GRID,
    stays: true,
    steps: (place) => [{ place, search: query(QUERY_WORD.status, "Active") }],
  },
  "opens a saved view": {
    places: GRID,
    steps: (place) => [{ place, search: query(QUERY_WORD.view, "v-1") }],
  },
  "goes to another page and comes back": {
    places: PLACES,
    steps: (place) => [{ place: null }, { place }],
  },
  "goes to Today": { places: GRID, steps: () => [{ place: "Today" }] },
  "goes to Today on a phone": { places: GRID, steps: () => [{ place: "Today, on a phone" }] },
  "goes to the inventory": { places: TODAY, steps: () => [{ place: "the call mode" }] },
};
const cells = Object.entries(TURNS).flatMap(([turn, { places }]) =>
  places.map((from) => ({ from, turn })),
);

/**
 * The very call saved again after it was left (row mot-lan-luu-mot-dong): the server is asked, and says when it kept it.
 * Today's «Gọi chỉnh giá» saves a call too since the one record frame, so it is asked the same.
 */
const ONCE_MORE = (from: Place) =>
  C.onceMore(C.outcome(from.startsWith("Today's reminders") ? "Talked" : "PriceKept"), CALLED_AT);
const question = () =>
  document.querySelector("[data-slot=call-ask], [data-slot=call-problem]")?.textContent ?? "";
const onceMore = () => click(screen.getByRole("button", { name: C.confirmOnceMore }));

async function lose(from: Place) {
  read = null;
  if (from.startsWith("Today's reminders")) server.status = "Hold";
  const view = render(page({ place: from }));
  await act(async () => {});
  await open(from);
  await save(from);
  expect(server.kept).toBe(1);
  return view;
}
const drawn = () => document.querySelector('[data-slot="record-panel"], [data-listing]')!;
async function go(view: ReturnType<typeof render>, steps: At[], stays?: boolean) {
  const before = drawn();
  const had = grids;
  leaveCallMode();
  for (const step of steps) await act(async () => view.rerender(page(step)));
  // The ground of every case: the screen is a new one. On the same screen the place itself would still know.
  expect(before.isConnected, "the screen was not drawn again").toBe(false);
  if (stays) expect(grids - had, "the grid went, and the product keeps it").toBe(0);
  return steps.at(-1)!.place!;
}

describe("a lost answer is remembered when the screen is drawn again", () => {
  it("every place and everything a person does there is a case", () => {
    expect(cells).toHaveLength(22);
  });

  it.each(cells)("$from · the person $turn: asked first, nothing kept", async ({ from, turn }) => {
    server.book = new PressBook();
    const view = await lose(from);
    await act(async () => server.answer(true));
    const to = await go(view, TURNS[turn]!.steps(from), TURNS[turn]!.stays);
    await open(to);
    await save(to);
    expect(server.kept, "the call was kept twice and nothing said so").toBe(1);
    expect(question()).toContain(ONCE_MORE(from));
    await onceMore();
    expect(server.kept, "whoever has looked may still save").toBe(2);
    expect(server.sent, "whoever has looked may still save").toBe(3);
  });

  it.each(cells)(
    "$from · the person $turn while the call is being saved, then its answer is lost: asked first",
    async ({ from, turn }) => {
      server.book = new PressBook();
      const view = await lose(from);
      const to = await go(view, TURNS[turn]!.steps(from), TURNS[turn]!.stays);
      await open(to);
      await save(to);
      await act(async () => server.answer(true));
      expect(server.kept, "sent beside a call nobody knows of").toBe(1);
      expect(question()).toContain(ONCE_MORE(from));
      await onceMore();
      expect(server.kept, "whoever has looked may still save").toBe(2);
      expect(server.sent).toBe(3);
    },
  );

  it.each(PLACES)(
    "control: %s, drawn again while the call is being saved, and it is saved: the next one goes",
    async (from) => {
      const view = await lose(from);
      const to = await go(view, TURNS["goes to another page and comes back"]!.steps(from));
      await open(to);
      await save(to);
      expect(server.sent, "it did not wait for the one before").toBe(1);
      await act(async () => server.answer(false));
      expect(server.kept).toBe(2);
    },
  );
});

describe("a lost answer is nobody else's", () => {
  const OTHERS: Record<
    string,
    (view: ReturnType<typeof render>) => Promise<ReturnType<typeof render>>
  > = {
    "another person signs in": async (view) => {
      await go(view, [
        { owner: "u-2 co-1", place: "the call mode", search: query(QUERY_WORD.status, "Active") },
      ]);
      return view;
    },
    "the person moves to another company": async (view) => {
      await go(view, [
        { owner: "u-1 co-2", place: "the call mode", search: query(QUERY_WORD.status, "Active") },
      ]);
      return view;
    },
    "another tab signs out or moves to another company": async (view) => {
      await act(async () => news.hear.forEach((hear) => hear()));
      await go(view, [{ place: "the call mode", search: query(QUERY_WORD.status, "Active") }]);
      return view;
    },
    "the person signs out and in again": async (view) => {
      leaveCallMode();
      view.unmount();
      return render(page({ place: "the call mode" }));
    },
  };
  it.each(Object.entries(OTHERS))("%s: the first press sends", async (_, change) => {
    const view = await lose("the call mode");
    await act(async () => server.answer(true));
    await change(view);
    await open("the call mode");
    await save("the call mode");
    expect(server.sent, "held back by another's lost answer").toBe(2);
    expect(says()).not.toContain(LOOK);
  });

  it("an answer lost after the person changed says nothing to the next one", async () => {
    const view = await lose("the call mode");
    await go(view, [
      { owner: "u-2 co-1", place: "the call mode", search: query(QUERY_WORD.status, "Active") },
    ]);
    await act(async () => server.answer(true));
    await open("the call mode");
    await save("the call mode");
    expect(server.sent).toBe(2);
  });
});

it("the frame of the signed-in pages holds the memory around every page, for this person in this company", async () => {
  const { default: Frame } = await import("../../src/app/(app)/layout");
  const PAGE = <p>page</p>;
  const holds = (node: ReactNode, inside: string | null): string | null => {
    if (Array.isArray(node))
      return node.map((n) => holds(n as ReactNode, inside)).find((o) => o !== null) ?? null;
    if (!isValidElement(node)) return null;
    if (node === PAGE) return inside;
    const { type, props } = node as ReactElement<{ children?: ReactNode; owner?: string }>;
    return holds(props.children, type === LostCallMemory ? (props.owner ?? "") : inside);
  };
  expect(holds(await Frame({ children: PAGE }), null)).toBe("u-1 co-1");
});
