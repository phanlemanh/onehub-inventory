// Row nap-tep-gia-kbp-giu-nghia-phi (AC-1, AC-3, AC-4, AC-5) at the rule: what a price column named «Giá KBP» or «Giá BP» says
// of the fee, by every way a column reaches the asking price. The cases and their answers were written before the code, in
// the dossier (rang/bang-ca.tsv); this file runs every line of it, no more and no less.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import {
  matchColumns,
  NO_CHOICES,
  type Choices,
  type LayerView,
  type Target,
} from "@/modules/imports";
import { pasteTable } from "@/modules/imports/ui/paste-add-plan";
import { templateSignature } from "@/modules/company-config";

const TABLE = "_acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/bang-ca.tsv";
const CASES = readFileSync(TABLE, "utf8")
  .trim()
  .split("\n")
  .slice(1)
  .map((line) => line.split("\t") as [string, string, string, string, string]);

const CODE: Target = { standard: "unitCode" };
const PRICE: Target = { standard: "Listing.listPrice" };
const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const OWN_FIELD: LayerView = {
  ...EMPTY,
  fields: [{ code: "gia_goc", name: "Giá gốc", kind: "text", options: [] }],
};
const TARGETS: Record<string, Target> = {
  "Giá chào": PRICE,
  "bo-cot": { skip: true },
  "truong-rieng": { custom: "gia_goc" },
  "truong-khac": { standard: "Unit.buildingName" },
};
const ROWS = ["3000000000", "3010000000", "3020000000"].map((p, i) => [`A-12.0${i + 1}`, p]);

/** The company's layer after an earlier import of the same columns, as the last batch writes a template. */
const remembered = (header: string, into: Target): LayerView => ({
  ...OWN_FIELD,
  templates: [
    {
      id: "t1",
      signature: templateSignature(["Mã căn", header]),
      columns: [{ standard: "Unit.unitNumber" }, into],
    },
  ] as LayerView["templates"],
});
const named = (header: string): LayerView => ({
  ...EMPTY,
  labels: [{ concept: "ListPrice", label: header }] as LayerView["labels"],
});

/** What the column step sends for one column: picking a column sends its target, the box sends the target and the tick. */
function sent(route: string, box: string, target: Target): Choices {
  // «Giá bao phí» is no header the machine knows: a person picks the price for it.
  const isPicked = route === "nguoi-chon-lai" || route === "may-hoac-nguoi-chon";
  const picked: Choices["columns"] = isPicked ? { 1: { target } } : {};
  const ticked = (at: number, to: Target, learnLabel: boolean) => ({
    [at]: { target: to, learnLabel },
  });
  const boxes =
    box === "danh-dau"
      ? ticked(1, target, true)
      : box === "bo-mot-o"
        ? ticked(1, target, false)
        : box === "bo-moi-o"
          ? { ...ticked(0, CODE, false), ...ticked(1, target, false) }
          : {};
  return { ...NO_CHOICES, columns: { ...picked, ...boxes } };
}

function feeOf([header, route, box, into]: readonly string[]) {
  const target = TARGETS[into!]!;
  if (route === "khoi-dan") {
    const plan = pasteTable(
      [
        { field: "Listing.unitNumber", header: "Mã căn" },
        { field: "Listing.listPrice", header: header! },
      ],
      ROWS,
    );
    return matchColumns(plan.headers, named(header!), plan.choices, plan.rows)[1]!;
  }
  const other = header === "Giá KBP" ? "Giá BP" : "Giá KBP";
  const layers: Record<string, LayerView> = {
    "mau-nhap": remembered(header!, target),
    "mau-nhap-cu": remembered(header!, target),
    "ten-rieng": named(header!),
    "ten-rieng-lech": named(other),
  };
  const choices = route!.startsWith("mau-nhap") ? NO_CHOICES : sent(route!, box!, target);
  // Ten digits read as a phone number in a text field, and the column would wait: words there.
  const rows = into === "truong-rieng" ? ROWS.map(([code], k) => [code!, `giá cũ ${k}`]) : ROWS;
  const column = matchColumns(["Mã căn", header!], layers[route!] ?? OWN_FIELD, choices, rows)[1]!;
  // The column went where the line of the table says, by the way it says: or «no fee» would prove nothing.
  expect(column.target).toEqual(target);
  if (route!.startsWith("mau-nhap")) expect(column.why).toBe("template");
  return column;
}

