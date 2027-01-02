// What the machine supplies for a field the file leaves out (row NT-D, BS1–BS3): the project, the phân khu, the kind of unit
// and the number of stories, and nothing else. An empty cell takes the context and can be cleared; a cell the company
// wrote stays and is only asked about; stories are read from the finish column and wait for a yes. One rule for the
// preview's count and the write. Pure and safe in the browser.
import { fold, groupKey } from "@/modules/company-config";
import type { ListingPropertySubType } from "@/generated/ontology";

import { isFormulaError } from "./cell-readers";
import type { CellMark } from "./cell-value";
import {
  contextAt,
  type ContextProject,
  type ContextSource,
  type ImportContext,
  type RowContext,
} from "./file-context";
import { wordsIn } from "./guess";
import { willCreate } from "./held-columns";
import type { Mark } from "./mark";
import type { MarkedTable } from "./table";

export type SuppliedField = "project" | "complex" | "kind" | "stories";
export interface SupplementAnswers {
  /** The fields a person left empty. */
  blank?: SuppliedField[];
  /** For each kind proposed over a spelling of the company's, by kindAnswerKey. */
  kinds?: Record<string, "keep" | "change">;
  stories?: "take" | "blank";
}

/**
 * The question an answer about a kind is given to: the kind proposed and the cell's word. The same word against another
 * kind — another group of rows, or the file after its own kind was changed — is another question.
 */
export const kindAnswerKey = (proposed: ListingPropertySubType, text: string): string =>
  `${proposed}|${groupKey(text)}`;

/** One line of the block «the file does not have it, the machine supplies it». */
export interface Fill {
  field: SuppliedField;
  /** The project's or the phân khu's name, the kind's value, or the number of stories. */
  value: string | number;
  cells: number;
  mark: Mark;
  source: ContextSource | "File";
  /** What the line asks: to change the company's word, or to take a number out of the file's words. */
  ask?: "change" | "take";
  /** The words of the file the question is about. */
  raw?: string;
}

/** A number of stories written right before the word: no range, no part of a number, no basement. */
const STORIES =
  /(?<![\d.,]|\d\s*[-–/]\s*|\d\s*(?:den|toi|hoac)\s+)(\d{1,2})\s*tang(?![\p{L}\d])(?!\s*(?:ham|lung|tret))/gu;

/** Words that fold onto «tầng» and are not it: a gift («tặng») and a rise («tăng»). */
const NOT_STORIES = /(?<!\p{L})(?:tặng|tăng)(?!\p{L})/gu;

/** The number of stories a text says, when it says one only. */
export function storiesIn(text: string): number | null {
  const words = fold(text.normalize("NFC").toLowerCase().replace(NOT_STORIES, "~"));
  const said = new Set([...words.matchAll(STORIES)].map((m) => Number(m[1])));
  const [only] = said;
  return said.size === 1 && only ? only : null;
}

/**
 * A header that asks when, not how far: its cells hold days. Read with its accents, or «Quy cách» would be a quarter
 * («quý») and «thang» a month; a word typed without them counts unless the next word makes it another one.
 */
const ASKS_WHEN =
  /(?<!\p{L})(?:ngày|ngay|thời gian|thoi gian|thời điểm|thoi diem|tháng|thang(?! (?:máy|may|bộ|bo))|quý|quí|quy(?! (?:cách|cach|chuẩn|chuan|định|dinh|trình|trinh|mô|mo|hoạch|hoach|ước|uoc))|năm|nam|hạn|han|lịch|lich|dự kiến|du kien)(?!\p{L})/u;
const asksWhen = (header: string): boolean =>
  ASKS_WHEN.test(
    header
      .normalize("NFC")
      .toLowerCase()
      .replace(/[\s_]+/g, " "),
  );
/** The column that says how far a house is finished: one that says so by name, before one about the handover. */
export function finishColumnOf(columns: MarkedTable["columns"]): number {
  const at = (named: string) =>
    columns.findIndex((c) => wordsIn(c.header).includes(named) && !asksWhen(c.header));
  const byName = at(" hoan thien ");
  return byName >= 0 ? byName : at(" ban giao ");
}
export const kindColumnOf = (columns: MarkedTable["columns"]): number =>
  columns.findIndex(
    (c) => !!c.target && "standard" in c.target && c.target.standard === "Unit.propertySubType",
  );

export interface RowCells {
  /** The cell of the file's column of kinds: its text and how it was read. */
  kind?: { text: string; cell: CellMark };
  /** The text of the finish column. */
  finish?: string;
}
/** The cells of one row the supplement reads; a column the file lacks is -1. */
export const rowCellsOf = (
  raw: readonly string[],
  cells: readonly CellMark[],
  kindAt: number,
  finishAt: number,
): RowCells => ({
  ...(kindAt >= 0 ? { kind: { text: raw[kindAt] ?? "", cell: cells[kindAt]! } } : {}),
  ...(finishAt >= 0 ? { finish: raw[finishAt] ?? "" } : {}),
});
export interface Supplied {
  project?: ContextProject;
  complex?: string;
  kind?: { value: ListingPropertySubType; source: "Supplemented" | "Typed" };
  stories?: { value: number; source: "File" };
}

