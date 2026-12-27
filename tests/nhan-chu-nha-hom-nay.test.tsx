// @vitest-environment jsdom
// Row ZL-5 (nhan-chu-nha-tu-hom-nay), Task 5, on the screen itself: «Nhắn» beside the button each row already had, what became
// of the question under the reason, the order inside a frame, and when the marks are asked for again. The doors are
// measured in src/modules/messaging/ask-http.test.ts and on a database.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Listing } from "@/generated/ontology";
import { SessionRoles } from "@/modules/identity/ui";
import type { TodayQueue } from "@/modules/listings";
import { CALL_MODE_COPY } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import type { AskMark, AsksView } from "@/modules/messaging";
import { InboxDrafts } from "@/modules/messaging/ui";
import { TodayScreen } from "@/modules/workspace/ui/today-screen";

import { setWidth } from "./hom-nay-kho";
import { callIn, unitsFor } from "./support/today-units";

const { refresh, notifyResult } = vi.hoisted(() => ({ refresh: vi.fn(), notifyResult: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult }));
vi.mock("server-only", () => ({}));
// What the page's reading of its units brings in beside the pure rules used here.
vi.mock("../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "unreadable" }),
}));

const NOW = new Date("2026-12-25T10:00:00+07:00");
const AT = "2026-12-25T09:30:00+07:00";

const listing = (n: number, extra: Partial<Listing> = {}): Listing => ({
  id: `l-00${n}`,
  companyId: "co-a",
  buildingName: "[Tên]",
  unitNumber: `S1.01-090${n}`,
  standardStatus: "Active",
  listPrice: 3_000_000_000,
  listAgentKey: "agent-a",
  version: 1,
  ...extra,
});

const QUEUE: TodayQueue = {
  held: 5,
  due: 3,
  items: [1, 2, 3].map((n) => ({
    listing: listing(n),
    heldDays: null,
    reason: "never-confirmed" as const,
    revealedAt: null,
  })),
  reminders: {
    kept: 2,
    asked: 0,
    items: [4, 5].map((n) => ({
      listing: listing(n, { standardStatus: "Hold" }),
      status: "Hold" as const,
      days: 40,
      revealedAt: null,
    })),
  },
};
const ALL = ["l-001", "l-002", "l-003", "l-004", "l-005"];
const asks = (over: Partial<AsksView> = {}): AsksView => ({
  zalo: "connected",
  reach: ALL,
  marks: {},
  ...over,
});
const replied = (text: string, from: string | null = null): AskMark => ({
  kind: "replied",
  at: AT,
  from,
  reply: { contactId: "c-1", seq: 9, wroteAt: AT, body: "text", text },
});

let answers: Record<string, () => Response>;
let calls: string[];
const says =
  (body: unknown, status = 200) =>
  () =>
    Response.json(body, { status });

