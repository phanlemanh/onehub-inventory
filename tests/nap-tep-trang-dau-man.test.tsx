// @vitest-environment jsdom
// E2 of row NT-I (nap-tep-trang-dau-qua-dai): the import screen's first step when a sheet is past 5,000 rows — it is
// named with its rows, cannot be chosen, and the reason is text anyone can read under the list; a file with no sheet
// that fits is refused in one sentence. The six sentences are copied here from the design doc, never built by copy.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

import { manyRows, xlsxOf, type SheetSpec } from "./fixtures/nhap-excel/xlsx-sinh";

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel");
const SLOW = 60_000;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A preview with nothing to answer. */
const SIMPLE = {
  columns: [
    {
      index: 0,
      header: "Mã căn",
      target: { standard: "unitCode" },
      mark: "fixed",
      why: "header-dictionary",
      learnLabel: null,
    },
  ],
  cells: [[{ mark: "keep", value: "unt_1", why: "catalog" }]],
  rows: [{ fate: "create", unit: { unitKey: "unt_1" } }],
  counts: { keep: 1, fixed: 0, ask: 0, block: 0 },
  createCount: 1,
  keptCount: 0,
  notCreatedCount: 0,
  canApply: true,
  questions: [],
};

/** The server: the body of every call kept, whatever the call. */
function server() {
  const calls: { url: string; body: { headers: string[]; rows: string[][] } }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return url.endsWith("/preview") ? Response.json(SIMPLE) : Response.json({}, { status: 404 });
    }),
  );
  return calls;
}

const mount = () =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
async function choose(name: string, content: BlobPart) {
  const input = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, { target: { files: [new File([content], name)] } });
  });
}
const sheet = (name: string, n: number): SheetSpec => ({ name, rows: manyRows(n) });
const book = (...sheets: SheetSpec[]) => xlsxOf(sheets) as BlobPart;

const list = () => screen.getByRole("group", { name: "Trang" });
const button = (text: string) => within(list()).getByRole("button", { name: text });
const chosen = () =>
  within(list())
    .getAllByRole("button", { pressed: true })
    .map((b) => b.textContent);
/** The reason under the list, null when there is none. */
const why = () => document.querySelector('[data-state="trang-qua-tran"]');
/** The words a screen reader adds to a button, from the element it points at. */
const described = (b: HTMLElement) =>
  document.getElementById(b.getAttribute("aria-describedby") ?? "-")?.textContent;

const WHY_ONE =
  "Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.";
const WHY_TWO =
  "Trang «Lưu trữ», «Đã bán» không chọn được: mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.";
const WHY_FIVE =
  "Trang «A», «B», «C» và 2 trang khác không chọn được: mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.";
const REFUSED_ONE =
  "Trang «Lưu trữ» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.";
const REFUSED_TWO =
  "Trang «Lưu trữ» có hơn 50.000 dòng, «Đã bán» có 6.000 dòng, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.";
const REFUSED_FIVE =
  "Trang «A» có hơn 50.000 dòng, «B» có 6.000 dòng, «C» có 7.000 dòng và 2 trang khác, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.";
const FIVE = [
  sheet("A", 60_000),
  sheet("B", 6_000),
  sheet("C", 7_000),
  sheet("D", 5_001),
  sheet("E", 5_002),
];

