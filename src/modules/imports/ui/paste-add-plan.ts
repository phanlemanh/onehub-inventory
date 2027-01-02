// A block pasted into the inventory's add row (row 12b, them-can-tren-luoi; AC-5, AC-6, AC-11d): the pure plan of the
// paste-add preview. The block is split as the grid splits a paste, each pasted column takes the target of the grid column
// it was pasted under (Hỏi-5: never a fixed position), and the rows go through the import's own preview, apply and undo,
// so a pasted row is read by exactly the rules of a file import (Hỏi-6). Browser-safe: no server import.
import { parseDataGridClipboardText } from "@/components/reui/data-grid/data-grid-cell-selection";

import { type Choices, type ColumnChoice } from "../mark";
import { ROW_LIMIT } from "../read-file";
import type { MarkedTable } from "../table";
import { isOwnerHeader, type StandardTarget, type Target } from "../targets";

/** A grid column as it shows, from the unit code column on; `custom` names the company's own field it shows. */
export interface PasteColumn {
  field: string;
  header: string;
  custom?: string;
}

/** The grid columns a pasted cell writes (Hỏi-5); every other grid column is dropped and named in the preview. */
const WRITTEN: Readonly<Record<string, StandardTarget>> = {
  "Listing.unitNumber": "unitCode",
  "Listing.standardStatus": "Listing.standardStatus",
  "Listing.listPrice": "Listing.listPrice",
};

/** At most this many of the texts pasted into a dropped column are shown beside its header. */
const SAMPLE_LIMIT = 3;

const blankRow = (row: readonly string[]) => row.every((cell) => cell.trim() === "");

/** A block without the blank rows at its end (a sheet's copy ends with a line break), for a block already split. */
export function withoutBlankEnd<T extends readonly string[]>(rows: readonly T[]): T[] {
  let end = rows.length;
  while (end > 0 && blankRow(rows[end - 1]!)) end -= 1;
  return rows.slice(0, end);
}

/** The rows of a pasted text, split as the grid splits a paste; blank lines at the end of the copy are not rows. */
export function pasteBlockOf(text: string): string[][] {
  return withoutBlankEnd(parseDataGridClipboardText(text));
}

/** A paste that is a block (a tab or a line break, even one row) opens the preview; a single code fills the input. */
export function isBlock(text: string): boolean {
  return /[\t\r\n]/.test(text);
}

const targetOf = (column: PasteColumn): Target => {
  // A company field that names the owner, left by an import from before the header rule was tightened: the server lets
  // such a column only be dropped, and this dialog has no step to answer that, so it is dropped and named here.
  if (column.custom && isOwnerHeader(column.header)) return { skip: true };
  if (column.custom) return { custom: column.custom };
  const standard = WRITTEN[column.field];
  return standard ? { standard } : { skip: true };
};

/** The table the import reads from a pasted block, its column choices and the rows past the limit. */
export interface PastePlan {
  headers: string[];
  rows: string[][];
  choices: Choices;
  over: number;
}

/** A pasted column the import drops: where it sits, its header, and a few of the texts pasted into it. */
export interface SkippedColumn {
  index: number;
  header: string;
  samples: string[];
}

/**
 * The columns the import drops, read from the columns the server answered (AC-6): the preview names what will not be
 * written from the same answer the apply writes by, never from what the browser planned to send.
 */
export function skippedColumns(
  plan: Pick<PastePlan, "headers" | "rows">,
  columns: MarkedTable["columns"],
): SkippedColumn[] {
  return columns.flatMap((column) =>
    column.target && "skip" in column.target
      ? [
          {
            index: column.index,
            header: plan.headers[column.index] ?? column.header,
            samples: [
              ...new Set(
                plan.rows
                  .map((row) => (row[column.index] ?? "").trim())
                  .filter((text) => text !== ""),
              ),
            ].slice(0, SAMPLE_LIMIT),
          },
        ]
      : [],
  );
}

/**
 * A pasted block as an import table: one column per grid column it was pasted under, each one's target pinned (no
 * header is learned as the company's word: the headers are the grid's own), cut at the import's row limit with the rows
 * past it counted.
 */
export function pasteTable(
  columns: readonly PasteColumn[],
  block: readonly (readonly string[])[],
): PastePlan {
  const rows = block.slice(0, ROW_LIMIT).map((row) => columns.map((_, i) => row[i] ?? ""));
  const targets = columns.map(targetOf);
  const choices: Choices = {
    columns: Object.fromEntries(
      targets.map((target, i): [number, ColumnChoice] => [i, { target, learnLabel: false }]),
    ),
    values: {},
    units: {},
    pasted: true,
  };
  return {
    headers: columns.map((c) => c.header),
    rows,
    choices,
    over: Math.max(0, block.length - ROW_LIMIT),
  };
}

/** What the preview says of one pasted row: added, added on a new pending unit, or blocked with the cell's reason. */
export type PasteVerdict = { kind: "add" } | { kind: "pending" } | { kind: "blocked"; why: string };

const unitColumn = (columns: MarkedTable["columns"]) =>
  columns.findIndex((c) => c.target && "standard" in c.target && c.target.standard === "unitCode");

/**
 * Each row of the server's preview as the paste-add preview counts it. A code the catalog lacks makes a pending unit as
 * a file import does (Hỏi-6); any other cell that asks a person, or blocks, blocks the row here, because the paste has
 * no question step: the apply leaves it out (applyChoices) rather than keeping its text as written.
 */
export function pasteVerdicts(
  marked: Pick<MarkedTable, "columns" | "cells" | "rows">,
): PasteVerdict[] {
  const unitAt = unitColumn(marked.columns);
  return marked.rows.map((row, r) => {
    const cells = marked.cells[r] ?? [];
    const order = [
      ...(unitAt >= 0 ? [unitAt] : []),
      ...cells.map((_, j) => j).filter((j) => j !== unitAt),
    ];
    const stop = order
      .map((j) => ({ j, cell: cells[j]! }))
      .find(
        ({ j, cell }) =>
          cell.mark === "block" ||
          (cell.mark === "ask" && !(j === unitAt && cell.why === "not-in-catalog")),
      );
    if (row.fate === "create" && !stop)
      return row.unit && "newPending" in row.unit ? { kind: "pending" } : { kind: "add" };
    return {
      kind: "blocked",
      why: stop?.cell.why ?? (row.fate === "listed" ? "already-listed" : row.fate),
    };
  });
}

/** The choices the apply sends: the preview's own, with every blocked row left out. */
export function applyChoices(choices: Choices, verdicts: readonly PasteVerdict[]): Choices {
  return {
    ...choices,
    skipRows: verdicts.flatMap((v, i) => (v.kind === "blocked" ? [i] : [])),
  };
}
