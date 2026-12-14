// @vitest-environment jsdom
// Row 14b (can-cu-tra-gia), the screen group of evals.yaml (E1, E4, E6b, E7): the call mode's «So giá» tab drawn with
// a fake save door and fake reads. The row of tabs, the order of the blocks, the compact view beside «Tính giá», the rows
// of the comparables, the states, the failed reads that block nothing, no price suggestion, and the «Giá đáy mới» field
// saved with the call — one PATCH or none, never in the browser's storage. Case names and red messages are the ones the
// record pins.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS, type ConceptCode } from "@/generated/labels";
import type { Listing } from "@/generated/ontology";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { defaultFeeSchedule } from "@/modules/company-config";
import type { ComparablesView } from "@/modules/listings";
import type { ListingSaveDoor, SaveOutcome, SaveRequest } from "@/modules/listings/save-door";
import type { CallModeListing } from "@/modules/listings/ui/record-parts/call-mode";
import { CALL_MODE_COPY as M } from "@/modules/listings/ui/record-parts/call-mode-copy";
import { enterCallMode, leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";
import { COMPARE_COPY as C } from "@/modules/listings/ui/record-parts/compare-copy";
import { RECORD_CALL_MODE } from "@/modules/listings/ui/record-parts/order";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));

const w = (code: ConceptCode) => (LABELS[code] as { pref: string }).pref;
const NOW = new Date("2026-12-12T03:00:00Z");
const LISTING: CallModeListing = {
  id: "l-001",
  version: 4,
  listPrice: 4_500_000_000,
  feeInclusion: "Included",
  originalEntryTimestamp: "2026-11-02T03:00:00Z",
};
const SUBJECT_NET = 4_200_000_000;

const row = (unitCode: string, net: number | null, status: "Active" | "Pending" = "Active") => ({
  listingId: `c-${unitCode}`,
  unitCode,
  livingArea: 71,
  listPrice: (net ?? 4_000_000_000) + 300_000_000,
  feeInclusion: "Included" as const,
  net,
  status,
});
/** Sorted as the server sends them: net ascending, the ones without a net last. */
const ITEMS = [
  row("1103", 4_000_000_000, "Pending"),
  row("1810", 4_080_000_000),
  row("0806", 4_100_000_000),
  row("0702", 4_450_000_000),
  row("2105", 5_600_000_000),
  row("1612", null),
];
const VIEW: ComparablesView = {
  subjectNet: SUBJECT_NET,
  scope: "same-bedrooms",
  buildingName: "S1.05",
  bedrooms: 2,
  items: ITEMS,
};
const FLOORS = {
  items: [
    { netAmount: 4_150_000_000, statedOn: "2026-12-05" },
    { netAmount: 4_250_000_000, statedOn: "2026-11-21" },
    { netAmount: 4_300_000_000, statedOn: "2026-11-02" },
  ],
};

/** What each read answers: a body, a status, a lost network, or nothing yet. */
type Answer = { status: number; body?: unknown } | "offline" | "pending";
let answers: { comparables: Answer; floors: Answer };
let requests: string[] = [];
let panel = 768;

function reply(a: Answer): Promise<Response> {
  if (a === "pending") return new Promise(() => undefined);
  if (a === "offline") return Promise.reject(new TypeError("Failed to fetch"));
  return Promise.resolve(
    new Response(JSON.stringify(a.body ?? { error: "x" }), {
      status: a.status,
      headers: { "content-type": "application/json" },
    }),
  );
}

beforeEach(() => {
  panel = 768;
  requests = [];
  answers = { comparables: { status: 200, body: VIEW }, floors: { status: 200, body: FLOORS } };
  localStorage.clear();
  sessionStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      requests.push(url);
      if (url.includes("/comparables")) return reply(answers.comparables);
      if (url.includes("/floor-prices")) return reply(answers.floors);
      const body = url.includes("fee-schedule")
        ? { items: defaultFeeSchedule() }
        : { events: [], calls: [], startedOn: "02/11/2026", truncated: false };
      return reply({ status: 200, body });
    }),
  );
  // The call panel's width, which jsdom does not lay out.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const width = this.dataset.slot === "call-mode" ? panel : 0;
    return { width, height: 0, top: 0, left: 0, right: width, bottom: 0, x: 0, y: 0 } as DOMRect;
  });
});

