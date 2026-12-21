// Personal-data proofs of NT-C3 (rule L2, d-20261220T084447Z-10, d-20261220T094128Z-15): a cell kept whole because a part
// of it spells a masked cell of its column gives no signal, puts nothing in its row's note and writes no log line; a
// cell that spells no masked cell still splits. Written before the code.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { fold, groupKey } from "@/modules/company-config";
import { markTable, NO_CHOICES, readTable, type LayerView } from "@/modules/imports";
import { NOTE_HEADER } from "@/modules/imports/known-words";

const TODAY = "2026-12-20";
const BASE: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
// S4 round 3 (t5): the company has a note field, so a note part of a cell that splits has a place to go. Under BASE a
// cell with a note part stays whole for want of a field (note-no-field), and «no note, no signal» would hold for a twin
// whether or not the twin rule works.
const LAYER: LayerView = {
  ...BASE,
  fields: [{ code: "gc", name: NOTE_HEADER, kind: "text", options: [] }],
};
const CATALOG = { kind: "catalog" as const, via: "catalog" as const };
const ctxOf = (rows: readonly (readonly string[])[]) => ({
  layer: LAYER,
  today: TODAY,
  units: new Map(rows.map((r) => [fold(r[0]!), { ...CATALOG, unitKeys: [`k-${fold(r[0]!)}`] }])),
  listed: new Set<string>(),
});

const MASKED = "Nguyễn Văn Mẫu";
/** Whether a text holds the masked name's words, in order, as whole words (the twin rule's own measure). */
const holdsName = (text: string) => ` ${groupKey(text)} `.includes(` ${groupKey(MASKED)} `);

/**
 * Twins kept whole, each in a column of its own kind; the masked cell sits on the first row of the column. Each has its
 * control: the same cell with the masked name swapped for the plain word «chủ», which splits, so the same setup shows
 * the signal, and the note where the cell has a note part, that a twin must not give.
 */
const PLAIN = "chủ";
const TWINS = [
  {
    name: "closed, inside a longer part",
    header: "Loại căn",
    twin: "Căn hộ, nguyễn văn mẫu đi vắng, đã bán",
    note: "chủ đi vắng",
  },
  {
    name: "free, inside a longer part",
    header: "Pháp lý",
    twin: "Sổ hồng, nguyễn văn mẫu gọi lại, đã bán",
    note: "chủ gọi lại",
  },
  // Its other part is the column's value once split («chủ» stays in the cell), not a note: only the signal is at stake.
  {
    name: "free, the same spelling",
    header: "Pháp lý",
    twin: "nguyễn văn mẫu, đã bán",
    note: null,
  },
].map((t) => ({ ...t, control: t.twin.replace("nguyễn văn mẫu", PLAIN) }));

const marked = (header: string, twin: string) => {
  const rows = [
    ["TO-1", MASKED],
    ["TO-2", twin],
    ["TO-3", header === "Loại căn" ? "Căn hộ" : "Sổ hồng"],
  ];
  return markTable({ headers: ["Mã căn", header], rows }, ctxOf(rows), NO_CHOICES);
};

describe("a masked twin kept whole gives nothing away (L2)", () => {
  it.each(TWINS)("no signal and no note: $name", ({ header, twin }) => {
    const t = marked(header, twin);
    // Soft, so a broken twin rule shows each leak, not only the first.
    expect.soft(t.rows[1]!.proposal, `a masked twin gave a signal: ${twin}`).toBeUndefined();
    expect.soft(holdsName(t.rows[1]!.note ?? ""), "name in the note").toBe(false);
  });

  it.each(TWINS)(
    "positive control: the same cell with «chủ» for the name gives a note and a signal: $name",
    ({ header, control, note }) => {
      const t = marked(header, control);
      expect(
        [t.rows[1]!.proposal, t.cells[1]![1]!.split?.signal, t.rows[1]!.note ?? null],
        `the control split: ${control}`,
      ).toEqual(["sold", "sold", note]);
    },
  );

  it("positive control: a cell spelling no masked cell gives its signal", () => {
    const t = marked("Pháp lý", "Sổ hồng, đã bán");
    expect([t.rows[1]!.proposal, t.cells[1]![1]!.split?.signal]).toEqual(["sold", "sold"]);
  });
});

describe("no proposal question carries a masked name (L2, Task 4)", () => {
  const proposals = (t: ReturnType<typeof marked>) =>
    t.questions.filter((q) => q.kind === "status-proposal");

  it.each(TWINS)("the twin is in no proposal question: $name", ({ header, twin }) => {
    const t = marked(header, twin);
    const asked = proposals(t);
    expect.soft(holdsName(JSON.stringify(asked)), "name in a proposal question").toBe(false);
    expect
      .soft(asked.flatMap((q) => q.rows).includes(1), "name in a proposal question")
      .toBe(false);
  });

  it.each(TWINS.filter((t) => t.header === "Pháp lý"))(
    "a free column asks nothing that carries the name: $name",
    ({ header, twin }) => {
      expect(
        holdsName(JSON.stringify(marked(header, twin).questions)),
        "name in a proposal question",
      ).toBe(false);
    },
  );

  it.each(TWINS)(
    "positive control: the same cell with «chủ» for the name is asked in the proposal question: $name",
    ({ header, control }) => {
      expect(proposals(marked(header, control)).map((q) => q.rows)).toEqual([[1]]);
    },
  );

  it("positive control: the measure sees a name a question carries (a closed column asks its masked cell by its text)", () => {
    // A proposal question carries row numbers only, and a free column asks nothing here, so the name checks above have
    // no case of their own where a question holds text: this shows the measure itself catches one.
    expect(holdsName(JSON.stringify(marked("Loại căn", "Căn hộ").questions))).toBe(true);
  });

  it("positive control: «Sổ hồng, đã bán» is asked in the proposal question", () => {
    expect(proposals(marked("Pháp lý", "Sổ hồng, đã bán")).map((q) => q.rows)).toEqual([[1]]);
  });
});

describe("no log line carries a masked name (L2)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("marking the fixture and building its questions writes no masked name", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((k) =>
      vi.spyOn(console, k).mockImplementation(() => undefined),
    );
    const dir = join(import.meta.dirname, "fixtures", "nhap-excel", "o-nhieu-nghia");
    const name = "o-nhieu-nghia.xlsx";
    const file = await readTable(new File([readFileSync(join(dir, name))], name), name);
    if (!file.ok) throw new Error(file.problem);
    const fixture = markTable(
      { headers: file.headers, rows: file.rows },
      ctxOf(file.rows),
      NO_CHOICES,
    );
    expect(holdsName(JSON.stringify(fixture.questions)), "name in a proposal question").toBe(false);
    for (const t of TWINS) marked(t.header, t.twin);
    const lines = spies.flatMap((s) => s.mock.calls.map((args) => JSON.stringify(args)));
    expect(
      lines.filter((l) => fold(l).includes(fold(MASKED))),
      "name in a log line",
    ).toEqual([]);
  });

  it("positive control: the spy sees a line that names the masked cell", () => {
    const spy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    console.info(`probe ${MASKED.toLowerCase()}`);
    const lines = spy.mock.calls.map((args) => JSON.stringify(args));
    expect(lines.filter((l) => fold(l).includes(fold(MASKED)))).toHaveLength(1);
  });
});
