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
import { Button } from "@/components/ui/button";

import { LABELS } from "@/generated/labels";
import { formatDateTime, statusLabel } from "@/lib/format";

import { DetailsEditContext, type DetailsEditApi } from "../listing-details-edit";

import { useConfirmAction } from "./confirm";
import { actorOf, detailOf, PHONE_EVENTS, RecordHistory, wordsOf } from "./history";
import type { RecordPartProps } from "./types";

vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

/** The sample words table a page would pass (the preferred labels), so the slots' tests read no company-config. */
const WORDS: Record<string, string> = Object.fromEntries(
  Object.entries(LABELS).map(([code, l]) => [code, (l as { pref: string }).pref]),
);
const w = wordsOf(WORDS);
const label = (code: keyof typeof LABELS) => WORDS[code]!;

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
    words: WORDS,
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
        w,
      ),
      "detailOf: giá cũ → giá mới",
    ).toBe("2,1 tỷ → 2,05 tỷ");
    expect(
      detailOf(
        ev({
          kind: "StatusChanged",
          change: { standardStatus: { from: "Active", to: "Hold" } },
        }) as never,
        w,
      ),
      "detailOf: nấc cũ → nấc mới",
    ).toBe(`${statusLabel("Active")} → ${statusLabel("Hold")}`);
    expect(
      detailOf(
        ev({
          kind: "DetailsChanged",
          change: { legalStatus: { changed: true }, "customFields.x": { changed: true } },
        }) as never,
        w,
      ),
    ).toMatch(/^Đã đổi: /);
    // Row DT-5: the unit's project, by its word and never by a name.
    expect(
      detailOf(ev({ kind: "DetailsChanged", change: { project: { changed: true } } }) as never, w),
    ).toBe(`Đã đổi: ${w("Subdivision")}`);
    expect(
      detailOf(ev({ kind: "Created", change: { source: "File" } }) as never, w),
    ).toBeUndefined();
  });
  it("names the reader «Bạn», else the first role in the contract's order", () => {
    expect(actorOf(ev({ isMe: true }) as never, w)).toBe("Bạn");
    expect(actorOf(ev({ actorRoles: ["CompanyAdmin", "TeamLead"] }) as never, w)).not.toBe(
      actorOf(ev({ actorRoles: ["CompanyAdmin"] }) as never, w),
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

  it("shows a call to the owner among the events by time, above the events of the same save, its note under it", async () => {
    const at = "2026-11-28T09:05:00.000Z";
    answer({
      events: [
        ev({ occurredAt: "2026-11-29T08:00:00.000Z", kind: "DetailsChanged", change: {} }),
        ev({ occurredAt: at }),
        ev({ occurredAt: "2026-11-20T08:00:00.000Z", kind: "Created" }),
      ],
      calls: [
        {
          outcome: "NoAnswer",
          note: null,
          actorRoles: ["ListAgent"],
          isMe: true,
          calledAt: "2026-11-25T02:00:00.000Z",
          listingNumber: 1,
        },
        {
          outcome: "PriceKept",
          note: "Chủ hẹn tuần sau",
          actorRoles: ["ListAgent"],
          isMe: false,
          calledAt: at,
          listingNumber: 1,
        },
      ],
      startedOn: null,
      truncated: false,
    });
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=ready]")).not.toBeNull());
    const lines = [...container.querySelectorAll("[data-history-item]")].map(
      (n) => n.textContent ?? "",
    );
    const call = (code: "OwnerCallPriceKept" | "OwnerCallNoAnswer") =>
      `Gọi chủ nhà · ${label(code)}`;
    expect(lines).toHaveLength(5);
    expect(lines[0]).toContain("Đổi thông tin");
    expect(lines[1], "the call stands above the confirmation of the same save").toContain(
      call("OwnerCallPriceKept"),
    );
    expect(lines[1]).toContain("«Chủ hẹn tuần sau»");
    expect(lines[1]).toContain(label("ListAgent"));
    expect(lines[2]).toContain("Xác nhận với chủ nhà");
    expect(lines[3]).toContain(call("OwnerCallNoAnswer"));
    expect(lines[3]).toContain("Bạn");
    expect(lines[3]).not.toContain("«");
    expect(lines[4]).toContain("Tạo lần chào");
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

  it("offline then back online, it reads the history once and leaves «Đang tải…»", async () => {
    const fetch = answer({ events: [], startedOn: null, truncated: false });
    const net = { onLine: false };
    vi.stubGlobal("navigator", net);
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=offline]")).not.toBeNull());
    net.onLine = true;
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    await waitFor(() => expect(container.querySelector("[data-history=empty]")).not.toBeNull());
    expect(container.querySelector("[data-history=loading]")).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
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

  it.each(["expired", "conflict"] as const)(
    "a confirmation answered %s writes nothing and tells nobody the record changed",
    async (out) => {
      const a = {
        write: vi.fn(async () => out),
        saved: () => undefined,
        changed: vi.fn(),
        tick: 0,
      };
      const { result } = renderHook(() => useConfirmAction(props()), {
        wrapper: wrap(a as unknown as DetailsEditApi),
      });
      await act(async () => result.current!.onSelect());
      expect(a.write).toHaveBeenCalledTimes(1);
      expect(a.changed).not.toHaveBeenCalled();
    },
  );

  it("a write that does not go through tells nobody the record changed", async () => {
    const a = api("offline");
    const { result } = renderHook(() => useConfirmAction(props()), {
      wrapper: wrap(a as unknown as DetailsEditApi),
    });
    await act(async () => result.current!.onSelect());
    expect(a.changed).not.toHaveBeenCalled();
  });
});

// ---- The record's pinned cases (evals.yaml E6u, E7, E8, E9; G-3011-18 for the empty slots) --------------------------

const FIVE = [
  ev({ kind: "OwnerConfirmed", isMe: true, occurredAt: "2026-11-28T09:05:00.000Z" }),
  ev({
    kind: "StatusChanged",
    change: { standardStatus: { from: "Active", to: "Pending" } },
    actorRoles: ["TeamLead"],
    occurredAt: "2026-11-27T03:12:00.000Z",
  }),
  ev({
    kind: "PriceChanged",
    change: { listPrice: { from: 2_100_000_000, to: 2_050_000_000 } },
    occurredAt: "2026-11-25T02:40:00.000Z",
  }),
  ev({
    kind: "DetailsChanged",
    change: { furnished: { from: "Partially", to: "Furnished" } },
    occurredAt: "2026-11-20T07:31:00.000Z",
  }),
  ev({ kind: "Created", change: { source: "File" }, occurredAt: "2026-11-17T08:20:00.000Z" }),
];

async function ready(body: unknown, p: RecordPartProps = props()) {
  answer(body);
  const out = render(<RecordHistory {...p} />);
  await waitFor(() =>
    expect(
      out.container.querySelector("[data-history=ready], [data-history=empty]"),
    ).not.toBeNull(),
  );
  return out;
}
const lines = (root: ParentNode) =>
  [...root.querySelectorAll("[data-history-item]")].map((li) => li.textContent ?? "");

describe("dong-nam-loai, ban-hay-vai, moi-truoc", () => {
  it("dong-nam-loai: five kinds, each line with its title, what changed, who and when", async () => {
    const { container } = await ready({ events: FIVE, startedOn: null, truncated: false });
    const got = lines(container);
    expect(got).toHaveLength(5);
    const want = [
      /^Xác nhận với chủ nhà.*Bạn · /,
      new RegExp(
        `^Đổi trạng thái.*${statusLabel("Active")} → ${statusLabel("Pending")}.*${label("TeamLead")} · `,
      ),
      /^Đổi giá.*2,1 tỷ → 2,05 tỷ.* · /,
      /^Đổi thông tin.*Đã đổi: .* · /,
      /^Tạo lần chào.* · /,
    ];
    got.forEach((line, i) => expect(line, `dong-nam-loai: dòng ${i + 1}`).toMatch(want[i]!));
    // The time is the event's own, in Vietnam time: 09:05 UTC on 28/11 reads 16:05 28/11/2026.
    expect(got[0], "dong-nam-loai: lúc làm").toMatch(/ · 16:05 28\/11\/2026$/);
    got.forEach((line, i) =>
      expect(line, `dong-nam-loai: lúc làm dòng ${i + 1}`).toMatch(
        new RegExp(` · ${formatDateTime(FIVE[i]!.occurredAt as string)}$`),
      ),
    );
  });
  it("ban-hay-vai: the reader's own event says «Bạn», another's names the role, never a name", async () => {
    const { container } = await ready({ events: FIVE, startedOn: null, truncated: false });
    const got = lines(container);
    expect(got[0]).toContain("Bạn");
    expect(got[1], "ban-hay-vai: vai của người khác").toMatch(
      new RegExp(`${label("TeamLead")} · `),
    );
    expect(got[1]).not.toContain("Bạn");
  });
  it("ban-hay-vai: a name the server might carry never reaches a line", async () => {
    // Positive control first: the name is in the input the part reads.
    const named = FIVE.map((e) => ({
      ...e,
      actorName: "[Tên]",
      change: { ...e.change, by: "[Tên]" },
    }));
    expect(JSON.stringify(named)).toContain("[Tên]");
    const { container } = await ready({ events: named, startedOn: null, truncated: false });
    const got = lines(container);
    expect(got).toHaveLength(5);
    expect(got.join(" "), "ban-hay-vai: không tên người").not.toContain("[Tên]");
  });
  it("moi-truoc: the order the server gives (newest first) is the order shown", async () => {
    const { container } = await ready({ events: FIVE, startedOn: null, truncated: false });
    expect(lines(container)[0]).toMatch(/^Xác nhận/);
    expect(lines(container)[4]).toMatch(/^Tạo lần chào/);
  });
});

describe("gop-theo-can-nhan-lan-chao", () => {
  it("a unit with two listings tags every line «Lần chào n»; a unit with one tags none", async () => {
    const two = await ready(
      {
        events: [ev({ listingNumber: 2 }), ev({ listingNumber: 1 })],
        startedOn: null,
        truncated: false,
      },
      props({}, 2),
    );
    expect(lines(two.container).map((l) => l.match(/Lần chào \d/)?.[0])).toEqual([
      "Lần chào 2",
      "Lần chào 1",
    ]);
    cleanup();
    const one = await ready({ events: [ev(), ev()], startedOn: null, truncated: false });
    expect(lines(one.container).some((l) => l.includes("Lần chào"))).toBe(false);
  });
});

describe("gon-ba-viec, xem-ca-thu-gon, bao-da-cat", () => {
  it.each([
    [2, false],
    [3, false],
    [4, true],
  ])("gon-ba-viec: %i events → button %s, at most three on a phone", async (n, button) => {
    const { container } = await ready({
      events: Array.from({ length: n }, () => ev()),
      startedOn: null,
      truncated: false,
    });
    expect(PHONE_EVENTS).toBe(3);
    expect(container.querySelector("[data-history=toggle]") !== null, "gon-ba-viec: nút").toBe(
      button,
    );
    expect(
      container.querySelectorAll("[data-history-item]:not([data-hidden-on-phone=true])"),
    ).toHaveLength(Math.min(n, 3));
  });
  it("xem-ca-thu-gon: «Xem cả N việc» shows every event, then «Thu gọn» folds them again", async () => {
    const { container } = await ready({ events: FIVE, startedOn: null, truncated: false });
    fireEvent.click(screen.getByText("Xem cả 5 việc"));
    expect(container.querySelectorAll("[data-hidden-on-phone=true]")).toHaveLength(0);
    fireEvent.click(screen.getByText("Thu gọn"));
    expect(container.querySelectorAll("[data-hidden-on-phone=true]")).toHaveLength(2);
  });
  it("bao-da-cat: a cut history says «Chỉ hiện N việc gần nhất»; an uncut one does not", async () => {
    const cut = await ready({ events: FIVE, startedOn: null, truncated: true });
    expect(cut.container.textContent).toContain("Chỉ hiện 5 việc gần nhất");
    cleanup();
    const whole = await ready({ events: FIVE, startedOn: null, truncated: false });
    expect(whole.container.textContent).not.toContain("Chỉ hiện");
  });
});

describe("bon-trang-thai, co-truoc-so", () => {
  const STATES = ["loading", "offline", "failed", "ready"] as const;
  it.each(STATES)(
    "bon-trang-thai: %s — the part says its state, the rest of the record stays usable",
    async (state) => {
      if (state === "loading")
        vi.stubGlobal(
          "fetch",
          vi.fn(() => new Promise<Response>(() => {})),
        );
      else if (state === "offline") {
        answer({ events: [], startedOn: null, truncated: false });
        vi.stubGlobal("navigator", { onLine: false });
      } else if (state === "failed") answer({ error: "server-error" }, 500);
      else answer({ events: [ev()], startedOn: null, truncated: false });
      const ask = vi.fn();
      const { container } = render(
        <>
          <RecordHistory {...props()} />
          <Button onClick={ask}>{label("AskListAgent")}</Button>
        </>,
      );
      await waitFor(() =>
        expect(
          container.querySelector(`[data-history=${state}]`),
          `bon-trang-thai: ${state}`,
        ).not.toBeNull(),
      );
      fireEvent.click(screen.getByText(label("AskListAgent")));
      expect(ask, "bon-trang-thai: nút ngoài vùng").toHaveBeenCalledTimes(1);
      expect(STATES).toHaveLength(4);
    },
  );
  it("bon-trang-thai: «Thử lại» reads again exactly once", async () => {
    const fetch = answer({ error: "server-error" }, 500);
    const { container } = render(<RecordHistory {...props()} />);
    await waitFor(() => expect(container.querySelector("[data-history=failed]")).not.toBeNull());
    fireEvent.click(screen.getByText("Thử lại"));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
    await new Promise((r) => setTimeout(r, 50));
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it("co-truoc-so: a unit older than the log says where its history begins; one whose start is kept does not", async () => {
    const old = await ready({
      events: [ev()],
      startedOn: "2026-11-29T03:00:00.000Z",
      truncated: false,
    });
    expect(old.container.textContent).toContain("Việc trước ngày 29/11/2026 chưa được ghi");
    cleanup();
    const kept = await ready({ events: [ev()], startedOn: null, truncated: false });
    expect(kept.container.querySelector("[data-history=started]")).toBeNull();
  });
});

describe("nut-xac-nhan-theo-vai, xac-nhan-bao-da-ghi", () => {
  it("nut-xac-nhan-theo-vai: the button asks for updateListing, which the signed table gives the three roles and not the company admin", async () => {
    const { ACTIONS } = await import("@/generated/ontology");
    const scope = ACTIONS.find((a) => a.name === "updateListing")!.scope;
    expect(Object.keys(scope).sort()).toEqual(["BuyerAgent", "ListAgent", "TeamLead"]);
    const a = {
      write: vi.fn(async () => "saved" as const),
      saved: () => undefined,
      changed: vi.fn(),
      tick: 0,
    };
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <DetailsEditContext.Provider value={a as unknown as DetailsEditApi}>
        {children}
      </DetailsEditContext.Provider>
    );
    expect(
      renderHook(() => useConfirmAction(props()), { wrapper: Wrapper }).result.current?.permission,
    ).toBe("updateListing");
    expect(
      renderHook(() => useConfirmAction(props({ open: false })), { wrapper: Wrapper }).result
        .current,
    ).toBeNull();
  });
  it("xac-nhan-bao-da-ghi: a saved confirmation says it was written, naming the unit", async () => {
    const { notifyResult } = await import("@/components/templates/notify");
    const a = {
      write: vi.fn(async () => "saved" as const),
      saved: () => undefined,
      changed: vi.fn(),
      tick: 0,
    };
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <DetailsEditContext.Provider value={a as unknown as DetailsEditApi}>
        {children}
      </DetailsEditContext.Provider>
    );
    const { result } = renderHook(() => useConfirmAction(props()), { wrapper: Wrapper });
    await act(async () => result.current!.onSelect());
    expect(notifyResult).toHaveBeenCalledWith({
      message: "Đã ghi xác nhận với chủ nhà cho căn A-1203.",
    });
  });
});

describe("khe-rong-khong-ve", () => {
  it("each slot of row 3c draws nothing when it has nothing: no history on a sample screen, no button without a write", () => {
    answer({ events: [], startedOn: null, truncated: false });
    expect(render(<RecordHistory {...props({ keeper: undefined })} />).container.innerHTML).toBe(
      "",
    );
    expect(renderHook(() => useConfirmAction(props())).result.current).toBeNull();
  });
});

describe("khe-thieu-chu-khong-ve", () => {
  it("without the page's words table each slot of row 3c draws nothing and reads nothing", () => {
    const fetch = answer({ events: [ev()], startedOn: null, truncated: false });
    const { words: _w, ...noWords } = props();
    expect(render(<RecordHistory {...noWords} />).container.innerHTML).toBe("");
    expect(fetch).not.toHaveBeenCalled();
    const a = {
      write: vi.fn(async () => "saved" as const),
      saved: () => undefined,
      changed: vi.fn(),
      tick: 0,
    };
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <DetailsEditContext.Provider value={a as unknown as DetailsEditApi}>
        {children}
      </DetailsEditContext.Provider>
    );
    expect(
      renderHook(() => useConfirmAction(noWords), { wrapper: Wrapper }).result.current,
    ).toBeNull();
    // Control: the same props with the words table draw the button.
    expect(
      renderHook(() => useConfirmAction(props()), { wrapper: Wrapper }).result.current,
    ).not.toBeNull();
  });
});
