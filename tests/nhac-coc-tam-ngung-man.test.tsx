// @vitest-environment jsdom
// DT-3 (hom-nay-nhac-coc-va-tam-ngung), E4 on the screen: the reminder frame has its own slot apart from «Gọi chỉnh giá»,
// each item reads its reason, the measure line counts asked of kept, a call nobody answered keeps the unit in the frame
// and an answered one takes it out. The call opened from the frame, in the unit's record beside the list, offers the outcomes of
// the unit's status (DT-2's OUTCOMES_BY_STATUS, record plan task 7), and on a phone the outcome picked survives a reload
// through the call session. Test data only.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing, OwnerCallOutcome } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import {
  OUTCOMES_BY_STATUS,
  type ListingSaveDoor,
  type SaveOutcome,
  type TodayQueue,
} from "@/modules/listings";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CALL_KEY, keepCall, keptCall } from "@/modules/workspace/ui/call-session";
import { TodayScreen, type TodayScreenProps } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "./hom-nay-kho";
import { callIn, quietServer, unitsFor } from "./support/today-units";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("server-only", () => ({}));
// What the page's reading of its units brings in beside the pure rules used here.
vi.mock("../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

function listing(n: number, extra: Partial<Listing> = {}): Listing {
  return {
    id: `l-00${n}`,
    companyId: "co-a",
    buildingName: "[Toà]",
    unitNumber: `A-0${n}`,
    standardStatus: "Active",
    listPrice: 3_000_000_000,
    listAgentKey: "agent-a",
    version: 1,
    ...extra,
  };
}

const PENDING = listing(4, { standardStatus: "Pending" });
const HOLD = listing(5, { standardStatus: "Hold" });

const QUEUE: TodayQueue = {
  held: 2,
  due: 1,
  items: [{ listing: listing(1), heldDays: null, reason: "never-confirmed", revealedAt: null }],
  reminders: {
    kept: 3,
    asked: 1,
    items: [
      { listing: HOLD, status: "Hold", days: 45, revealedAt: null },
      { listing: PENDING, status: "Pending", days: 9, revealedAt: null },
    ],
  },
};

const ready = (queue: TodayQueue) => ({ kind: "ready" as const, data: { queue } });
const frame = () => document.querySelector("[data-slot=today-reminders]") as HTMLElement | null;
const measure = () => document.querySelector("[data-slot=today-waiting-result]");

/** A save door that gives back the listing as it was sent, one version on. */
const door: ListingSaveDoor = {
  save: async (r): Promise<SaveOutcome> => {
    const l = [PENDING, HOLD, listing(1)].find((x) => x.id === r.id)!;
    return { kind: "saved", listing: { ...l, version: l.version + 1 } };
  },
};

function show(props: TodayScreenProps) {
  return render(
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen {...props} />
    </SessionRoles>,
  );
}

/** The outcomes the open panel offers, in its order. */
const offered = () =>
  [...document.querySelectorAll("[data-slot=call-result] [data-call-outcome]")].map((b) =>
    b.getAttribute("data-call-outcome"),
  );
const outcomeButton = (o: OwnerCallOutcome) =>
  document.querySelector(
    `[data-slot=call-result] [data-call-outcome="${o}"]`,
  ) as HTMLElement | null;

/** Presses the call button of `unit` in the reminder frame: its record opens beside the list, in its call mode. */
function openFromFrame(unit: string) {
  const row = within(frame()!).getByText(unit).closest("[data-listing]") as HTMLElement;
  fireEvent.click(within(row).getByRole("button"));
  expect(document.querySelectorAll(callIn(row.dataset["listing"]!))).toHaveLength(1);
}

async function saveFromFrame(unit: string, o: OwnerCallOutcome) {
  openFromFrame(unit);
  fireEvent.click(outcomeButton(o)!);
  fireEvent.click(screen.getByRole("button", { name: CALL_MODE_COPY.save }));
}

beforeEach(() => {
  setWidth(false);
  quietServer();
  window.sessionStorage.removeItem(CALL_KEY);
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

describe("the reminder frame on Today (DT-3)", () => {
  it("khung-rieng: its own slot, apart from «Gọi chỉnh giá», each item with its reason", () => {
    show({ state: ready(QUEUE) });
    const own = frame();
    expect(own, "reminder frame has no slot of its own").not.toBeNull();
    const list = document.querySelector("[data-slot=today-list]")!;
    expect(list.contains(own!) || own!.contains(list)).toBe(false);
    expect(within(own!).getByText("Tạm ngừng 45 ngày")).toBeTruthy();
    expect(within(own!).getByText("Đang giao dịch 9 ngày")).toBeTruthy();
    expect(within(list as HTMLElement).queryByText(/Tạm ngừng|Đang giao dịch/)).toBeNull();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 1/3 căn");
  });

  it("khung-an: no unit due, no frame; the measure line stays", () => {
    show({ state: ready({ ...QUEUE, reminders: { kept: 2, asked: 2, items: [] } }) });
    expect(frame()).toBeNull();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 2/2 căn");
  });

  it("khong-nghe: a call nobody answered keeps the unit in the frame", async () => {
    show({ state: ready(QUEUE), units: unitsFor(QUEUE), door });
    await saveFromFrame("[Toà] · A-05", "NoAnswer");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(within(frame()!).getByText("[Toà] · A-05")).toBeTruthy();
    expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 1/3 căn");
  });

  it("co-nghe: an answered call takes the unit out and the measure moves, without a reload", async () => {
    show({ state: ready(QUEUE), units: unitsFor(QUEUE), door });
    await saveFromFrame("[Toà] · A-05", "StillPaused");
    await waitFor(() => expect(measure()?.textContent).toBe("Hàng chờ đã hỏi 2/3 căn"));
    expect(within(frame()!).queryByText("[Toà] · A-05")).toBeNull();
    expect(document.querySelector("[data-slot=today-result]")?.textContent).toBe(
      "Hàng tươi 1/2 căn · còn 1 căn nên gọi",
    );
  });

  it("bang-hold: the call of a paused unit offers its status's outcomes and no lower price", () => {
    show({ state: ready(QUEUE), units: unitsFor(QUEUE), door });
    openFromFrame("[Toà] · A-05");
    expect(offered(), "Hold reminder offers PriceLowered").not.toContain("PriceLowered");
    expect(offered()).toEqual([...OUTCOMES_BY_STATUS.Hold]);
    expect(document.querySelector("[data-slot=call-result] [data-call-choice]")).toBeNull();
  });

  it("bang-pending: the call of a deposited unit offers its status's outcomes", () => {
    show({ state: ready(QUEUE), units: unitsFor(QUEUE), door });
    openFromFrame("[Toà] · A-04");
    expect(offered()).toEqual([...OUTCOMES_BY_STATUS.Pending]);
  });

  it("phien-goi: the outcome picked on a phone's call survives a reload of the page", () => {
    setWidth(true);
    keepCall({ listingId: HOLD.id, choice: null });
    show({ state: ready(QUEUE), door });
    fireEvent.click(outcomeButton("StillPaused")!);
    expect(keptCall()).toEqual({ listingId: HOLD.id, choice: "StillPaused" });
    cleanup();
    show({ state: ready(QUEUE), door });
    expect(outcomeButton("StillPaused")?.getAttribute("aria-pressed")).toBe("true");
  });
});
