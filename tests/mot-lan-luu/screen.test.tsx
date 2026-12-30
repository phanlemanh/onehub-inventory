// @vitest-environment jsdom
// Row mot-lan-luu-mot-dong (E3): the five lines of the table in _acceptance/mot-lan-luu-mot-dong/design.md at every
// place that records a call, over the grid's own write and the real save door. Each case reads what left the page (the code
// of the press and whether it asks), what the server kept, and the words on screen.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { OWN_PRESS_MS } from "@/components/candidate/own-press";
import { RecordPanel } from "@/components/candidate/record-panel";
import { notifyResult } from "@/components/templates/notify";
import type { ConceptCode } from "@/generated/labels";
import type { Listing, OwnerCallOutcome } from "@/generated/ontology";
import { defaultFeeSchedule, label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import { httpSaveDoor } from "@/modules/listings/ui/http-save-door";
import type { InventoryField } from "@/modules/listings/ui/inventory-rows";
import {
  DetailsEditProvider,
  type DetailsEditApi,
} from "@/modules/listings/ui/listing-details-edit";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import { LostCallMemory } from "@/modules/listings/ui/record-parts/call-lost";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import {
  enterCallMode,
  leaveCallMode,
  useCallModeOf,
} from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { useLastCalls } from "@/modules/listings/ui/record-parts/last-calls";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";
import { openMove } from "@/modules/listings/ui/record-parts/draft-move";
import { HISTORY_COPY } from "@/modules/listings/ui/history-copy";
import { READY_COPY } from "@/modules/listings/ui/photos/copy";
import { useListingCellEdit } from "@/modules/listings/ui/use-listing-cell-edit";
import { TODAY_COPY as T } from "@/modules/workspace/ui/today-copy";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { pressesKeepTime } from "../event-clock";
import { setWidth } from "../hom-nay-kho";
import { emptyRecord, leaveRecord, unitsFor } from "../support/today-units";

import { PressServer } from "./press-server";

const page = vi.hoisted(() => ({ refresh: () => {} }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => page.refresh() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("server-only", () => ({}));
// What the page's reading of its units brings in beside the pure rules used here.
vi.mock("../../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));
vi.setConfig({ testTimeout: 20_000 });
pressesKeepTime();

const w = (code: ConceptCode) => label(code);
const HERE = "l-001";
const UNIT = "[Toà] · A-01";
const START = new Date("2026-12-29T07:05:00Z");
const MINUTE = 60_000;
const NO_ROWS: never[] = [];
/** Given on the inventory page, so the grid takes the versions of a page read again. */
const onServerWork = () => {};
const NO_HEADERS = {} as Record<InventoryField, string>;

type Place = "the call mode" | "the call mode, no grid" | "the sheet of the record" | TodayPlace;
/**
 * The two lists of Today, whose rows have one button: beside the list it opens the unit's record in its call mode, on a phone
 * the sheet.
 */
type TodayPlace = `${"Today" | "Today's reminders"}, ${"beside the list" | "phone"}`;
const TODAY: TodayPlace[] = [
  "Today, beside the list",
  "Today, phone",
  "Today's reminders, beside the list",
  "Today's reminders, phone",
];
const isToday = (place: Place): place is TodayPlace => place.startsWith("Today");
/** The reminders hold a paused unit, which takes other results. */
const isPaused = (place: Place) => place.startsWith("Today's reminders");
/** The call mode; «no grid»: opened where no grid lends its write, so it saves through a door of its own. */
const isMode = (place: Place) =>
  place.startsWith("the call mode") || place.endsWith("beside the list");
/** The two under the inventory page, which stay open while the page reads its data again; Today draws itself anew. */
const RECORD: Place[] = ["the call mode", "the call mode, no grid", "the sheet of the record"];
const PLACES: Place[] = [...RECORD, ...TODAY];
/** The name of the save button of each place, as its sentence calls it. */
const BUTTON = (place: Place) => (isMode(place) ? M.save : C.save);

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

let server: PressServer;
const now = () => server.listings.get(HERE)!;
beforeEach(() => {
  vi.useFakeTimers({ now: START, toFake: ["Date"] });
  setWidth(false);
  sessionStorage.clear();
  vi.mocked(notifyResult).mockClear();
  server = new PressServer(new Map());
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    init?.method === "PATCH"
      ? server.patch(String(input), init)
      : Promise.resolve(
          String(input).includes("fee-schedule")
            ? Response.json({ items: defaultFeeSchedule() })
            : String(input).includes("/catalog/units")
              ? Response.json({ ...OTHER_UNITS, code: "A-02" })
              : emptyRecord(),
        ),
  );
});
afterEach(() => {
  cleanup();
  leaveRecord();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
const later = (ms: number) => vi.setSystemTime(Date.now() + ms);

/** The unit as the server holds it when the case begins: on sale, or paused for Today's reminders. */
function unit(place: Place, more: Partial<Listing> = {}) {
  server.listings.set(HERE, {
    id: HERE,
    companyId: "co-1",
    buildingName: "[Toà]",
    unitNumber: "A-01",
    propertySubType: "Condominium",
    livingArea: 70,
    standardStatus: isPaused(place) ? "Hold" : "Active",
    listPrice: 3_000_000_000,
    feeInclusion: "Included",
    listAgentKey: "agent-a",
    originalEntryTimestamp: "2026-11-02T03:00:00Z",
    version: 4,
    ...more,
  } as Listing);
}

/** The inventory side: the grid reads its listings as it is drawn, and lends its records its write. */
function Grid({ place, open, read }: { place: Place; open: boolean; read: number }) {
  const [held, setHeld] = useState({ read, listings: [now()] });
  if (held.read !== read) setHeld({ read, listings: [now()] });
  const [tick, setTick] = useState(0);
  const [door] = useState(() => httpSaveDoor());
  const edit = useListingCellEdit({
    rows: NO_ROWS,
    listings: held.listings,
    headers: NO_HEADERS,
    labels: undefined,
    door,
    onServerWork,
  });
  const api: DetailsEditApi = {
    write: edit.writeListing,
    saved: edit.savedListing,
    refusal: edit.refusalOf,
    changed: () => setTick((n) => n + 1),
    tick,
  };
  const calling = useCallModeOf(HERE);
  const calls = useLastCalls();
  const { Component } = RECORD_CALL_MODE;
  const listing = held.listings[0]!;
  if (place === "the call mode, no grid")
    return calling ? <Component listing={listing} unitName={UNIT} w={w} many={false} /> : null;
  return (
    <DetailsEditProvider api={api}>
      {calling ? <Component listing={listing} unitName={UNIT} w={w} many={false} /> : null}
      {open && place === "the sheet of the record" ? (
        <CallResultPanel
          listing={listing}
          unitName={UNIT}
          words={w}
          calls={calls}
          open
          onClose={() => drive.close()}
          onDone={() => {}}
        />
      ) : null}
    </DetailsEditProvider>
  );
}
function Today() {
  const [state] = useState(() => {
    const seen = { listing: now(), revealedAt: null };
    const paused = now().standardStatus === "Hold";
    const queue: TodayQueue = {
      held: Number(!paused),
      due: Number(!paused),
      items: paused ? [] : [{ ...seen, heldDays: null, reason: "never-confirmed" }],
      reminders: paused
        ? { items: [{ ...seen, status: "Hold", days: 40 }], kept: 1, asked: 0 }
        : { items: [], kept: 0, asked: 0 },
    };
    return { kind: "ready" as const, data: { queue } };
  });
  const [units] = useState(() => {
    const read = unitsFor(state.data.queue);
    const record = read.fullRecord.records[HERE]!;
    const unit = { ...record.unit, ...drive.catalog };
    const records = { [HERE]: { ...record, unit } };
    return { ...read, fullRecord: { ...read.fullRecord, records } };
  });
  return <TodayScreen state={state} units={units} dial={() => {}} />;
}

/** What the case does to the page: open and close the sheet, read the data again, load the page anew. */
const drive = {
  close: () => {},
  open: () => {},
  read: () => {},
  load: () => {},
  owner: "",
  /** What the catalog says of the unit, where the listing says another thing. */
  catalog: {} as { livingArea?: number },
};
function App({ place }: { place: Place }) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(0);
  const [load, setLoad] = useState(0);
  useEffect(() => {
    Object.assign(drive, {
      open: () => setOpen(true),
      close: () => setOpen(false),
      read: () => setRead((n) => n + 1),
      load: () => {
        setOpen(false);
        setLoad((n) => n + 1);
      },
    });
  }, []);
  return (
    <SessionRoles roles={["ListAgent"]}>
      <LostCallMemory key={load} owner={drive.owner}>
        {isToday(place) ? (
          <Today key={read} />
        ) : (
          <RecordPanel
            ids={[HERE]}
            openId={HERE}
            onNavigate={() => {}}
            render={(id) => ({ title: id, body: <Grid place={place} open={open} read={read} /> })}
          />
        )}
      </LostCallMemory>
    </SessionRoles>
  );
}

const tick = () => act(() => new Promise<void>((ok) => requestAnimationFrame(() => ok())));
const settle = async () => {
  await act(() => new Promise<void>((ok) => setTimeout(ok, 0)));
  await tick();
};
const click = async (el: Element | null | undefined, what = "the button") => {
  expect(el, what).toBeTruthy();
  await act(async () => void fireEvent.click(el!));
  await settle();
};
const q = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector);
const type = async (el: Element | null, value: string) => {
  expect(el, "the box to type in").toBeTruthy();
  await act(async () => void fireEvent.change(el!, { target: { value } }));
  await settle();
};

async function start(place: Place, more?: Partial<Listing>, catalog = {}) {
  unit(place, more);
  drive.catalog = catalog;
  setWidth(place.endsWith("phone"));
  drive.owner = "u-1 co-1";
  const view = render(<App place={place} />);
  await settle();
  return view;
}
/** Opens the call of the unit where this place opens it. */
async function open(place: Place) {
  if (isToday(place))
    await click(q(`[data-listing="${HERE}"]`)?.querySelector("button"), "the row's call button");
  else if (isMode(place)) await act(async () => enterCallMode(HERE));
  else await act(async () => drive.open());
  await settle();
}
const isOpen = () => q("[data-slot=call-save], [data-slot=call-result]") !== null;
/** Leaves by «Thôi», dropping what was typed. */
async function leave(place: Place) {
  await click(
    isMode(place) ? q("[data-slot=call-cancel]") : screen.getByRole("button", { name: C.cancel }),
    "«Thôi»",
  );
  const drop = q('[data-slot="record-leave-drop"]');
  if (drop) await click(drop);
  await settle();
  expect(isOpen(), "the call is still open").toBe(false);
}
const pickEl = (o: OwnerCallOutcome) =>
  q(
    `[data-call-outcome="${o}"], [data-call-choice="${{ PriceLowered: "lower", PriceKept: "keep", NoAnswer: "no-answer" }[o as string] ?? "none"}"]`,
  );
const PRICE = '[data-call-field="price"], [data-slot=call-result] input';
interface Words {
  outcome: OwnerCallOutcome;
  price?: string;
  note?: string;
}
async function say(place: Place, { outcome, price, note }: Words) {
  if (outcome === "Deposited") {
    await click(q('[data-call-choice="deal"]'), "the deal");
    await click(
      q('[data-call-outcome="Deposited"], [data-call-deal]'),
      "the first branch of the deal",
    );
  } else if (pickEl(outcome)?.getAttribute("aria-pressed") !== "true")
    await click(pickEl(outcome), outcome);
  if (price) await type(q(PRICE), price);
  if (note !== undefined && isMode(place)) await type(q("[data-call-field=note]"), note);
}
const saveButton = (place: Place) =>
  isMode(place) ? q("[data-slot=call-save]") : screen.queryByRole("button", { name: C.save });
/** Presses the save button, after reading what is said above it. */
const save = async (place: Place) => {
  if (says() !== "") await readIt();
  await click(saveButton(place), BUTTON(place));
  await settle();
};
const says = () => q("[data-slot=call-failed], [data-slot=call-problem]")?.textContent ?? "";
const asks = () => (q("[data-slot=call-ask]") ?? q("[data-slot=call-problem]"))?.textContent ?? "";
const more = () => screen.queryByRole("button", { name: C.confirmOnceMore });
/** Past the time in which a press still belongs to what brought the sentence up. */
const readIt = () => act(() => new Promise<void>((ok) => setTimeout(ok, OWN_PRESS_MS + 60)));
const told = () =>
  vi.mocked(notifyResult).mock.calls.map(([x]) => (x as { message: string }).message);
/** What is told of a call that was kept: Today says so of a unit that waits in its list for another call. */
const SAVED = (place: Place, o: OwnerCallOutcome) =>
  isToday(place) && o === "NoAnswer" ? T.stays(UNIT, w) : M.saved(UNIT);
const word = (o: OwnerCallOutcome) => C.outcome(o, "sale");
const QUESTION = (o: OwnerCallOutcome, hour = "14:05") =>
  `Bạn vừa ghi «${word(o)}» cho căn này lúc ${hour}. Ghi thêm một cuộc nữa?`;
/** The result cannot be saved twice: told when it was, with nothing to agree to. */
const JUST_SAVED = (o: OwnerCallOutcome, hour = "14:05") =>
  `Bạn vừa ghi «${word(o)}» cho căn này lúc ${hour}.`;
const AGAIN = (place: Place, why: "offline" | "fault" = "offline") =>
  `Chưa rõ cuộc gọi đã lưu chưa vì ${why === "offline" ? "mất kết nối mạng" : "máy chủ báo lỗi"}. ` +
  `Bấm «${BUTTON(place)}» lại là được, không bị ghi thành hai cuộc.`;
const LOOK =
  "Chưa rõ cuộc gọi đã lưu chưa vì mất kết nối mạng. Xem «Lịch sử» của căn trước khi ghi lại.";
const NEW_CODE = /^[0-9a-f-]{36}$/;

/**
 * What each place can say: a call only noted, a lower price, a result that moves the unit. Null: that place has none —
 * a paused unit takes no price, and its reminder is saved with the results of a paused unit.
 */
const SAY: Record<"noted" | "lower" | "moves", (place: Place) => Words | null> = {
  noted: () => ({ outcome: "NoAnswer" }),
  lower: (place) => (isPaused(place) ? null : { outcome: "PriceLowered", price: "2,9 tỷ" }),
  moves: (place) => ({ outcome: isPaused(place) ? "OwnerChangedMind" : "Deposited" }),
};
const cells = PLACES.flatMap((place) =>
  (["noted", "lower", "moves"] as const).flatMap((what) => {
    const words = SAY[what](place);
    return words ? [{ place, what, words }] : [];
  }),
);
/** The note is a part of the words where there is a box for it; the sheet has none, nor a floor, nor details. */
const OTHER = (place: Place): Words =>
  isMode(place) ? { outcome: "NoAnswer", note: "máy bận" } : { outcome: "Talked" };

async function lose(place: Place, words: Words, fate: "lost" | "broken" | "never" = "lost") {
  const view = await start(place);
  await open(place);
  await say(place, words);
  server.fates = [fate];
  await save(place);
  expect(server.sent).toHaveLength(1);
  return view;
}

/** A way to change the unit from its record beside Today's list with no call recorded; `answer` settles what becomes of it. */
interface Edit {
  way: string;
  sends: object;
  /** What the unit must hold for this way to be there. */
  unit?: Partial<Listing>;
  /** What the catalog must say of it. */
  catalog?: { livingArea: number };
  only?: (place: Place) => boolean;
  press: (answer: () => void, view: View) => Promise<void>;
  close?: (view: View) => Promise<void>;
}
type View = Awaited<ReturnType<typeof start>>;
const OTHER_UNIT = { kind: "unit", unitKey: "k-2", upi: "u-2", unitNumber: "A-02" };
const OTHER_UNITS = { projects: [], buildings: [], units: [OTHER_UNIT], near: [], keepers: {} };
/** The window turned narrow, or wide again, with the record still open. */
const turn = async (view: View, narrow: boolean) => {
  setWidth(narrow);
  await act(async () => view.rerender(<App place="Today, beside the list" />));
  await settle();
};
const EDITS: Edit[] = [
  {
    way: "the edit of the record",
    sends: { listPrice: 2_900_000_000 },
    press: async (answer) => {
      await click(q("[data-slot=record-edit]"), "«Sửa»");
      await type(q("#record-edit-listPrice"), "2,9 tỷ");
      answer();
      await click(q("[data-slot=record-edit-save]"), "the save of the edit");
    },
    close: () => click(q("[data-slot=record-edit-cancel]"), "«Thôi» of the edit"),
  },
  {
    way: "confirmed with the owner",
    sends: { field: "ownerConfirmed" },
    press: async (answer) => {
      answer();
      await click(screen.queryByRole("button", { name: HISTORY_COPY.confirm }), "the confirmation");
    },
  },
  {
    way: "put on sale",
    sends: { field: "standardStatus", standardStatus: "Active" },
    unit: { legalStatus: "PinkBook", occupantType: "Vacant" },
    // Only a unit that is not on sale has the button.
    only: isPaused,
    press: async (answer) => {
      answer();
      await click(screen.queryByRole("button", { name: READY_COPY.button("sale") }), "put on sale");
    },
  },
  {
    way: "one value taken from the catalog again",
    sends: { field: "unitAttributes", livingArea: null },
    catalog: { livingArea: 68 },
    press: async (answer) => {
      await click(q("[data-slot=attribute-differs]"), "the mark beside the value");
      answer();
      await click(q("[data-slot=attribute-revert]"), "the catalog's value");
    },
  },
  {
    way: "moved to another unit",
    sends: { field: "unit", upi: OTHER_UNIT.upi },
    press: async (answer) => {
      await act(async () => openMove({ listingId: HERE, unitNumber: "A-01" }));
      await settle();
      await type(q("#move-unit-code"), "A-02");
      await waitFor(() => expect(q("[data-slot=draft-place-text]")).toBeTruthy());
      answer();
      await click(q("[data-slot=move-to-other-unit] button[type=submit]"), "the move");
    },
  },
  {
    way: "the price tapped, the window now narrow",
    sends: { listPrice: 2_900_000_000 },
    press: async (answer, view) => {
      await turn(view, true);
      await click(q("[data-slot=quick-edit-price-tap]"), "the price");
      await type(q("[data-slot=quick-edit-price-input]"), "2,9 tỷ");
      answer();
      await click(q("[data-slot=quick-edit-save]"), "the save of the price");
    },
    close: async (view) => {
      await click(q("[data-slot=quick-edit-cancel]"), "«Thôi» of the price");
      const drop = q('[data-slot="record-leave-drop"]');
      if (drop) await click(drop);
      await turn(view, false);
    },
  },
];

describe("what a place does not have, said out loud", () => {
  it("results: a reminder of a paused unit has no lower price, so one cell fewer at each width", async () => {
    expect(cells).toHaveLength(PLACES.length * 3 - PLACES.filter(isPaused).length);
    await start("Today's reminders, phone");
    await open("Today's reminders, phone");
    expect(pickEl("PriceLowered")).toBeNull();
    expect(pickEl("OwnerChangedMind")).not.toBeNull();
  });
  it.each(PLACES.filter((place) => !isMode(place)))(
    "%s: no note, no floor price, no details",
    async (place) => {
      await start(place);
      await open(place);
      for (const box of ["[data-call-field=note]", "#call-floor-new", "[data-call-detail]"])
        expect(q(box), box).toBeNull();
      cleanup();
      await start("the call mode");
      await open("the call mode");
      for (const box of ["[data-call-field=note]", "#call-floor-new"])
        expect(q(box), box).not.toBeNull();
    },
  );
});

describe("2 · the call still open, the same words", () => {
  it.each(cells)("$place, $what: pressed again it is one call", async ({ place, words }) => {
    await lose(place, words);
    expect(says()).toBe(AGAIN(place));
    expect(server.calls, "the server kept the first").toHaveLength(1);
    await save(place);
    expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
    expect(server.sent[1]!.ask).not.toBe("yes");
    expect(server.calls, "sent again as another call").toHaveLength(1);
    expect(isOpen(), "saved, and still open").toBe(false);
    expect(told()).toEqual([SAVED(place, words.outcome)]);
  });

  it.each(PLACES)(
    "%s: the server fails after it kept the call: says so, and it is one",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" }, "broken");
      expect(says()).toBe(AGAIN(place, "fault"));
      await save(place);
      expect(server.calls).toHaveLength(1);
      expect(isOpen()).toBe(false);
    },
  );

  it.each(PLACES)(
    "%s: the network gone at the second press: still not sure, still one",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" });
      const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      await save(place);
      network.mockRestore();
      expect(server.sent).toHaveLength(1);
      expect(says()).toBe(AGAIN(place));
      await save(place);
      expect(server.calls).toHaveLength(1);
      expect(server.sent[1]!.key).toBe(server.sent[0]!.key);
    },
  );

  it.each(PLACES)("%s: changed and put back: the same press", async (place) => {
    await lose(place, { outcome: "NoAnswer", note: "" });
    await say(place, OTHER(place));
    await say(place, { outcome: "NoAnswer", note: "" });
    await save(place);
    expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
    expect(server.calls).toHaveLength(1);
    expect(isOpen()).toBe(false);
  });

  it.each(RECORD)(
    "%s: the unit read again meanwhile, a call only noted: still one",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" });
      await act(async () => drive.read());
      await settle();
      await save(place);
      expect(server.sent[1]!.key).toBe(server.sent[0]!.key);
      expect(server.calls).toHaveLength(1);
    },
  );
});

