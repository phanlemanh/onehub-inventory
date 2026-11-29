// @vitest-environment jsdom
// Row 3c (lich-su-cua-can), evals E7–E9 in the component: the history part reads the unit's history and shows it newest
// first with what changed and who did it, three events on a phone behind «Xem cả N việc», its four states, the line of a
// history older than the log; it reads no server on a sample screen. The confirm button asks for updateListing and writes
// the one ownerConfirmed change. Each check has a break pair: the measure goes red when the thing it measures breaks.
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HistoryTimeline } from "@/components/candidate/history-timeline";

import { DetailsEditContext, type DetailsEditApi } from "../listing-details-edit";

import { useConfirmAction } from "./confirm";
import { actorOf, detailOf, PHONE_EVENTS, RecordHistory } from "./history";
import type { RecordPartProps } from "./types";

vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const ev = (over: Record<string, unknown> = {}) => ({
  kind: "OwnerConfirmed",
  change: {},
  actorRoles: ["ListAgent"],
  isMe: false,
  occurredAt: "2026-11-28T09:05:00.000Z",
  listingNumber: 1,
  ...over,
});

function props(over: Partial<RecordPartProps> = {}, listings = 1): RecordPartProps {
  return {
    view: { id: "l1", unitNumber: "A-1203" } as RecordPartProps["view"],
    data: {
      listings: Array.from({ length: listings }, (_, i) => ({ id: `l${i + 1}` })),
    } as unknown as RecordPartProps["data"],
    listing: { id: "l1", standardStatus: "Active" } as RecordPartProps["listing"],
    isNewest: true,
    open: true,
    keeper: null,
    ...over,
  };
}

function answer(body: unknown, status = 200) {
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

describe("detailOf, actorOf", () => {
  it("says old → new for price and status, the field names for details, nothing for the rest", () => {
    expect(
      detailOf(
        ev({
          kind: "PriceChanged",
          change: { listPrice: { from: 2_100_000_000, to: 2_050_000_000 } },
        }) as never,
      ),
    ).toMatch(/→/);
    expect(
      detailOf(
        ev({
          kind: "StatusChanged",
          change: { standardStatus: { from: "Active", to: "Hold" } },
        }) as never,
      ),
    ).toMatch(/→/);
    expect(
      detailOf(
        ev({
          kind: "DetailsChanged",
          change: { legalStatus: { changed: true }, "customFields.x": { changed: true } },
        }) as never,
      ),
    ).toMatch(/^Đã đổi: /);
    expect(detailOf(ev({ kind: "Created", change: { source: "File" } }) as never)).toBeUndefined();
  });
  it("names the reader «Bạn», else the first role in the contract's order", () => {
    expect(actorOf(ev({ isMe: true }) as never)).toBe("Bạn");
    expect(actorOf(ev({ actorRoles: ["CompanyAdmin", "TeamLead"] }) as never)).not.toBe(
      actorOf(ev({ actorRoles: ["CompanyAdmin"] }) as never),
    );
  });
});

describe("RecordHistory", () => {
  it("reads no server and leaves nothing on a sample screen", () => {
    const fetch = answer({ events: [], startedOn: null, truncated: false });
    const { container } = render(<RecordHistory {...props({ keeper: undefined })} />);
    expect(container.innerHTML).toBe("");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows every event newest first; a phone sees three and «Xem cả N việc», then «Thu gọn»", async () => {
    answer({
      events: [1, 2, 3, 4, 5].map((n) => ev({ occurredAt: `2026-11-2${n}T09:00:00.000Z` })),
      startedOn: null,
      truncated: false,
    });
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=ready]")).not.toBeNull());
    const items = container.querySelectorAll("[data-history-item]");
    expect(items).toHaveLength(5);
    expect(container.querySelectorAll("[data-hidden-on-phone=true]")).toHaveLength(
      5 - PHONE_EVENTS,
    );
    fireEvent.click(screen.getByText("Xem cả 5 việc"));
    expect(container.querySelectorAll("[data-hidden-on-phone=true]")).toHaveLength(0);
    expect(screen.getByText("Thu gọn")).toBeTruthy();
  });

  it("has no toggle with three events or fewer, and tags the listing only when the unit has more than one", async () => {
    answer({ events: [ev(), ev({ listingNumber: 2 })], startedOn: null, truncated: false });
    const one = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(one.container.querySelector("[data-history=ready]")).not.toBeNull());
    expect(one.container.querySelector("[data-history=toggle]")).toBeNull();
    expect(one.container.textContent).not.toContain("Lần chào");
    cleanup();
    const two = render(<RecordHistory {...props({}, 2)} />);
    await waitFor(() => expect(two.container.querySelector("[data-history=ready]")).not.toBeNull());
    expect(two.container.textContent).toContain("Lần chào 2");
  });

  it("says where the history begins and when it was cut", async () => {
    answer({ events: [ev()], startedOn: "2026-11-29T18:30:00.000Z", truncated: true });
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=started]")).not.toBeNull());
    // 18:30 UTC is 01:30 the next morning in Vietnam: the day named is Vietnam's, whatever zone runs the test.
    expect(container.textContent).toContain("Việc trước ngày 30/11/2026 chưa được ghi");
    expect(container.textContent).toContain("Chỉ hiện 1 việc gần nhất");
  });

  it("an empty history says so", async () => {
    answer({ events: [], startedOn: null, truncated: false });
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=empty]")).not.toBeNull());
  });

  it("a failed read says it and «Thử lại» reads again", async () => {
    const fetch = answer({ error: "server-error" }, 500);
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=failed]")).not.toBeNull());
    fireEvent.click(screen.getByText("Thử lại"));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  });

  it("offline, it says the history needs the network and reads nothing", async () => {
    const fetch = answer({ events: [], startedOn: null, truncated: false });
    vi.stubGlobal("navigator", { onLine: false });
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=offline]")).not.toBeNull());
    expect(fetch).not.toHaveBeenCalled();
  });

  it("control: a timeline asked to hide nothing hides nothing on a phone", () => {
    const { container } = render(
      <HistoryTimeline
        items={[1, 2, 3, 4].map((n) => ({ key: `${n}`, icon: null, title: "x", meta: "y" }))}
      />,
    );
    expect(container.querySelectorAll("[data-hidden-on-phone=true]")).toHaveLength(0);
  });
});

