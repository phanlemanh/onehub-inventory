// Row NT-S: the questions of the status column a person answers once for a whole group of rows — why the withdrawn rows
// of one spelling are withdrawn, and which status the rows take when the file names one an import cannot set. markTable
// still asks one question for each row (Q11 of row NT-C3), because a batch reads the answers of its own rows only; this
// groups them for the screen, and the count of the acceptance record reads the same groups. Pure and safe in the browser.
import { fold, groupKey, label } from "@/modules/company-config";

import { importableStatus } from "./cell-value";
import { cellKey, valueKey, type CellChoice, type Choices, type WithdrawnReason } from "./mark";
import { statusColumnOf, type MarkedTable, type ValueOption } from "./table";
import { VALUE_CONCEPTS } from "./targets";

/** One question of the status column, for every row it covers. */
export interface StatusGroup {
  /** reason: withdrawn rows with no reason · unreachable: rows whose status an import cannot set */
  kind: "reason" | "unreachable";
  column: number;
  /** The first spelling of the group, as the file wrote it, then the others. */
  spelling: string;
  spellings: string[];
  /** The rows (0-based) the answer goes to. */
  rows: number[];
  /** Where the answer goes: `choices.cells` for a reason, one key a row; `choices.values` else, one key a spelling. */
  keys: string[];
  /** What every row of the group already answers, null when they differ or nobody answered. */
  chosen: CellChoice | null;
}

const optionsOf = (concepts: (typeof VALUE_CONCEPTS)[keyof typeof VALUE_CONCEPTS]): ValueOption[] =>
  Object.entries(concepts ?? {}).map(([value, concept]) => ({ value, label: label(concept) }));

const STATUSES = optionsOf(VALUE_CONCEPTS["Listing.standardStatus"]);
/** The statuses an import may set, for the buttons. */
export const STATUS_OPTIONS: readonly ValueOption[] = STATUSES.filter((o) =>
  importableStatus(o.value),
);
/** The reasons of a withdrawal, for the buttons. */
export const REASON_OPTIONS = optionsOf(
  VALUE_CONCEPTS["Listing.withdrawnReason"],
) as readonly (ValueOption & { value: WithdrawnReason })[];

/** The status a text names in the product's words, or null. */
const statusNamed = (text: string): string | null =>
  STATUSES.find((o) => groupKey(o.label) === groupKey(text))?.value ?? null;

/** An answer with its status as a value: a person may have typed its name in the box of one row. */
const asValue = (answer: CellChoice | undefined): CellChoice | null =>
  !answer || answer.value === null
    ? null
    : { ...answer, value: statusNamed(answer.value) ?? answer.value };

/** Why the status cell of a row the import leaves out asks nothing. */
const LEFT_OUT = new Set(["row-skipped", "already-listed", "formula-error", "context-row"]);

const sameAnswer = (a: CellChoice | null, b: CellChoice | null): boolean =>
  a !== null && b !== null && a.value === b.value && a.reason === b.reason;

/** The text the status column read in one row: the part a split cell read, else the whole cell. */
export function statusTextOf(
  marked: Pick<MarkedTable, "cells">,
  rows: readonly (readonly string[])[],
  row: number,
  column: number,
): string {
  return (marked.cells[row]?.[column]?.split?.read ?? rows[row]?.[column] ?? "").trim();
}

/** The groups of the status column, in the order the file first writes each; none when the file has no such column. */
export function statusGroupsOf(
  marked: Pick<MarkedTable, "columns" | "cells" | "rows">,
  rows: readonly (readonly string[])[],
  choices: Choices,
): StatusGroup[] {
  const column = statusColumnOf(marked);
  if (column < 0) return [];
  const targetAt = (standard: string) =>
    marked.columns.findIndex(
      (c) => !!c.target && "standard" in c.target && c.target.standard === standard,
    );
  const reasonAt = targetAt("Listing.withdrawnReason");
  const unitAt = targetAt("unitCode");
  const groups = new Map<string, StatusGroup>();
  const add = (
    kind: StatusGroup["kind"],
    id: string,
    row: number,
    text: string,
    key: string,
    answer: CellChoice | null,
  ) => {
    const at = `${kind}|${id}`;
    const g = groups.get(at);
    if (!g) {
      groups.set(at, {
        kind,
        column,
        spelling: text,
        spellings: [text],
        rows: [row],
        keys: [key],
        chosen: answer,
      });
      return;
    }
    g.rows.push(row);
    if (!g.keys.includes(key)) g.keys.push(key);
    if (!g.spellings.some((s) => fold(s) === fold(text))) g.spellings.push(text);
    if (!sameAnswer(g.chosen, answer)) g.chosen = null;
  };
  marked.cells.forEach((cells, r) => {
    const cell = cells[column]!;
    if (cell.mark === "block" || LEFT_OUT.has(cell.why)) return;
    // A row the import leaves out, for its repeated code or on purpose, asks nothing (questionsOf).
    if (cells[unitAt]?.why === "duplicate-unit") return;
    const text = statusTextOf(marked, rows, r, column);
    const named = statusNamed(text) ?? cell.names ?? null;
    if (named !== null && !importableStatus(named)) {
      const key = valueKey(column, text);
      const answer = choices.values[key];
      add("unreachable", named, r, text, key, asValue(answer && { value: answer.value }));
    }
    const asks = cell.why === "status-needs";
    const key = cellKey(r, column);
    const answer = asValue(choices.cells?.[key]);
    if (!asks && (cell.why !== "chosen" || answer === null)) return;
    // The reason column gives its reason or asks for its own word, and a proposal the person took gives one too (AC-7).
    const inFile = cells[reasonAt];
    if (inFile && (inFile.mark === "ask" || inFile.value !== null)) return;
    if (marked.rows[r]!.statusTaken && answer?.reason === undefined) return;
    add("reason", groupKey(text), r, text, key, answer);
  });
  return [...groups.values()];
}