describe("the ten minutes", () => {
  const TIMES = [
    ["9:59", 10 * MINUTE - 1000, false],
    ["10:01", 10 * MINUTE + 1000, true],
  ] as const;
  it.each(PLACES.flatMap((place) => TIMES.map(([at, ms, asked]) => ({ place, at, ms, asked }))))(
    "$place, $at after the lost one",
    async ({ place, at, ms, asked }) => {
      await lose(place, { outcome: "NoAnswer" });
      later(ms);
      await save(place);
      expect(server.sent[1]!.key).toBe(server.sent[0]!.key);
      expect(server.sent[1]!.ask === "yes", `${at}: wrong side of ten minutes`).toBe(asked);
      expect(more() !== null, `${at}: wrong side of ten minutes`).toBe(asked);
      expect(server.calls).toHaveLength(1);
    },
  );
});

it.each(RECORD.filter(isMode))(
  "%s: its history is read again once an answer is lost: the person may be sent there",
  async (place) => {
    const under = globalThis.fetch;
    let reads = 0;
    vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith("/events")) reads++;
      return under(input, init);
    });
    await start(place);
    await open(place);
    await say(place, { outcome: "PriceKept" });
    const before = reads;
    server.fates = ["lost"];
    await save(place);
    expect(reads, "sent to a history of before the call").toBeGreaterThan(before);
  },
);

