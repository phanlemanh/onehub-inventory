// @vitest-environment jsdom
// Row 14a (ghi-cuoc-goi), the screen group of evals.yaml (E4b, E5, E6, E9, E10): the record's call mode drawn with a
// fake save door. The results by mouse and by H G B K (never while typing), the one price shared by «Giá mới» and the
// calculator, the calculator that writes nothing, the missing details by row and number, «Không nghe máy» that sends no
// detail, the six failed saves that keep every field and touch no browser storage, and the foot button's 48 cells.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing, ListingStandardStatus, Role } from "@/generated/ontology";
import { notifyResult } from "@/components/templates/notify";
import { formatMoneyPrecise } from "@/lib/format";
import {
  defaultFeeSchedule,
  grossForNet,
  netToSeller,
  withBrokerRate,
  type FeeItemValue,
} from "@/modules/company-config";
import { ROLES } from "@/modules/identity";
import { SessionRoles } from "@/modules/identity/ui";
import type { Keeper } from "@/modules/listings";
import type { ListingSaveDoor, SaveOutcome, SaveRequest } from "@/modules/listings/save-door";
import { CALL_COPY as C, type CallFailure } from "@/modules/listings/ui/record-parts/call-copy";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { COMPARE_COPY } from "@/modules/listings/ui/record-parts/compare-copy";
import {
  enterCallMode,
  leaveCallMode,
  useCallModeOf,
} from "@/modules/listings/ui/record-parts/call-mode-store";
import { RECORD_CALL_FOOTER, RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
// The work area the foot button measures at the press (the grid's region, absent in jsdom).
let room = 1200;
vi.mock("@/components/candidate/record-pin", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/candidate/record-pin")>()),
  regionRoom: () => room,
}));

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const UNIT = "[Toà] · A-01";
const NOW = new Date("2026-12-12T03:00:00Z");
const ITEMS: FeeItemValue[] = defaultFeeSchedule();

const LISTING: CallModeListing = {
  id: "l-001",
  version: 4,
  listPrice: 3_000_000_000,
  feeInclusion: "Included",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
};

/** Every request the page sent: the history and fee reads, and any write (there must be none but the door's). */
let requests: { url: string; method: string }[] = [];