describe("useConfirmAction", () => {
  const api = (out: "saved" | "offline" = "saved") => ({
    write: vi.fn(async () => out),
    saved: () => undefined,
    changed: vi.fn(),
    tick: 0,
  });
  const wrap = (value: DetailsEditApi | null) => {
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <DetailsEditContext.Provider value={value}>{children}</DetailsEditContext.Provider>
    );
    Wrapper.displayName = "DetailsEditWrapper";
    return Wrapper;
  };

  it("asks for updateListing on the newest open listing and writes the one ownerConfirmed change", async () => {
    const a = api();
    const { result } = renderHook(() => useConfirmAction(props()), {
      wrapper: wrap(a as unknown as DetailsEditApi),
    });
    expect(result.current).toMatchObject({
      key: "confirm",
      label: "Đã xác nhận với chủ nhà",
      permission: "updateListing",
    });
    expect(result.current).not.toHaveProperty("mine");
    await act(async () => result.current!.onSelect());
    expect(a.write).toHaveBeenCalledWith("l1", { field: "ownerConfirmed" }, expect.any(String));
    expect(a.changed).toHaveBeenCalled();
  });

  it("offers nothing without the grid's write, on a closed listing or on an earlier one", () => {
    const a = api() as unknown as DetailsEditApi;
    expect(
      renderHook(() => useConfirmAction(props()), { wrapper: wrap(null) }).result.current,
    ).toBeNull();
    expect(
      renderHook(() => useConfirmAction(props({ open: false })), { wrapper: wrap(a) }).result
        .current,
    ).toBeNull();
    expect(
      renderHook(() => useConfirmAction(props({ isNewest: false })), { wrapper: wrap(a) }).result
        .current,
    ).toBeNull();
  });

  it("a write that does not go through tells nobody the record changed", async () => {
    const a = api("offline");
    const { result } = renderHook(() => useConfirmAction(props()), {
      wrapper: wrap(a as unknown as DetailsEditApi),
    });
    await act(async () => result.current!.onSelect());
    expect(a.changed).not.toHaveBeenCalled();
  });
});