describe("3 · left and opened again, or pressed while the first is on its way", () => {
  it.each(PLACES)(
    "%s, left and opened again: asks with the hour, and one more when agreed",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" });
      await leave(place);
      later(3 * MINUTE);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(more(), "a later call was taken for the lost one").not.toBeNull();
      expect(server.sent[1]).toMatchObject({ key: server.sent[0]!.key, ask: "yes" });
      expect(asks()).toContain(QUESTION("NoAnswer"));
      expect(server.calls).toHaveLength(1);
      await readIt();
      await click(more());
      expect(server.sent[2]!.ask).toBeNull();
      expect(server.sent[2]!.key).not.toBe(server.sent[0]!.key);
      expect(server.calls).toHaveLength(2);
      expect(isOpen()).toBe(false);
    },
  );

  it.each(PLACES)(
    "%s, left and opened again, the first never arrived: kept once, no question",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" }, "never");
      await leave(place);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(more()).toBeNull();
      expect(server.calls).toHaveLength(1);
      expect(told().at(-1)).toBe(SAVED(place, "NoAnswer"));
    },
  );

  const FATES = [
    ["lost", true],
    ["answered", true],
    ["refused", false],
  ] as const;
  it.each(PLACES.flatMap((place) => FATES.map(([fate, kept]) => ({ place, fate, kept }))))(
    "$place, pressed while the first is on its way, which is then $fate",
    async ({ place, fate, kept }) => {
      await start(place);
      server.holds = true;
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      await leave(place);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(server.sent, "sent beside the one still on its way").toHaveLength(1);
      server.holds = false;
      await act(async () => server.release(fate));
      await waitFor(() => expect(server.sent).toHaveLength(2));
      await settle();
      // By what the person had seen when they pressed: nothing was known of the first, so this very press is asked about.
      expect(server.sent[1]!, "sent beside the one still on its way").toMatchObject({
        key: server.sent[0]!.key,
        ask: fate === "answered" ? "own" : "yes",
      });
      expect(server.calls).toHaveLength(1);
      expect(more() !== null).toBe(kept);
    },
  );
});

