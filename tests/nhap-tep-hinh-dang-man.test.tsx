// @vitest-environment jsdom
// E2 of row NT-A (nap-tep-doc-dung-hinh-dang): the block «Đọc từ tệp» of the import screen's first step — the sheet the
// machine chose and the others, a merge of sheets that share a header, the header row changed by mouse and keyboard —
// and the line of formula errors at the preview. The reader is real; the server is a fake that records every call.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import {
  markTable,
  type Choices,
  type LayerView,
  type MarkedTable,
  type UnitFound,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C, PROBLEM_WORDS, STEP_WORDS } from "@/modules/imports/ui/copy";

import { manyRows, xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel");
const KEY = (
  JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
    hinh_dang: Record<
      string,
      { headers: string[]; sheet: string; sameHeader: string[]; rows: number }
    >;
  }
).hinh_dang["nhieu-trang.xlsx"]!;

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

/** A preview with nothing to answer: the steps go on to «Áp» whatever the file. */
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

type Body = { headers: string[]; rows: string[][]; choices: Choices; sheetName?: string };

/** The server: every call's body kept; the preview answered by `preview`. */
function server(preview: (b: Body) => unknown = () => SIMPLE) {
  const calls: { url: string; body: Body }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      calls.push({ url, body });
      if (url.endsWith("/preview")) return Response.json(preview(body));
      if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
      if (url.endsWith("/batches")) return Response.json({ created: 1, done: true, learned: [] });
      return Response.json({}, { status: 404 });
    }),
  );
  return {
    calls,
    previews: () => calls.filter((c) => c.url.endsWith("/preview")).map((c) => c.body),
  };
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

const block = () => {
  const b = document.querySelector('[data-slot="doc-tu-tep"]');
  if (!b) throw new Error("no sheet chooser");
  return b as HTMLElement;
};
const sheetButtons = () =>
  within(within(block()).getByRole("group", { name: C.sheetsLabel })).getAllByRole("button");
// Row NT-P (AC-4): the quick preview is a table; each body row carries its marks on its sheet-row number.
const previewRows = () =>
  within(within(block()).getByRole("region", { name: C.previewLabel }))
    .getAllByRole("row")
    .map((r) => r.querySelector<HTMLElement>("[data-dong]"))
    .filter((m): m is HTMLElement => m !== null);
const previewRowOf = (mark: HTMLElement) => mark.closest("tr") as HTMLElement;
/** Which preview row holds the header badge, as «true»/«false» per row. */
const headerMarks = () => previewRows().map((r) => String(r.hasAttribute("data-tieu-de")));
const pick = (sheetRow: number) =>
  within(block()).getByRole("button", { name: C.pickHeader(sheetRow) });
const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });

