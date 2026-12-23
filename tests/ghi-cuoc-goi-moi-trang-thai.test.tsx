// @vitest-environment jsdom
// Row DT-2 (ghi-cuoc-goi-moi-trang-thai), the screen group of evals.yaml (E2): the record's call mode and its result sheet
// drawn with a fake save door, for a listing in each of the six statuses. The outcomes on screen are the contract's
// table, copied here word for word (never read from the code's table); an Active listing keeps H G B K and its three
// deal paths, its extra outcomes on a second row; the foot button for the keeper in every status; a refused call keeps
// the draft; the lease words; a not-ready refusal names what the listing misses.
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing, ListingStandardStatus } from "@/generated/ontology";
import { notifyResult } from "@/components/templates/notify";
import { defaultFeeSchedule } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import type { ListingSaveDoor, SaveOutcome, SaveRequest } from "@/modules/listings/save-door";
import { CALL_COPY as C } from "@/modules/listings/ui/record-parts/call-copy";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { leaveCallMode, useCallModeOf } from "@/modules/listings/ui/record-parts/call-mode-store";
import { CallResultPanel } from "@/modules/listings/ui/record-parts/call-result";
import { RECORD_CALL_FOOTER, RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
let room = 1200;
vi.mock("@/components/candidate/record-pin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/candidate/record-pin")>()),
  regionRoom: () => room,
}));

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const UNIT = "[Toà] · A-01";
const NOW = new Date("2026-12-19T03:00:00Z");
const ID = "l-dt2";

/** The contract's table (Context), in the order of the screen: outcomes that move the listing first. Literal words. */
const TABLE: Record<ListingStandardStatus, readonly (readonly [string, string])[]> = {
  Incomplete: [
    ["DetailsCompleted", "Đã đủ thông tin"],
    ["OwnerPaused", "Chủ tạm ngừng"],
    ["OwnerChangedMind", "Chủ đổi ý"],
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Active: [
    ["PriceLowered", "Hạ giá"],
    ["PriceKept", "Giữ giá"],
    ["Deposited", "Đã cọc"],
    ["SoldHere", "Sàn mình bán"],
    ["SoldElsewhere", "Chủ bán nơi khác"],
    ["OwnerPaused", "Chủ tạm ngừng"],
    ["OwnerChangedMind", "Chủ đổi ý"],
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Pending: [
    ["SoldHere", "Sàn mình bán"],
    ["DepositFell", "Cọc bể, bán lại"],
    ["SoldElsewhere", "Chủ bán nơi khác"],
    ["OwnerChangedMind", "Chủ đổi ý"],
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
  ],
  Hold: [
    ["OwnerResumed", "Chủ bán lại"],
    ["OwnerChangedMind", "Chủ đổi ý"],
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["StillPaused", "Vẫn ngừng"],
  ],
  Closed: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["WantsToRelist", "Chủ muốn bán lại"],
  ],
  Withdrawn: [
    ["Talked", "Đã nói chuyện"],
    ["NoAnswer", "Không nghe máy"],
    ["WantsToRelist", "Chủ muốn bán lại"],
  ],
};

const STATUSES = Object.keys(TABLE) as ListingStandardStatus[];

/** An Active listing on screen (decision S2, keys 4–6): row 1 H G K, row 2 just under it, then B's three paths. */
const ACTIVE_SCREEN = [
  "PriceLowered",
  "PriceKept",
  "NoAnswer",
  "OwnerPaused",
  "OwnerChangedMind",
  "Talked",
  "Deposited",
  "SoldHere",
  "SoldElsewhere",
];

const LISTING: CallModeListing = {
  id: ID,
  version: 7,
  listPrice: 3_000_000_000,
  feeInclusion: "Included",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
  standardStatus: "Active",
};

beforeEach(() => {
  room = 1200;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const body = String(input).includes("fee-schedule")
        ? { items: defaultFeeSchedule() }
        : { events: [], calls: [], startedOn: null, truncated: false };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }),
  );
});

afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.unstubAllGlobals();
  vi.mocked(notifyResult).mockClear();
  refresh.mockClear();
});

function fakeDoor(...answers: SaveOutcome[]) {
  const saves: SaveRequest[] = [];
  const queue = answers.length > 0 ? [...answers] : [];
  const door: ListingSaveDoor = {
    save: async (r) => {
      saves.push(r);
      return queue.shift() ?? { kind: "saved", listing: { id: r.id } as Listing };
    },
  };
  return { door, saves };
}

function Mode() {
  return <span data-testid="mode">{String(useCallModeOf(ID))}</span>;
}

function callMode(listing: Partial<CallModeListing>, door: ListingSaveDoor = fakeDoor().door) {
  const { Component } = RECORD_CALL_MODE;
  const draw = (l: Partial<CallModeListing>) => (
    <Component
      listing={{ ...LISTING, ...l }}
      unitName={UNIT}
      w={w}
      many={false}
      door={door}
      readsHistory={false}
      now={() => NOW}
    />
  );
  const view = render(draw(listing));
  return { rerender: (l: Partial<CallModeListing>) => view.rerender(draw(l)) };
}