describe("4 · other words", () => {
  it.each(PLACES)(
    "%s: told to look once, then a call of its own that does not ask",
    async (place) => {
      await lose(place, { outcome: "NoAnswer" });
      await say(place, OTHER(place));
      await save(place);
      expect(says()).toBe(LOOK);
      expect(server.sent).toHaveLength(1);
      await readIt();
      await save(place);
      expect(server.sent).toHaveLength(2);
      expect(server.sent[1]!.key, "changed words sent under the old press").not.toBe(
        server.sent[0]!.key,
      );
      expect(server.sent[1]!.ask).toBeNull();
      expect(server.calls).toHaveLength(2);
      expect(isOpen()).toBe(false);
    },
  );
});

/**
 * A lost call that moved the unit: the page still holds the version of before it, and what refuses the next one is that very
 * call. Other words, or one more of the same, go over it; a change of someone else is told.
 */
describe("the lost call itself moved the unit", () => {
  const MOVED = (place: Place): Words => ({
    outcome: isPaused(place) ? "OwnerChangedMind" : "PriceKept",
  });
  const NEXT = (place: Place): Words => ({
    outcome: isPaused(place) ? "NoAnswer" : "Deposited",
  });

  it.each(PLACES)("%s, other words: told to look once, then kept", async (place) => {
    await lose(place, MOVED(place));
    expect(now().version, "a case that moves nothing proves nothing").toBe(5);
    await say(place, NEXT(place));
    await save(place);
    expect(says()).toBe(LOOK);
    await save(place);
    expect(says(), "its own lost call was taken for someone else's change").toBe("");
    expect(server.calls.map((c) => c.change.outcome)).toEqual([
      MOVED(place).outcome,
      NEXT(place).outcome,
    ]);
    expect(isOpen()).toBe(false);
  });

  it.each(PLACES)(
    "%s, a result the unit takes once, left and opened again: told when it was saved, no more offered",
    async (place) => {
      const { outcome } = SAY.moves(place)!;
      await lose(place, { outcome });
      await leave(place);
      await open(place);
      await say(place, { outcome });
      await save(place);
      expect(more(), "offered one more, and the server must refuse it").toBeNull();
      expect(asks() || says()).toBe(JUST_SAVED(outcome));
      expect(server.calls).toHaveLength(1);
      await readIt();
      await leave(place);
      expect(server.calls).toHaveLength(1);
    },
  );

  // An owner of a paused unit leaves once: one more of the same is no call that fits it.
  it.each(PLACES.filter((place) => !isPaused(place)))(
    "%s, left, opened again, one more agreed: kept",
    async (place) => {
      await lose(place, MOVED(place));
      await leave(place);
      await open(place);
      await say(place, MOVED(place));
      await save(place);
      expect(asks()).toContain(QUESTION(MOVED(place).outcome));
      await readIt();
      await click(more());
      expect(says(), "its own lost call was taken for someone else's change").toBe("");
      expect(server.calls).toHaveLength(2);
      expect(isOpen()).toBe(false);
    },
  );

  it.each(RECORD)(
    "%s, pressed again and saved, then another call before the page is read: kept",
    async (place) => {
      await lose(place, MOVED(place));
      await save(place);
      expect(isOpen()).toBe(false);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(says(), "its own saved call was taken for someone else's change").toBe("");
      expect(server.calls).toHaveLength(2);
    },
  );

  it.each(PLACES)("%s, lost twice over: each stands on the one before", async (place) => {
    await lose(place, MOVED(place));
    await say(place, NEXT(place));
    await save(place);
    server.fates = ["lost"];
    await save(place);
    expect(says()).toBe(AGAIN(place));
    expect(server.calls).toHaveLength(2);
    await save(place);
    expect(server.calls).toHaveLength(2);
    expect(isOpen()).toBe(false);
  });

  it.each(PLACES)(
    "%s, someone else changed the unit as well: says so, keeps nothing",
    async (place) => {
      await lose(place, MOVED(place));
      server.elsewhere(HERE);
      await say(place, NEXT(place));
      await save(place);
      await save(place);
      expect(says()).toContain(C.failed("conflict", w));
      expect(server.calls).toHaveLength(1);
    },
  );

  it.each(PLACES)(
    "%s, the lost one never arrived and someone else changed the unit: says so",
    async (place) => {
      await lose(place, MOVED(place), "never");
      server.elsewhere(HERE);
      await say(place, NEXT(place));
      await save(place);
      await save(place);
      expect(says()).toContain(C.failed("conflict", w));
      expect(server.calls).toHaveLength(0);
    },
  );
});

