// The one door the words of a file's cells leave the file by (row nap-tep-cot-la-cho-bam-giu, step 1): whatever the
// import writes of a cell — on its own record, or in a custom field of a listing — goes through `cellOut`, so a rule on
// what may be written is one change here. The store writes no cell's words any other way; the units, the standard fields
// and the choices of a new field are not words kept as typed, and have their own rules.
import type { CellMark } from "./cell-value";

export interface CellOut {
  /**
   * kept: the import's own record (import_runs.kept), for every cell keptCellsOf names: a column without a target, a row
   * of words, a row that makes no listing and a formula's error among them · field: a custom field of a listing ·
   * note: the parts of a row's split cells, written after the company's note.
   */
  place: "kept" | "field" | "note";
  /** The row in the whole file, from 0. */
  row: number;
  /** The column's header as the file writes it; the note of a row has none. */
  header?: string;
  /** The cell as the file writes it; for a note, the note itself. */
  raw: string;
  /** What was read of the cell, and is written. */
  value: CellMark["value"];
}

/** What is written of a cell; null writes nothing of it. */
export const cellOut = (cell: CellOut): CellOut | null => cell;
