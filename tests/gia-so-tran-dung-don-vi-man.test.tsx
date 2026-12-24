// @vitest-environment jsdom
// Row gia-so-tran-dung-don-vi, E5 and E5b: the preview says the price it read under each bare number, and how many it
// multiplied by a thousand. The real ImportWizard; the server is a fake that answers a preview with what the real rules
// make of it. The words are written out here, so a change of copy.ts alone turns this red.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatMoneyPrecise } from "@/lib/format";
import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  aboutOf,
  markTable,
  matchColumns,
  type Choices,
  type FileAbout,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const UNIT = label("Unit");
const THOUSAND = "Giá (nghìn đồng)";
const AREA2 = "Số đo khác";

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };
let previews: Body[] = [];

function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-24", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const about =
    b.about &&
    aboutOf(b.about, {
      columns,
      rows: b.rows,
      units: base.units,
      names: { projects: [], complexes: [], areas: [] },
    });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

beforeEach(() => {
  previews = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    if ((init?.method ?? "GET") === "GET") return Response.json([]);
    if (url.endsWith("/suggest")) return Response.json({ suggestions: [] });
    const body = JSON.parse(String(init!.body)) as Body;
    previews.push(body);
    return Response.json(mark(body));
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const press = (el: HTMLElement) => act(async () => void fireEvent.click(el));
const next = () => screen.getByRole("button", { name: new RegExp(`^${C.next}`) });
const back = () => screen.getByRole("button", { name: C.back });
const firstStep = () => document.querySelector<HTMLElement>("[data-slot=tep-noi-ve-dau]");
const inPreview = () => document.querySelector("[data-state=dem-dau]");
const sum = () => document.querySelector("[data-state=gia-nhan]")?.textContent ?? null;

async function pick(trigger: HTMLElement, text: string) {
  await press(trigger);
  const option = await waitFor(() => {
    const found = screen.getAllByRole("option").find((e) => e.textContent === text);
    if (!found) throw new Error(`no option ${text}`);
    return found;
  });
  await act(async () => {
    fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseDown(option, { button: 0 });
    fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
    fireEvent.mouseUp(option, { button: 0 });
    fireEvent.click(option);
  });
}
const boxNamed = (tail: string) =>
  screen.getAllByRole("combobox").find((c) => c.getAttribute("aria-label")?.endsWith(tail))!;

/** Says the price unit of the whole file on the first step. */
const sayUnit = (unit: string) =>
  pick(
    within(firstStep()!.querySelector<HTMLElement>('[data-line="priceUnit"]')!).getByRole(
      "combobox",
    ),
    unit,
  );

/** Opens a file, says its price unit when given one, and stops on the column step. */
async function open(header: string, prices: readonly string[], unit?: string) {
  const csv = [
    `${UNIT},"${header}",Diện tích,${AREA2}`,
    ...prices.map((p, i) => `LK1-${i + 1},"${p}",75,82`),
  ].join("\n");
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv], "gia.csv")] },
    });
  });
  await waitFor(() => expect(firstStep()).not.toBeNull());
  if (unit) await sayUnit(unit);
  await press(next());
  await waitFor(() => expect(firstStep()).toBeNull());
}
/** Says the price column is the asking price; the machine does not take such a header by itself. */
async function toPreview(header: string, answers: Record<string, string> = {}) {
  await pick(boxNamed(label("ListPrice")), header);
  await press(next());
  for (const [cell, answer] of Object.entries(answers)) {
    const box = await waitFor(() => {
      const f = [...document.querySelectorAll("fieldset")].find((x) =>
        x.textContent!.includes(cell),
      );
      if (!f) throw new Error(`no question for ${cell}`);
      return f;
    });
    const input = within(box as HTMLElement).getByRole("textbox");
    await act(async () => {
      fireEvent.change(input, { target: { value: answer } });
      fireEvent.blur(input);
    });
  }
  await press(next());
  await waitFor(() => expect(inPreview()).not.toBeNull());
}
/** The line under the price of a row (0-based), and whether it is the one of a multiplied cell. */
function lineOf(row: number): { text: string | null; kind: string | null } {
  const items = [...document.querySelectorAll('[role="listitem"]')];
  const el = items[row]?.querySelector("[data-gia-doc]");
  return { text: el?.textContent ?? null, kind: el?.getAttribute("data-gia-doc") ?? null };
}
const marked = () => mark(previews.at(-1)!);
const priceCells = () => marked().cells.map((r) => r[1]!);

