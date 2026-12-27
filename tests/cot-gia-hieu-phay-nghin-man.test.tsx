// @vitest-environment jsdom
// Row cot-gia-hieu-phay-nghin, E5: the preview says why the unit of an earlier import asks about cells, how many, and the
// way out, and a person who does what the line says is asked no more for it. The real ImportWizard; the server is a fake
// that answers a preview with what the real rules make of it. The words are written out here, so a change of copy.ts alone
// turns this red.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
  type PriceUnit,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { IMPORT_COPY as C } from "@/modules/imports/ui/copy";

const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const UNIT = label("Unit");
const PRICE = "Giá";
const CLOSING = "Giá chốt";
const AREA2 = "Số đo khác";
const DONG = "Đồng, viết đủ số";
const PROJECT = "Khu đô thị Sông Mẫu";
/** The unit line with nothing chosen. */
const NOTHING_SAID = "Bỏ trống";

type Body = { headers: string[]; rows: string[][]; choices: Choices; about?: FileAbout };
let previews: Body[] = [];
/** The unit an earlier import left on the project of the file. */
let past: PriceUnit | undefined;

function mark(b: Body): MarkedTable {
  const base = { layer: LAYER, today: "2026-12-25", units: new Map(), listed: new Set<string>() };
  const columns = matchColumns(b.headers, LAYER, b.choices, b.rows);
  const about =
    b.about &&
    aboutOf(b.about, {
      columns,
      rows: b.rows,
      units: base.units,
      names: {
        projects: [{ source: "catalog", subdivisionKey: "mau-song", name: PROJECT }],
        complexes: [],
        areas: [
          {
            project: { subdivisionKey: "mau-song" },
            subdivisionName: PROJECT,
            lastUsedAt: "2026-12-20T03:00:00.000Z",
            ...(past ? { priceUnit: past } : {}),
          },
        ],
      },
    });
  return markTable(b, { ...base, ...(about ? { about } : {}) }, b.choices);
}