beforeEach(() => {
  room = 1200;
  requests = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      requests.push({ url, method: init?.method ?? "GET" });
      const body = url.includes("fee-schedule")
        ? { items: ITEMS }
        : { events: [], calls: [], startedOn: "02/11/2026", truncated: false };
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

function fakeDoor(...outcomes: SaveOutcome["kind"][]) {
  const saves: SaveRequest[] = [];
  const answers = outcomes.length > 0 ? [...outcomes] : ["saved" as const];
  const door: ListingSaveDoor = {
    save: async (r) => {
      saves.push(r);
      const kind = answers.length > 1 ? answers.shift()! : answers[0]!;
      return kind === "saved"
        ? { kind, listing: { id: r.id } as Listing }
        : kind === "invalid"
          ? { kind, why: { rule: "call" } }
          : ({ kind } as SaveOutcome);
    },
  };
  return { door, saves };
}

function Mode() {
  return <span data-testid="mode">{String(useCallModeOf(LISTING.id))}</span>;
}

function open(listing: Partial<CallModeListing> = {}, door = fakeDoor().door) {
  enterCallMode(LISTING.id);
  const { Component } = RECORD_CALL_MODE;
  render(
    <>
      <Mode />
      <Component
        listing={{ ...LISTING, ...listing }}
        unitName={UNIT}
        w={w}
        many={false}
        door={door}
        now={() => NOW}
      />
    </>,
  );
}

const root = () => document.querySelector<HTMLElement>("[data-slot=call-mode]")!;
const results = () => document.querySelector<HTMLElement>("[data-slot=call-result]")!;
const field = (name: string) =>
  document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-call-field="${name}"]`);
const choice = (c: string) => document.querySelector<HTMLElement>(`[data-call-choice="${c}"]`)!;
const pressed = (el: Element | null) => el?.getAttribute("aria-pressed") === "true";
const save = () => fireEvent.click(document.querySelector("[data-slot=call-save]")!);
const inMode = () => screen.getByTestId("mode").textContent === "true";
const type = (el: Element | null, value: string) => fireEvent.change(el!, { target: { value } });
const tab = (name: RegExp) => fireEvent.click(screen.getByRole("tab", { name }));
const calcReady = () => waitFor(() => expect(field("net")).not.toBeNull());

describe("call mode results (E5)", () => {
  it("vao-roi-goi", () => {
    open();
    expect(document.activeElement, "vao-roi-goi: con trỏ không ở nhóm Kết quả").toBe(results());
    expect(root().textContent).toContain(UNIT);
    expect(screen.getAllByRole("tab").map((t) => t.textContent?.replace(/\d+$/, ""))).toEqual([
      M.tabs.price,
      M.tabs.missing,
      w("ListingHistory"),
      // Row 14b (can-cu-tra-gia, AC-1): this sample unit is a sale, so «So giá» stands last.
      COMPARE_COPY.tab,
    ]);
    // Nothing typed: «Thôi» leaves at once.
    fireEvent.click(document.querySelector("[data-slot=call-cancel]")!);
    expect(inMode()).toBe(false);
  });

  it("phim-ket-qua-16-o", async () => {
    open();
    await calcReady();
    tab(new RegExp(M.tabs.price));
    const places = [
      { name: "results", el: () => results(), types: false },
      { name: "tab", el: () => screen.getAllByRole("tab")[0]!, types: false },
      { name: "note", el: () => field("note")!, types: true },
      { name: "gross", el: () => field("gross")!, types: true },
    ];
    let cells = 0;
    for (const [key, c] of [
      ["h", "lower"],
      ["g", "keep"],
      ["b", "deal"],
      ["k", "no-answer"],
    ] as const)
      for (const place of places) {
        // Start from no choice.
        for (const other of ["lower", "keep", "deal", "no-answer"])
          if (pressed(choice(other))) fireEvent.click(choice(other));
        fireEvent.keyDown(place.el(), { key });
        expect(
          pressed(choice(c)),
          place.types
            ? "phim-ket-qua-16-o: chữ trong ô chữ chọn kết quả"
            : `phim-ket-qua-16-o: ${key} ở ${place.name} không chọn`,
        ).toBe(!place.types);
        cells += 1;
      }
    expect(cells).toBe(16);
  });

  it("bam-lai-bo-chon", () => {
    open();
    fireEvent.keyDown(results(), { key: "g" });
    expect(pressed(choice("keep"))).toBe(true);
    fireEvent.keyDown(results(), { key: "g" });
    expect(pressed(choice("keep"))).toBe(false);
  });

  it("chuot-nhu-phim", () => {
    open();
    fireEvent.click(choice("deal"));
    expect(pressed(choice("deal"))).toBe(true);
    fireEvent.click(choice("lower"));
    expect(pressed(choice("lower"))).toBe(true);
    expect(pressed(choice("deal"))).toBe(false);
  });

  it("hieu-la", () => {
    open();
    fireEvent.keyDown(results(), { key: "h" });
    const read = () => document.querySelector("[data-slot=price-read]")!.textContent;
    type(field("price"), "2,7 tỷ");
    expect(read()).toBe(C.readAs(2_700_000_000, 3_000_000_000));
    type(field("price"), "950 triệu");
    expect(read()).toBe(C.readAs(950_000_000, 3_000_000_000));
  });

  it("hoi-lai-qua-20", async () => {
    const twenty = fakeDoor();
    open({}, twenty.door);
    fireEvent.keyDown(results(), { key: "h" });
    type(field("price"), "2,4 tỷ");
    save();
    await waitFor(() => expect(twenty.saves).toHaveLength(1));
    expect(document.querySelector("[data-slot=call-ask]")).toBeNull();
    cleanup();

    const over = fakeDoor();
    open({}, over.door);
    fireEvent.keyDown(results(), { key: "h" });
    type(field("price"), "2.397.000.000");
    save();
    expect(document.querySelector("[data-slot=call-ask]")?.textContent).toContain(
      C.askAgain(3_000_000_000, 2_397_000_000),
    );
    expect(over.saves).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: C.confirmPrice }));
    await waitFor(() => expect(over.saves).toHaveLength(1));
    expect(over.saves[0]!.change).toMatchObject({
      field: "call",
      outcome: "PriceLowered",
      listPrice: 2_397_000_000,
    });
  });

  it("gia-khong-doc-duoc", () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    fireEvent.keyDown(results(), { key: "h" });
    type(field("price"), "ba tỷ hơn");
    save();
    expect(document.querySelector("[data-slot=call-problem]")?.textContent).toBe(
      M.problem("price", w, "ba tỷ hơn"),
    );
    expect(saves).toHaveLength(0);
  });

  it("ba-loi-1-2-3", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    fireEvent.keyDown(results(), { key: "b" });
    for (const [key, path] of [
      ["1", "deposit"],
      ["3", "sold-elsewhere"],
      ["2", "sold-here"],
    ] as const) {
      fireEvent.keyDown(results(), { key });
      expect(pressed(document.querySelector(`[data-call-deal="${path}"]`))).toBe(true);
    }
    save();
    expect(document.querySelector("[data-slot=call-problem]")?.textContent).toBe(
      M.problem("close-price", w, ""),
    );
    expect(saves, "ba-loi-1-2-3: Sàn mình bán thiếu giá chốt vẫn gửi").toHaveLength(0);
    type(field("close-price"), "2,9 tỷ");
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]!.change).toMatchObject({
      outcome: "SoldHere",
      closePrice: 2_900_000_000,
      closeDate: "2026-12-12",
    });
  });

  it("mot-so-gia", async () => {
    open();
    await calcReady();
    fireEvent.keyDown(results(), { key: "h" });
    expect(field("price")!.value).toBe(formatMoneyPrecise(3_000_000_000));
    expect(field("gross")!.value).toBe(field("price")!.value);
    type(field("price"), "2,8 tỷ");
    expect(field("gross")!.value).toBe("2,8 tỷ");
    type(field("gross"), "2,75 tỷ");
    expect(field("price")!.value).toBe("2,75 tỷ");
  });

  it("ghi-chu-qua-500", () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    fireEvent.keyDown(results(), { key: "g" });
    type(field("note"), "a".repeat(501));
    expect(document.querySelector("[data-slot=call-foot]")?.textContent).toContain("501/500");
    save();
    expect(screen.getByText(M.problem("note", w, ""))).toBeTruthy();
    expect(saves).toHaveLength(0);
    type(field("note"), "a".repeat(500));
    save();
    expect(saves).toHaveLength(1);
  });

  it("ctrl-enter-luu", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    fireEvent.keyDown(results(), { key: "g" });
    fireEvent.keyDown(field("note")!, { key: "Enter", ctrlKey: true });
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]!.change).toMatchObject({ field: "call", outcome: "PriceKept" });
    await waitFor(() => expect(inMode()).toBe(false));
    expect(notifyResult).toHaveBeenCalledWith({ message: M.saved(UNIT) });
    expect(refresh).toHaveBeenCalled();
  });

  it("esc-hoi-khi-da-go", async () => {
    open();
    fireEvent.keyDown(results(), { key: "Escape" });
    expect(inMode(), "Esc không có gì gõ thì rời ngay").toBe(false);
    cleanup();
    open();
    type(field("note"), "[Tên] hẹn gọi lại");
    fireEvent.keyDown(field("note")!, { key: "Escape" });
    expect(await screen.findByRole("alertdialog")).toBeTruthy();
    expect(inMode()).toBe(true);
  });
});

describe("price calculator (E4b)", () => {
  it("tinh-gia-hai-chieu", async () => {
    open();
    await calcReady();
    type(field("gross"), "3 tỷ");
    expect(field("net")!.value).toBe(
      formatMoneyPrecise(netToSeller(3_000_000_000, "Included", ITEMS)!),
    );
    type(field("net"), "2,8 tỷ");
    expect(field("gross")!.value).toBe(
      formatMoneyPrecise(grossForNet(2_800_000_000, "Included", ITEMS)!),
    );
    const inclusion = (v: string) => document.querySelector(`[data-call-inclusion="${v}"]`);
    fireEvent.keyDown(root(), { key: "2", code: "Digit2", altKey: true });
    expect(pressed(inclusion("Excluded"))).toBe(true);
    fireEvent.keyDown(root(), { key: "1", code: "Digit1", altKey: true });
    expect(pressed(inclusion("Included"))).toBe(true);
    type(field("gross"), "3 tỷ");
    const lines = document.querySelectorAll("[data-slot=call-fee-lines] li");
    expect(lines.length).toBe(ITEMS.filter((i) => i.included && i.rateBasisPoints > 0).length);
    for (const line of lines) expect(line.textContent).toMatch(/−\S/);
  });

  // S4 round 1 (AC-4): with «Về tay» typed last, the condition and the rate move «Giá chủ báo», never the typed net.
  it("ve-tay-giu-khi-doi-dieu-kien", async () => {
    open();
    await calcReady();
    const NET = 950_000_000;
    type(field("net"), "950 triệu");
    const typed = field("net")!.value;
    const gross = () => field("gross")!.value;
    expect(gross()).toBe(formatMoneyPrecise(grossForNet(NET, "Included", ITEMS)!));
    fireEvent.keyDown(root(), { key: "2", code: "Digit2", altKey: true });
    expect(gross(), "ve-tay-giu-khi-doi-dieu-kien: Alt+2 không tính lại giá").toBe(
      formatMoneyPrecise(NET),
    );
    expect(field("net")!.value).toBe(typed);
    const included = document.querySelector<HTMLElement>('[data-call-inclusion="Included"]')!;
    fireEvent.click(included);
    expect(gross(), "ve-tay-giu-khi-doi-dieu-kien: nút bao phí không tính lại giá").toBe(
      formatMoneyPrecise(grossForNet(NET, "Included", ITEMS)!),
    );
    type(field("broker"), "2");
    expect(gross(), "ve-tay-giu-khi-doi-dieu-kien: % môi giới không tính lại giá").toBe(
      formatMoneyPrecise(grossForNet(NET, "Included", withBrokerRate(ITEMS, 200)!)!),
    );
    expect(field("net")!.value).toBe(typed);
  });

  it("tinh-gia-khong-ghi", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    await calcReady();
    type(field("gross"), "3,2 tỷ");
    type(field("net"), "3 tỷ");
    type(field("broker"), "2,5");
    fireEvent.keyDown(root(), { key: "2", code: "Digit2", altKey: true });
    const writes = requests.filter((r) => r.method !== "GET");
    expect(writes, "tinh-gia-khong-ghi: có yêu cầu ghi").toHaveLength(0);
    expect(saves).toHaveLength(0);
    expect(ITEMS).toEqual(defaultFeeSchedule());
  });

  it("moi-gioi-ngoai-khoang", async () => {
    open();
    await calcReady();
    for (const bad of ["-0,1", "5,1", "0,05"]) {
      type(field("broker"), bad);
      expect(field("broker")!.getAttribute("aria-invalid")).toBe("true");
    }
    type(field("broker"), "1,5");
    expect(field("broker")!.getAttribute("aria-invalid")).toBe("false");
  });

  it("bang-phi-cho-va-loi", async () => {
    let answer: (r: Response) => void = () => undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) =>
        String(input).includes("fee-schedule")
          ? new Promise<Response>((done) => (answer = done))
          : Promise.resolve(new Response(JSON.stringify({ events: [], calls: [] }))),
      ),
    );
    open();
    expect(document.querySelector('[data-call-calc="loading"]')?.textContent).toBe(M.calc.loading);
    answer(new Response("{}", { status: 500 }));
    await waitFor(() =>
      expect(document.querySelector('[data-call-calc="failed"]')?.textContent).toBe(M.calc.failed),
    );
    // The rest of the mode still works: a result is chosen and saved without the calculator.
    expect(field("gross")).toBeNull();
    fireEvent.keyDown(results(), { key: "g" });
    expect(pressed(choice("keep"))).toBe(true);
  });

  it("cho-thue-khong-tinh-gia", async () => {
    open({ transaction: "lease" });
    await waitFor(() =>
      expect(document.querySelector('[data-call-calc="lease"]')?.textContent).toBe(M.calc.lease(w)),
    );
    expect(requests.some((r) => r.url.includes("fee-schedule"))).toBe(false);
    expect(field("net")).toBeNull();
  });
});

describe("missing details (E6)", () => {
  const DETAILS = [
    ["furnished", "Furnished"],
    ["legalStatus", "Sổ hồng"],
    ["financing", "Không vay"],
    ["occupantType", "Owner"],
  ] as const;

  it("con-thieu-16-o", () => {
    let cells = 0;
    for (let mask = 0; mask < 16; mask += 1) {
      const have = DETAILS.filter((_, i) => mask & (1 << i));
      const missing = DETAILS.filter((_, i) => !(mask & (1 << i))).map(([d]) => d);
      open(Object.fromEntries(have));
      const rows = [...document.querySelectorAll("[data-call-detail]")].map((r) =>
        r.getAttribute("data-call-detail"),
      );
      expect(rows, `con-thieu-16-o: mặt nạ ${mask}`).toEqual(missing);
      const count = document.querySelector("[data-slot=call-missing-count]");
      expect(count?.textContent ?? null).toBe(missing.length > 0 ? String(missing.length) : null);
      if (missing.length === 0)
        expect(document.querySelector('[data-call-missing="done"]')?.textContent).toBe(
          M.missing.done,
        );
      cleanup();
      leaveCallMode();
      cells += 1;
    }
    expect(cells).toBe(16);
  });

  it("tab-va-so", () => {
    open();
    const row = (d: string) => document.querySelector<HTMLElement>(`[data-call-detail="${d}"]`)!;
    for (const [d] of DETAILS) expect(row(d).tabIndex).toBe(0);
    for (const b of row("furnished").querySelectorAll("button")) expect(b.tabIndex).toBe(-1);
    fireEvent.keyDown(row("furnished"), { key: "2" });
    const option = (d: string, i: number) => row(d).querySelectorAll("button")[i]!;
    expect(pressed(option("furnished", 1))).toBe(true);
    fireEvent.keyDown(row("furnished"), { key: "Delete" });
    expect(pressed(option("furnished", 1))).toBe(false);
    // A number in the results group never answers a detail.
    fireEvent.keyDown(results(), { key: "1" });
    for (const [d] of DETAILS)
      for (const b of row(d).querySelectorAll("button"))
        expect(pressed(b), "con-thieu-16-o: phím số ngoài nhóm chọn câu trả lời").toBe(false);
  });

  it("chua-luu-khong-gui", () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    const row = (d: string) => document.querySelector<HTMLElement>(`[data-call-detail="${d}"]`)!;
    fireEvent.keyDown(row("furnished"), { key: "1" });
    fireEvent.keyDown(row("legalStatus"), { key: "1" });
    expect(saves).toHaveLength(0);
    expect(requests.filter((r) => r.method !== "GET")).toHaveLength(0);
  });

  it("k-bo-muc-thong-tin", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    const row = (d: string) => document.querySelector<HTMLElement>(`[data-call-detail="${d}"]`)!;
    fireEvent.keyDown(row("furnished"), { key: "1" });
    fireEvent.keyDown(row("financing"), { key: "2" });
    fireEvent.keyDown(results(), { key: "k" });
    expect(document.querySelector('[data-call-missing="locked"]')?.textContent).toBe(
      M.missing.locked(w),
    );
    expect(pressed(row("furnished").querySelectorAll("button")[0]!)).toBe(true);
    fireEvent.keyDown(results(), { key: "h" });
    expect(document.querySelector('[data-call-missing="locked"]')).toBeNull();
    expect(pressed(row("financing").querySelectorAll("button")[1]!)).toBe(true);
    fireEvent.keyDown(results(), { key: "k" });
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
    expect(saves[0]!.change, "k-bo-muc-thong-tin: gửi mục thông tin kèm Không nghe máy").toEqual({
      field: "call",
      outcome: "NoAnswer",
    });
  });
});

describe("failed saves (E9)", () => {
  const FAILURES: CallFailure[] = ["offline", "conflict", "refused", "expired", "invalid", "fault"];

  function trapStorage() {
    const writes: string[] = [];
    const trap = (name: string) => () => {
      writes.push(name);
    };
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(trap("storage"));
    vi.stubGlobal("indexedDB", { open: trap("indexedDB") });
    vi.stubGlobal("caches", { open: trap("caches") });
    return writes;
  }

  it("loi-luu-6-o", async () => {
    let cells = 0;
    for (const kind of FAILURES) {
      const writes = trapStorage();
      const { door, saves } = fakeDoor(kind);
      open({}, door);
      fireEvent.keyDown(results(), { key: "h" });
      type(field("price"), "2,8 tỷ");
      type(field("note"), "[Tên] hẹn chiều");
      save();
      await waitFor(() => expect(saves).toHaveLength(1));
      await waitFor(() =>
        expect(document.querySelector("[data-slot=call-failed]")?.textContent).toContain(
          kind === "offline" || kind === "fault" ? C.pressAgain(kind, M.save) : C.failed(kind, w),
        ),
      );
      expect(inMode(), `loi-luu-6-o: ${kind} rời Gọi`).toBe(true);
      expect(field("price")!.value).toBe("2,8 tỷ");
      expect(field("note")!.value).toBe("[Tên] hẹn chiều");
      expect(pressed(choice("lower"))).toBe(true);
      expect(notifyResult, "loi-luu-6-o: báo đã lưu khi máy chủ chưa trả").not.toHaveBeenCalled();
      expect(writes, "loi-luu-6-o: có ghi vào bộ nhớ của trình duyệt").toEqual([]);
      cleanup();
      leaveCallMode();
      vi.restoreAllMocks();
      cells += 1;
    }
    expect(cells).toBe(6);
  });

  it("luu-lai-mot-lan", async () => {
    const { door, saves } = fakeDoor("offline", "saved");
    open({}, door);
    fireEvent.keyDown(results(), { key: "g" });
    save();
    await waitFor(() => expect(document.querySelector("[data-slot=call-failed]")).not.toBeNull());
    save();
    await waitFor(() => expect(inMode()).toBe(false));
    expect(saves).toHaveLength(2);
    expect(notifyResult).toHaveBeenCalledTimes(1);
  });

  it("mot-lan-bam-mot-yeu-cau", async () => {
    let release: (o: SaveOutcome) => void = () => undefined;
    const saves: SaveRequest[] = [];
    const door: ListingSaveDoor = {
      save: (r) => {
        saves.push(r);
        return new Promise((done) => (release = done));
      },
    };
    open({}, door);
    fireEvent.keyDown(results(), { key: "g" });
    save();
    save();
    fireEvent.keyDown(results(), { key: "Enter", ctrlKey: true });
    expect(saves).toHaveLength(1);
    release({ kind: "saved", listing: { id: LISTING.id } as Listing });
    await waitFor(() => expect(inMode()).toBe(false));
  });
});

describe("foot button (E10)", () => {
  const STATUSES: readonly ListingStandardStatus[] = [
    "Incomplete",
    "Active",
    "Pending",
    "Hold",
    "Closed",
    "Withdrawn",
  ];
  const KEEPERS: readonly Keeper[] = [{ kind: "viewer" }, { kind: "other", name: "[Tên] 02" }];

  function footer(role: Role, keeper: Keeper, status: ListingStandardStatus) {
    const { Component } = RECORD_CALL_FOOTER;
    return render(
      <SessionRoles roles={[role]}>
        <Mode />
        <Component
          listing={{ id: LISTING.id, standardStatus: status, listPrice: 3_000_000_000, version: 1 }}
          keeper={keeper}
          unitName={UNIT}
        />
      </SessionRoles>,
    );
  }
  const buttons = () => document.querySelectorAll<HTMLElement>("[data-slot=record-call-open]");

  it("nut-48-o", () => {
    let cells = 0;
    for (const role of ROLES)
      for (const keeper of KEEPERS)
        for (const status of STATUSES) {
          footer(role, keeper, status);
          const shows = role === "ListAgent" && keeper?.kind === "viewer";
          if (!shows && keeper?.kind !== "viewer")
            expect(buttons(), "nut-48-o: người không giữ thấy nút").toHaveLength(0);
          expect(buttons(), `nut-48-o: ${role} · ${keeper?.kind} · ${status}`).toHaveLength(
            shows ? 1 : 0,
          );
          if (shows) {
            fireEvent.click(buttons()[0]!);
            expect(inMode(), "nut-48-o: từ 800 nút không mở Gọi").toBe(true);
            expect(screen.queryByRole("dialog")).toBeNull();
          }
          cleanup();
          leaveCallMode();
          cells += 1;
        }
    expect(cells).toBe(48);
  });

  // Row hom-nay-dung-khung-chung (decision 0024): one frame at every width beside the rows, the sheet on a phone alone.
  it("nut-hep-mo-trong-khung", () => {
    for (const beside of [768, 1024])
      for (const narrow of [688, 700, 799, 800]) {
        vi.stubGlobal("innerWidth", beside);
        room = narrow;
        footer("ListAgent", { kind: "viewer" }, "Active");
        fireEvent.click(buttons()[0]!);
        expect(inMode(), `vùng ${narrow} không mở Gọi trong khung`).toBe(true);
        expect(screen.queryByRole("dialog"), `vùng ${narrow} mở ngăn thứ hai`).toBeNull();
        cleanup();
        leaveCallMode();
      }
    for (const phone of [360, 767]) {
      vi.stubGlobal("innerWidth", phone);
      footer("ListAgent", { kind: "viewer" }, "Active");
      fireEvent.click(buttons()[0]!);
      expect(inMode(), `cửa sổ ${phone} mở Gọi`).toBe(false);
      expect(screen.getByRole("dialog").textContent).toContain(UNIT);
      cleanup();
    }
  });

  it("khe-dung-hook-la-client", () => {
    // order.ts is read by a server component too (listing-record.tsx): a slot file it imports that calls a React hook
    // must be a client module, or the page fails to build (seen on the dev server, not in jsdom).
    const dir = join(process.cwd(), "src/modules/listings/ui/record-parts");
    const order = readFileSync(join(dir, "order.ts"), "utf8");
    const files = [...order.matchAll(/from "\.\/([\w-]+)"/g)].map((m) => m[1]!);
    expect(files).toContain("call-mode-store");
    for (const name of files) {
      const path = ["ts", "tsx"]
        .map((x) => join(dir, `${name}.${x}`))
        .find((p) => {
          try {
            readFileSync(p);
            return true;
          } catch {
            return false;
          }
        })!;
      const text = readFileSync(path, "utf8");
      if (/\buse(State|Effect|SyncExternalStore|Context|Ref|Memo|Callback|Router)\b/.test(text))
        expect(text.startsWith('"use client";'), `${name}: dùng hook mà không "use client"`).toBe(
          true,
        );
    }
  });

  it("dang-ky", () => {
    expect(RECORD_CALL_MODE).toMatchObject({ slot: "record-call-mode", row: "14a" });
  });
});