afterEach(() => {
  cleanup();
  leaveCallMode();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function fakeDoor(...outcomes: SaveOutcome["kind"][]) {
  const saves: SaveRequest[] = [];
  const queue = outcomes.length > 0 ? [...outcomes] : ["saved" as const];
  const door: ListingSaveDoor = {
    save: async (r) => {
      saves.push(r);
      const kind = queue.length > 1 ? queue.shift()! : queue[0]!;
      return kind === "saved"
        ? { kind, listing: { id: r.id } as Listing }
        : kind === "invalid"
          ? { kind, why: { rule: "call" } }
          : ({ kind } as SaveOutcome);
    },
  };
  return { door, saves };
}

function open(listing: Partial<CallModeListing> = {}, door = fakeDoor().door) {
  enterCallMode(LISTING.id);
  const { Component } = RECORD_CALL_MODE;
  render(
    <Component
      listing={{ ...LISTING, ...listing }}
      unitName="[Toà] · A-01"
      w={w}
      many={false}
      door={door}
      now={() => NOW}
    />,
  );
}

const q = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const tabNames = () =>
  screen.getAllByRole("tab").map((t) => (t.textContent ?? "").replace(/\d+$/, ""));
const tab = (name: string) => fireEvent.click(screen.getByRole("tab", { name: new RegExp(name) }));
const selected = () =>
  screen.getAllByRole("tab").find((t) => t.getAttribute("aria-selected") === "true");
const floorInput = () => q<HTMLInputElement>("#call-floor-new");
const type = (el: Element | null, value: string) => fireEvent.change(el!, { target: { value } });
const choice = (c: string) => q<HTMLElement>(`[data-call-choice="${c}"]`)!;
const save = () => fireEvent.click(q("[data-slot=call-save]")!);
const loaded = () =>
  waitFor(() =>
    expect(q("[data-slot=compare-rows]") ?? q("[data-slot=compare-empty]")).not.toBeNull(),
  );
const soGia = () => q<HTMLElement>("[data-slot=call-so-gia]")!;
const priceTab = M.tabs.price;

describe("hang-tab-8-o (E1)", () => {
  const cells = [464, 768].flatMap((width) =>
    (["sale", "lease"] as const).flatMap((transaction) =>
      (["trước", "sau"] as const).map((moment) => ({ width, transaction, moment })),
    ),
  );
  it("has 8 cells", () => expect(cells).toHaveLength(8));

  it.each(cells)(
    "$width px · $transaction · $moment khi đổi tab",
    async ({ width, transaction, moment }) => {
      panel = width;
      open({ transaction });
      if (moment === "sau") {
        tab(w("ListingHistory"));
        tab(priceTab);
      }
      const expected = [priceTab, M.tabs.missing, w("ListingHistory")];
      if (transaction === "sale") {
        expect(tabNames().at(-1), "hang-tab-8-o: So giá không đứng cuối").toBe(C.tab);
        expect(tabNames()).toEqual([...expected, C.tab]);
      } else expect(tabNames()).toEqual(expected);
      expect(selected()?.textContent).toBe(priceTab);
      const compact = q("[data-slot=call-so-gia-compact]");
      expect(compact !== null, "hang-tab-8-o: bản gọn sai theo bề rộng").toBe(
        transaction === "sale" && width >= 640,
      );
      if (transaction === "lease")
        expect(requests.some((u) => u.includes("/comparables"))).toBe(false);
    },
  );

  it("a tab change keeps the floor typed and the 14a fields", async () => {
    open();
    fireEvent.click(choice("lower"));
    type(q("[data-call-field=price]"), "4,3 tỷ");
    tab(C.tab);
    type(floorInput(), "4,1 tỷ");
    tab(w("ListingHistory"));
    tab(priceTab);
    tab(C.tab);
    expect(floorInput()!.value).toBe("4,1 tỷ");
    expect(q<HTMLInputElement>("[data-call-field=price]")!.value).toBe("4,3 tỷ");
  });
});

describe("thu-tu-khoi (E1)", () => {
  it("three numbers, the floor field, then the units of the same kind", async () => {
    open();
    await loaded();
    const blocks = [...soGia().children].map((el) => (el as HTMLElement).dataset.slot);
    expect(blocks).toEqual(["call-so-gia-summary", "call-floor", "call-compare"]);
    const facts = [...q("[data-slot=call-so-gia-summary]")!.querySelectorAll("dt")].map(
      (d) => d.textContent,
    );
    expect(facts).toEqual([C.summary.subjectNet(w), w("OwnerFloorPrice"), C.summary.middle]);
    const summary = q("[data-slot=call-so-gia-summary]")!.textContent!;
    expect(summary).toContain(formatMoney(SUBJECT_NET));
    expect(summary).toContain(formatMoney(4_150_000_000));
    // Middle of five nets 4.00 · 4.08 · 4.10 · 4.45 · 5.60 tỷ: 4.10 tỷ; this unit 4.20 is 2,4 % above.
    expect(summary).toContain(formatMoney(4_100_000_000));
    expect(summary).toContain("căn này cao hơn 2,4 %");
    expect(summary).toContain("thấp hơn căn này 1,2 %");
    expect(q("[data-slot=call-floor-previous]")!.textContent).toBe(
      C.field.previous([
        { money: formatMoney(4_250_000_000), day: "21/11" },
        { money: formatMoney(4_300_000_000), day: "02/11" },
      ]),
    );
  });

  it("the compact view beside «Tính giá»: the floor and the middle with their badges, and the band", async () => {
    open();
    await loaded();
    const compact = q<HTMLElement>("[data-slot=call-so-gia-compact]")!;
    expect(compact.textContent).toContain(formatMoney(4_150_000_000));
    expect(compact.textContent).toContain("căn này cao hơn 2,4 %");
    expect(q("[data-slot=compare-band]", compact)).not.toBeNull();
  });
});

describe("dong-can-so (E4)", () => {
  it("five cells a row, ascending net, the one without a net last with its reason", async () => {
    open();
    await loaded();
    tab(C.tab);
    const rows = [...document.querySelectorAll<HTMLElement>("[data-slot=compare-row]")];
    expect(rows.map((r) => within(r).getByText(/^\d{4}$/).textContent)).toEqual(
      ITEMS.map((i) => i.unitCode),
    );
    for (const r of rows) expect(r.querySelectorAll("[role=cell]")).toHaveLength(5);
    const nets = rows
      .map((r) => r.dataset.net)
      .filter(Boolean)
      .map(Number);
    expect(nets).toEqual([...nets].sort((a, b) => a - b));
    const last = rows.at(-1)!;
    expect(last.dataset.net).toBe("");
    expect(within(last).getByRole("button", { name: C.list.netMissingWhy }).textContent).toBe(
      C.list.netMissing,
    );
    expect(q("[data-slot=compare-scope]")!.textContent).toContain(
      C.list.sameBedrooms(w, "S1.05", 2, 6),
    );
  });
});

describe("trang-thai (E1, E3)", () => {
  const middle = () => q("[data-slot=summary-middle]")!.textContent!;

  it("no unit: the empty sentence, no band", async () => {
    answers.comparables = { status: 200, body: { ...VIEW, items: [] } };
    open();
    await loaded();
    expect(q("[data-slot=compare-empty]")!.textContent).toBe(C.list.empty(w));
    expect(middle()).toContain(C.noBand.none);
    expect(q("[data-slot=compare-band]")).toBeNull();
  });

  it("one unit: no band yet", async () => {
    answers.comparables = { status: 200, body: { ...VIEW, items: [ITEMS[0]] } };
    open();
    await loaded();
    expect(middle()).toContain(C.noBand.one);
    expect(q("[data-slot=compare-band]")).toBeNull();
  });

  it("no bedrooms on this unit: the whole building, no band", async () => {
    answers.comparables = {
      status: 200,
      body: { ...VIEW, scope: "whole-building", bedrooms: null },
    };
    open();
    await loaded();
    expect(q("[data-slot=compare-scope]")!.textContent).toContain(C.list.wholeBuilding(w, 6));
    expect(middle()).toContain(C.noBand.noBedrooms);
    expect(q("[data-slot=compare-band]")).toBeNull();
  });

  it("a flat band: this unit equal to the middle", async () => {
    const flat = [row("0101", SUBJECT_NET), row("0102", SUBJECT_NET)];
    answers.comparables = { status: 200, body: { ...VIEW, items: flat } };
    open();
    await loaded();
    expect(q("[data-slot=compare-band]")).not.toBeNull();
    expect(middle()).toContain("căn này bằng mức giữa");
  });

  it("no net for this unit: «chưa tính», no difference badge", async () => {
    answers.comparables = { status: 200, body: { ...VIEW, subjectNet: null } };
    open();
    await loaded();
    expect(q("[data-slot=summary-subject]")!.textContent).toContain(C.summary.notComputed);
    expect(soGia().querySelectorAll("[data-slot=compare-diff]")).toHaveLength(0);
    expect(q("[data-slot=compare-band-here]")).toBeNull();
  });

  it("no floor said yet", async () => {
    answers.floors = { status: 200, body: { items: [] } };
    open();
    await loaded();
    expect(q("[data-slot=summary-floor]")!.textContent).toContain(C.summary.notSaid);
    expect(q("[data-slot=call-floor-previous]")).toBeNull();
  });

  it("a 403 on the floors shows no number and no field", async () => {
    answers.floors = { status: 403, body: { error: "forbidden" } };
    open();
    await loaded();
    await waitFor(() => expect(q("[data-slot=call-floor]")).toBeNull());
    expect(floorInput()).toBeNull();
    expect(soGia().textContent).not.toContain(formatMoney(4_150_000_000));
  });

  it("dang-tai: the placeholders stand where each block will", () => {
    answers = { comparables: "pending", floors: "pending" };
    open();
    expect(q("[data-slot=summary-subject] [data-slot=compare-waiting]")).not.toBeNull();
    expect(q("[data-slot=summary-floor] [data-slot=compare-waiting]")).not.toBeNull();
    expect(q("[data-slot=call-compare] [data-slot=compare-waiting]")).not.toBeNull();
    expect(floorInput(), "dang-tai: ô Giá đáy mới chờ cùng khối").not.toBeNull();
  });
});

describe("loi-doc-4-o (E7)", () => {
  const cells = (["compare", "floor"] as const).flatMap((block) =>
    (["mất mạng", "lỗi máy chủ"] as const).map((fault) => ({ block, fault })),
  );
  it("has 4 cells", () => expect(cells).toHaveLength(4));

  it.each(cells)("$block · $fault", async ({ block, fault }) => {
    const bad: Answer = fault === "mất mạng" ? "offline" : { status: 500 };
    if (block === "compare") answers.comparables = bad;
    else answers.floors = bad;
    const { door, saves } = fakeDoor();
    open({}, door);
    const failedSlot = block === "compare" ? "call-compare-failed" : "call-floor-failed";
    await waitFor(() => expect(q(`[data-slot=${failedSlot}]`)).not.toBeNull());
    const message = "loi-doc-4-o: một khối lỗi chặn cả trạng thái Gọi";
    expect(q(`[data-slot=${failedSlot}]`)!.textContent).toContain(
      block === "compare" ? C.failed.compare : C.failed.floor,
    );
    // The other block shows its data.
    if (block === "compare")
      await waitFor(() =>
        expect(q("[data-slot=summary-floor]")!.textContent, message).toContain(
          formatMoney(4_150_000_000),
        ),
      );
    else await waitFor(() => expect(q("[data-slot=compare-rows]"), message).not.toBeNull());
    // The results, the other tabs and the floor field still work.
    fireEvent.click(choice("keep"));
    expect(choice("keep").getAttribute("aria-pressed"), message).toBe("true");
    tab(M.tabs.missing);
    expect(selected()?.textContent?.startsWith(M.tabs.missing), message).toBe(true);
    tab(C.tab);
    type(floorInput(), "4,1 tỷ");
    expect(floorInput()!.value, message).toBe("4,1 tỷ");
    // «Thử lại» reads that block again, and only it.
    const path = block === "compare" ? "/comparables" : "/floor-prices";
    const other = block === "compare" ? "/floor-prices" : "/comparables";
    const before = {
      mine: requests.filter((u) => u.includes(path)).length,
      other: requests.filter((u) => u.includes(other)).length,
    };
    if (block === "compare") answers.comparables = { status: 200, body: VIEW };
    else answers.floors = { status: 200, body: FLOORS };
    fireEvent.click(
      within(q(`[data-slot=${failedSlot}]`)!).getByRole("button", { name: C.failed.retry }),
    );
    await waitFor(() => expect(q(`[data-slot=${failedSlot}]`)).toBeNull());
    expect(requests.filter((u) => u.includes(path)).length).toBe(before.mine + 1);
    expect(requests.filter((u) => u.includes(other)).length).toBe(before.other);
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
  });
});

describe("khong-goi-y (E4)", () => {
  const SUGGEST = /đề xuất|\bnên\b|Tính với giá giữa|thị trường/i;
  /** Buttons of the blocks besides the info tooltips: none may turn a number into a price. */
  const buttons = (root: Element) =>
    [...root.querySelectorAll("button")].filter((b) => b.dataset.slot !== "tooltip-trigger");

  it("no suggestion on the tab or the compact view; no button but «Thử lại» on a failure", async () => {
    open();
    await loaded();
    const compact = q("[data-slot=call-so-gia-compact]")!;
    for (const root of [soGia(), compact]) {
      expect(root.textContent, "khong-goi-y: có gợi ý mức giá").not.toMatch(SUGGEST);
      expect(buttons(root), "khong-goi-y: có gợi ý mức giá").toHaveLength(0);
    }
  });

  it("one button, «Thử lại», when the list failed", async () => {
    answers.comparables = { status: 500 };
    open();
    await waitFor(() => expect(q("[data-slot=call-compare-failed]")).not.toBeNull());
    expect(buttons(q("[data-slot=call-compare]")!).map((b) => b.textContent)).toEqual([
      C.failed.retry,
    ]);
  });
});

/** The outcome chosen the way a person does, with what it needs. */
function choose(outcome: string) {
  if (outcome === "PriceLowered") {
    fireEvent.click(choice("lower"));
    type(q("[data-call-field=price]"), "4,3 tỷ");
  } else if (outcome === "PriceKept") fireEvent.click(choice("keep"));
  else if (outcome === "NoAnswer") fireEvent.click(choice("no-answer"));
  else {
    fireEvent.click(choice("deal"));
    const path = { Deposited: "deposit", SoldHere: "sold-here", SoldElsewhere: "sold-elsewhere" }[
      outcome
    ]!;
    fireEvent.click(q(`[data-call-deal="${path}"]`)!);
    if (outcome === "SoldHere") type(q("[data-call-field=close-price]"), "4,2 tỷ");
  }
}

const OUTCOMES = [
  "PriceLowered",
  "PriceKept",
  "Deposited",
  "SoldHere",
  "SoldElsewhere",
  "NoAnswer",
];

describe("ghi-gia-day-18-o (E6b, the screen side)", () => {
  const cells = OUTCOMES.flatMap((outcome) =>
    (["hợp lệ", "không đọc được", "trống"] as const).map((floor) => ({ outcome, floor })),
  );
  it("has 18 cells", () => expect(cells).toHaveLength(18));

  it.each(cells)("$outcome · giá đáy $floor", async ({ outcome, floor }) => {
    const { door, saves } = fakeDoor();
    open({}, door);
    tab(C.tab);
    if (floor !== "trống") type(floorInput(), floor === "hợp lệ" ? "4,1 tỷ" : "4,1 tỉ đồng nhé");
    choose(outcome);
    save();
    if (floor === "không đọc được" && outcome !== "NoAnswer") {
      await waitFor(() => expect(q("[data-slot=call-problem]")).not.toBeNull());
      expect(saves, "ghi-gia-day-18-o: gửi khi giá đáy không đọc được").toHaveLength(0);
      expect(floorInput()!.value).toBe("4,1 tỉ đồng nhé");
      return;
    }
    await waitFor(() => expect(saves).toHaveLength(1));
    const change = saves[0]!.change as { field: string; outcome: string; floorPrice?: number };
    expect(change.field).toBe("call");
    expect(change.outcome).toBe(outcome);
    expect(change.floorPrice, "ghi-gia-day-18-o: ghi giá đáy kèm Không nghe máy").toBe(
      floor === "hợp lệ" && outcome !== "NoAnswer" ? 4_100_000_000 : undefined,
    );
  });

  it.each([
    ["0,9 triệu", "range"],
    ["1 triệu", 1_000_000],
    ["1000 tỷ", 1_000_000_000_000],
    ["1.000.000.000.001", "unreadable"],
  ] as const)("biên %s", async (text, expected) => {
    const { door, saves } = fakeDoor();
    open({}, door);
    tab(C.tab);
    type(floorInput(), text);
    if (typeof expected === "string")
      expect(q("[data-slot=field-error]")!.textContent).toBe(
        expected === "range" ? C.field.range : C.field.unreadable,
      );
    choose("PriceKept");
    save();
    if (typeof expected === "string") {
      await waitFor(() => expect(q("[data-slot=call-problem]")).not.toBeNull());
      expect(saves).toHaveLength(0);
    } else {
      await waitFor(() => expect(saves).toHaveLength(1));
      expect((saves[0]!.change as { floorPrice?: number }).floorPrice).toBe(expected);
    }
  });
});

describe("o-gia-day (E6b)", () => {
  it("reads the typed floor and how far it stands from this unit", async () => {
    open();
    await loaded();
    tab(C.tab);
    type(floorInput(), "2,6 tỷ");
    const read = q("[data-slot=call-floor-read]")!.textContent!;
    expect(read).toContain(C.field.read(formatMoneyPrecise(2_600_000_000)));
    expect(read).toContain("thấp hơn căn này 38,1 %");
    type(floorInput(), "950 triệu");
    expect(q("[data-slot=call-floor-read]")!.textContent).toContain(
      C.field.read(formatMoneyPrecise(950_000_000)),
    );
  });

  it("H G B K are letters in the field, and it never takes the focus by itself", async () => {
    open();
    tab(C.tab);
    expect(document.activeElement).not.toBe(floorInput());
    fireEvent.keyDown(floorInput()!, { key: "g" });
    expect(choice("keep").getAttribute("aria-pressed")).toBe("false");
  });

  it("doi-ket-qua-khoa-roi-mo: «Không nghe máy» locks the field, choosing again opens it with the text", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    tab(C.tab);
    type(floorInput(), "4,1 tỷ");
    fireEvent.click(choice("no-answer"));
    expect(floorInput()!.disabled).toBe(true);
    expect(q("[data-slot=call-floor-read]")!.textContent).toBe(C.field.locked(w));
    fireEvent.click(choice("keep"));
    expect(floorInput()!.disabled).toBe(false);
    expect(floorInput()!.value).toBe("4,1 tỷ");
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
    expect((saves[0]!.change as { floorPrice?: number }).floorPrice).toBe(4_100_000_000);
  });

  it("luu-hai-lan-mot-dong-day: two quick presses send one request", async () => {
    const { door, saves } = fakeDoor();
    open({}, door);
    tab(C.tab);
    type(floorInput(), "4,1 tỷ");
    choose("PriceKept");
    save();
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
    await new Promise((r) => setTimeout(r, 20));
    expect(saves).toHaveLength(1);
  });

  it.each(["conflict", "fault", "offline"] as const)(
    "luu-hong-giu-o: a %s save keeps the field",
    async (kind) => {
      const { door, saves } = fakeDoor(kind);
      open({}, door);
      tab(C.tab);
      type(floorInput(), "4,1 tỷ");
      choose("PriceKept");
      save();
      await waitFor(() => expect(q("[data-slot=call-failed]")).not.toBeNull());
      expect(saves).toHaveLength(1);
      expect(floorInput()!.value).toBe("4,1 tỷ");
    },
  );

  it("khong-luu-tren-may: reading and saving write no floor to the browser's storage", async () => {
    const written: string[] = [];
    vi.spyOn(Storage.prototype, "setItem").mockImplementation((k, v) => {
      written.push(`${k}=${v}`);
    });
    const { door, saves } = fakeDoor();
    open({}, door);
    await loaded();
    tab(C.tab);
    // The floor is on screen first (the positive control), then absent from every store.
    expect(q("[data-slot=summary-floor]")!.textContent).toContain(formatMoney(4_150_000_000));
    type(floorInput(), "4,1 tỷ");
    choose("PriceKept");
    save();
    await waitFor(() => expect(saves).toHaveLength(1));
    const stored = [
      ...written,
      ...Object.entries(localStorage),
      ...Object.entries(sessionStorage),
    ].join("\n");
    for (const n of [4_150_000_000, 4_100_000_000])
      for (const form of [String(n), formatMoney(n), formatMoneyPrecise(n)])
        expect(stored, "khong-luu-tren-may: có ghi vào bộ nhớ của trình duyệt").not.toContain(form);
    expect(requests.filter((u) => /comparables|floor-prices/.test(u))).toHaveLength(2);
  });
});