beforeEach(() => {
  previews = [];
  past = "Billion";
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
const line = () => document.querySelector("[data-state=gia-nho]")?.textContent ?? null;
const said = (unit: string, n: number) =>
  `Máy đang nhớ giá theo «${unit}» từ một lần nạp trước, nên hỏi ${n} ô giá. Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại «Chọn tệp», mở Đơn vị giá và chọn lại «${DONG}».`;

async function pick(trigger: HTMLElement, text: string) {
  await press(trigger);
  const option = await waitFor(() => {
    const found = screen.getAllByRole("option").find((e) => e.textContent === text);
    if (!found)
      throw new Error(
        `no option ${text}: ${screen.getAllByRole("option").map((e) => e.textContent)}`,
      );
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
const unitBox = () =>
  within(firstStep()!.querySelector<HTMLElement>('[data-line="priceUnit"]')!).getByRole("combobox");

interface Sheet {
  price?: string;
  prices: readonly string[];
  closing?: readonly string[];
  codes?: readonly string[];
  /** The machine does not take the header for the asking price: the person says it is. */
  isPricePicked?: boolean;
}

/** Opens a file of the project and goes to the questions about its cells. */
async function toQuestions(sheet: Sheet) {
  const { price = PRICE, prices, closing, codes, isPricePicked = false } = sheet;
  const csv = [
    `${UNIT},"${price}",Diện tích,${AREA2}${closing ? `,${CLOSING}` : ""}`,
    ...prices.map(
      (p, i) =>
        `${codes?.[i] ?? `LK1-${i + 1}`},"${p}",75,82${closing ? `,"${closing[i] ?? ""}"` : ""}`,
    ),
  ].join("\n");
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );
  await act(async () => {
    fireEvent.change(screen.getByLabelText(C.drop), {
      target: { files: [new File([csv], `${PROJECT}.csv`)] },
    });
  });
  await waitFor(() => expect(firstStep()).not.toBeNull());
  await press(next());
  await waitFor(() => expect(firstStep()).toBeNull());
  await pick(boxNamed(label("LivingArea")), AREA2);
  if (isPricePicked) await pick(boxNamed(label("ListPrice")), price);
  await press(next());
}

/** The same file taken on to the preview, answering the cells given. */
async function toPreview(sheet: Sheet, answers: Record<string, string> = {}) {
  await toQuestions(sheet);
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

/** Back to «Chọn tệp», another unit for the file, and forward to the preview again. */
async function sayUnit(unit: string) {
  while (!firstStep()) await press(back());
  await pick(unitBox(), unit);
  for (let i = 0; i < 3; i += 1) await press(next());
  await waitFor(() => expect(inPreview()).not.toBeNull());
}

const marked = () => mark(previews.at(-1)!);
/** The reasons a column asks for, by the text of the cell. */
const asked = (col: number) => {
  const { rows } = previews.at(-1)!;
  return Object.fromEntries(
    marked().cells.flatMap((r, i) =>
      r[col]!.mark === "ask" ? [[rows[i]![col]!, r[col]!.why] as const] : [],
    ),
  );
};
const askedForThePast = (col: number) =>
  Object.values(asked(col)).filter((why) => why !== "price-far").length;

const IN_FULL = ["4.650.000.000", "4.700.000.000", "4.800.000.000", "5.000.000.000"];

describe("the line of a remembered unit at the preview (E5)", () => {
  it("says why and how many, and doing what it says settles the cells with every choice kept", async () => {
    await toPreview({ prices: [...IN_FULL, "15.000.000", "liên hệ"] }, { "liên hệ": "4,7 tỷ" });
    expect(asked(1)).toEqual({ "15.000.000": "price-unread" });
    expect(line(), "no line for a cell asked for the remembered unit").toBe(said("Tỷ đồng", 1));
    const before = JSON.stringify(previews.at(-1)!.choices);
    while (!firstStep()) await press(back());
    // The machine already shows the word the line names: choosing it again is what makes it a person's word.
    expect(unitBox().textContent).toContain(DONG);
    await sayUnit(DONG);
    expect(askedForThePast(1), "the choice for the file did not settle the cells").toBe(0);
    expect(line(), "the line stays after the person said đồng").toBeNull();
    expect(asked(1), "a price far from the others is no longer asked").toEqual({
      "15.000.000": "price-far",
    });
    expect(JSON.stringify(previews.at(-1)!.choices), "an answer was lost on the way back").toBe(
      before,
    );
  }, 60_000);

  it("the choice taken back: the remembered unit asks again (Review Focus 2)", async () => {
    await toPreview({ prices: [...IN_FULL, "15.000.000"] });
    await sayUnit(DONG);
    expect(line()).toBeNull();
    await sayUnit(NOTHING_SAID);
    expect(line(), "the remembered unit fell silent").toBe(said("Tỷ đồng", 1));
  }, 60_000);

  it("a small closing price is not counted", async () => {
    await toPreview({
      prices: [...IN_FULL, "15.000.000"],
      closing: ["4.600.000.000", "4.650.000", "75", "4.900.000.000", ""],
    });
    expect(Object.keys(asked(4))).toContain("4.650.000");
    expect(line(), "a cell that is no number in full is counted").toBe(said("Tỷ đồng", 2));
  }, 60_000);

  it("a price asked for being far from the others is not counted, nor one asked for how it is typed", async () => {
    await toPreview({
      prices: [
        ...IN_FULL,
        "15.000.000",
        "4.900.000.000",
        "46.500.000.000",
        "4.650.000,500",
        "4.650,000",
      ],
    });
    expect(asked(1)).toEqual({
      "15.000.000": "price-unread",
      "46.500.000.000": "price-far",
      "4.650.000,500": "price-unread",
      "4.650,000": "price-unread",
    });
    expect(line(), "a cell the remembered unit does not ask about is counted").toBe(
      said("Tỷ đồng", 2),
    );
    expect(C.unreadWhy("price-unread"), "the reason speaks of the remembered unit").toBe(
      "Chưa đọc ra số tiền — gõ kèm đơn vị, như «4,65 tỷ»",
    );
  }, 60_000);

  it("a price per square metre remembered: the cell says how to type it, not that unit", async () => {
    past = "MillionPerSqm";
    await toPreview({ prices: [...IN_FULL, "350.000.000", "4.650.000,500", "4.650.000,5"] });
    expect(asked(1), "a number with two readings is not asked for how it is typed").toEqual({
      "350.000.000": "price-per-sqm",
      "4.650.000,500": "price-unread",
      "4.650.000,5": "price-unread",
    });
    expect(line(), "a cell the remembered unit does not ask about is counted").toBe(
      said("Triệu đồng mỗi m²", 1),
    );
  }, 60_000);

  it("asking prices in billions: the closing price is asked, and no line sends it to đồng", async () => {
    await toPreview({
      prices: ["4,65", "4,7", "4,8", "5"],
      closing: ["4.600.000", "4,6", "4,7", "4,9"],
    });
    expect(asked(4)).toEqual({ "4.600.000": "price-unread" });
    expect(line(), "the line advises a unit the asking prices do not use").toBeNull();
  }, 60_000);

  it("a closing price far from asking prices that say their unit: its question says so, and no line counts it", async () => {
    await toQuestions({
      price: "Giá (đồng)",
      isPricePicked: true,
      prices: [...IN_FULL, "5.400.000.000"],
      // All of the closing column is a thousand times too low: only the asking prices show it.
      closing: ["4.600.000", "4.700.000", "4.800.000", "4.900.000", "5.100.000"],
    });
    const question = [...document.querySelectorAll("fieldset")].find((f) =>
      f.textContent!.includes("4.600.000"),
    );
    expect(
      question?.textContent ?? "",
      "a closing price far from the asking prices is not asked",
    ).toContain("Xa các giá khác");
    await press(next());
    await waitFor(() => expect(inPreview()).not.toBeNull());
    expect(Object.values(asked(4))).toEqual(Array(5).fill("price-far"));
    expect(line(), "a cell the remembered unit does not ask about is counted").toBeNull();
  }, 60_000);

  it("a price per square metre: every cell is asked, and the line is for the price of the home", async () => {
    past = "MillionPerSqm";
    await toPreview({
      price: "Giá bán",
      prices: ["45.000.000", "47.500.000", "52.000.000", "120.000.000", "61.000.000", "58.000.000"],
    });
    expect(Object.values(asked(1))).toEqual(Array(6).fill("price-per-sqm"));
    expect(line(), "the line sends a price per square metre to dong").toContain("giá cả căn");
    expect(line()).toBe(said("Triệu đồng mỗi m²", 6));
  }, 60_000);

  it("a row left out is not counted, by the person or for its unit code (Review Focus 3)", async () => {
    await toPreview({
      prices: [...IN_FULL, "15.000.000", "16.000.000", "17.000.000"],
      codes: ["LK1-1", "LK1-2", "LK1-3", "LK1-4", "LK1-5", "LK1-6", "LK1-6"],
    });
    expect(line(), "a row left out is counted").toBe(said("Tỷ đồng", 2));
    await press(screen.getByRole("button", { name: `${C.skipRow} 5` }));
    await waitFor(() => expect(line(), "a row left out is counted").toBe(said("Tỷ đồng", 1)));
  }, 60_000);

  it.each([undefined, "Dong"] as const)(
    "nothing to say when %s is remembered",
    async (unit) => {
      past = unit;
      await toPreview({ prices: [...IN_FULL, "15.000.000"] });
      expect(line(), "a line with no remembered unit").toBeNull();
    },
    60_000,
  );
});
