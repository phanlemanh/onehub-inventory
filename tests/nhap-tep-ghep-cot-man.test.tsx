// @vitest-environment jsdom
// E2 of row NT-B (nap-tep-ghep-cot-theo-chuan, AC-1): the column step by standard field on the real import screen — four
// column heads, one row per standard field the file has (and always «Mã căn», «Giá bán»), three examples in file order,
// the machine's mark and its source, the yellow rows a person answers in one touch, and three folded rows below. The
// reader is real; the server is a fake whose preview is the real markTable, so the marks are the server's own.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { label } from "@/modules/company-config";
import { SessionRoles } from "@/modules/identity/ui";
import {
  markTable,
  TARGET_CONCEPT,
  type Choices,
  type LayerView,
  type MarkedTable,
} from "@/modules/imports";
import { ImportWizard } from "@/modules/imports/ui";
import { HELD_COPY as H, IMPORT_COPY as C, MAPPING_COPY as M } from "@/modules/imports/ui/copy";

import { heldRow, heldRows, keepEveryColumn, pressTogether } from "./cot-cho-man";

/** The first three distinct values of a column in file order — written here, not imported, so the test runs on the
 * code before the row (red before) and fails at the step, not at an import. */
const firstThree = (cells: readonly string[]) =>
  [...new Set(cells.map((c) => c.trim()).filter(Boolean))].slice(0, 3);

const DIR = join(import.meta.dirname, "fixtures", "nhap-excel", "ghep-cot");
const KEY = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as Record<
  string,
  {
    yellowRows?: number;
    borrowed?: Record<string, string>;
    folded?: { missing: number; custom: number; owner: number; sequence: number };
  }
>;
const LAYER: LayerView = { labels: [], fields: [], aliases: [], templates: [] };

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  Element.prototype.scrollIntoView ??= () => {};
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

function server() {
  const previews: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!init?.method || init.method === "GET") return Response.json([]);
      const body = JSON.parse(String(init.body)) as Body;
      if (url.endsWith("/preview")) {
        previews.push(body);
        const marked: MarkedTable = markTable(
          { headers: body.headers, rows: body.rows },
          { layer: LAYER, today: "2026-12-11", units: new Map(), listed: new Set() },
          body.choices,
        );
        return Response.json(marked);
      }
      return Response.json({}, { status: 404 });
    }),
  );
  return previews;
}

const mount = () =>
  render(
    <SessionRoles roles={["ListAgent"]}>
      <ImportWizard />
    </SessionRoles>,
  );

