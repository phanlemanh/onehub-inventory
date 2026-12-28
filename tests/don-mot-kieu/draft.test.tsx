// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E6: the draft of a new unit asks about the words that stand in its fields now,
// not about keys pressed once; «Mở hồ sơ» asks when something besides the unit's name would be lost. Drawn on the
// inventory page itself (tests/support/inventory-page.tsx).
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NO_PROJECT } from "@/modules/company-config/ui";
import type { FoundUnit } from "@/modules/listings/unit-search-types";
import {
  choosePlaceUnit,
  openPlace,
  setProject,
  setText,
  setUnitValue,
} from "@/modules/listings/ui/record-parts/draft-rules";
import { resetDraft, updateDraft } from "@/modules/listings/ui/record-parts/draft-state";

import Page from "../../src/app/(app)/inventory/page";
import * as P from "../support/inventory-page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
}));
vi.mock("../../src/modules/listings/server", () => ({
  mySavedViews: async () => null,
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.setConfig({ testTimeout: 20_000 });

beforeEach(() => P.pageBrowser());
afterEach(() => {
  cleanup();
  act(() => resetDraft());
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

const CODE = "S1.05-1260";
const UNIT: FoundUnit = {
  kind: "unit",
  unitKey: "k1",
  upi: "UPI-1",
  unitNumber: CODE,
  buildingName: "S1",
  subdivisionName: "P1",
  propertySubType: "Condominium",
};
const LISTED: FoundUnit = { ...UNIT, openListingId: P.AFTER };
const WITHDRAWN: FoundUnit = {
  ...UNIT,
  previous: {
    id: "l-old",
    standardStatus: "Withdrawn",
    on: "2026-10-01",
    listPrice: 3_100_000_000,
    reuseByDefault: true,
  },
};

const QUESTION = P.word("DiscardDraftQuestion");
const input = (id: string) => document.getElementById(id) as HTMLInputElement;
const code = () => input("draft-unit-code");
const price = () => input("draft-list-price");

/** «Thêm căn»: an empty draft. */
async function empty() {
  await P.openPage(Page as never, "");
  await P.press(P.slot("create-listing"));
}
/** The draft the add row opens with a code; the unit of that code is chosen by itself. */
async function seeded(unit: FoundUnit = UNIT) {
  P.doors.units = [unit];
  await P.openPage(Page as never, `them=1&code=${CODE}`);
  await P.searched();
  expect(code().value).toBe(CODE);
}
const closesAtOnce = async (why: string) => {
  await P.closeRecord();
  if (P.questions().length > 0) throw new Error(why);
  await P.frame();
  expect(P.draftShown()).toBe(false);
};
const asks = async (why: string) => {
  await P.closeRecord();
  expect(P.questions(), why).toHaveLength(1);
  expect(P.questions()[0]!.textContent).toContain(QUESTION);
};

const DIRECTION = "draft-unit-directionFaces";
/** Picks a row of the direction's list by its place. */
async function pickDirection(at: "first" | "last") {
  const trigger = document.getElementById(DIRECTION)!;
  await act(async () => fireEvent.click(trigger));
  const rows = await screen.findAllByRole("option", { hidden: true });
  const row = at === "first" ? rows[0]! : rows.at(-1)!;
  await act(async () => {
    fireEvent.pointerDown(row, { button: 0, pointerType: "mouse" });
    fireEvent.mouseDown(row, { button: 0 });
    fireEvent.pointerUp(row, { button: 0, pointerType: "mouse" });
    fireEvent.mouseUp(row, { button: 0 });
    fireEvent.click(row);
  });
  await P.settle();
}

/** One field per kind the draft has (it has no date): how something is put in, and how it is taken out again. */
const FIELDS: Record<
  string,
  { open: () => Promise<void>; put: () => Promise<void>; empty: () => Promise<void> }
> = {
  "text (the unit's code)": {
    open: empty,
    put: () => P.typeIn(code(), "ZZ-1"),
    empty: () => P.typeIn(code(), ""),
  },
  "money (the price)": {
    open: empty,
    put: () => P.typeIn(price(), "7,77"),
    empty: () => P.typeIn(price(), ""),
  },
  "number (the bedrooms)": {
    open: () => seeded(),
    put: () => P.typeIn(input("draft-unit-bedroomsTotal"), "3"),
    empty: () => P.typeIn(input("draft-unit-bedroomsTotal"), ""),
  },
  "choice (the direction)": {
    open: () => seeded(),
    put: () => pickDirection("first"),
    empty: () => pickDirection("last"),
  },
};

describe("closing the draft (AC-7)", () => {
  for (const [name, field] of Object.entries(FIELDS)) {
    it(`${name}: put in, then emptied, closes at once`, async () => {
      await field.open();
      await field.put();
      await field.empty();
      await closesAtOnce("asked about an emptied draft");
    });
    it(`${name}: left filled, asks`, async () => {
      await field.open();
      await field.put();
      await asks(`${name} dropped without asking`);
    });
  }

  it("blanks alone are nothing typed", async () => {
    await empty();
    await P.typeIn(price(), "  ");
    await closesAtOnce("asked about an emptied draft");
  });

  it("the price taken from the last listing is not typed; one digit changed is", async () => {
    await seeded(WITHDRAWN);
    expect(price().value).not.toBe("");
    await closesAtOnce("asked about a price nobody typed");
    cleanup();
    await seeded(WITHDRAWN);
    await P.typeIn(price(), price().value.replace("3", "4"));
    await asks("the changed price was dropped without asking");
  });

  it("opened with a code from the add row: closes at once, and so does emptying the code", async () => {
    await seeded();
    await closesAtOnce("asked about the code of the add row");
    cleanup();
    await seeded();
    await P.typeIn(code(), "");
    await closesAtOnce("asked about an emptied draft");
  });

  it("the add row's code typed by hand into the next empty draft is asked about", async () => {
    await seeded();
    await closesAtOnce("asked about the code of the add row");
    P.doors.units = [];
    await P.press(P.slot("create-listing"));
    await P.typeIn(code(), CODE);
    await asks("the code typed by hand was dropped as if the add row had put it there");
  });

  it("another code typed over the add row's is asked about", async () => {
    await seeded();
    await P.typeIn(code(), "ZZ-2");
    await asks("the typed code was dropped without asking");
  });

  it("a price typed before the add row sent another code is still asked about", async () => {
    await seeded();
    await P.typeIn(price(), "7,77");
    P.doors.units = [];
    await P.addRowEnter("ZZ-8");
    expect(code().value).toBe("ZZ-8");
    await asks("the typed price was dropped without asking");
  });
});

const link = () =>
  document.querySelector('[data-slot="record-panel"] [data-slot="draft-open-record"]');

describe("«Mở hồ sơ» from the draft (AC-7)", () => {
  it("the code alone: goes straight", async () => {
    P.doors.units = [LISTED];
    await empty();
    await P.typeIn(code(), CODE);
    await P.searched();
    await P.press(link());
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBe(P.AFTER);
  });

  it("the project, the tower and the number alone: goes straight", async () => {
    await empty();
    await act(async () =>
      updateDraft((s) =>
        choosePlaceUnit(
          { ...openPlace(s), project: { ...NO_PROJECT, typed: "[MAU] Khu Một" } },
          LISTED,
        ),
      ),
    );
    expect(input("draft-building-text").value).not.toBe("");
    expect(input("draft-unit-text").value).not.toBe("");
    await P.press(link());
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBe(P.AFTER);
  });

  for (const [what, put, still] of [
    ["price", () => P.typeIn(price(), "7,77"), () => price().value === "7,77"],
    [
      "bedrooms",
      () => P.typeIn(input("draft-unit-bedroomsTotal"), "3"),
      () => input("draft-unit-bedroomsTotal").value === "3",
    ],
  ] as const)
    it(`the code and the ${what}: asks, keeps both, then opens the right unit`, async () => {
      P.doors.units = [LISTED];
      await empty();
      await P.typeIn(code(), CODE);
      await P.searched();
      await put();
      await P.press(link());
      if (P.questions().length === 0) throw new Error(`typed ${what} lost when the record opened`);
      expect(P.questions()[0]!.textContent).toContain(QUESTION);
      await P.stay();
      expect(P.draftShown()).toBe(true);
      expect(code().value).toBe(CODE);
      expect(still()).toBe(true);
      await P.press(link());
      await P.drop();
      expect(P.recordShown()).toBe(P.AFTER);
      expect(P.calls.writes).toEqual([]);
    });

  it("a project given to a unit that has none yet: asks, and «Ở lại» keeps it", async () => {
    const PROJECT = "[MAU] Khu Một";
    P.doors.units = [
      { kind: "pending", pendingId: "p-1", rawCode: CODE, openListingId: P.AFTER } as FoundUnit,
    ];
    await empty();
    await P.typeIn(code(), CODE);
    await P.searched();
    await act(async () => updateDraft((s) => setProject(s, { ...NO_PROJECT, typed: PROJECT })));
    expect(input("draft-project").value).toBe(PROJECT);
    await P.press(link());
    if (P.questions().length === 0) throw new Error("typed project lost when the record opened");
    await P.stay();
    expect(input("draft-project").value).toBe(PROJECT);
    await P.press(link());
    await P.drop();
    expect(P.recordShown()).toBe(P.AFTER);
  });

  it("the price typed, then emptied: goes straight", async () => {
    P.doors.units = [LISTED];
    await empty();
    await P.typeIn(code(), CODE);
    await P.searched();
    await act(async () => updateDraft((s) => setUnitValue(setText(s, "price", "7"), "floor", "2")));
    await act(async () => updateDraft((s) => setUnitValue(setText(s, "price", ""), "floor", " ")));
    await P.press(link());
    expect(P.questions()).toHaveLength(0);
    expect(P.recordShown()).toBe(P.AFTER);
  });
});
