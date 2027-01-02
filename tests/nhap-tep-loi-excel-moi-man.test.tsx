// @vitest-environment jsdom
// E2 of row NT-H (nap-tep-loi-excel-moi): the real import screen on a file with the new Excel 365 errors or Google
// Sheets' #ERROR!. The reader and the marking are real, the server is a fake that marks what it is sent. Every sentence
// is written out here as the design doc has it. Red on main aa56d4bd: (1) has no note at all.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView } from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

import { xlsxOf } from "./fixtures/nhap-excel/xlsx-sinh";
import { heldRow, keepEveryColumn } from "./cot-cho-man";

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

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
type Body = { headers: string[]; rows: string[][]; choices: Choices };

function server() {
  const previews: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      if (!url.endsWith("/preview")) return Response.json({}, { status: 404 });
      const body = JSON.parse(String(init.body)) as Body;
      previews.push(body);
      return Response.json(
        markTable(
          { headers: body.headers, rows: body.rows },
          { layer: LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
          body.choices,
        ),
      );
    }),
  );
  return previews;
}

/** Opens the screen, chooses the file and waits until its preview came back. */
async function read(name: string, content: BlobPart): Promise<Body[]> {
  const previews = server();
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([content], name)] },
    });
  });
  await waitFor(() => expect(previews).toHaveLength(1));
  await waitFor(() => expect(document.querySelector('[data-slot="doc-tu-tep"]')).not.toBeNull());
  return previews;
}

const HEAD = ["Mã căn", "Giá chào", "Diện tích"];
/** Forty data rows, file rows 2 to 41; `errors` puts a text into one cell by its file row and column. */
function rowsWith(errors: [fileRow: number, col: number, text: string][]) {
  const rows = [HEAD, ...Array.from({ length: 40 }, (_, i) => [`C-${i + 1}`, "4650000000", "70"])];
  for (const [fileRow, col, text] of errors) rows[fileRow - 1]![col] = text;
  return rows;
}
const csv = (rows: string[][]) => rows.map((r) => r.join(",")).join("\n");

const notes = () => document.querySelector<HTMLElement>('[data-slot="ghi-chu-tep"]');
const lines = () =>
  [...(notes()?.querySelectorAll('[data-ghi-chu="o-loi"]') ?? [])].map((l) => l.textContent);
const marked = () =>
  [
    ...within(screen.getByRole("region", { name: C.previewLabel }))
      .getByRole("table")
      .querySelectorAll("[data-o-loi]"),
  ].map((c) => c.textContent);

const SPILL = "công thức ra nhiều ô, nhưng các ô ấy đang có chữ khác nên Excel không điền được";
const CALC = "công thức ra một kết quả Excel không ghi được vào ô, như một danh sách rỗng";
const IN_EXCEL = "Muốn có giá trị, bạn sửa trong Excel rồi chọn lại tệp.";
const IN_SHEETS = "Muốn có giá trị, bạn sửa trong Google Sheets, tải về rồi chọn lại tệp.";

