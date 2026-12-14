// E1 of ghep-cot-noi-ro-ly-do-chan (AC-1, AC-2, AC-3, AC-4, AC-6): a column the person keeps as a custom field gets a
// name the company layer takes, and a column the layer refuses carries its reasons. Each row of CASES is one case,
// written before the code. The names a test sends are the ones the screen sends: the column's free name, or its header.
import { describe, expect, it } from "vitest";

import { checkFieldDraft, FIELD_LIMIT, label } from "@/modules/company-config";
import {
  matchColumns,
  NO_CHOICES,
  type Choices,
  type ColumnMatch,
  type LayerView,
} from "@/modules/imports";

const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const PRICE = label("ListPrice");
const UNIT = "Mã căn";
const field = (name: string, i: number) => ({
  code: `f${i}`,
  name,
  kind: "text" as const,
  options: [],
});
const withFields = (names: string[], base: LayerView = EMPTY): LayerView => ({
  ...base,
  fields: [...base.fields, ...names.map(field)],
});
const fullLayer = (extra: string[] = []): LayerView =>
  withFields([
    ...extra,
    ...Array.from({ length: FIELD_LIMIT - extra.length }, (_, i) => `Trường ${i + 1}`),
  ]);

type Match = ColumnMatch & { freeName?: string; problems?: string[] };
const run = (headers: string[], layer: LayerView, choices: Choices = NO_CHOICES) =>
  matchColumns(headers, layer, choices) as Match[];
/** The name the screen sends for a column kept as a new custom field. */
const nameOf = (c: Match) => c.freeName ?? (c.header.trim() || `Cột ${c.index + 1}`).slice(0, 40);
const choose = (
  choices: Choices,
  index: number,
  target: Choices["columns"][number]["target"],
): Choices => ({
  ...choices,
  columns: { ...choices.columns, [index]: { target } },
});
const newField = (name: string) => ({ newField: { name, kind: "text" as const, options: [] } });
/** «Giữ làm trường riêng», «Không phải» or a column moved off its row: the screen sends the column's own name. */
const keep = (headers: string[], layer: LayerView, choices: Choices, index: number): Choices =>
  choose(choices, index, newField(nameOf(run(headers, layer, choices)[index]!)));
const stuck = (c: Match) =>
  c.mark === "block" &&
  (c.why === "field-refused" ||
    (c.why === "same-target" && c.target !== null && !("standard" in c.target)));
const questions = (out: Match[]) =>
  out.filter((c) => c.mark === "ask" || c.mark === "block").length;

interface Case {
  name: string;
  headers: string[];
  layer: LayerView;
  choices: (h: string[], l: LayerView) => Choices;
  /** Column under test. */
  at: number;
  blocked: boolean;
  problems?: string[];
  freeName?: string;
  /** Another column that must stay out of a block. */
  free?: number;
  /** Two columns whose names must differ. */
  distinct?: [number, number];
}

const priceMoved = (h: string[]) =>
  choose(NO_CHOICES, h.indexOf("Giá gốc"), { standard: "Listing.listPrice" });
const twoNotes = (fields: string[]) => withFields(fields);