describe("doc-tu-tep (E2)", () => {
  it("nhieu-trang.xlsx: three sheets in workbook order, the units sheet chosen, its 19 headers sent", async () => {
    const s = server();
    mount();
    await choose("nhieu-trang.xlsx", readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx")));
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    const buttons = sheetButtons();
    expect(buttons.map((b) => b.textContent)).toEqual([
      C.sheetButton("Hướng dẫn", 1),
      C.sheetButton("Đã bán T11", 40),
      C.sheetButton("Quỹ hàng", 1500),
    ]);
    expect(buttons.map((b) => b.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
    expect(s.previews()[0]!.headers).toEqual(KEY.headers);
    expect(s.previews()[0]!.rows).toHaveLength(1500);
  });

  it("another sheet, then a merge: the preview read again from fresh choices, the import names both sheets", async () => {
    const s = server();
    mount();
    await choose("nhieu-trang.xlsx", readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx")));
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    await act(async () => fireEvent.click(sheetButtons()[1]!));
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(s.previews()[1]!.rows).toHaveLength(40);
    expect(s.previews()[1]!.choices).toEqual({ columns: {}, values: {}, units: {} });
    expect(within(block()).getByText(C.sameHeader(["Quỹ hàng"]))).toBeTruthy();
    await act(async () =>
      fireEvent.click(within(block()).getByRole("button", { name: C.merge(2, 1540) })),
    );
    await waitFor(() => expect(s.previews()).toHaveLength(3));
    expect(s.previews()[2]!.rows).toHaveLength(1540);
    expect(within(block()).getByRole("button", { name: C.unmerge })).toBeTruthy();
    for (let i = 0; i < 3; i += 1) fireEvent.click(next());
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.apply(1, 0) })));
    const open = s.calls.find((c) => c.url === "/api/v1/imports")!;
    expect(open.body.sheetName).toBe("Đã bán T11 + Quỹ hàng");
  });

  it("the header row changed by a press: the badge moves, the preview sends the new header", async () => {
    const s = server();
    mount();
    await choose("nhieu-trang.xlsx", readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx")));
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    const rows = previewRows();
    // Rows with a value: the title (1), the group row (3), the header (4), data from 5.
    expect(rows.map((r) => r.getAttribute("data-dong"))).toEqual([
      "1",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
    ]);
    expect(headerMarks()).toEqual(["false", "false", "true", ...Array(7).fill("false")]);
    expect(within(previewRowOf(rows[2]!)).getByText(C.headerBadge)).toBeTruthy();
    // The header row has no button of its own; every other row has one.
    expect(within(previewRowOf(rows[2]!)).queryByRole("button")).toBeNull();
    await act(async () => fireEvent.click(pick(5)));
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(headerMarks()[3]).toBe("true");
    expect(s.previews()[1]!.headers[0]).toBe("Q-0001");
    // The sheet's button counts from the header row in force: one data row fewer (round 4 of the Evidence Gate).
    expect(sheetButtons()[2]!.textContent).toBe(C.sheetButton(KEY.sheet, KEY.rows - 1));
    // Back to the row the machine found. Enter and Space on these buttons are measured in a real browser (E5).
    await act(async () => fireEvent.click(pick(4)));
    await waitFor(() => expect(s.previews()).toHaveLength(3));
    expect(headerMarks()[2]).toBe("true");
    expect(s.previews()[2]!.headers).toEqual(KEY.headers);
  });

  it("formula errors at the preview: the line with their number, each cell empty with its mark", async () => {
    const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
    const units = new Map<string, UnitFound>([
      ["c-1", { kind: "catalog", via: "catalog", unitKeys: ["unt_c_1"] }],
      ["c-2", { kind: "catalog", via: "catalog", unitKeys: ["unt_c_2"] }],
    ]);
    const s = server((b): MarkedTable =>
      markTable(
        { headers: b.headers, rows: b.rows },
        { layer: LAYER, today: "2026-12-10", units, listed: new Set() },
        b.choices,
      ),
    );
    mount();
    await choose("loi.csv", "Mã căn,Giá,DT\nC-1,#REF!,70\nC-2,4650000000,#N/A\n");
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    for (let i = 0; i < 3; i += 1) fireEvent.click(next());
    const line = document.querySelector('[data-state="o-loi"]');
    expect(line?.textContent).toBe(C.formulaErrors(2));
    const cells = [...document.querySelectorAll("[data-o-loi]")];
    expect(cells).toHaveLength(2);
    for (const c of cells) {
      expect(c.textContent).toBe("");
      expect(c.getAttribute("title")).toBe(C.formulaErrorMark);
    }
  });

  it("two sheet presses before the first answer: a late answer for the earlier sheet never replaces the newer one", async () => {
    // Round 4 of the Evidence Gate: an answer for sheet A that came back after the one for sheet B was shown over B's
    // rows, and «Áp» sent B's rows with A's counts.
    const held: { body: Body; give: (v: unknown) => void }[] = [];
    const calls: { url: string; body: Body }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (!init?.method || init.method === "GET") return Response.json([]);
        const body = JSON.parse(String(init.body)) as Body;
        calls.push({ url, body });
        if (url.endsWith("/preview")) {
          if (calls.filter((c) => c.url.endsWith("/preview")).length === 1)
            return Response.json(SIMPLE);
          return Response.json(await new Promise((give) => held.push({ body, give })));
        }
        if (url === "/api/v1/imports") return Response.json({ id: "run-1" }, { status: 201 });
        if (url.endsWith("/batches")) return Response.json({ created: 1, done: true, learned: [] });
        return Response.json({}, { status: 404 });
      }),
    );
    mount();
    await choose("nhieu-trang.xlsx", readFileSync(join(DIR, "hinh-dang", "nhieu-trang.xlsx")));
    await waitFor(() => expect(previewRows().length).toBeGreaterThan(0));
    await act(async () => fireEvent.click(sheetButtons()[1]!));
    await act(async () => fireEvent.click(sheetButtons()[2]!));
    await waitFor(() => expect(held).toHaveLength(2));
    expect(held[0]!.body.rows).toHaveLength(40);
    expect(held[1]!.body.rows).toHaveLength(1500);
    // The newer sheet's answer first, then the earlier one, late.
    await act(async () => held[1]!.give(SIMPLE));
    await act(async () => held[0]!.give({ ...SIMPLE, createCount: 7 }));
    for (let i = 0; i < 3; i += 1) fireEvent.click(next());
    expect(screen.queryByRole("button", { name: C.apply(7, 0) })).toBeNull();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.apply(1, 0) })));
    const open = calls.find((c) => c.url === "/api/v1/imports")!;
    expect(open.body.sheetName).toBe(KEY.sheet);
  });

  it("a header with no row under it: the step says so and holds no table; another header reads again", async () => {
    const s = server();
    mount();
    await choose("tieu-de.csv", "Bảng giá tháng 12\n\nMã căn,Giá\nC-1,100\n");
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    expect(previewRows().map((r) => r.getAttribute("data-dong"))).toEqual(["1", "3", "4"]);
    expect(headerMarks()).toEqual(["false", "true", "false"]);
    await act(async () => fireEvent.click(pick(4)));
    const alert = await screen.findByRole("alert");
    expect(alert.getAttribute("data-state")).toBe("tieu-de-loi");
    expect(alert.textContent).toBe(C.noRowsUnderHeader);
    expect(s.previews()).toHaveLength(1);
    await act(async () => fireEvent.click(pick(3)));
    await waitFor(() => expect(s.previews()).toHaveLength(2));
    expect(document.querySelector('[data-state="tieu-de-loi"]')).toBeNull();
    expect(s.previews()[1]!.headers).toEqual(["Mã căn", "Giá"]);
  });

  it("a sheet past 5.000 rows beside a small one: the big one dimmed with its reason, the small one read", async () => {
    const s = server();
    mount();
    const book = xlsxOf([
      { name: "Lưu trữ", rows: manyRows(6_000) },
      { name: "Quỹ hàng", rows: manyRows(40) },
    ]);
    await choose("lon-nho.xlsx", book as BlobPart);
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    const [big, small] = sheetButtons();
    expect(big!.textContent).toBe("Lưu trữ · 6.000 dòng");
    expect((big as HTMLButtonElement).disabled).toBe(true);
    expect(big!.getAttribute("aria-describedby")).toBe(
      screen.getByText(
        "Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
      ).id,
    );
    expect(small!.getAttribute("aria-pressed")).toBe("true");
    expect(s.previews()[0]!.rows).toHaveLength(40);
    expect(screen.queryByText(PROBLEM_WORDS["too-many-rows"])).toBeNull();
  });

  it("control: every sheet past 5.000 rows still says the file is too long", async () => {
    const s = server();
    mount();
    const book = xlsxOf([
      { name: "Lưu trữ", rows: manyRows(6_000) },
      { name: "Quỹ hàng", rows: manyRows(5_001) },
    ]);
    await choose("lon-lon.xlsx", book as BlobPart);
    expect(
      await screen.findByText(
        "Trang «Lưu trữ» có 6.000 dòng, «Quỹ hàng» có 5.001 dòng, mỗi trang tối đa 5.000 dòng. Tách các trang này rồi nạp từng phần.",
      ),
    ).toBeTruthy();
    expect(s.previews()).toHaveLength(0);
    expect(document.querySelector('[data-slot="doc-tu-tep"]')).toBeNull();
  });

  it("control: a one-sheet file with the header on row 1 shows the block and goes on with no other press", async () => {
    const s = server();
    mount();
    await choose("gon.xlsx", readFileSync(join(DIR, "gon.xlsx")));
    await waitFor(() => expect(s.previews()).toHaveLength(1));
    expect(block()).toBeTruthy();
    expect(headerMarks()[0]).toBe("true");
    fireEvent.click(next());
    expect(screen.getAllByText(STEP_WORDS[1]).length).toBeGreaterThan(0);
  });
});
