// What the write of a file with split cells needs (row NT-C3, Task 5): where a row's note goes, when a row's note cannot
// be kept, the note of every row of the file at the last batch, and the key a cell's answer is kept under. Pure and safe
// in the browser: the preview, every batch and the last batch read the same rule.
import { groupKey, TEXT_VALUE_LIMIT } from "@/modules/company-config";

import { splitOf } from "./cell-value";
import { NOTE_HEADER } from "./known-words";
import type { ColumnMatch, LayerView } from "./mark";
import { valueKey } from "./mark";

/** How the note parts of one row are joined, in column order. */
export const NOTE_PARTS = ", ";
/** How a row's note follows what the file already wrote in the field the note goes to: the file's text comes first. */
export const AFTER_FILE_NOTE = " · ";

/**
 * Where a row's note goes: the company's own text field named as a sheet's note column is headed (compared by group
 * key), or the file's own note column, which the import turns into a field named exactly as the file wrote its header.
 * Nowhere when that name is held by a field of another kind.
 */
export type NoteHome =
  { kind: "field"; code: string } | { kind: "column"; column: number } | { kind: "none" };

export function noteHomeOf(layer: LayerView, columns: readonly ColumnMatch[]): NoteHome {
  const key = groupKey(NOTE_HEADER);
  const own = layer.fields.find((f) => groupKey(f.name) === key);
  if (own) return own.kind === "text" ? { kind: "field", code: own.code } : { kind: "none" };
  const column = columns.find(
    (c) => c.target && "newField" in c.target && groupKey(c.header) === key,
  );
  if (column?.target && "newField" in column.target)
    return column.target.newField.kind === "text"
      ? { kind: "column", column: column.index }
      : { kind: "none" };
  // NT-C3: no-column note field — waits on a labels PR. Until then the notes have no field: their cells stay whole.
  return { kind: "none" };
}

/** The column of the file whose cells the note follows: the one that goes to the note's field, if any. */
export function noteColumnOf(home: NoteHome, columns: readonly ColumnMatch[]): number | undefined {
  if (home.kind === "column") return home.column;
  if (home.kind !== "field") return undefined;
  return columns.find((c) => c.target && "custom" in c.target && c.target.custom === home.code)
    ?.index;
}

/** The field's value for a row: what the file wrote in the note's column, then the row's note. */
export const withFileNote = (original: string, note: string): string =>
  original.trim() === "" ? note : `${original.trim()}${AFTER_FILE_NOTE}${note}`;

/**
 * The note a row's note parts make, or why the cells that gave them stay whole: the field cannot hold it with what the
 * file wrote before it (`note-too-long`), or there is no field for it (`note-no-field`). No parts, no note.
 */
export function noteRule(
  parts: readonly string[],
  home: NoteHome,
  original: string,
): { note: string } | { whole: "note-too-long" | "note-no-field" } | null {
  if (parts.length === 0) return null;
  if (home.kind === "none") return { whole: "note-no-field" };
  const note = parts.join(NOTE_PARTS);
  return withFileNote(original, note).length > TEXT_VALUE_LIMIT
    ? { whole: "note-too-long" }
    : { note };
}

/** The text a cell of a column gives once its sale part is out: the read part when it splits, the cell otherwise. */
export function readTextOf(
  column: ColumnMatch,
  raw: string,
  row: number,
  ctx: { layer: LayerView; today: string },
): string {
  const split = column.target
    ? splitOf(column.target, raw, { ...ctx, facts: column.facts, row })
    : null;
  return (split?.split ? split.read : raw).trim();
}

/**
 * The key an answer to a cell is kept under: the text its column read when the cell splits, the cell itself otherwise
 * (Review Focus 1). `row` is the cell's row in the table the column's facts were pinned for.
 */
export function readKeyOf(
  column: ColumnMatch,
  raw: string,
  row: number,
  ctx: { layer: LayerView; today: string },
): string {
  const split = column.target
    ? splitOf(column.target, raw, { ...ctx, facts: column.facts, row })
    : null;
  return valueKey(column.index, split?.split ? split.read : raw);
}

/** The columns whose cells the last batch carries for the whole file: the new fields', and the columns that split. */
export const sentAtEnd = (columns: readonly ColumnMatch[]): number[] =>
  columns
    .filter((c) => c.target && ("newField" in c.target || c.facts?.splitAs !== undefined))
    .map((c) => c.index);

/**
 * The note of every row of the whole file (0-based rows), from the cells the last batch carries (`row:column` keys), by
 * the rule each batch read: the columns' facts are the whole file's, pinned when the import opened.
 */
/** The notes of the file by row, and the cells kept whole because their row's note has no home (`noteRule`). */
export interface FileNotes {
  readonly notes: Map<number, string>;
  /** `row:column` of every split cell read whole at the last batch, as `keepNoteWhole` reads it in the preview. */
  readonly whole: ReadonlySet<string>;
}

export function fileNoteRulesOf(
  columns: readonly ColumnMatch[],
  cells: Readonly<Record<string, string>>,
  ctx: { layer: LayerView; today: string },
): FileNotes {
  const home = noteHomeOf(ctx.layer, columns);
  const noteAt = noteColumnOf(home, columns);
  const byRow = new Map<number, Map<number, string>>();
  for (const [key, raw] of Object.entries(cells)) {
    const [row, col] = key.split(":").map(Number);
    const one = byRow.get(row!) ?? new Map<number, string>();
    byRow.set(row!, one.set(col!, raw));
  }
  const notes = new Map<number, string>();
  const whole = new Set<string>();
  for (const [row, one] of byRow) {
    const given = columns.flatMap((c) => {
      const raw = one.get(c.index);
      if (raw === undefined || !c.target || !c.facts?.splitAs) return [];
      const split = splitOf(c.target, raw, { ...ctx, facts: c.facts, row });
      return split?.split && split.note.length > 0 ? [{ at: c.index, note: split.note }] : [];
    });
    const column = columns.find((c) => c.index === noteAt);
    const original = column ? readTextOf(column, one.get(column.index) ?? "", row, ctx) : "";
    const rule = noteRule(
      given.flatMap((g) => g.note),
      home,
      original,
    );
    if (rule && "note" in rule) notes.set(row, rule.note);
    else if (rule) for (const g of given) whole.add(`${row}:${g.at}`);
  }
  return { notes, whole };
}

export function fileNotesOf(
  columns: readonly ColumnMatch[],
  cells: Readonly<Record<string, string>>,
  ctx: { layer: LayerView; today: string },
): Map<number, string> {
  return fileNoteRulesOf(columns, cells, ctx).notes;
}
