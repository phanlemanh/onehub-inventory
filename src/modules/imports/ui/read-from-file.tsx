"use client";
// The block «Đọc từ tệp» of the import screen's first step (row NT-A, nap-tep-doc-dung-hinh-dang): which sheet the
// machine reads, which sheets share its header, and which row is the header — each shown with what the machine chose,
// each changed with one press. The rules are shape.ts; this only shows them. Row NT-P (nap-tep-chon-tep-ro) draws the
// quick preview as a table with straight columns (CF2) and says, under it, what a spreadsheet's error cell and a broken
// header cell are and what the machine does with them (CF3).
import { useMemo } from "react";
import { useTable, type ColumnDef } from "@tanstack/react-table";

import { TruncatedText } from "@/components/candidate/truncated-text";
import { Badge } from "@/components/reui/badge";
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridFeatures,
} from "@/components/reui/data-grid/data-grid";
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area";
import { DataGridTable } from "@/components/reui/data-grid/data-grid-table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { FORMULA_ERRORS, isFormulaError } from "../cell-readers";
import { isBrokenHeader } from "../guess";
import { ROW_LIMIT } from "../read-file";
import {
  borrowHeaders,
  HEADER_SEARCH_ROWS,
  headerRowOf,
  headersAt,
  sameHeaderOf,
  sheetsInfo,
  tableOfShape,
  valuedRows,
  type BookSheet,
  type Shape,
  type SheetInfo,
} from "../shape";
import { IMPORT_COPY as C } from "./copy";
import { FILE_WORDS as W } from "./file-words";

/** Hỏi-2 at the scope gate: a row of sheet buttons (A) or one select (B). The owner's answer keeps one. */
export type SheetPicker = "buttons" | "select";

type FormulaError = (typeof FORMULA_ERRORS)[number];