function show(view: AsksView | null | undefined, { phone = false, queue = QUEUE } = {}) {
  setWidth(phone);
  return render(
    <InboxDrafts owner="u co-a">
      <SessionRoles roles={["ListAgent"]}>
        <TodayScreen state={{ kind: "ready", data: { queue } }} asks={view} />
      </SessionRoles>
    </InboxDrafts>,
  );
}
const frame = (name: string) => screen.getByRole("list", { name });
const rowsOf = (name: string) => within(frame(name)).getAllByRole("listitem");
const idsOf = (name: string) => rowsOf(name).map((row) => row.dataset.listing);
const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-listing="${id}"]`)!;
const talkTo = (id: string) => within(rowOf(id)).queryAllByRole("button", { name: /^Nhắn · / });
const markOn = (id: string) => rowOf(id).querySelector("[data-part=ask]")?.textContent ?? null;
const head = () =>
  ["today-result", "today-waiting-result"].map(
    (slot) => document.querySelector(`[data-slot=${slot}]`)?.textContent,
  );
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const asked = () => calls.filter((call) => call === "GET /asks").length;
let hidden = false;
const setHidden = (value: boolean) =>
  act(async () => {
    hidden = value;
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(0);
  });

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  hidden = false;
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() =>
    hidden ? "hidden" : "visible",
  );
  calls = [];
  answers = { "GET /asks": says(asks()) };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const call = `${init?.method ?? "GET"} ${url.replace("/api/v1/messaging", "")}`;
      calls.push(call);
      const answer = answers[call];
      if (!answer) throw new TypeError(`no answer for ${call}`);
      return answer();
    }),
  );
  refresh.mockReset();
  notifyResult.mockReset();
});
afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe.each([
  ["a computer", false, "Ghi cuộc gọi"],
  ["a phone", true, "Gọi"],
] as const)("«Nhắn» on %s", (_name, phone, present) => {
  it.each(["connected", "lost", "expired"] as const)(
    "one on each row with an owner who has a number: %s",
    (zalo) => {
      show(asks({ zalo, reach: ["l-001", "l-003", "l-004"] }), { phone });
      for (const id of ALL) {
        const has = ["l-001", "l-003", "l-004"].includes(id);
        expect(talkTo(id), `message button on ${id}`).toHaveLength(has ? 1 : 0);
      }
    },
  );

  it("none, on any row, without a channel, and what came of the questions stays", () => {
    show(asks({ zalo: null, marks: { "l-002": { kind: "waiting", at: AT } } }), { phone });
    expect(screen.queryAllByRole("button", { name: /^Nhắn/ })).toHaveLength(0);
    expect(markOn("l-002")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
  });

  it("the button that was there keeps its words, and its place at the outer end", () => {
    show(asks(), { phone });
    for (const id of ALL) {
      const names = within(rowOf(id))
        .getAllByRole("button")
        .map((button) => button.textContent);
      expect(names).toEqual(phone ? [present, "Nhắn"] : ["Nhắn", present]);
      expect(talkTo(id)[0]!.getAttribute("aria-label")).toBe(
        `Nhắn · [Tên] · S1.01-090${id.at(-1)}`,
      );
    }
  });
});

it("the sample company has none and asks for nothing", async () => {
  show(undefined);
  await pass(60_000);
  expect(screen.queryAllByRole("button", { name: /^Nhắn/ })).toHaveLength(0);
  expect(calls).toEqual([]);
});

describe("what became of the question", () => {
  it.each<[string, AskMark, string]>([
    ["on its way", { kind: "sending", at: AT }, "Đang gửi"],
    ["there", { kind: "waiting", at: AT }, "Đã nhắn 09:30 · chờ chủ nhà"],
    [
      "there since another day",
      { kind: "waiting", at: "2026-12-24T09:30:00+07:00" },
      "Đã nhắn 09:30 ngày 24/12/2026 · chờ chủ nhà",
    ],
    ["answered", replied("Vẫn giá cũ em nhé."), "Chủ nhà đã trả lời · Vẫn giá cũ em nhé."],
    [
      "answered by one of two owners",
      replied("Vẫn giá cũ em nhé.", "[Tên] A"),
      "Chủ nhà đã trả lời · [Tên] A: Vẫn giá cũ em nhé.",
    ],
    [
      "answered with a picture",
      {
        kind: "replied",
        at: AT,
        from: null,
        reply: { contactId: "c-1", seq: 9, wroteAt: AT, body: "photo" },
      },
      "Chủ nhà đã trả lời · Chủ nhà gửi ảnh.",
    ],
    ["not gone", { kind: "not-sent", at: AT }, "Chưa đi"],
    ["nobody knows", { kind: "unclear", at: AT }, "Chưa rõ tin đã đi chưa"],
  ])("%s", (_name, mark, words) => {
    for (const phone of [false, true]) {
      show(asks({ marks: { "l-002": mark, "l-004": mark } }), { phone });
      expect(markOn("l-002")).toBe(words);
      expect(markOn("l-004")).toBe(words);
      expect(markOn("l-001")).toBeNull();
      cleanup();
    }
  });

  it("an answer first, a question that waits last, in both frames; the counts at the head stay", () => {
    show(asks());
    const before = head();
    expect(before.every(Boolean)).toBe(true);
    cleanup();
    show(
      asks({
        marks: {
          "l-001": { kind: "waiting", at: AT },
          "l-002": { kind: "not-sent", at: AT },
          "l-003": replied("Còn em nhé."),
          "l-004": { kind: "waiting", at: AT },
        },
      }),
    );
    expect(idsOf("Gọi chỉnh giá")).toEqual(["l-003", "l-002", "l-001"]);
    expect(idsOf("Hỏi lại hàng chờ")).toEqual(["l-005", "l-004"]);
    expect(head(), "a message counted as a call").toEqual(before);
  });
});

describe("asking again", () => {
  const waits = asks({ marks: { "l-001": { kind: "waiting", at: AT } } });

  it("nothing is asked while nothing is waited for", async () => {
    show(asks({ marks: { "l-001": { kind: "not-sent", at: AT } } }));
    await pass(600_000);
    expect(asked()).toBe(0);
  });

  it("every fifteen seconds once an owner was asked, and still when they answered: they may write again", async () => {
    answers["GET /asks"] = says(waits);
    show(waits);
    await pass(14_000);
    expect(asked()).toBe(0);
    await pass(1_000);
    expect(asked(), "not asked after 15 seconds").toBe(1);
    await pass(45_000);
    expect(asked()).toBe(4);
    answers["GET /asks"] = says(asks({ marks: { "l-002": replied("Còn em nhé.") } }));
    await pass(15_000);
    expect(markOn("l-002")).toBe("Chủ nhà đã trả lời · Còn em nhé.");
    expect(idsOf("Gọi chỉnh giá")[0]).toBe("l-002");
    answers["GET /asks"] = says(asks({ marks: { "l-002": replied("À nhầm, đã bán em ạ.") } }));
    await pass(15_000);
    expect(markOn("l-002")).toBe("Chủ nhà đã trả lời · À nhầm, đã bán em ạ.");
  });

  it("while nobody knows whether a question went, until it is known", async () => {
    const unknown = asks({ marks: { "l-001": { kind: "unclear", at: AT } } });
    answers["GET /asks"] = says(unknown);
    show(unknown);
    await pass(30_000);
    expect(asked()).toBe(2);
    answers["GET /asks"] = says(waits);
    await pass(15_000);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
  });

  it("the network is back: at once, but not while the tab is hidden", async () => {
    answers["GET /asks"] = says(waits);
    show(waits);
    fireEvent(window, new Event("online"));
    await pass(0);
    expect(asked()).toBe(1);
    await setHidden(true);
    fireEvent(window, new Event("online"));
    await pass(0);
    expect(asked()).toBe(1);
  });

  it("never while the tab is hidden, and at once when it comes back", async () => {
    answers["GET /asks"] = says(waits);
    show(waits);
    await setHidden(true);
    await pass(600_000);
    expect(asked()).toBe(0);
    await setHidden(false);
    expect(asked()).toBe(1);
  });

  it.each([
    ["a fault", says({}, 500)],
    [
      "no network",
      () => {
        throw new TypeError("offline");
      },
    ],
  ])("%s keeps what is shown, and it is asked again", async (_name, answer) => {
    answers["GET /asks"] = answer as () => Response;
    show(waits);
    await pass(30_000);
    expect(asked()).toBe(2);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
    expect(talkTo("l-001")).toHaveLength(1);
  });

  it("a page that could not read them asks at once", async () => {
    answers["GET /asks"] = says(waits);
    show(null);
    await pass(0);
    expect(asked()).toBe(1);
    expect(markOn("l-001")).toBe("Đã nhắn 09:30 · chờ chủ nhà");
  });

  it("a call that was saved starts another round, so they are asked for once more", async () => {
    answers["GET /asks"] = says(asks({ marks: { "l-002": { kind: "not-sent", at: AT } } }));
    setWidth(false);
    render(
      <InboxDrafts owner="u co-a">
        <SessionRoles roles={["ListAgent"]}>
          <TodayScreen
            state={{ kind: "ready", data: { queue: QUEUE } }}
            units={unitsFor(QUEUE)}
            asks={asks({ marks: { "l-001": { kind: "not-sent", at: AT } } })}
            door={{
              save: async () => ({
                kind: "saved",
                listing: listing(1, { lastConfirmedAt: NOW.toISOString(), version: 2 }),
              }),
            }}
          />
        </SessionRoles>
      </InboxDrafts>,
    );
    // Beside the list the call is recorded in the unit's own record, whose keys work as it opens.
    fireEvent.click(within(rowOf("l-001")).getByRole("button", { name: /^Ghi cuộc gọi/ }));
    await pass(50);
    const record = screen.getByRole("dialog");
    expect(record.querySelector(callIn("l-001"))).not.toBeNull();
    expect(document.activeElement).toBe(record.querySelector("[data-slot=call-result]"));
    fireEvent.keyDown(document.activeElement!, { key: "g" });
    fireEvent.click(within(record).getByRole("button", { name: CALL_MODE_COPY.save }));
    await pass(0);
    expect(asked()).toBe(1);
    expect(markOn("l-002")).toBe("Chưa đi");
  });

  it("a page read anew brings its own answer", async () => {
    const view = show(waits);
    view.rerender(
      <InboxDrafts owner="u co-a">
        <SessionRoles roles={["ListAgent"]}>
          <TodayScreen
            state={{ kind: "ready", data: { queue: { ...QUEUE } } }}
            asks={asks({ marks: { "l-001": replied("Còn em nhé.") } })}
          />
        </SessionRoles>
      </InboxDrafts>,
    );
    await pass(0);
    expect(markOn("l-001")).toBe("Chủ nhà đã trả lời · Còn em nhé.");
  });
});
