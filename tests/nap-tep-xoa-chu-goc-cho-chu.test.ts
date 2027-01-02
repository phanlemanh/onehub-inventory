// Row nap-tep-xoa-chu-goc (migration 093, decision 0116): every place an import keeps something of its file says here whether it may
// hold the words of a cell. The tables below take every key of the types the import is written with, so a key a later row adds does
// not compile until somebody answers for it. The keys that stay are then the very keys the migration keeps, no more and no less.
// What a real file leaves behind is measured on Postgres (tests/db/nap-tep-xoa-chu-goc.db.test.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { ImportRun } from "@/generated/ontology";
import type { ColumnMatch, Target } from "@/modules/imports";
import type { ColumnFacts } from "@/modules/imports/column-facts";
import type { Kept, StoredLearned } from "@/modules/imports/store";

/** `stays`: no words of a cell in it, and something still reads it. `goes`: the words of a cell, or nothing reads it afterwards. */
type Fate = "stays" | "goes";
type FateOf<T> = Record<keyof Required<T>, Fate>;

const KEPT: FateOf<Kept> = {
  row: "stays",
  header: "stays",
  why: "stays",
  raw: "goes",
  value: "goes",
};

const COLUMN: FateOf<ColumnMatch> = {
  index: "stays",
  header: "stays",
  target: "stays",
  mark: "stays",
  why: "stays",
  composed: "stays",
  facts: "stays",
  learnLabel: "goes",
  implies: "goes",
  candidates: "goes",
  problems: "goes",
  freeName: "goes",
  // Row nap-tep-cot-la-cho-bam-giu: what was asked of the person and what they pressed, read before the last batch only. A
  // column that waits may propose a list made of its cells.
  pressed: "goes",
  sign: "goes",
  proposed: "goes",
  nothingToAsk: "goes",
};

const FACTS: FateOf<ColumnFacts> = {
  priceUnit: "stays",
  priceAs: "stays",
  priceGuessed: "stays",
  priceDoubt: "stays",
  priceMedian: "stays",
  readOn: "stays",
  leftRows: "stays",
  textRows: "stays",
  splitAs: "stays",
  wholeRows: "stays",
  spellingOf: "goes",
  partKeys: "goes",
};

/** The field a column makes: its name is the header; its options are the values of its cells, and go empty. */
const NEW_FIELD: FateOf<Extract<Target, { newField: unknown }>["newField"]> = {
  name: "stays",
  kind: "stays",
  options: "goes",
};

/** What the import taught the company, which an undo has to find again (the contract, out of scope 1 and 2). */
const LEARNED: Record<keyof Required<StoredLearned>, "ids" | "codes" | "names"> = {
  templateId: "ids",
  replacedTemplateId: "ids",
  labelIds: "ids",
  fieldCodes: "ids",
  aliasIds: "ids",
  replacedAliasIds: "ids",
  unitCodeIds: "ids",
  left: "ids",
  pendingUnits: "codes",
  awaited: "codes",
  items: "names",
  places: "names",
  workAreas: "names",
};

/** The import itself: a column of the table that may hold words of the file, and what happens to it. */
const RUN: Record<keyof Required<ImportRun>, "none" | "cut" | "emptied" | "named out of scope"> = {
  id: "none",
  companyId: "none",
  importedBy: "none",
  listAgentUserId: "none",
  rowCount: "none",
  createdCount: "none",
  batchesDone: "none",
  status: "none",
  createdAt: "none",
  undoneAt: "none",
  undoneBy: "none",
  tableHash: "none",
  batchHashes: "none",
  fileValuesReadAt: "none",
  textDroppedAt: "none",
  kept: "cut",
  columns: "cut",
  contexts: "emptied",
  learned: "named out of scope",
  fileName: "named out of scope",
  sheetName: "named out of scope",
  signature: "named out of scope",
};

const SQL = readFileSync(
  join(process.cwd(), "db/migrations/093_bo_chu_goc_cua_lan_nap.sql"),
  "utf8",
).replace(/^\s*--.*$/gm, "");
const staying = (fate: Record<string, Fate>) =>
  Object.keys(fate)
    .filter((k) => fate[k] === "stays")
    .toSorted();
/** The keys the migration names between two places of its text. */
function keysBetween(from: string, to: string, key: RegExp): string[] {
  const at = SQL.indexOf(from);
  const end = SQL.indexOf(to, at + from.length);
  if (at < 0 || end < 0) throw new Error(`093 no longer says: ${at < 0 ? from : to}`);
  return [...SQL.slice(at + from.length, end).matchAll(key)].map((m) => m[1]!).toSorted();
}
const PAIR = /'(\w+)', (?:e ->|e #>|case|\(select|'\[\]')/g;

describe("nap-tep-xoa-chu-goc-cho-chu: where an import may hold the words of a cell", () => {
  it("of a kept cell the migration keeps the keys that stay", () => {
    expect(keysBetween("new.kept :=", "from jsonb_array_elements(new.kept)", PAIR)).toEqual(
      staying(KEPT),
    );
  });
  it("of a column, its facts and the field it makes, the same", () => {
    expect(
      keysBetween("new.columns :=", "from jsonb_array_elements(new.columns)", PAIR)
        // The field it makes is written inside its target, and has a table of its own below.
        .filter((k) => !(k in NEW_FIELD)),
    ).toEqual(staying(COLUMN));
    expect(keysBetween("where f.key in (", ")", /'(\w+)'/g)).toEqual(staying(FACTS));
    expect(keysBetween("jsonb_build_object('newField',", "else e -> 'target'", PAIR)).toEqual(
      Object.keys(NEW_FIELD).toSorted(),
    );
    expect(SQL).toContain("'options', '[]'::jsonb");
    expect(NEW_FIELD.options).toBe("goes");
  });
  it("what is cut or emptied is written by the migration, and nothing else of the import is", () => {
    const snake = (k: string) => k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
    // The mark is written in two places: as a person's own, and as the database's.
    const touched = [
      ...new Set([...SQL.matchAll(/^\s*new\.(\w+) :=/gm)].map((m) => m[1]!)),
    ].toSorted();
    const cut = Object.entries(RUN).flatMap(([k, v]) =>
      v === "cut" || v === "emptied" ? [k] : [],
    );
    expect(touched).toEqual(
      [...cut.map(snake), "file_values_read_at", "text_dropped_at"].toSorted(),
    );
    expect(SQL).toContain("new.contexts := '[]'::jsonb;");
    expect(RUN.contexts).toBe("emptied");
    expect(Object.keys(LEARNED).length).toBeGreaterThan(0);
  });
});