describe("what the header says of the fee: the table of the dossier", () => {
  it("the table is whole: every line has its five cells, and the fee lines stand beside lines with none", () => {
    expect(CASES.length).toBe(39);
    expect(CASES.every((c) => c.length === 5 && c.every(Boolean))).toBe(true);
    expect(new Set(CASES.map((c) => c[4]))).toEqual(new Set(["Excluded", "Included", "-"]));
  });
  it.each(CASES)("«%s», %s, %s, into %s: %s", (...c) => {
    const said = feeOf(c).implies?.feeInclusion ?? "-";
    const words =
      c[4] === "-"
        ? c[1] === "khoi-dan"
          ? "a pasted block sets the fee"
          : "a dropped column still sets the fee"
        : said === "-"
          ? `the fee meaning is lost (${c[1]}, ${c[2]})`
          : "the fee meaning is swapped";
    expect(said, words).toBe(c[4]);
  });
});

describe("the box «Gọi cột này là … trên bảng» (AC-4)", () => {
  const box = (header: string, layer = EMPTY, choices = NO_CHOICES) =>
    matchColumns(["Mã căn", "Block", header], layer, choices).map((c) => c.learnLabel);

  it.each(["Giá KBP", "Giá BP", "GIÁ KBP", "gia bp"])("«%s»: offered, and not ticked", (header) => {
    expect(box(header), "the box of the fee header is ticked").toEqual([true, true, false]);
  });
  it("the person picks the column again: still not ticked; they tick it: ticked", () => {
    const again = (learnLabel?: boolean): Choices => ({
      ...NO_CHOICES,
      columns: { 2: { target: PRICE, ...(learnLabel === undefined ? {} : { learnLabel }) } },
    });
    expect(box("Giá KBP", EMPTY, again())[2], "the box is ticked again after a pick").toBe(false);
    expect(box("Giá KBP", EMPTY, again(true))[2]).toBe(true);
  });
  it("the company calls its price column that already: nothing to ask", () => {
    expect(box("Giá KBP", named("Giá KBP"))[2]).toBeNull();
  });
  it("the company calls its price column «Giá KBP»: the box of «Giá BP» is offered, and not ticked", () => {
    expect(box("Giá BP", named("Giá KBP"))[2]).toBe(false);
  });
  it("another price header keeps its tick", () => {
    expect(box("Giá bán")[2]).toBe(true);
  });
  it("the same header put somewhere else than the price keeps the tick of that place", () => {
    const moved: Choices = {
      ...NO_CHOICES,
      columns: { 2: { target: { standard: "Unit.buildingName" } } },
    };
    expect(box("Giá KBP", EMPTY, moved)[2]).toBe(true);
  });
});

describe("two price headers in one file (AC-3)", () => {
  it("the one the person keeps speaks, and the dropped one says nothing", () => {
    const keep = (kept: number, dropped: number): Choices => ({
      ...NO_CHOICES,
      columns: { [kept]: { target: PRICE }, [dropped]: { target: { skip: true } } },
    });
    const said = (choices: Choices) =>
      matchColumns(["Mã căn", "Giá KBP", "Giá BP"], EMPTY, choices).map(
        (c) => c.implies?.feeInclusion,
      );
    expect(said(keep(1, 2))).toEqual([undefined, "Excluded", undefined]);
    expect(said(keep(2, 1))).toEqual([undefined, undefined, "Included"]);
  });
});