describe("the price read under each bare number (E5)", () => {
  it("a multiplied cell, an answered one, and the cells that say nothing", async () => {
    await open(THOUSAND, ["4.650.000", "4.657.000", "650.000", "850.000", "4,9 tỷ", "4.700.000 đ"]);
    await toPreview(THOUSAND, { "650.000": "650 triệu" });
    expect.soft(lineOf(0).text, "read price not shown: 4.650.000").toBe("nhân 1.000: 4,65 tỷ");
    expect
      .soft(lineOf(1).text, "shown price is not the written price")
      .toBe("nhân 1.000: 4,657 tỷ");
    expect.soft(lineOf(0).kind, "multiplied cell not told apart").toBe("nhan");
    expect
      .soft(lineOf(2), "read price not shown: 650.000")
      .toEqual({ text: "đọc là 650 triệu", kind: "doc" });
    expect.soft(lineOf(3).text, "read price shown on an asked cell").toBeNull();
    expect.soft(lineOf(4).text, "read price shown on a cell with its own unit").toBeNull();
    expect.soft(lineOf(5).text, "read price shown on a cell with its own unit").toBeNull();
    expect
      .soft(
        document.querySelectorAll("[data-gia-doc]").length,
        "read price shown in another column",
      )
      .toBe(3);
  });

  it.each([
    ["Giá (tỷ)", "4,65", "đọc là 4,65 tỷ"],
    ["Giá (tỷ)", "4,657", "đọc là 4,657 tỷ"],
    // The machine leaves such a header to the person, who says the unit first.
    ["Giá (triệu)", "4650", "đọc là 4,65 tỷ", label("PriceUnitMillion")],
    ["Giá thuê", "25.000.000", "đọc là 25 triệu"],
    ["Giá thuê", "4.650.000.000", "đọc là 4,65 tỷ"],
  ])("«%s» over %s", async (header, cell, want, unit?: string) => {
    await open(header, [cell, cell], unit);
    await toPreview(header);
    expect(lineOf(0), `read price not shown: ${cell}`).toEqual({ text: want, kind: "doc" });
    expect(sum(), "a sum line with nothing multiplied").toBeNull();
    expect(want.endsWith(formatMoneyPrecise(Number(priceCells()[0]!.value)))).toBe(true);
  });
});

const LOW = "Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».";

describe("the sum of the multiplied cells, and the way back (E5b)", () => {
  /** 60 rows, 57 thousands, 9 of them past row 50, the highest on row 58. */
  const SIXTY = Array.from({ length: 60 }, (_, i) =>
    i === 55
      ? "650.000"
      : i === 3
        ? "liên hệ"
        : i === 4
          ? "4,9 tỷ"
          : i === 57
            ? "4.999.000"
            : `4.${100 + i}.000`,
  );

  it("counts the whole file, and «Đồng» for the file undoes it with every choice kept", async () => {
    expect(SIXTY.slice(50).filter((c) => c.startsWith("4.")).length).toBe(9);
    await open(THOUSAND, SIXTY);
    await pick(boxNamed(label("LivingArea")), AREA2);
    await toPreview(THOUSAND, { "liên hệ": "4,7 tỷ" });
    const text = sum() ?? "";
    expect.soft(text, "multiplied cells counted on the drawn rows only").toContain("cho 57 ô giá");
    expect
      .soft(text, "price range taken from the drawn rows only")
      .toBe(`Máy đã nhân 1.000 cho 57 ô giá, từ 4,1 tỷ tới 4,999 tỷ. ${LOW}`);
    const before = JSON.stringify(previews.at(-1)!.choices);
    while (!firstStep()) await press(back());
    await sayUnit("Đồng, viết đủ số");
    for (let i = 0; i < 3; i += 1) await press(next());
    await waitFor(() => expect(inPreview()).not.toBeNull());
    expect.soft(sum(), "still multiplied after the person said đồng").toBeNull();
    const inDong = priceCells().filter((c) => Number(c.value) >= 4.1e6 && Number(c.value) < 5e6);
    expect.soft(inDong.length, "still multiplied after the person said đồng").toBe(57);
    expect
      .soft(JSON.stringify(previews.at(-1)!.choices), "an answer was lost on the way back")
      .toBe(before);
  }, 60_000);

  it("every multiplied cell under row 50: none is drawn, the line still says them", async () => {
    const cells = Array.from({ length: 60 }, (_, i) =>
      i < 50 ? "4,9 tỷ" : i === 53 ? "3.900.000" : i === 57 ? "12.345.000" : `5.${100 + i}.000`,
    );
    await open(THOUSAND, cells);
    await toPreview(THOUSAND);
    expect(document.querySelector('[data-gia-doc="nhan"]')).toBeNull();
    expect(sum(), "multiplied cells counted on the drawn rows only").toBe(
      `Máy đã nhân 1.000 cho 10 ô giá, từ 3,9 tỷ tới 12,345 tỷ. ${LOW}`,
    );
  }, 60_000);

  it("one multiplied cell says one price, and a row left out is not counted (Review Focus 4)", async () => {
    await open(THOUSAND, ["4.650.000", "4,9 tỷ", "5.200.000"]);
    await toPreview(THOUSAND);
    expect(sum()).toBe(`Máy đã nhân 1.000 cho 2 ô giá, từ 4,65 tỷ tới 5,2 tỷ. ${LOW}`);
    await press(screen.getByRole("button", { name: `${C.skipRow} 3` }));
    await waitFor(() => expect(sum()).toBe(`Máy đã nhân 1.000 cho 1 ô giá, 4,65 tỷ. ${LOW}`));
  });
});