describe("the person's own newer call from another device", () => {
  it.each(RECORD)("%s: nothing here is unsure, so the change is told", async (place) => {
    await start(place);
    await open(place);
    await say(place, { outcome: "PriceKept" });
    await save(place);
    // On the other device: a lower price, saved.
    const { version } = now();
    server.listings.set(HERE, { ...now(), listPrice: 2_700_000_000, version: version + 1 });
    server.calls.push({
      id: HERE,
      key: null,
      at: Date.now(),
      left: version + 1,
      change: { field: "call", outcome: "PriceLowered", listPrice: 2_700_000_000 },
    });
    await open(place);
    await say(place, { outcome: "PriceKept" });
    await save(place);
    expect(says(), "written over a call this page never saw").toContain(C.failed("conflict", w));
    expect(server.calls).toHaveLength(2);
  });
});

describe("a price far off, whose answer was lost", () => {
  it.each(RECORD)(
    "%s: the network was lost: pressed again it is saved, and the price is not asked again",
    async (place) => {
      await start(place);
      await open(place);
      await say(place, { outcome: "PriceLowered", price: "2 tỷ" });
      await save(place);
      server.fates = ["lost"];
      await readIt();
      await click(screen.getByRole("button", { name: C.confirmPrice }));
      expect(says()).toBe(AGAIN(place));
      await save(place);
      expect(asks(), "the price was asked about twice").toBe("");
      expect(server.calls).toHaveLength(1);
      expect(isOpen()).toBe(false);
    },
  );

  // What was asked, or was near enough not to be, was the price against the one that stood then.
  const LOWER = PLACES.filter((place) => SAY.lower(place) !== null);
  const RAISED = 4_000_000_000;
  const raised = async () => {
    server.elsewhere(HERE, { listPrice: RAISED });
    await act(async () => drive.read());
    await settle();
  };
  it.each(
    [
      ...LOWER.filter((place) => RECORD.includes(place)).map((place) => ({ place, how: "open" })),
      ...LOWER.map((place) => ({ place, how: "left and opened again" })),
    ].flatMap((at) => (["never", "lost"] as const).map((fate) => ({ ...at, fate }))),
  )(
    "$place, $how, its answer $fate: the unit read again at another price is asked about, and is one call",
    async ({ place, how, fate }) => {
      const words = SAY.lower(place)!;
      await lose(place, words, fate);
      if (how !== "open") await leave(place);
      await raised();
      if (how !== "open") {
        await open(place);
        await say(place, words);
      }
      await save(place);
      expect(asks(), "saved far under the price that stands, and nobody was asked").toContain(
        C.askAgain(RAISED, 2_900_000_000),
      );
      expect(server.sent, "sent before the answer").toHaveLength(1);
      await readIt();
      await click(screen.getByRole("button", { name: C.confirmPrice }));
      expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
      expect(server.calls).toHaveLength(1);
      expect(now().listPrice).toBe(fate === "never" ? 2_900_000_000 : RAISED);
    },
  );
  it.each(LOWER.filter((place) => RECORD.includes(place)))(
    "%s: lost once more after that question, the same price standing: not asked again",
    async (place) => {
      await lose(place, SAY.lower(place)!, "never");
      await raised();
      await save(place);
      await readIt();
      server.fates = ["never"];
      await click(screen.getByRole("button", { name: C.confirmPrice }));
      expect(says()).toBe(AGAIN(place));
      await save(place);
      expect(asks(), "the price was asked about twice").toBe("");
      expect(server.calls).toHaveLength(1);
      expect(now().listPrice).toBe(2_900_000_000);
    },
  );
});

