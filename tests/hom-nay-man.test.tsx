// @vitest-environment jsdom
// Row 14 (hom-nay), E1U, E9 and E12U on the screen itself: the Today screen draws the fresh-stock line from the list's own
// counts, one row per unit to call with its reason, the three states without a list, and a saved call result that takes
// the unit off the list and moves the line with it.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import type { ListingSaveDoor, SaveOutcome, TodayQueue } from "@/modules/listings";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { SessionRoles } from "@/modules/identity/ui";
import { TodayScreen, type TodayScreenProps } from "@/modules/workspace/ui/today-screen";
import { afterSave } from "@/modules/workspace/ui/today-state";

import { setWidth } from "./hom-nay-kho";
import { callIn, quietServer, unitsFor } from "./support/today-units";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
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

const HELD: TodayQueue = {
  held: 5,
  due: 2,
  items: [
    { listing: listing(1), heldDays: null, reason: "never-confirmed", revealedAt: null },
    {
      listing: listing(2, { lastConfirmedAt: "2026-11-27T09:00:00+07:00" }),
      heldDays: 12,
      reason: "price-held",
      revealedAt: "2026-12-09T02:30:00.000Z",
    },
  ],
};

const ready = (queue: TodayQueue) => ({ kind: "ready" as const, data: { queue } });
const result = () => document.querySelector("[data-slot=today-result]");

function doorReturning(make: (l: Listing) => Listing): ListingSaveDoor {
  return {
    save: async (r): Promise<SaveOutcome> => {
      const l = HELD.items.find((i) => i.listing.id === r.id)!.listing;
      return { kind: "saved", listing: make(l) };
    },
  };
}

/** The screen as a list agent sees it: the session's roles decide the buttons (PermittedAction). */
function show(props: TodayScreenProps) {
  return render(
    <SessionRoles roles={["ListAgent"]}>
      <TodayScreen {...props} />
    </SessionRoles>,
  );
}

beforeEach(() => {
  refresh.mockReset();
  setWidth(false);
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
});

describe("Today screen (row 14)", () => {
  it("dong-ket-qua-tren-man", () => {
    show({ state: ready(HELD) });
    expect(result()?.textContent).toBe("Hàng tươi 3/5 căn · còn 2 căn nên gọi");
    cleanup();
    show({ state: ready({ held: 0, due: 0, items: [] }) });
    expect(result()).toBeNull();
  });

  it("dong-viec-va-ly-do", () => {
    show({ state: ready(HELD) });
    const list = screen.getByRole("list", { name: "Gọi chỉnh giá" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.textContent).toContain("[Toà] · A-01");
    expect(rows[0]!.textContent).toContain("Chưa từng xác nhận giá");
    expect(rows[1]!.textContent).toContain("Giá giữ 12 ngày");
    expect(rows[1]!.textContent).toContain("Đã mở số hôm nay · 09:30");
    expect(screen.getByText("2 căn")).toBeTruthy();
    expect(within(list).getAllByRole("button", { name: /Ghi cuộc gọi/ })).toHaveLength(2);
  });

  it("chu-dai-doc-du", () => {
    const building = "[Toà] Khu căn hộ cao cấp có tên rất dài ở phía tây thành phố";
    const long = { ...HELD.items[0]!, listing: listing(1, { buildingName: building }) };
    show({ state: ready({ held: 1, due: 1, items: [long] }) });
    const name = screen.getByText(`${building} · A-01`);
    // The row cuts the name to one line and keeps it whole in the title, so it can still be read in full.
    expect(name.getAttribute("title")).toBe(`${building} · A-01`);
    expect(name.className).toContain("truncate");
  });

  it("trong-khong-con-viec", () => {
    show({ state: ready({ held: 3, due: 0, items: [] }) });
    expect(screen.getByText("Hôm nay không còn việc")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Mở Bảng hàng" });
    expect(link.getAttribute("href")).toBe("/inventory");
    expect(screen.queryByRole("list", { name: "Gọi chỉnh giá" })).toBeNull();
    expect(result()?.textContent).toBe("Hàng tươi 3/3 căn");
  });

  it("khong-dau-chu-khong-lo-can", () => {
    show({ state: { kind: "not-list-agent" } });
    expect(screen.getByText("Hôm nay dành cho Đầu chủ")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
    expect(result()).toBeNull();
  });

  it("dang-tai-khung-cho", () => {
    show({ state: { kind: "loading" } });
    const waiting = document.querySelector("[data-slot=today-waiting]");
    expect(waiting).not.toBeNull();
    expect(waiting!.querySelectorAll("[role=listitem]")).toHaveLength(5);
    expect(document.querySelector("[data-state=loading]")?.getAttribute("aria-busy")).toBe("true");
    expect(result()).toBeNull();
  });

  it("loi-thu-lai", () => {
    show({ state: { kind: "unreadable" } });
    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("luu-giu-gia-roi-danh-sach", async () => {
    const door = doorReturning((l) => ({ ...l, lastConfirmedAt: new Date().toISOString() }));
    quietServer();
    show({ state: ready(HELD), door, units: unitsFor(HELD) });
    fireEvent.click(screen.getAllByRole("button", { name: /Ghi cuộc gọi/ })[0]!);
    // The one frame of the app beside the list, in its call mode, where the keys work at once.
    const frame = await screen.findByRole("dialog");
    expect(frame.querySelector(callIn("l-001"))).not.toBeNull();
    await waitFor(() =>
      expect(document.activeElement).toBe(frame.querySelector("[data-slot=call-result]")),
    );
    fireEvent.keyDown(document.activeElement!, { key: "g" });
    fireEvent.click(within(frame).getByRole("button", { name: CALL_MODE_COPY.save }));
    await waitFor(() =>
      expect(result()?.textContent).toBe("Hàng tươi 4/5 căn · còn 1 căn nên gọi"),
    );
    const list = screen.getByRole("list", { name: "Gọi chỉnh giá" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);
  });
});

describe("afterSave (row 14)", () => {
  it("rut-ca-n-va-m-khi-roi-dang-ban", () => {
    const saved = { ...listing(1), standardStatus: "Withdrawn" as const };
    const next = afterSave(HELD, saved, "2026-12-09");
    expect(next).toMatchObject({ held: 4, due: 1 });
    expect(next.items.map((i) => i.listing.id)).toEqual(["l-002"]);
  });

  it("giu-n-khi-van-dang-ban", () => {
    const saved = listing(1, { lastConfirmedAt: "2026-12-09T10:00:00+07:00" });
    const next = afterSave(HELD, saved, "2026-12-09");
    expect(next).toMatchObject({ held: 5, due: 1 });
  });

  it("giu-dau-da-mo-so", () => {
    const saved = listing(1, { listPrice: 2_800_000_000, priceSetAt: "2026-12-09T10:00:00+07:00" });
    const next = afterSave(HELD, saved, "2026-12-09");
    expect(next.items[0]!.revealedAt).toBe("2026-12-09T02:30:00.000Z");
  });
});