/** How the company's own cell stands against the context: empty, the same or unread (nothing to say), or different. */
function kindAgainst(ctx: RowContext, own: RowCells["kind"]): "empty" | "differs" | null {
  if (!ctx.propertySubType) return null;
  if (!own || own.text.trim() === "") return "empty";
  if (isFormulaError(own.text) || own.cell.value === null) return null;
  return own.cell.value === ctx.propertySubType ? null : "differs";
}

/** The cell of a kind that differs from the context and nobody has answered for: it asks, and its own word stands. */
export function kindAsked(ctx: RowContext, own: RowCells, a: SupplementAnswers): CellMark | null {
  if (kindAgainst(ctx, own.kind) !== "differs") return null;
  const { text, cell } = own.kind!;
  if (a.kinds?.[kindAnswerKey(ctx.propertySubType!, text)] !== undefined) return null;
  return { mark: "ask", value: cell.value, why: "context-differs" };
}

/** What one row takes besides its own cells. */
export function supplementRow(ctx: RowContext, own: RowCells, a: SupplementAnswers): Supplied {
  const blank = new Set(a.blank);
  const project = blank.has("project") ? null : ctx.project;
  // A phân khu says nothing without its project.
  const complex = project && !blank.has("complex") ? ctx.complexName : null;
  const against = kindAgainst(ctx, own.kind);
  const changed =
    against === "differs" &&
    a.kinds?.[kindAnswerKey(ctx.propertySubType!, own.kind!.text)] === "change";
  const kind =
    against === "empty" && !blank.has("kind") ? "Supplemented" : changed ? "Typed" : null;
  const stories = a.stories === "take" ? storiesIn(own.finish ?? "") : null;
  return {
    ...(project ? { project } : {}),
    ...(complex ? { complex } : {}),
    ...(kind ? { kind: { value: ctx.propertySubType!, source: kind } } : {}),
    ...(stories !== null ? { stories: { value: stories, source: "File" } } : {}),
  };
}

type Line = Omit<Fill, "cells">;

/** The lines one row adds to, before they are counted. */
function linesOf(ctx: RowContext, own: RowCells, a: SupplementAnswers, waiting: boolean): Line[] {
  const takes = supplementRow(ctx, own, a);
  const out: Line[] = [];
  const mark = (taken: unknown): Mark => (taken ? "fixed" : "keep");
  // A unit of the catalog has its project there, and a cell of the row's own that names it is the file's word.
  if (waiting && ctx.project && ctx.projectSource !== "column")
    out.push({
      field: "project",
      value: ctx.project.name,
      mark: mark(takes.project),
      source: ctx.projectSource!,
    });
  if (waiting && ctx.project && ctx.complexName && ctx.complexSource !== "column")
    out.push({
      field: "complex",
      value: ctx.complexName,
      mark: mark(takes.complex),
      source: ctx.complexSource!,
    });
  const against = kindAgainst(ctx, own.kind);
  if (against) {
    const line = { field: "kind", value: ctx.propertySubType!, source: ctx.kindSource! } as const;
    if (against === "empty") {
      // The catalog has the kind of its own unit: nothing is supplied over it (AC-7).
      if (waiting) out.push({ ...line, mark: mark(takes.kind) });
    } else {
      const raw = own.kind!.text.trim();
      const answered = a.kinds?.[kindAnswerKey(ctx.propertySubType!, raw)] !== undefined;
      out.push({ ...line, mark: answered ? mark(takes.kind) : "ask", ask: "change", raw });
    }
  }
  const stories = storiesIn(own.finish ?? "");
  if (stories !== null)
    out.push({
      field: "stories",
      value: stories,
      mark: a.stories ? mark(takes.stories) : "ask",
      source: "File",
      ask: "take",
      raw: own.finish!.trim(),
    });
  return out;
}

const ORDER: readonly SuppliedField[] = ["project", "complex", "kind", "stories"];

/** The block's lines: one for each value of a field and each spelling asked about, over the rows the import creates. */
export function fillsOf(
  marked: Pick<MarkedTable, "columns" | "cells" | "rows">,
  rows: readonly (readonly string[])[],
  all: readonly ImportContext[],
  a: SupplementAnswers,
): Fill[] {
  const kindAt = kindColumnOf(marked.columns);
  const finishAt = finishColumnOf(marked.columns);
  const lines = new Map<string, Fill>();
  marked.rows.forEach((row, r) => {
    if (!willCreate(row)) return;
    const cells = rows[r]!;
    const own = rowCellsOf(cells, marked.cells[r]!, kindAt, finishAt);
    const waiting = !!row.unit && !("unitKey" in row.unit);
    for (const line of linesOf(contextAt(all, r, cells), own, a, waiting)) {
      // Stories are one line per number: the words around it differ from house to house.
      const spelling = line.ask === "change" ? groupKey(line.raw!) : "";
      const key = JSON.stringify([line.field, line.value, line.source, spelling]);
      const known = lines.get(key);
      lines.set(key, known ? { ...known, cells: known.cells + 1 } : { ...line, cells: 1 });
    }
  });
  return [...lines.values()].toSorted((x, y) => ORDER.indexOf(x.field) - ORDER.indexOf(y.field));
}