describe("nap-tep-loi-excel-moi (E2)", () => {
  it("(1) a .csv: the cells in sight are marked, one line per error with its meaning and its count", async () => {
    await read(
      "loi.csv",
      csv(
        rowsWith([
          [2, 2, "#CALC!"],
          [3, 1, "#SPILL!"],
          [5, 2, "#CALC!"],
          [40, 2, "#CALC!"],
        ]),
      ),
    );
    expect(notes(), "no note about the errors").not.toBeNull();
    expect(marked()).toEqual(["#CALC!", "#SPILL!", "#CALC!"]);
    expect(lines()).toEqual([`#SPILL! · 1 ô — ${SPILL}.`, `#CALC! · 3 ô — ${CALC}.`]);
    expect(notes()!.textContent).toContain(IN_EXCEL);
    expect(notes()!.textContent).not.toContain("Google Sheets");
  });

  it("(2) a .xlsx the way Excel 365 saves one: the error Excel shows, not #VALUE!", async () => {
    const files = unzipSync(xlsxOf([{ name: "Quỹ căn", rows: rowsWith([]) }]));
    const sheet = Object.keys(files).find((p) => p.startsWith("xl/worksheets/"))!;
    const cell = /<c r="B3"[^>]*>(?:(?!<\/c>).)*<\/c>/;
    const xml = strFromU8(files[sheet]!);
    expect(xml).toMatch(cell);
    files[sheet] = strToU8(xml.replace(cell, '<c r="B3" t="e" vm="1"><v>#VALUE!</v></c>'));
    const RICH = "http://schemas.microsoft.com/office/spreadsheetml/2017/richdata";
    const parts = {
      "xl/metadata.xml":
        `<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xlrd="${RICH}">` +
        '<metadataTypes count="1"><metadataType name="XLRICHVALUE"/></metadataTypes>' +
        '<futureMetadata name="XLRICHVALUE" count="1"><bk><extLst><ext uri="{b}"><xlrd:rvb i="0"/></ext></extLst></bk></futureMetadata>' +
        '<valueMetadata count="1"><bk><rc t="1" v="0"/></bk></valueMetadata></metadata>',
      "xl/richData/rdrichvalue.xml": `<rvData xmlns="${RICH}" count="1"><rv s="0"><v>8</v></rv></rvData>`,
      "xl/richData/rdrichvaluestructure.xml": `<rvStructures xmlns="${RICH}" count="1"><s t="_error"><k n="errorType" t="i"/></s></rvStructures>`,
    };
    for (const [path, text] of Object.entries(parts)) files[path] = strToU8(text);
    await read("excel-365.xlsx", zipSync(files) as Uint8Array<ArrayBuffer>);
    expect(marked()).toEqual(["#SPILL!"]);
    expect(lines()).toEqual([`#SPILL! · 1 ô — ${SPILL}.`]);
  });

  it("(3) an old error stands before a new one", async () => {
    await read(
      "loi.csv",
      csv(
        rowsWith([
          [2, 1, "#SPILL!"],
          [3, 1, "#REF!"],
        ]),
      ),
    );
    expect(lines().map((l) => l!.split(" ")[0])).toEqual(["#REF!", "#SPILL!"]);
    expect(notes()!.textContent).toContain(IN_EXCEL);
  });

  it("(3) #ERROR!, which only Google Sheets writes, is mended in Google Sheets", async () => {
    await read("loi.csv", csv(rowsWith([[2, 1, "#ERROR!"]])));
    expect(lines()).toEqual(["#ERROR! · 1 ô — Google Sheets không đọc được công thức."]);
    expect(notes()!.textContent).toContain(IN_SHEETS);
    expect(notes()!.textContent).not.toContain(IN_EXCEL);
  });

  it("(3) #ERROR! beside #REF!: one last sentence, the Google Sheets one", async () => {
    await read(
      "loi.csv",
      csv(
        rowsWith([
          [2, 1, "#ERROR!"],
          [3, 1, "#REF!"],
        ]),
      ),
    );
    expect(lines()).toHaveLength(2);
    expect(notes()!.textContent!.split("Muốn có giá trị")).toHaveLength(2);
    expect(notes()!.textContent).toContain(IN_SHEETS);
  });

  it("(4) the preview step: the cell is empty with its mark, and nothing is asked about the error", async () => {
    await read(
      "loi.csv",
      csv(
        rowsWith([
          [2, 2, "#CALC!"],
          [3, 1, "#SPILL!"],
        ]),
      ),
    );
    const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
    // The column step shows examples of the file as written, an error among them, as it does for #REF!.
    await act(async () => fireEvent.click(next()));
    for (let i = 0; i < 2; i += 1) {
      await act(async () => fireEvent.click(next()));
      // The step of values and questions, then the preview: neither carries the text of an error.
      expect(document.body.textContent).not.toMatch(/#(SPILL|CALC)!/);
    }
    const cells = [...document.querySelectorAll("[data-o-loi]")];
    expect(cells).toHaveLength(2);
    for (const c of cells) {
      expect(c.textContent).toBe("");
      expect(c.getAttribute("title")).toBe("Giữ nguyên — ô lỗi trong tệp");
    }
  });

  it("(6) an error in the status, «đã bán», another reason: after a yes the row is still told as not taken, and nothing asks about the error", async () => {
    const rows = [
      ["Mã căn", "Pháp lý", "Trạng thái", "Lý do ngừng"],
      ["C-1", "Sổ hồng / đã bán", "#SPILL!", "Chủ đổi ý"],
      ["C-2", "Sổ hồng", "Đang bán", ""],
    ];
    await read("loi.csv", csv(rows));
    const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
    for (let i = 0; i < 2; i += 1) await act(async () => fireEvent.click(next()));
    const told = C.againstRow(0, "Trạng thái", "#SPILL!");
    expect(document.body.textContent).toContain(told);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: C.acceptProposal })));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: C.acceptProposal }).getAttribute("aria-pressed"),
      ).toBe("true"),
    );
    expect(document.body.textContent).toContain(told);
    expect(document.body.textContent).not.toContain(C.againstCell);
  });

  it("(7) an error in «STT»: dropped, and a folded line says so; in an area that counts up: asked, kept on a press, and one press drops it", async () => {
    const rows = rowsWith([]).map((r, i) => [
      i === 0 ? "STT" : i === 6 ? "#REF!" : String(i),
      ...r,
      i === 0 ? "Tim tường" : i === 7 ? "#REF!" : String(i + 53),
    ]);
    const previews = await read("loi.csv", csv(rows));
    const press = (name: string | RegExp) =>
      act(async () => fireEvent.click(screen.getByRole("button", { name })));
    await press(new RegExp(`^${C.next}`));
    await press(/^1 cột số thứ tự/);
    expect(document.body.textContent).toContain("STT (1 · 2 · 3) — Số thứ tự của dòng — bỏ.");
    // The other one waits for «Giữ» (row nap-tep-cot-la-cho-bam-giu); kept, it stands on its folded line alone.
    expect(heldRow("Tim tường")).toBeDefined();
    await keepEveryColumn();
    await waitFor(() => expect(heldRow("Tim tường")).toBeUndefined());
    expect(screen.queryByRole("button", { name: "Bỏ cột" })).toBeNull();
    await press(/^1 cột giữ làm trường riêng của sàn/);
    expect(document.querySelector('[data-slot="truong-rieng"]')!.textContent).toContain(
      "Tim tường",
    );
    await press("Bỏ cột");
    await waitFor(() =>
      expect(previews.at(-1)!.choices.columns).toEqual({ 4: { target: { skip: true } } }),
    );
    await waitFor(() => expect(document.querySelector('[data-slot="truong-rieng"]')).toBeNull());
  });

  it("(5) a file with no error has no note", async () => {
    await read("gon.csv", csv(rowsWith([])));
    expect(notes()).toBeNull();
  });
});