async function openStep(file: string) {
  const previews = server();
  mount();
  const input = screen.getByLabelText(C.drop) as HTMLInputElement;
  await act(async () => {
    fireEvent.change(input, {
      target: { files: [new File([readFileSync(join(DIR, file))], file)] },
    });
  });
  await waitFor(() => expect(previews.length).toBeGreaterThan(0));
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${C.next}`) }));
  const step = await waitFor(() => {
    const s = document.querySelector('[data-slot="ghep-cot-chuan"]');
    if (!s) throw new Error("no standard-first mapping");
    return s as HTMLElement;
  });
  return { step, previews };
}

const rowOf = (step: HTMLElement, need: string) => {
  const r = within(step)
    .getAllByRole("row")
    .find((x) => x.querySelector('[role="cell"]')?.textContent === need);
  if (!r) throw new Error(`no row «${need}»`);
  return r;
};
const asksLeft = (step: HTMLElement) =>
  Number(/\d+/.exec(step.querySelector('[data-slot="con-cau"]')!.textContent ?? "")?.[0] ?? 0);
const folded = (step: HTMLElement) =>
  [...step.querySelectorAll('[data-slot="goi-cot"]')] as HTMLButtonElement[];

describe("ghep-cot-chuan (E2)", () => {
  it("dang-that.xlsx: four heads, the always rows, examples in file order, marks with their source", async () => {
    const { step, previews } = await openStep("dang-that.xlsx");
    const heads = within(step)
      .getAllByRole("columnheader")
      .map((h) => h.textContent);
    expect(heads).toEqual([...M.heads]);
    const unit = rowOf(step, label(TARGET_CONCEPT.unitCode));
    const price = rowOf(step, label(TARGET_CONCEPT["Listing.listPrice"]));
    // Examples: the first three distinct values of the column, in the file's order.
    const sent = previews.at(-1)!;
    const priceAt = sent.headers.indexOf("Giá bán");
    expect(priceAt).toBe(7);
    const shown = within(price).getAllByRole("cell")[2]!.textContent;
    expect(shown).toBe(firstThree(sent.rows.map((r) => r[priceAt] ?? "")).join(" · "));
    expect(new Set(shown!.split(" · ")).size).toBe(3);
    expect(within(unit).getAllByRole("cell")[2]!.textContent!.split(" · ")).toHaveLength(3);
    // The price column's name came from the other sheet of the same shape.
    expect(price.textContent).toContain(M.borrowed(KEY["dang-that.xlsx"]!.borrowed!["7"]!));
    // A row the values decided: «Máy sửa», source «đọc giá trị».
    const fee = rowOf(step, label(TARGET_CONCEPT["Listing.feeInclusion"]));
    expect(fee.textContent).toContain(M.fixedTag);
    expect(fee.textContent).toContain(M.source.values);
    expect(step.textContent).not.toContain("Tên cột lạ");
  });

  it("a yellow row answered with «Đúng» becomes the person's, and the count of questions drops by one", async () => {
    const { step } = await openStep("dang-that.xlsx");
    // The questions about what a column is; «Giữ hay bỏ» is asked in a block of its own.
    const yellow = [
      ...step.querySelectorAll<HTMLElement>('[role="table"] [data-state="can-nguoi"]'),
    ];
    expect(yellow).toHaveLength(KEY["dang-that.xlsx"]!.yellowRows!);
    const before = asksLeft(step);
    expect(before).toBeGreaterThan(0);
    const buttons = within(yellow[0]!).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toContain(M.yes);
    expect(buttons.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(within(yellow[0]!).getByRole("button", { name: M.yes }));
    await waitFor(() => {
      const now = document.querySelector('[data-slot="ghep-cot-chuan"]') as HTMLElement;
      expect(asksLeft(now)).toBe(before - 1);
    });
    const now = document.querySelector('[data-slot="ghep-cot-chuan"]') as HTMLElement;
    expect(now.textContent).toContain(M.source.chosen);
  });

  it("the three folded rows say the right numbers and open with Enter", async () => {
    const { step } = await openStep("dang-that.xlsx");
    const f = KEY["dang-that.xlsx"]!.folded!;
    // No column is a custom field before the press (row nap-tep-cot-la-cho-bam-giu): they wait above the folds, with
    // the two columns that hold a part of the unit code, which have rows of their own once kept.
    expect(folded(step)[1]!.textContent).toContain(M.customHead(0));
    expect(heldRows()).toHaveLength(f.custom + 2);
    await keepEveryColumn();
    await waitFor(() => expect(folded(step)[1]!.textContent).toContain(M.customHead(f.custom)));
    const [others, custom, owner] = folded(step);
    expect(others!.textContent).toContain(M.othersHead(f.missing));
    expect(custom!.textContent).toContain(M.customHead(f.custom));
    expect(owner!.textContent).toContain(M.ownerHead(f.owner, f.sequence, 0));
    expect(M.ownerHead(f.owner, f.sequence, 0)).toBe(
      "4 cột hồ sơ chủ nhà của căn · 1 cột số thứ tự",
    );
    owner!.focus();
    fireEvent.keyDown(owner!, { key: "Enter" });
    fireEvent.click(owner!);
    await waitFor(() => expect(owner!.getAttribute("aria-expanded")).toBe("true"));
  });

  it("moving «Giá bán» to another column sends the old column to the ones that wait, and «Giữ» to the custom fields", async () => {
    const { step } = await openStep("dang-that.xlsx");
    const f = KEY["dang-that.xlsx"]!.folded!;
    // The custom fields' group, opened: each of its rows starts with the column's name.
    const customNames = () =>
      [...step.querySelectorAll('[data-slot="truong-rieng"]')].map(
        (r) => r.firstElementChild?.textContent ?? "",
      );
    await keepEveryColumn();
    fireEvent.click(folded(step)[1]!);
    await waitFor(() => expect(folded(step)[1]!.getAttribute("aria-expanded")).toBe("true"));
    await waitFor(() => expect(customNames()).not.toHaveLength(0));
    expect(customNames(), "price column already a custom field").not.toContain("Giá bán");
    expect(customNames()).toContain("Giá gốc (HDMB)");
    const trigger = screen.getByRole("combobox", {
      name: `${M.heads[1]}: ${label(TARGET_CONCEPT["Listing.listPrice"])}`,
    });
    await act(async () => {
      fireEvent.click(trigger);
    });
    const option = await waitFor(() => {
      const o = screen.getAllByRole("option").find((x) => x.textContent === "Giá gốc (HDMB)");
      if (!o) throw new Error("no option «Giá gốc (HDMB)»");
      return o;
    });
    // A press and release as a mouse makes them: here a bare click on the option picks nothing.
    await act(async () => {
      fireEvent.pointerDown(option, { pointerType: "mouse", button: 0 });
      fireEvent.mouseDown(option, { button: 0 });
      fireEvent.pointerUp(option, { pointerType: "mouse", button: 0 });
      fireEvent.mouseUp(option, { button: 0 });
      fireEvent.click(option);
    });
    // «Giá gốc» leaves the custom fields for the price, and «Giá bán» comes back to them once kept: the count stays.
    await waitFor(() => expect(heldRow("Giá bán"), "moved column does not wait").toBeDefined());
    expect(customNames()).not.toContain("Giá bán");
    await keepEveryColumn();
    await waitFor(() =>
      expect(customNames(), "moved column not in custom fields").toContain("Giá bán"),
    );
    expect(customNames()).not.toContain("Giá gốc (HDMB)");
    expect(folded(step)[1]!.textContent).toContain(M.customHead(f.custom));
    expect(trigger.textContent).toContain("Giá gốc (HDMB)");
  });

  it("vuot-tran.xlsx: 24 columns for 20 places: the step says how many to drop, and keeps the rest once they fit", async () => {
    const { step } = await openStep("vuot-tran.xlsx");
    expect(heldRows()).toHaveLength(24);
    expect(step.textContent).toContain(H.over(20, 4));
    // Pressed too early, nothing is kept and the same sentence is said out loud.
    await pressTogether("giu-ca");
    expect(screen.getByRole("alert").textContent).toBe(H.over(20, 4));
    expect(heldRows()).toHaveLength(24);
    for (let i = 0; i < 4; i += 1) {
      const name = heldRows()[0]!.firstElementChild!.textContent!;
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: H.dropOf(name) }));
      });
    }
    expect(step.textContent).not.toContain(H.over(20, 4));
    expect(step.textContent).toContain(H.dropped(4));
    await pressTogether("giu-ca");
    await waitFor(() => expect(folded(step)[1]!.textContent).toContain(M.customHead(20)));
    expect(heldRows()).toHaveLength(0);
  });
});