function sheet(
  listing: { standardStatus: ListingStandardStatus; transaction?: "sale" | "lease" },
  door: ListingSaveDoor = fakeDoor().door,
) {
  render(
    <CallResultPanel
      listing={{ id: ID, version: 7, listPrice: 3_000_000_000, ...listing }}
      unitName={UNIT}
      words={w}
      writes="call"
      door={door}
      open
      onClose={() => undefined}
      onDone={() => undefined}
    />,
  );
}

/** The outcomes on screen, in order: their code and the name they show. */
const shown = (within: ParentNode = document) =>
  [...within.querySelectorAll<HTMLElement>("[data-call-outcome]")].map((el) => ({
    code: el.getAttribute("data-call-outcome")!,
    name: el.querySelector("[data-call-name]")?.textContent ?? "",
    key: el.getAttribute("aria-keyshortcuts"),
  }));
const choice = (c: string) => document.querySelector<HTMLElement>(`[data-call-choice="${c}"]`);
const outcome = (code: string) =>
  document.querySelector<HTMLElement>(`[data-call-outcome="${code}"]`);
const pressed = (el: Element | null) => el?.getAttribute("aria-pressed") === "true";
const field = (name: string) =>
  document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-call-field="${name}"]`);
const results = () => document.querySelector<HTMLElement>("[data-slot=call-result]")!;
const type = (el: Element | null, value: string) => fireEvent.change(el!, { target: { value } });

/** Checks one list of outcomes against the contract's row of `status`, then its order. */
function sameAsContract(status: ListingStandardStatus, list: ReturnType<typeof shown>) {
  const codes = new Map(list.map((o) => [o.code, o.name]));
  for (const [code, name] of TABLE[status]) {
    expect(codes.has(code), `ghi-cuoc-goi-moi-trang-thai: thiếu ${code} ở ${status}`).toBe(true);
    expect(codes.get(code), `ghi-cuoc-goi-moi-trang-thai: ${code} ở ${status} đọc khác tên`).toBe(
      name,
    );
  }
  expect(list.map((o) => o.code)).toEqual(
    status === "Active" ? ACTIVE_SCREEN : TABLE[status].map(([code]) => code),
  );
}

describe("outcomes by status (E2)", () => {
  it("danh-sach-6-o", async () => {
    let cells = 0;
    for (const status of STATUSES) {
      callMode({ standardStatus: status });
      if (status === "Active") fireEvent.keyDown(results(), { key: "b" });
      const mode = shown();
      sameAsContract(status, mode);
      if (status === "Active") {
        // Row 14's four keys stay; the extra outcomes take 4, 5, 6, never B's 1–3.
        const four = ["lower", "keep", "deal", "no-answer"].map((c) =>
          choice(c)?.getAttribute("aria-keyshortcuts"),
        );
        expect(four, "ghi-cuoc-goi-moi-trang-thai: Đang bán mất phím H G B K").toEqual([
          "H",
          "G",
          "B",
          "K",
        ]);
        const rowTwo = ["OwnerPaused", "OwnerChangedMind", "Talked"];
        expect(mode.filter((o) => rowTwo.includes(o.code)).map((o) => o.key)).toEqual([
          "4",
          "5",
          "6",
        ]);
      } else {
        expect(mode.map((o) => o.key)).toEqual(TABLE[status].map((_, i) => String(i + 1)));
        expect(choice("lower"), `ghi-cuoc-goi-moi-trang-thai: Hạ giá hiện ở ${status}`).toBeNull();
      }
      cleanup();

      sheet({ standardStatus: status });
      if (status === "Active") fireEvent.click(choice("deal")!);
      sameAsContract(status, shown(screen.getByRole("dialog")));
      cleanup();
      cells += 1;
    }
    expect(cells).toBe(6);
  });

  it("lease-labels", () => {
    const LEASE = [
      ["Pending", "DepositFell", "Cọc bể, thuê lại"],
      ["Hold", "OwnerResumed", "Chủ cho thuê lại"],
      ["Closed", "WantsToRelist", "Chủ muốn cho thuê"],
      ["Withdrawn", "WantsToRelist", "Chủ muốn cho thuê"],
    ] as const;
    for (const [status, code, words] of LEASE) {
      callMode({ standardStatus: status, transaction: "lease" });
      expect(outcome(code)?.querySelector("[data-call-name]")?.textContent).toBe(words);
      cleanup();
      sheet({ standardStatus: status, transaction: "lease" });
      expect(outcome(code)?.querySelector("[data-call-name]")?.textContent).toBe(words);
      cleanup();
    }
  });
});

describe("the foot button in every status (E2, AC-1, AC-6)", () => {
  const buttons = () => document.querySelectorAll<HTMLElement>("[data-slot=record-call-open]");

  function footer(status: ListingStandardStatus, door?: ListingSaveDoor) {
    const { Component } = RECORD_CALL_FOOTER;
    const draw = (s: ListingStandardStatus) => (
      <SessionRoles roles={["ListAgent"]}>
        <Mode />
        <Component
          listing={{ id: ID, standardStatus: s, listPrice: 3_000_000_000, version: 7 }}
          keeper={{ kind: "viewer" }}
          unitName={UNIT}
          {...(door ? { door } : {})}
        />
      </SessionRoles>
    );
    const view = render(draw(status));
    return (s: ListingStandardStatus) => view.rerender(draw(s));
  }

  it("nut-6-trang-thai", async () => {
    let cells = 0;
    for (const status of STATUSES) {
      footer(status);
      expect(
        buttons(),
        `ghi-cuoc-goi-moi-trang-thai: không có nút gọi ở trạng thái ${status}`,
      ).toHaveLength(1);
      fireEvent.click(buttons()[0]!);
      expect(screen.getByTestId("mode").textContent).toBe("true");
      cleanup();
      leaveCallMode();
      cells += 1;
    }
    expect(cells).toBe(6);

    // AC-6: the owner resumes, saved from the sheet; the listing is Active now and the button is still there, no reload.
    room = 700;
    const { door, saves } = fakeDoor({
      kind: "saved",
      listing: { id: ID, version: 8, standardStatus: "Active" } as Listing,
    });
    const redraw = footer("Hold", door);
    fireEvent.click(buttons()[0]!);
    fireEvent.keyDown(window, { key: "1" });
    expect(pressed(outcome("OwnerResumed"))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]!.change).toEqual({ field: "call", outcome: "OwnerResumed" });
    redraw("Active");
    expect(buttons(), "ghi-cuoc-goi-moi-trang-thai: nút gọi mất sau Chủ bán lại").toHaveLength(1);
  });
});

describe("refusals keep the draft (E2, review focus 1 and AC-5)", () => {
  it("call-refused-keeps-draft", async () => {
    const { door, saves } = fakeDoor({ kind: "invalid", why: { rule: "call" } });
    const view = callMode({ standardStatus: "Active" }, door);
    fireEvent.keyDown(results(), { key: "g" });
    type(field("note"), "[Tên] hẹn chiều");
    const furnished = document.querySelector<HTMLElement>('[data-call-detail="furnished"]')!;
    fireEvent.keyDown(furnished, { key: "1" });
    fireEvent.click(document.querySelector("[data-slot=call-save]")!);
    await waitFor(() => expect(saves).toHaveLength(1));
    await waitFor(() =>
      expect(document.querySelector("[data-slot=call-failed]")?.textContent).toContain(
        C.failed("invalid", w),
      ),
    );
    expect(pressed(choice("keep")), "ghi-cuoc-goi-moi-trang-thai: mất kết quả đã chọn").toBe(true);
    expect(field("note")!.value).toBe("[Tên] hẹn chiều");
    expect(pressed(furnished.querySelectorAll("button")[0]!)).toBe(true);
    expect(notifyResult).not.toHaveBeenCalled();
    // The record reads the listing again: it was closed on another device.
    fireEvent.click(screen.getByRole("button", { name: M.reload }));
    expect(refresh).toHaveBeenCalled();
    view.rerender({ standardStatus: "Closed" });
    expect(shown().map((o) => o.code)).toEqual(["Talked", "NoAnswer", "WantsToRelist"]);
    expect(shown().some((o) => pressed(outcome(o.code)))).toBe(false);
    expect(field("note")!.value, "ghi-cuoc-goi-moi-trang-thai: mất ghi chú sau tải lại").toBe(
      "[Tên] hẹn chiều",
    );
  });

  it("muc-thieu-hien", async () => {
    const refused: SaveOutcome = {
      kind: "invalid",
      why: { rule: "not-ready", missing: ["legalStatus"] },
    };
    const mode = fakeDoor(refused);
    callMode({ standardStatus: "Incomplete" }, mode.door);
    fireEvent.keyDown(results(), { key: "1" });
    expect(pressed(outcome("DetailsCompleted"))).toBe(true);
    fireEvent.click(document.querySelector("[data-slot=call-save]")!);
    await waitFor(() => expect(mode.saves).toHaveLength(1));
    expect(mode.saves[0]!.change).toEqual({ field: "call", outcome: "DetailsCompleted" });
    await waitFor(() =>
      expect(
        document.querySelector("[data-slot=call-failed]")?.textContent,
        "ghi-cuoc-goi-moi-trang-thai: chế độ gọi không nêu mục thiếu",
      ).toContain("Pháp lý"),
    );
    cleanup();

    const panel = fakeDoor(refused);
    sheet({ standardStatus: "Incomplete" }, panel.door);
    fireEvent.keyDown(window, { key: "1" });
    fireEvent.click(screen.getByRole("button", { name: C.save }));
    await waitFor(() => expect(panel.saves).toHaveLength(1));
    await waitFor(() =>
      expect(
        document.querySelector("[data-slot=call-problem]")?.textContent,
        "ghi-cuoc-goi-moi-trang-thai: bảng kết quả không nêu mục thiếu",
      ).toContain("Pháp lý"),
    );
  });
});