// Written before the code: one row, one case.
const CASES: Case[] = [
  {
    name: "(1) the price column left its row takes the next free name",
    headers: [UNIT, PRICE, "Giá gốc"],
    layer: EMPTY,
    choices: priceMoved,
    at: 1,
    blocked: true,
    freeName: `${PRICE} (tệp)`,
  },
  {
    name: "(2) a header that is the company's own label",
    headers: [UNIT, "Block"],
    layer: { ...EMPTY, labels: [{ concept: "Building", label: "Block" }] },
    choices: () => NO_CHOICES,
    at: 1,
    blocked: false,
    freeName: "Block (tệp)",
  },
  {
    name: "(3) a header that is a live custom field",
    headers: [UNIT, "View"],
    layer: withFields(["View"]),
    choices: () => NO_CHOICES,
    at: 1,
    blocked: false,
    freeName: "View (tệp)",
  },
  {
    name: "(4) a header another column of the file already has",
    headers: [UNIT, "Lưu ý", "Lưu ý"],
    layer: EMPTY,
    choices: () => NO_CHOICES,
    at: 2,
    blocked: false,
    freeName: "Lưu ý (tệp)",
  },
  {
    name: "(5) «X (tệp)» taken too",
    headers: [UNIT, PRICE, "Giá gốc"],
    layer: withFields([`${PRICE} (tệp)`]),
    choices: priceMoved,
    at: 1,
    blocked: true,
    freeName: `${PRICE} (tệp 2)`,
  },
  {
    name: "(6) two long headers alike in their first 40 letters",
    headers: [UNIT, `${"A".repeat(45)}x`, `${"A".repeat(45)}y`],
    layer: EMPTY,
    choices: () => NO_CHOICES,
    at: 2,
    blocked: false,
    distinct: [1, 2],
  },
  {
    name: "(7) an empty header is named by its place",
    headers: [UNIT, ""],
    layer: EMPTY,
    choices: (h, l) => keep(h, l, NO_CHOICES, 1),
    at: 1,
    blocked: false,
  },
  {
    name: "(8) a call that sends a taken name",
    headers: [UNIT, "Ghi chú"],
    layer: EMPTY,
    choices: () => choose(NO_CHOICES, 1, newField(PRICE)),
    at: 1,
    blocked: true,
    problems: ["name-taken"],
    freeName: "Ghi chú",
  },
  {
    name: "(9) the company has all its custom fields",
    headers: [UNIT, "Lưu ý"],
    layer: fullLayer(),
    choices: (h, l) => keep(h, l, NO_CHOICES, 1),
    at: 1,
    blocked: true,
    problems: ["field-limit"],
  },
  {
    name: "(10) a taken name and no room left",
    headers: [UNIT, "Ghi chú"],
    layer: fullLayer(),
    choices: () => choose(NO_CHOICES, 1, newField(PRICE)),
    at: 1,
    blocked: true,
    problems: ["name-taken", "field-limit"],
  },
  {
    name: "(11) a refused column does not block the column that holds the name",
    headers: [UNIT, "Lưu ý", "Ghi chú"],
    layer: EMPTY,
    choices: () => choose(choose(NO_CHOICES, 1, newField("Lưu ý")), 2, newField("Lưu ý")),
    at: 2,
    blocked: true,
    problems: ["name-taken"],
    free: 1,
  },
  {
    name: "(12) two columns into one live custom field",
    headers: [UNIT, "Ghi chú", "Ghi chú"],
    layer: twoNotes(["Ghi chú"]),
    choices: () => NO_CHOICES,
    at: 1,
    blocked: true,
    freeName: "Ghi chú (tệp)",
    distinct: [1, 2],
  },
  {
    name: "(13) 19 fields and two new ones from the file",
    headers: [UNIT, "Lưu ý", "Ghi chú"],
    layer: withFields(Array.from({ length: FIELD_LIMIT - 1 }, (_, i) => `Trường ${i + 1}`)),
    choices: () => choose(choose(NO_CHOICES, 1, newField("Lưu ý")), 2, newField("Ghi chú")),
    at: 2,
    blocked: true,
    problems: ["field-limit"],
    free: 1,
  },
  {
    name: "(14) two columns into one live field of a company at its limit",
    headers: [UNIT, "Ghi chú", "Ghi chú"],
    layer: fullLayer(["Ghi chú"]),
    choices: () => NO_CHOICES,
    at: 2,
    blocked: true,
    problems: ["field-limit"],
  },
  {
    name: "(15) «Giữ làm trường riêng» on an unsure column at the limit",
    headers: [UNIT, "View"],
    layer: fullLayer(),
    choices: (h, l) => keep(h, l, NO_CHOICES, 1),
    at: 1,
    blocked: true,
    problems: ["field-limit"],
  },
  {
    name: "(16) a call that sends an empty name",
    headers: [UNIT, "View"],
    layer: EMPTY,
    choices: () => choose(NO_CHOICES, 1, newField("  ")),
    at: 1,
    blocked: true,
    problems: ["name-empty"],
  },
  {
    name: "(17) a call that sends a name of 41 letters",
    headers: [UNIT, "View"],
    layer: EMPTY,
    choices: () => choose(NO_CHOICES, 1, newField("B".repeat(41))),
    at: 1,
    blocked: true,
    problems: ["name-too-long"],
  },
];

