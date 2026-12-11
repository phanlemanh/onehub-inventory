"use client";
// The block «Đọc từ tệp» of the import screen's first step (row NT-A, nap-tep-doc-dung-hinh-dang): which sheet the
// machine reads, which sheets share its header, and which row is the header — each shown with what the machine chose,
// each changed with one press. The rules are shape.ts; this only shows them.
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent } from "@/components/ui/item";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ROW_LIMIT } from "../read-file";
import {
  HEADER_SEARCH_ROWS,
  sameHeaderOf,
  sheetsInfo,
  valuedRows,
  type BookSheet,
  type Shape,
} from "../shape";
import { IMPORT_COPY as C } from "./copy";

/** How many cells of a row the quick preview shows before it says how many more there are. */
const PREVIEW_CELLS = 8;

/** Hỏi-2 at the scope gate: a row of sheet buttons (A) or one select (B). The owner's answer keeps one. */
export type SheetPicker = "buttons" | "select";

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
  const pick = (i: number) => onShape({ sheet: i, headerRow: info[i]!.headerRow, merged: [] });
  const preview = valuedRows(sheet.rows).slice(0, HEADER_SEARCH_ROWS);
  return (
    <section
      data-slot="doc-tu-tep"
      aria-labelledby="doc-tu-tep-title"
      className="flex flex-col gap-3"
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
                  title={s.overLimit ? C.sheetOverWhy : undefined}
                  onClick={() => pick(i)}
                >
                  {s.overLimit
                    ? C.sheetOver(s.name ?? "")
                    : C.sheetButton(s.name ?? "", s.rowCount)}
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
                    {s.overLimit
                      ? C.sheetOver(s.name ?? "")
                      : C.sheetButton(s.name ?? "", s.rowCount)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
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
        role="list"
        aria-label={C.previewLabel}
        className="flex flex-col divide-y rounded-xl border text-sm"
        data-slot="xem-nhanh"
      >
        {preview.map((r) => {
          const header = r === shape.headerRow;
          const above = r < shape.headerRow;
          // The cells with words, in order: the first ones shown, the rest counted.
          const words = sheet.rows[r]!.map((c) => c.trim()).filter(Boolean);
          const cells = words.slice(0, PREVIEW_CELLS);
          const more = words.length - cells.length;
          return (
            <Item
              key={r}
              role="listitem"
              size="xs"
              variant={header ? "muted" : "default"}
              data-dong={r + 1}
              data-tieu-de={header || undefined}
              data-tren={above || undefined}
            >
              <ItemContent>
                <div
                  className={`flex min-w-0 items-center gap-3 ${above ? "text-muted-foreground" : ""}`}
                >
                  <span className="w-8 shrink-0 tabular-nums text-muted-foreground">{r + 1}</span>
                  <span className={`w-0 min-w-0 flex-1 truncate ${header ? "font-medium" : ""}`}>
                    {cells.join(" · ")}
                    {more > 0 ? ` ${C.moreCells(more)}` : ""}
                  </span>
                </div>
              </ItemContent>
              <ItemActions>
                {header ? (
                  <Badge variant="primary-light">{C.headerBadge}</Badge>
                ) : (
                  <Button
                    variant="ghost"
                    size="xs"
                    aria-label={C.pickHeader(r + 1)}
                    onClick={() => onShape({ sheet: shape.sheet, headerRow: r, merged: [] })}
                  >
                    {C.pickHeaderShort}
                  </Button>
                )}
              </ItemActions>
            </Item>
          );
        })}
      </div>
    </section>
  );
}
