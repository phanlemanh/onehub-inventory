// @vitest-environment jsdom
// Row NQ-C, AC-6: every place that records a call × everything that draws its screen again. The inventory page draws its
// grid anew for each filter (key={JSON.stringify(filters)}), and Today is another page: a mark kept inside either was lost
// on the way, the page then read the unit at the version the lost call left, and the server kept a second call without a
// word. The memory stands in the frame of the signed-in pages; it goes with the person and the company. From Today a call is
// recorded in the unit's record beside the list, and on a phone in a sheet (0110): both are places here.
// The server here judges by version, as /api/v1 does.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { RecordPanel } from "@/components/candidate/record-panel";
import { notifyResult } from "@/components/templates/notify";
import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import type { InventoryField } from "@/modules/listings/ui/inventory-rows";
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
import { CALLED_AT, PressBook } from "../mot-lan-luu/press-book";
import { emptyRecord, leaveRecord, unitsFor } from "../support/today-units";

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
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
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
      if (version !== server.version)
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

/** The grid's side of the inventory page: it reads its listings as it is drawn, and lends its records its write. */
function Grid({ place }: { place: Place | null }) {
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
  return (
    <DetailsEditProvider api={api}>
      {calling ? (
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
      ) : null}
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
  /** What the grid is keyed by. */
  filters?: string;
  /** Null: a page with no call on it. */
  place: Place | null;
}
/** The frame of the signed-in pages, and the page of the moment at the width it is seen at. */
const page = ({ owner = "u-1 co-1", filters = "null", place }: At) => {
  setWidth(isPhone(place));
  return (
    <SessionRoles roles={["ListAgent"]}>
      <LostCallMemory owner={owner}>
        {isToday(place) ? (
          <Today key={place} />
        ) : (
          <RecordPanel
            key={filters}
            ids={[HERE]}
            openId={HERE}
            onNavigate={() => {}}
            render={(id) => ({ title: id, body: <Grid place={place} /> })}
          />
        )}
      </LostCallMemory>
    </SessionRoles>
  );
};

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

/** What a person does between two calls, and what each does to the page: another key, another page, or both. */
const TURNS: Record<string, { places: Place[]; steps: (from: Place) => At[] }> = {
  "looks a unit up": { places: GRID, steps: (place) => [{ place, filters: '{"q":"A-01"}' }] },
  "goes to a building of the tree": {
    places: GRID,
    steps: (place) => [{ place, filters: '{"building":"b-1"}' }],
  },
  "presses a status shortcut": {
    places: GRID,
    steps: (place) => [{ place, filters: '{"status":["Active"]}' }],
  },
  "opens a saved view": {
    places: GRID,
    steps: (place) => [{ place, filters: '{"view":"v-1"}' }],
  },
  "goes to another page and comes back": {
    places: PLACES,
    steps: (place) => [{ place: null, filters: "other" }, { place }],
  },
  "goes to Today": { places: GRID, steps: () => [{ place: "Today" }] },
  "goes to Today on a phone": { places: GRID, steps: () => [{ place: "Today, on a phone" }] },
  "goes to the inventory": { places: TODAY, steps: () => [{ place: "the call mode" }] },
};
const cells = Object.entries(TURNS).flatMap(([turn, { places }]) =>
  places.map((from) => ({ from, turn })),
);

/** The very call saved again after it was left (row mot-lan-luu-mot-dong): the server is asked, and says when it kept it. */
const ONCE_MORE = (from: Place) =>
  C.onceMore(C.outcome(from.startsWith("Today's reminders") ? "Talked" : "PriceKept"), CALLED_AT);
const question = () =>
  document.querySelector("[data-slot=call-ask], [data-slot=call-problem]")?.textContent ?? "";
const onceMore = () => click(screen.getByRole("button", { name: C.confirmOnceMore }));

async function lose(from: Place) {
  if (from.startsWith("Today's reminders")) server.status = "Hold";
  const view = render(page({ place: from }));
  await act(async () => {});
  await open(from);
  await save(from);
  expect(server.kept).toBe(1);
  return view;
}
async function go(view: ReturnType<typeof render>, steps: At[]) {
  leaveCallMode();
  for (const step of steps) await act(async () => view.rerender(page(step)));
  return steps.at(-1)!.place!;
}

describe("a lost answer is remembered when the screen is drawn again", () => {
  it.each(cells)("$from · the person $turn: asked first, nothing kept", async ({ from, turn }) => {
    server.book = new PressBook();
    const view = await lose(from);
    await act(async () => server.answer(true));
    const to = await go(view, TURNS[turn]!.steps(from));
    await open(to);
    await save(to);
    expect(server.kept, "the call was kept twice and nothing said so").toBe(1);
    expect(question()).toContain(ONCE_MORE(from));
    await onceMore();
    expect(server.sent, "whoever has looked may still save").toBe(3);
  });

  it.each(cells)(
    "$from · the person $turn while the call is being saved, then its answer is lost: asked first",
    async ({ from, turn }) => {
      server.book = new PressBook();
      const view = await lose(from);
      const to = await go(view, TURNS[turn]!.steps(from));
      await open(to);
      await save(to);
      await act(async () => server.answer(true));
      expect(server.kept, "sent beside a call nobody knows of").toBe(1);
      expect(question()).toContain(ONCE_MORE(from));
      await onceMore();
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
      await go(view, [{ owner: "u-2 co-1", place: "the call mode", filters: "n" }]);
      return view;
    },
    "the person moves to another company": async (view) => {
      await go(view, [{ owner: "u-1 co-2", place: "the call mode", filters: "n" }]);
      return view;
    },
    "another tab signs out or moves to another company": async (view) => {
      await act(async () => news.hear.forEach((hear) => hear()));
      await go(view, [{ place: "the call mode", filters: "n" }]);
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
    await go(view, [{ owner: "u-2 co-1", place: "the call mode", filters: "n" }]);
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