/** «A», «B» … «Z», «AA»: the letter a spreadsheet gives a column. */
export function columnLetter(i: number): string {
  let n = i + 1;
  let out = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    out = String.fromCharCode(65 + m) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

/** A header cell that names no column of a column that has values: where it is and what the next step calls it. */
export interface BrokenHeaderNote {
  /** The column's place in the sheet. */
  column: number;
  written: string;
  /** The name the column shows on the column step: borrowed from a sheet of the same shape, or «Cột N». */
  shownAs: string;
  borrowedFrom: string | null;
}

export interface StepOneNotes {
  /** Each spreadsheet error found in the rows read (the chosen sheet under its header, and the merged sheets), counted. */
  errors: { error: FormulaError; count: number }[];
  brokenHeaders: BrokenHeaderNote[];
}

/**
 * What the first step says under the preview (row NT-P, CF3). The error cells are counted on every data row the import
 * will read, by the rule the preview step uses (isFormulaError). A broken header is told with the very name the column
 * step shows: the table tableOfShape builds keeps a column with a name or a value, and the column step calls a column
 * with no name «Cột <its place in that table>».
 */
export function stepOneNotes(book: readonly BookSheet[], shape: Shape): StepOneNotes {
  const table = tableOfShape(book, shape);
  const counts = new Map<FormulaError, number>();
  for (const row of table.rows) {
    for (const cell of row) {
      if (!isFormulaError(cell)) continue;
      const e = cell.trim().toUpperCase() as FormulaError;
      counts.set(e, (counts.get(e) ?? 0) + 1);
    }
  }
  const errors = FORMULA_ERRORS.filter((e) => counts.has(e)).map((e) => ({
    error: e,
    count: counts.get(e)!,
  }));
  // The sheet columns the table kept, in order — the rule of tableOfShape: a name (its own or one borrowed from a sheet
  // of the same shape) or a value somewhere below.
  const sheet = book[shape.sheet]!;
  const own = headersAt(sheet, shape.headerRow);
  const names = borrowHeaders(book, shape).headers;
  const order = [shape.sheet, ...shape.merged].sort((a, b) => a - b);
  const rows: (readonly string[])[] = [];
  for (const i of order) {
    const s = book[i]!;
    const h = i === shape.sheet ? shape.headerRow : headerRowOf(s.rows, s.merges);
    for (const r of s.rows.slice(h + 1)) rows.push(r);
  }
  let width = names.length;
  for (const r of rows) if (r.length > width) width = r.length;
  const keep: number[] = [];
  for (let i = 0; i < width; i += 1) {
    const named = (names[i] ?? "").trim() !== "";
    if (named || rows.some((r) => (r[i] ?? "").trim() !== "")) keep.push(i);
  }
  const brokenHeaders: BrokenHeaderNote[] = [];
  keep.forEach((column, index) => {
    const written = (own[column] ?? "").trim();
    if (!isBrokenHeader(written)) return;
    if (!rows.some((r) => (r[column] ?? "").trim() !== "")) return;
    const lent = table.borrowed.find((b) => b.index === index);
    const name = table.headers[index] ?? "";
    brokenHeaders.push({
      column,
      written,
      shownAs: lent ? name : name || `Cột ${index + 1}`,
      borrowedFrom: lent ? lent.sheet : null,
    });
  });
  return { errors, brokenHeaders };
}

interface PreviewRow {
  /** The row's place in the sheet. */
  r: number;
  cells: readonly string[];
}

/** The button of a sheet: its name and its rows, or the count they are past (row NT-I). */
const sheetWords = (s: SheetInfo) =>
  s.exact ? C.sheetButton(s.name ?? "", s.rowCount) : C.sheetOver(s.name ?? "", s.rowCount);

const LONG_WHY_ID = "trang-qua-dai-ly-do";
const ROW_ID = "dong";
const ACTION_ID = "tieu-de";

export function ReadFromFile({
  book,
  shape,
  onShape,
  picker = "buttons",
}: {
  book: readonly BookSheet[];
  shape: Shape;
  onShape: (next: Shape) => void;
  picker?: SheetPicker;
}) {
  // The chosen sheet counts from the header row in force, so its button and the merge sum match what is read.
  const info = sheetsInfo(book, ROW_LIMIT, shape);
  const sheet = book[shape.sheet]!;
  const same = sameHeaderOf(book, shape, ROW_LIMIT);
  const mergedRows = [shape.sheet, ...same].reduce((n, i) => n + info[i]!.rowCount, 0);
  // A merge that would pass the limit is not offered: the import could not read it.
  const canMerge = same.length > 0 && mergedRows <= ROW_LIMIT;
  const merged = shape.merged.length > 0;
  const named = book.filter((s) => s.name !== null).length;
  // Row NT-I: the sheets that cannot be chosen, named in one line under the list. The open one is not among them: when
  // its header row makes it too long, the wizard's own alert says so.
  const cannotPick = (i: number) => info[i]!.overLimit && i !== shape.sheet;
  const longNames = info.flatMap((s, i) => (cannotPick(i) ? [s.name ?? ""] : []));
  const pick = (i: number) => onShape({ sheet: i, headerRow: info[i]!.headerRow, merged: [] });
  const notes = useMemo(() => stepOneNotes(book, shape), [book, shape]);

  const data = useMemo<PreviewRow[]>(
    () =>
      valuedRows(sheet.rows)
        .slice(0, HEADER_SEARCH_ROWS)
        .map((r) => ({ r, cells: sheet.rows[r]! })),
    [sheet],
  );
  const width = data.reduce((w, row) => Math.max(w, row.cells.length), 0);

  const columnDefs = useMemo<ColumnDef<DataGridFeatures, PreviewRow>[]>(() => {
    const broken = new Set(notes.brokenHeaders.map((b) => b.column));
    const cellColumns: ColumnDef<DataGridFeatures, PreviewRow>[] = Array.from(
      { length: width },
      (_, c) => ({
        id: columnLetter(c),
        header: columnLetter(c),
        size: 144,
        cell: ({ row }) => {
          const { r, cells } = row.original;
          const raw = (cells[c] ?? "").trim();
          const header = r === shape.headerRow;
          if (header && broken.has(c)) {
            return (
              <span data-cot={columnLetter(c)} data-tieu-de-hong className="flex">
                <Badge variant="warning-light">{raw === "" ? W.emptyHeader : raw}</Badge>
              </span>
            );
          }
          if (r > shape.headerRow && isFormulaError(raw)) {
            return (
              <span data-cot={columnLetter(c)} data-o-loi className="flex">
                <Badge variant="warning-light">{raw}</Badge>
              </span>
            );
          }
          const above = r < shape.headerRow;
          return (
            <span
              data-cot={columnLetter(c)}
              className={`block min-w-0 ${header ? "font-medium" : ""} ${above ? "text-muted-foreground" : ""}`}
            >
              <TruncatedText text={raw} hint="cut" />
            </span>
          );
        },
      }),
    );
    return [
      {
        id: ROW_ID,
        header: W.rowHead,
        size: 64,
        // The row's marks ride on its number: the sheet row, the header row in force, and the rows above it.
        cell: ({ row }) => (
          <span
            data-dong={row.original.r + 1}
            data-tieu-de={row.original.r === shape.headerRow || undefined}
            data-tren={row.original.r < shape.headerRow || undefined}
            className="tabular-nums text-muted-foreground"
          >
            {row.original.r + 1}
          </span>
        ),
      },
      ...cellColumns,
      {
        id: ACTION_ID,
        header: W.actionHead,
        size: 160,
        // One height for the badge and the button (CI-b, owner 2026-12-22): the badge is 20 px, the xs button 24 px, so
        // without this box every button row stood 4 px taller than the header row and the preview lost one line a row.
        cell: ({ row }) => (
          <span className="flex h-6 items-center">
            {row.original.r === shape.headerRow ? (
              <Badge variant="primary-light">{C.headerBadge}</Badge>
            ) : (
              <Button
                variant="ghost"
                size="xs"
                aria-label={C.pickHeader(row.original.r + 1)}
                onClick={() =>
                  onShape({ sheet: shape.sheet, headerRow: row.original.r, merged: [] })
                }
              >
                {C.pickHeaderShort}
              </Button>
            )}
          </span>
        ),
      },
    ];
  }, [width, shape, onShape, notes]);

  const table = useTable({
    features: dataGridFeatures,
    data,
    columns: columnDefs,
    getRowId: (row: PreviewRow) => String(row.r),
    state: { columnPinning: { start: [ROW_ID], end: [ACTION_ID] } },
    initialState: { pagination: { pageIndex: 0, pageSize: HEADER_SEARCH_ROWS } },
  });

  return (
    <section
      data-slot="doc-tu-tep"
      aria-labelledby="doc-tu-tep-title"
      className="flex min-w-0 flex-col gap-3"
    >
      <h3 id="doc-tu-tep-title" className="text-sm font-medium">
        {C.readFrom}
      </h3>
      {named > 1 ? (
        picker === "buttons" ? (
          <div
            role="group"
            aria-label={C.sheetsLabel}
            className="flex flex-wrap gap-2"
            data-slot="trang"
          >
            {info.map((s, i) => {
              const on = i === shape.sheet || shape.merged.includes(i);
              return (
                <Button
                  key={`${s.name}-${i}`}
                  variant={on ? "secondary" : "outline"}
                  size="sm"
                  aria-pressed={on}
                  disabled={s.overLimit}
                  aria-describedby={cannotPick(i) ? LONG_WHY_ID : undefined}
                  onClick={() => pick(i)}
                >
                  {sheetWords(s)}
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2" data-slot="trang">
            <span className="text-sm text-muted-foreground">{C.sheetsLabel}</span>
            <Select value={String(shape.sheet)} onValueChange={(v) => pick(Number(v))}>
              <SelectTrigger size="sm" aria-label={C.sheetsLabel}>
                <SelectValue>
                  {(v: string) =>
                    C.sheetButton(book[Number(v)]?.name ?? "", info[Number(v)]?.rowCount ?? 0)
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {info.map((s, i) => (
                  <SelectItem key={`${s.name}-${i}`} value={String(i)} disabled={s.overLimit}>
                    {sheetWords(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
      ) : null}
      {named > 1 && longNames.length > 0 ? (
        // Plain text, not a tooltip: a disabled button takes neither the mouse nor the keyboard.
        <p id={LONG_WHY_ID} data-state="trang-qua-tran" className="text-sm text-muted-foreground">
          {C.longWhy(longNames)}
        </p>
      ) : null}
      {canMerge || merged ? (
        <div className="flex flex-wrap items-center gap-3 text-sm" data-state="goi-y-gop">
          <span>{C.sameHeader(same.map((i) => book[i]!.name ?? ""))}</span>
          {merged ? (
            <Button variant="outline" size="sm" onClick={() => onShape({ ...shape, merged: [] })}>
              {C.unmerge}
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => onShape({ ...shape, merged: same })}>
              {C.merge(same.length + 1, mergedRows)}
            </Button>
          )}
        </div>
      ) : null}
      <p className="text-sm text-muted-foreground">{C.headerHint}</p>
      <div
        data-slot="xem-nhanh"
        aria-label={C.previewLabel}
        role="region"
        // Its own content never sets its width: a sheet of 28 columns scrolls inside the frame instead of pushing the
        // page wider than the window beside the sidebar (E3, 1512 px at 1440 before this line).
        className="min-w-0 overflow-hidden rounded-xl border contain-inline-size"
      >
        <DataGrid
          table={table}
          recordCount={data.length}
          tableLayout={{
            dense: true,
            cellBorder: true,
            // Every column keeps its own width while the table scrolls sideways, so the columns stay straight (Hỏi-3: A).
            width: "fixed",
            columnsPinnable: true,
            headerBackground: true,
          }}
        >
          <DataGridContainer>
            <DataGridScrollArea orientation="horizontal">
              <DataGridTable />
            </DataGridScrollArea>
          </DataGridContainer>
        </DataGrid>
      </div>
      {notes.errors.length > 0 || notes.brokenHeaders.length > 0 ? (
        <div
          role="note"
          aria-label={W.notesLabel}
          data-slot="ghi-chu-tep"
          className="flex flex-col gap-1 text-sm"
        >
          {notes.brokenHeaders.map((b) => (
            <p key={`h-${b.column}`} data-ghi-chu="tieu-de-hong">
              {b.borrowedFrom
                ? W.borrowedHeader(columnLetter(b.column), b.written, b.shownAs, b.borrowedFrom)
                : W.brokenHeader(columnLetter(b.column), b.written, b.shownAs)}
            </p>
          ))}
          {notes.errors.map((e) => (
            <p key={e.error} data-ghi-chu="o-loi">
              {W.errorLine(e.error, e.count)}
            </p>
          ))}
          {notes.errors.length > 0 ? (
            <p className="text-muted-foreground">
              {W.errorsWhy(notes.errors.some((e) => e.error === "#ERROR!"))}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