// The owner's word of 30/12 is about a lost network and an unchanged price alone: after a failure of the server the price is
// asked about as it always was, and the press is still the one it was.
describe("a price far off, whose answer the server failed to give", () => {
  const LOWER = PLACES.filter((place) => SAY.lower(place) !== null);
  const QUESTIONED = C.askAgain(3_000_000_000, 2_000_000_000);
  const agree = async () => {
    await readIt();
    await click(screen.getByRole("button", { name: C.confirmPrice }));
  };
  const first = async (place: Place, fate: "broken" | "never") => {
    await start(place);
    await open(place);
    await say(place, { outcome: "PriceLowered", price: "2 tỷ" });
    await save(place);
    server.fates = [fate];
    await agree();
  };

  it.each(LOWER)(
    "%s: the server failed: asked about again, in place of the sentence, and it is one call",
    async (place) => {
      await first(place, "broken");
      expect(says()).toBe(AGAIN(place, "fault"));
      await save(place);
      expect(asks(), "the server failed, and nobody was asked about the price").toContain(
        QUESTIONED,
      );
      expect(says(), "told to press save again beside the question").not.toContain(
        AGAIN(place, "fault"),
      );
      expect(server.sent, "sent before the answer").toHaveLength(1);
      await agree();
      expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
      expect(server.calls).toHaveLength(1);
      expect(isOpen()).toBe(false);
    },
  );

  it.each(LOWER)("%s: failed, then the network was lost: the last one counts", async (place) => {
    await first(place, "broken");
    await save(place);
    server.fates = ["never"];
    await agree();
    expect(says()).toBe(AGAIN(place));
    await save(place);
    expect(asks(), "the price was asked about twice").toBe("");
    expect(server.sent).toHaveLength(3);
    expect(server.calls).toHaveLength(1);
  });

  it.each(LOWER)("%s: the network was lost, then failed: the last one counts", async (place) => {
    await first(place, "never");
    server.fates = ["broken"];
    await save(place);
    expect(says()).toBe(AGAIN(place, "fault"));
    await save(place);
    expect(asks(), "the server failed last, and nobody was asked about the price").toContain(
      QUESTIONED,
    );
    expect(server.sent).toHaveLength(2);
    await agree();
    expect(server.calls).toHaveLength(1);
  });
});

describe("a price far off, the network lost, then something else of the unit changed", () => {
  const LOWER = PLACES.filter((place) => SAY.lower(place) !== null);
  it.each([
    ...LOWER.filter((place) => RECORD.includes(place)).map((place) => ({ place, how: "open" })),
    ...LOWER.map((place) => ({ place, how: "left and opened again" })),
  ])(
    "$place, $how: the unit read again at the same price is not asked about, and is one call",
    async ({ place, how }) => {
      const words: Words = { outcome: "PriceLowered", price: "2 tỷ" };
      await start(place);
      await open(place);
      await say(place, words);
      await save(place);
      server.fates = ["never"];
      await readIt();
      await click(screen.getByRole("button", { name: C.confirmPrice }));
      expect(says()).toBe(AGAIN(place));
      if (how !== "open") await leave(place);
      server.elsewhere(HERE);
      await act(async () => drive.read());
      await settle();
      if (how !== "open") {
        await open(place);
        await say(place, words);
      }
      await save(place);
      expect(asks(), "the same price stands, and it was asked about twice").toBe("");
      expect(server.sent).toHaveLength(2);
      expect(server.sent[1]!.key, "sent again as another call").toBe(server.sent[0]!.key);
      expect(server.calls).toHaveLength(1);
    },
  );
});