describe("E2: a too long sheet beside one that fits", () => {
  it(
    "(1), (3) the sheet that fits is read; the long one is named, does nothing, and says why in plain sight",
    async () => {
      const calls = server();
      mount();
      await choose("kho.xlsx", book(sheet("Lưu trữ", 60_000), sheet("Đang bán", 320)));
      await waitFor(() => expect(calls).toHaveLength(1));
      expect(calls[0]!.body.rows).toHaveLength(320);
      expect(chosen()).toEqual(["Đang bán · 320 dòng"]);
      const long = button("Lưu trữ · hơn 50.000 dòng");
      expect((long as HTMLButtonElement).disabled).toBe(true);
      await act(async () => fireEvent.click(long));
      expect(chosen()).toEqual(["Đang bán · 320 dòng"]);
      expect(calls).toHaveLength(1);
      expect(screen.getByText(WHY_ONE)).toBe(why());
      expect(described(long)).toBe(WHY_ONE);
      expect(long.getAttribute("title")).toBeNull();
      expect(button("Đang bán · 320 dòng").getAttribute("aria-describedby")).toBeNull();
    },
    SLOW,
  );

  it("(2) 6,000 rows are counted to the end: «6.000 dòng», not «hơn 5.000 dòng»", async () => {
    const calls = server();
    mount();
    await choose("kho.xlsx", book(sheet("Lưu trữ", 6_000), sheet("Đang bán", 40)));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect((button("Lưu trữ · 6.000 dòng") as HTMLButtonElement).disabled).toBe(true);
    expect(list().textContent).not.toContain("hơn");
  });

  it(
    "(3b) two long sheets share one reason, and five name three of them",
    async () => {
      const calls = server();
      mount();
      await choose(
        "kho.xlsx",
        book(sheet("Lưu trữ", 60_000), sheet("Đang bán", 320), sheet("Đã bán", 6_000)),
      );
      await waitFor(() => expect(calls).toHaveLength(1));
      expect(why()?.textContent).toBe(WHY_TWO);
      expect(described(button("Lưu trữ · hơn 50.000 dòng"))).toBe(WHY_TWO);
      expect(described(button("Đã bán · 6.000 dòng"))).toBe(WHY_TWO);
      await choose("nam.xlsx", book(...FIVE, sheet("Đang bán", 40)));
      await waitFor(() => expect(calls).toHaveLength(2));
      expect(why()?.textContent).toBe(WHY_FIVE);
    },
    SLOW,
  );

  it(
    "(3c) the units are in the long sheet: the short one opens, and the reason names the one left out",
    async () => {
      const calls = server();
      mount();
      await choose("kho.xlsx", book(sheet("Quỹ hàng", 60_000), sheet("Ghi chú", 12)));
      await waitFor(() => expect(calls).toHaveLength(1));
      expect(chosen()).toEqual(["Ghi chú · 12 dòng"]);
      expect(why()?.textContent).toContain("«Quỹ hàng»");
    },
    SLOW,
  );

  it("(4) no long sheet, no reason", async () => {
    const calls = server();
    mount();
    await choose("kho.xlsx", book(sheet("Đang bán", 320), sheet("Ghi chú", 40)));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(chosen()).toEqual(["Đang bán · 320 dòng"]);
    expect(why()).toBeNull();
  });

  it(
    "(5) the merge offer leaves the long sheet out; the reason stays after the merge",
    async () => {
      const calls = server();
      mount();
      await choose(
        "kho.xlsx",
        book(sheet("Lưu trữ", 60_000), sheet("Đang bán", 320), sheet("Đã bán T11", 40)),
      );
      await waitFor(() => expect(calls).toHaveLength(1));
      const offer = document.querySelector('[data-state="goi-y-gop"]')!;
      expect(offer.textContent).toContain("Đã bán T11");
      expect(offer.textContent).not.toContain("Lưu trữ");
      await act(async () =>
        fireEvent.click(screen.getByRole("button", { name: "Gộp 2 trang · 360 dòng" })),
      );
      await waitFor(() => expect(calls).toHaveLength(2));
      expect(calls[1]!.body.rows).toHaveLength(360);
      expect(why()?.textContent).toBe(WHY_ONE);
    },
    SLOW,
  );
});

describe("E2: a file with no sheet that fits", () => {
  it.each([
    ["one", [sheet("Lưu trữ", 60_000)], REFUSED_ONE],
    ["two", [sheet("Lưu trữ", 60_000), sheet("Đã bán", 6_000)], REFUSED_TWO],
    ["five", FIVE, REFUSED_FIVE],
  ] as const)(
    "(6) %s: one sentence with each sheet, its rows and the limit; (9) a good file then reads",
    async (_, sheets, words) => {
      const calls = server();
      mount();
      await choose("dai.xlsx", book(...sheets));
      const alert = await screen.findByRole("alert");
      expect(alert.querySelector("p")!.textContent).toBe(words);
      expect(calls).toHaveLength(0);
      expect(screen.queryByRole("group", { name: "Trang" })).toBeNull();
      await choose("gon.xlsx", readFileSync(join(DIR, "gon.xlsx")));
      await waitFor(() => expect(calls).toHaveLength(1));
      expect(screen.queryByRole("alert")).toBeNull();
    },
    SLOW,
  );

  it("(8) a long .csv has no sheet to name: today's sentence", async () => {
    server();
    mount();
    await choose("dai.csv", manyRows(5_001).join("\n"));
    const alert = await screen.findByRole("alert");
    expect(alert.querySelector("p")!.textContent).toBe(
      "Tệp có hơn 5.000 dòng. Tách tệp rồi nạp từng phần.",
    );
  });
});

describe("E2 (7): the header row changed so the open sheet passes the limit", () => {
  /** A title row, then the header the machine finds with exactly 5,000 rows under it. */
  const full: SheetSpec = {
    name: "Quỹ hàng",
    rows: [
      ["Bảng hàng năm 2026", null],
      ["Mã căn", "Giá"],
      ...Array.from({ length: 5_000 }, (_, i) => [`X-${i}`, 100]),
    ],
  };
  const takeFirstRow = () =>
    act(async () => fireEvent.click(screen.getByRole("button", { name: C.pickHeader(1) })));

  it("the refusal has the same shape, with the exact count", async () => {
    const calls = server();
    mount();
    await choose("day.xlsx", book(full));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0]!.body.rows).toHaveLength(5_000);
    await takeFirstRow();
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Trang «Quỹ hàng» có 5.001 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
    );
    expect(calls).toHaveLength(1);
  });

  it(
    "beside two long sheets: the refusal is about the open sheet, the reason about the other two",
    async () => {
      const calls = server();
      mount();
      await choose("day.xlsx", book(sheet("Lưu trữ", 60_000), full, sheet("Đã bán", 6_000)));
      await waitFor(() => expect(calls).toHaveLength(1));
      await takeFirstRow();
      expect((await screen.findByRole("alert")).textContent).toBe(
        "Trang «Quỹ hàng» có 5.001 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
      );
      expect(why()?.textContent).toBe(WHY_TWO);
    },
    SLOW,
  );
});
