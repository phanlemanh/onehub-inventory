// @vitest-environment jsdom
// nap-tep-co-khong-doc-dung-nghia (AC-9): the step of values says where each word of a yes-or-no cell goes, and that a field
// stays empty when its cell gives no answer. The expected words are typed here, never read from copy.ts. The reader,
// markTable and ImportWizard are real; the server is a fake that answers each preview with markTable's own table.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { fold } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import { markTable, type Choices, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

import { keepOnTheWay } from "./cot-cho-man";

const OWNER = "Chính chủ";
const FINISH = "Bàn giao";
const TITLE = "Chữ của ô đi vào đâu";
const HOW =
  "Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.";
const BLANK = "Chính chủ để trống — ô không ghi có hay không";

/** The company has its note field, a yes-or-no field and a text field, so each column is known by its name. */
const LAYER: LayerView = {
  labels: [],
  fields: [
    { code: "ghi_chu", name: NOTE_HEADER, kind: "text", options: [] },
    { code: "chinh_chu", name: OWNER, kind: "boolean", options: [] },
    { code: "ban_giao", name: FINISH, kind: "text", options: [] },
  ],
  aliases: [],
  templates: [],
};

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

type Body = { headers: string[]; rows: string[][]; choices: Choices };
const unitsOf = (rows: readonly (readonly string[])[]) =>
  new Map(
    rows.map((r) => [
      fold(r[0]!),
      { kind: "catalog" as const, via: "catalog" as const, unitKeys: [`k-${fold(r[0]!)}`] },
    ]),
  );

/** Opens the screen on a file and goes to the step of values. */
async function openFile(file: File) {
  let previews = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      if (!url.endsWith("/preview")) return Response.json({}, { status: 404 });
      previews += 1;
      const body = JSON.parse(String(init.body)) as Body;
      const units = unitsOf(body.rows);
      const ctx = { layer: LAYER, today: "2026-12-22", units, listed: new Set<string>() };
      return Response.json(markTable(body, ctx, body.choices));
    }),
  );
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), { target: { files: [file] } });
  });
  await waitFor(() => expect(previews).toBe(1));
  await keepOnTheWay();
  await act(async () => {
    fireEvent.click(screen.getAllByRole("tab")[2]!);
  });
}

/** The same on one column of cells, a unit a row. */
function openCells(field: string, cells: readonly string[]) {
  const lines = cells.map((cell, i) => `"TO-${i + 1}","${cell}"`);
  return openFile(new File([[`"Mã căn","${field}"`, ...lines].join("\n")], "tep.csv"));
}

/** Each box of the block: its cell's line, then every line under it. */
const boxes = (): { cell: string; lines: string[] }[] =>
  [...document.querySelectorAll<HTMLElement>('[data-slot="nhom-tach"]')].map((box) => ({
    cell: box.querySelector('[data-slot="o-goc"]')?.textContent ?? "",
    lines: [...box.querySelectorAll("li")].map((li) => li.textContent ?? ""),
  }));
const boxOf = (cell: string) => boxes().find((b) => b.cell.includes(`«${cell}»`));

const FIVE = ["đã cọc", "chưa cọc", "chưa có", "N/A", "có, chủ đi vắng"];

describe("the step of values says where each word of a yes-or-no cell goes (AC-9)", () => {
  it("names the block and says how to read it", async () => {
    await openCells(OWNER, FIVE);
    const block = document.querySelector<HTMLElement>('[data-slot="cach-tach"]')!;
    expect(block.querySelector("h2")?.textContent).toBe(TITLE);
    expect(block.querySelector("p")?.textContent).toBe(HOW);
  });

  it("«đã cọc»: the field stays empty and the words go to the note", async () => {
    await openCells(OWNER, FIVE);
    expect(boxOf("đã cọc")?.lines, "blank field not said: đã cọc").toEqual([
      BLANK,
      "«đã cọc» vào ghi chú",
    ]);
  });

  it("«chưa cọc»: the no goes to the field and the whole phrase to the note", async () => {
    await openCells(OWNER, FIVE);
    expect(boxOf("chưa cọc")?.lines).toEqual(["«chưa» vào Chính chủ", "«chưa cọc» vào ghi chú"]);
  });

  it("«có, chủ đi vắng»: both lines, and no line of an empty field", async () => {
    await openCells(OWNER, FIVE);
    expect(boxOf("có, chủ đi vắng")?.lines).toEqual([
      "«có» vào Chính chủ",
      "«chủ đi vắng» vào ghi chú",
    ]);
  });

  it.each(["N/A", "chưa có"])("«%s» leaves no box", async (cell) => {
    await openCells(OWNER, FIVE);
    expect(boxes(), "a box for each of the three other cells").toHaveLength(3);
    expect(boxOf(cell), `empty split box: ${cell}`).toBeUndefined();
  });

  it("a file whose only special cell is «N/A» shows no block at all", async () => {
    await openCells(OWNER, ["có", "N/A"]);
    expect(document.querySelector('[data-slot="cach-tach"]'), "empty split box: N/A").toBeNull();
  });

  it("«N/A, đã bán»: only the sale line, as the field had no word to say", async () => {
    await openCells(OWNER, ["có", "N/A, đã bán"]);
    expect(boxOf("N/A, đã bán")?.lines).toEqual(["«đã bán» vào đề xuất (cần người)"]);
  });
});

describe("no other kind of column says its field stays empty", () => {
  it.each([
    { field: FINISH, cells: ["thô, đã bán", "hoàn thiện cơ bản - đã bán"] },
    { field: "Pháp lý", cells: ["Sổ hồng, chủ k nghe máy", "HĐMB, đã bán"] },
    { field: "Hướng", cells: ["Đông Nam, view hồ", "Tây, đã bán"] },
  ])("$field", async ({ field, cells }) => {
    await openCells(field, cells);
    expect(boxes().length, "the column splits its cells").toBeGreaterThan(0);
    for (const { cell, lines } of boxes())
      expect(lines.join("\n"), `blank field said for another column: ${cell}`).not.toContain(
        "để trống",
      );
  });

  it("the whole file of row NT-C3, every kind of column that splits", async () => {
    const name = "o-nhieu-nghia.xlsx";
    const path = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia", name);
    await openFile(new File([readFileSync(path)], name));
    expect(boxes().length, "the file splits its cells").toBeGreaterThan(10);
    for (const { cell, lines } of boxes())
      expect
        .soft(lines.join("\n"), `blank field said for another column: ${cell}`)
        .not.toContain("để trống");
  });
});