describe("a price far off, lost, then refused as it was sent again", () => {
  it.each(PLACES.filter((place) => SAY.lower(place) !== null))(
    "%s: the press after the refusal is a new one, and the price is asked about again",
    async (place) => {
      await start(place);
      await open(place);
      await say(place, { outcome: "PriceLowered", price: "2 tỷ" });
      await save(place);
      server.fates = ["never"];
      await readIt();
      await click(screen.getByRole("button", { name: C.confirmPrice }));
      expect(says()).toBe(AGAIN(place));
      server.elsewhere(HERE);
      await save(place);
      const refusal = says();
      expect(server.sent, "sent again without a question").toHaveLength(2);
      await save(place);
      expect(asks(), "sent once more after a refusal, and nobody was asked").toContain(
        C.askAgain(3_000_000_000, 2_000_000_000),
      );
      expect(refusal).toContain(C.failed("conflict", w));
      expect(server.sent).toHaveLength(2);
      expect(server.calls).toHaveLength(0);
    },
  );
});

describe("the same words were saved before, and this time never arrived", () => {
  it.each(PLACES)("%s, pressed again while it is on its way: kept, no question", async (place) => {
    const words: Words = { outcome: "NoAnswer" };
    await start(place);
    await open(place);
    await say(place, words);
    await save(place);
    server.holds = true;
    await open(place);
    await say(place, words);
    await save(place);
    await leave(place);
    await open(place);
    await say(place, words);
    await save(place);
    await act(async () => server.release("never"));
    await settle();
    await act(async () => server.release("answered"));
    await settle();
    expect(asks(), "asked about a call the page had told as saved").toBe("");
    expect(server.calls).toHaveLength(2);
  });
  it.each(PLACES)("%s: kept without a question about the earlier one", async (place) => {
    const words: Words = { outcome: "NoAnswer" };
    await start(place);
    await open(place);
    await say(place, words);
    await save(place);
    await open(place);
    await say(place, words);
    server.fates = ["never"];
    await save(place);
    await leave(place);
    await open(place);
    await say(place, words);
    await save(place);
    expect(asks(), "asked about a call the page had told as saved").toBe("");
    expect(server.calls).toHaveLength(2);
  });
});

describe("5 · the old result is there no more", () => {
  it.each(RECORD)(
    "%s, opened again on a unit read anew: says look first by itself",
    async (place) => {
      await lose(place, SAY.moves(place)!);
      await leave(place);
      await act(async () => drive.read());
      await settle();
      await open(place);
      await waitFor(() => expect(says()).toBe(LOOK));
      expect(server.sent).toHaveLength(1);
    },
  );
  it("lost in a reminder of Today, the unit then opened from its record: says look first by itself", async () => {
    const view = await lose("Today's reminders, phone", SAY.moves("Today's reminders, phone")!);
    await act(async () => view.rerender(<App place="the call mode" />));
    await settle();
    await open("the call mode");
    await waitFor(() => expect(says()).toBe(LOOK));
    expect(server.sent).toHaveLength(1);
  });
  it.each(RECORD)(
    "%s, the unit read again under the open call: says look first by itself",
    async (place) => {
      await lose(place, SAY.moves(place)!);
      await act(async () => drive.read());
      await waitFor(() => expect(says()).toBe(LOOK));
    },
  );
  it.each(RECORD)(
    "%s, the lower price stands already: says look first, never «nothing to save»",
    async (place) => {
      await lose(place, SAY.lower(place)!);
      await leave(place);
      await act(async () => drive.read());
      await open(place);
      await say(place, { outcome: "PriceLowered", price: "2,9 tỷ" });
      await save(place);
      expect(says()).toBe(LOOK);
      expect(server.sent).toHaveLength(1);
    },
  );
});

describe("1 · nothing unsure", () => {
  it.each(PLACES)(
    "%s, two real calls one right after the other: two, and no question",
    async (place) => {
      await start(place);
      for (const one of [1, 2]) {
        await open(place);
        await say(place, { outcome: "NoAnswer" });
        await save(place);
        expect(server.calls, "a second real call was taken for the first").toHaveLength(one);
        expect(isOpen()).toBe(false);
      }
      const [first, second] = server.sent;
      expect(first!.key).toMatch(NEW_CODE);
      expect(second!.key, "a second real call was taken for the first").not.toBe(first!.key);
      expect([first!.ask, second!.ask]).toEqual(["another", null]);
    },
  );

  it.each(RECORD)(
    "%s, two real calls that each change the unit, before the page is read again: two",
    async (place) => {
      await start(place);
      for (const one of [1, 2]) {
        await open(place);
        await say(place, { outcome: "PriceKept" });
        await save(place);
        expect(says(), "its own saved call was taken for someone else's change").toBe("");
        expect(server.calls).toHaveLength(one);
      }
      expect(server.sent.map((one) => one.body.version)).toEqual([4, 5]);
    },
  );

  it.each(PLACES)("%s, the page loaded anew: asks, keeps nothing until agreed", async (place) => {
    await start(place);
    await open(place);
    await say(place, { outcome: "NoAnswer" });
    await save(place);
    await act(async () => drive.load());
    later(5 * MINUTE);
    await open(place);
    await say(place, { outcome: "NoAnswer" });
    await save(place);
    expect(asks()).toContain(QUESTION("NoAnswer"));
    expect(server.calls).toHaveLength(1);
    // The second tap of the press that brought the question up lands where the first did, and does not answer it.
    const under = isMode(place) ? saveButton(place) : more();
    await act(async () => void fireEvent.click(under!, { detail: 1 }));
    await settle();
    expect(server.sent, "one press asked and answered").toHaveLength(2);
    await readIt();
    await click(more());
    expect(server.sent).toHaveLength(3);
    expect(server.calls).toHaveLength(2);
  });

  it.each(PLACES)("%s, the page loaded anew, then «Thôi»: nothing is sent", async (place) => {
    await start(place);
    await open(place);
    await say(place, { outcome: "NoAnswer", note: "[Ghi chú]" });
    await save(place);
    await act(async () => drive.load());
    await open(place);
    await say(place, { outcome: "NoAnswer", note: "[Ghi chú]" });
    await save(place);
    expect(more()).not.toBeNull();
    if (isMode(place)) {
      await readIt();
      await click(q("[data-slot=call-cancel]"));
      await click(q('[data-slot="record-leave-stay"]'), "«Ở lại»");
      expect(q<HTMLTextAreaElement>("[data-call-field=note]")!.value).toBe("[Ghi chú]");
    }
    await readIt();
    await leave(place);
    expect(server.sent).toHaveLength(2);
    expect(server.calls).toHaveLength(1);
  });

  it("a price far off is asked about first, then whether it is one more call", async () => {
    const place = "the call mode";
    await start(place);
    server.calls = [
      {
        id: HERE,
        key: null,
        at: Date.now(),
        left: null,
        change: { field: "call", outcome: "PriceLowered" },
      },
    ];
    await open(place);
    await say(place, { outcome: "PriceLowered", price: "2 tỷ" });
    await save(place);
    expect(server.sent).toHaveLength(0);
    expect(asks()).toContain(C.askAgain(3_000_000_000, 2_000_000_000));
    await readIt();
    await click(screen.getByRole("button", { name: C.confirmPrice }));
    expect(server.sent).toHaveLength(1);
    expect(asks()).toContain(QUESTION("PriceLowered"));
    await readIt();
    await click(more());
    expect(server.calls).toHaveLength(2);
    expect(now().listPrice).toBe(2_000_000_000);
  });

  it.each(PLACES)(
    "%s, no network from the start: today's sentence, then one call",
    async (place) => {
      await start(place);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      const network = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
      await save(place);
      network.mockRestore();
      expect(says()).toBe(C.failed("offline", w));
      expect(server.sent).toHaveLength(0);
      await save(place);
      expect(server.calls).toHaveLength(1);
      expect(isOpen()).toBe(false);
    },
  );
});