describe("ghep-cot-noi-ro-ly-do-chan — names and reasons of a kept column", () => {
  it("has the 17 cases written before the code", () => expect(CASES).toHaveLength(17));

  it.each(CASES.map((c) => [c.name, c] as const))("%s", (_, k) => {
    const out = run(k.headers, k.layer, k.choices(k.headers, k.layer));
    const c = out[k.at]!;
    expect(
      c.mark === "block",
      k.blocked ? `column ${k.at} is not blocked` : `column ${k.at} is blocked`,
    ).toBe(k.blocked);
    // A refusal of the custom field layer is told apart from a standard field taken twice (case 1, 5).
    if (k.problems) expect(stuck(c), `column ${k.at} is not blocked by its field`).toBe(true);
    if (k.free !== undefined)
      expect(out[k.free]!.mark, "a refused column blocked the column that holds the name").not.toBe(
        "block",
      );
    if (k.distinct) {
      const [a, b] = k.distinct.map((i) => nameOf(out[i]!));
      expect(a, "two columns got one name").not.toBe(b);
      for (const n of [a!, b!]) expect(n.length).toBeLessThanOrEqual(40);
    }
    if (k.freeName) {
      expect(nameOf(c), "no free name for a taken header").toBe(k.freeName);
      // The free name is one the company layer takes, and keeping the column with it ends the block.
      const kept = keep(k.headers, k.layer, k.choices(k.headers, k.layer), k.at);
      const again = run(k.headers, k.layer, kept)[k.at]!;
      if (!k.problems?.includes("field-limit"))
        expect(again.why === "field-refused", "the free name was refused").toBe(false);
    }
    if (k.problems)
      expect([...(c.problems ?? [])].sort(), "refusal without its reason").toEqual(
        [...k.problems].sort(),
      );
  });

  it("a free header keeps its own name", () => {
    const [, c] = run([UNIT, "View"], EMPTY);
    expect(c!.freeName, "a free header got another name").toBeUndefined();
    expect(nameOf(c!)).toBe("View");
  });

  it.each([3, 4, 5])("%i columns «Lưu ý»: each «Giữ» answers one question", (n) => {
    const headers = [UNIT, ...Array.from({ length: n }, () => "Lưu ý")];
    let choices = NO_CHOICES;
    let left = questions(run(headers, EMPTY, choices));
    expect(left).toBe(n);
    for (let step = 0; step < n; step += 1) {
      const out = run(headers, EMPTY, choices);
      const open = out.find((c) => c.mark === "ask" || c.mark === "block")!;
      choices = keep(headers, EMPTY, choices, open.index);
      const now = questions(run(headers, EMPTY, choices));
      expect(now, "keeping one column moved the question to another").toBe(left - 1);
      left = now;
    }
    const names = run(headers, EMPTY, choices)
      .slice(1)
      .map((c) => (c.target && "newField" in c.target ? c.target.newField.name : ""));
    expect(new Set(names).size, "two columns got one name").toBe(n);
    for (const name of names)
      expect(
        checkFieldDraft(
          { name, kind: "text", options: [] },
          { liveFields: [], labels: [], standardHeaders: [] },
        ),
      ).toEqual([]);
  });
});