describe("what the page tells of someone else's change, and once it is left", () => {
  it.each(PLACES)(
    "%s, the first never arrived and the unit changed: says exactly that",
    async (place) => {
      await lose(place, SAY.moves(place)!, "never");
      server.elsewhere(HERE);
      await save(place);
      expect(says()).toContain(C.failed("conflict", w));
      expect(server.calls).toHaveLength(0);
    },
  );

  it.each(PLACES)("%s, left before the answer is lost: the sentence of before", async (place) => {
    await start(place);
    server.holds = true;
    await open(place);
    await say(place, { outcome: "NoAnswer" });
    await save(place);
    await leave(place);
    await act(async () => server.release("lost"));
    await settle();
    expect(told()).toEqual([
      `Chưa rõ cuộc gọi của ${UNIT} đã lưu chưa vì mất kết nối mạng. Xem «Lịch sử» của căn trước khi ghi lại.`,
    ]);
  });

  it.each(PLACES)(
    "%s, left before the server says it has one like it: told, and nothing kept",
    async (place) => {
      await start(place);
      server.calls = [
        {
          id: HERE,
          key: null,
          at: Date.now(),
          left: null,
          change: { field: "call", outcome: "NoAnswer" },
        },
      ];
      server.holds = true;
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      await leave(place);
      await act(async () => server.release("answered"));
      await settle();
      expect(told()).toEqual([
        `Chưa ghi thêm cuộc gọi của ${UNIT}: bạn đã ghi «${word("NoAnswer")}» lúc 14:05.`,
      ]);
      expect(server.calls).toHaveLength(1);
    },
  );
});

describe("whose the memory is, and what is no call", () => {
  it.each(["another person", "another company"])(
    "%s: nothing of the lost one is left",
    async (who) => {
      const place = "the call mode";
      const view = await lose(place, { outcome: "NoAnswer" }, "never");
      leaveCallMode();
      drive.owner = who === "another person" ? "u-2 co-1" : "u-1 co-2";
      await act(async () => view.rerender(<App place={place} />));
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(server.sent[1]!.key).not.toBe(server.sent[0]!.key);
      expect(server.sent[1]!.ask).toBe("another");
    },
  );

  // Row hom-nay-dung-khung-chung (0110): Today's «Gọi chỉnh giá» records a call too, so it keeps to the same table.
  it.each(TODAY)("%s: a call with a code of its own, one more place of the four", async (place) => {
    await lose(place, SAY.moves(place)!);
    expect(server.sent[0]!.body.change.field, "saved as a change of the unit").toBe("call");
    expect(server.sent[0]!.key, "sent with no code").toMatch(NEW_CODE);
    expect(server.sent[0]!.ask, "sent without asking of one like it").toBe("another");
    expect(says()).toBe(AGAIN(place));
    expect(server.calls).toHaveLength(1);
  });

  // Beside the list the whole record stands open once its call is left, and these ways save the unit with no call.
  it.each(
    TODAY.filter(isMode).flatMap((place) =>
      EDITS.filter((edit) => !edit.only || edit.only(place)).flatMap((edit) =>
        (["never", "lost"] as const).map((fate) => ({ place, edit, way: edit.way, fate })),
      ),
    ),
  )(
    "$place: a change of the unit alone, its answer $fate, is no call that is unsure: the next call still asks ($way)",
    async ({ place, edit, fate }) => {
      const view = await start(place, edit.unit, edit.catalog);
      await open(place);
      await leave(place);
      await edit.press(() => (server.fates = [fate]), view);
      expect(server.sent, "nothing was saved").toHaveLength(1);
      expect(server.sent[0]!.body.change, "this is another change").toMatchObject(edit.sends);
      expect(server.sent[0]!.key).toBeNull();
      await edit.close?.(view);
      const drop = q('[data-slot="record-leave-drop"]');
      if (drop) await click(drop);
      await open(place);
      await say(place, { outcome: "NoAnswer" });
      await save(place);
      expect(server.sent, "told to look at the history first").toHaveLength(2);
      expect(server.sent[1]!.ask, "a lost change switched the question off").toBe("another");
    },
  );

  it.each(TODAY)(
    "%s, pressed again after someone else changed the unit: saved once, and the list goes on",
    async (place) => {
      const words = SAY.moves(place)!;
      await lose(place, words);
      server.elsewhere(HERE);
      await save(place);
      expect(server.calls).toHaveLength(1);
      expect(isOpen(), "kept, and still open").toBe(false);
      expect(told()).toEqual([M.saved(UNIT)]);
      const row = q(`[data-listing="${HERE}"]`);
      expect(row, "a call the server kept, and its unit still waits for one").toBeNull();
    },
  );
});
