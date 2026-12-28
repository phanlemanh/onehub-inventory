"use client";

// The paste previews of the row 12b prototype. A block pasted into the add row's code cell goes to the import preview
// of row 11 set in a dialog (design §5: «bước Xem trước của ImportScreen — ghép … đặt trong hộp»): the same marks and counts
// as the import screen (sẽ thêm, sẽ tạo căn chờ — Hỏi-6, bị chặn), each blocked row with its reason, one note per
// pasted column the write skips (Hỏi-5), the list agent picker for a team lead. A block that starts on
// existing rows and runs past the bottom keeps row 5's PastePreview, its overflow line now pointing at the add row.
import { useState } from "react";

import { FormDialog } from "@/components/candidate/form-dialog";
import { PastePreview } from "@/components/candidate/paste-preview";
import type { GridRow } from "@/components/candidate/data-region";
import { Badge } from "@/components/reui/badge";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { label } from "@/modules/company-config";

import { AGENTS, COPY, isListed, lookup, type CatalogUnit } from "./them-can-tren-luoi-data";

/** At most this many pasted rows in one go, as the import screen (design §4, Hỏi-6); written in batches of 200. */
const PASTE_LIMIT = 5000;

/** The price cell: a number, then tỷ or triệu. */
const PRICE = /^\d+([.,]\d+)?\s*(tỷ|triệu)?$/i;

/** Pasted columns land on the grid's columns from the code column on (design §Cách làm). */
const PASTED_FIELDS = [
  "Unit",
  "Building",
  "Subdivision",
  "StandardStatus",
  "ListPrice",
  "LivingArea",
] as const;

/** Columns whose words come from the catalog, not from the paste: the write skips them (Hỏi-5). */
const FROM_CATALOG = new Set([1, 2, 5]);

type Mark = "add" | "pending" | "block";

const MARK_VARIANT: Record<Mark, "success-light" | "primary-light" | "destructive-light"> = {
  add: "success-light",
  pending: "primary-light",
  block: "destructive-light",
};

const markWord = (mark: Mark): string =>
  mark === "add" ? COPY.willAdd : mark === "pending" ? COPY.willPend() : COPY.blocked;

export interface PastedLine {
  index: number;
  cells: readonly string[];
  mark: Mark;
  why?: string;
  /** The cell the reason is about, tinted like the import screen. */
  badCell?: number;
  unit?: CatalogUnit;
}

/** Reads a pasted block against the stand-in catalog and the grid's rows: what each line would become, and why not. */
/** The pending unit a code the catalog does not have becomes: its tower read from the code. */
function pendingUnit(code: string): CatalogUnit {
  return {
    upi: `cho-${code}`,
    code,
    building: code.split("-")[0] ?? code,
    subdivision: "",
    area: 0,
    bedrooms: 0,
  };
}

export function planPasteAdd(
  text: string,
  rows: readonly GridRow[],
): { lines: PastedLine[]; total: number } {
  const all = text
    .split(/\r?\n/)
    .map((line) => line.split("\t"))
    .filter((cells) => (cells[0] ?? "").trim() !== "");
  const seen = new Set<string>();
  const lines = all.slice(0, PASTE_LIMIT).map((cells, index): PastedLine => {
    const code = cells[0]!.trim();
    const base = { index, cells };
    const units = lookup(code).units;
    // Hỏi-6: a code the catalog does not have becomes a pending unit, as on the import screen.
    if (units.length === 0) return { ...base, mark: "pending", unit: pendingUnit(code) };
    if (units.length > 1)
      return { ...base, mark: "block", why: COPY.why.many(units.length), badCell: 0 };
    const unit = units[0]!;
    if (seen.has(unit.code)) return { ...base, mark: "block", why: COPY.why.repeated, badCell: 0 };
    seen.add(unit.code);
    if (isListed(unit.code, rows))
      return { ...base, mark: "block", why: COPY.why.listed(), badCell: 0 };
    const price = (cells[4] ?? "").trim();
    if (price && !PRICE.test(price))
      return { ...base, mark: "block", why: COPY.why.wrongPrice(), badCell: 4 };
    return { ...base, mark: "add", unit };
  });
  return { lines, total: all.length };
}

const cellClass = (line: PastedLine, i: number) =>
  [
    "w-32 shrink-0 truncate px-3 py-2",
    FROM_CATALOG.has(i) ? "text-muted-foreground" : "",
    line.badCell === i ? "bg-destructive/10" : "",
  ].join(" ");

function PastedTable({ lines }: { lines: readonly PastedLine[] }) {
  return (
    // Width 0, at least the full row: the rows scroll inside the list instead of widening the dialog (as row 11).
    <div role="list" className="w-0 min-w-full overflow-x-auto rounded-xl border text-sm">
      <div className="flex w-max min-w-full border-b text-muted-foreground">
        <span className="w-36 shrink-0 px-3 py-2" />
        {PASTED_FIELDS.map((f, i) => (
          <span
            key={f}
            title={FROM_CATALOG.has(i) ? COPY.fromCatalog() : undefined}
            className="w-32 shrink-0 truncate px-3 py-2"
          >
            {label(f)}
          </span>
        ))}
      </div>
      {lines.map((line) => (
        <div
          role="listitem"
          key={line.index}
          data-paste-mark={line.mark}
          className="flex w-max min-w-full flex-col border-b last:border-0"
        >
          <span className="flex">
            <span className="flex w-36 shrink-0 items-center px-3 py-2">
              <Badge variant={MARK_VARIANT[line.mark]}>{markWord(line.mark)}</Badge>
            </span>
            {PASTED_FIELDS.map((f, i) => (
              <span key={f} className={cellClass(line, i)}>
                {line.cells[i] ?? ""}
              </span>
            ))}
          </span>
          {line.why ? (
            <span className="px-3 pb-2 ps-36 text-muted-foreground">{line.why}</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function PasteAddPreview({
  text,
  rows,
  needsKeeper,
  onApply,
  onClose,
}: {
  text: string;
  rows: readonly GridRow[];
  /** A team lead picks whose units these are, as on the import screen (AC-8). */
  needsKeeper: boolean;
  onApply: (units: CatalogUnit[], keeper: string | null) => void;
  onClose: () => void;
}) {
  const [{ lines, total }] = useState(() => planPasteAdd(text, rows));
  const [keeper, setKeeper] = useState<string | null>(null);
  const [pressed, setPressed] = useState(false);
  const adds = lines.filter((l) => l.mark !== "block");
  const pending = lines.filter((l) => l.mark === "pending").length;
  const blocks = lines.length - adds.length;
  const keeperMissing = needsKeeper && keeper === null;
  return (
    <FormDialog
      box={{ exempt: "an example: ticks of one paste, nothing typed and nothing sent" }}
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title={COPY.pasteTitle(lines.length)}
      description={COPY.pasteCount(adds.length - pending, pending, blocks)}
      submitLabel={COPY.apply(adds.length)}
      busyLabel={COPY.applying}
      busy={false}
      focusSubmit
      askBeforeDiscard={false}
      missing={() => {
        if (adds.length === 0) return [{ message: COPY.nothingToApply() }];
        if (keeperMissing) {
          setPressed(true);
          return [{ message: COPY.keeperMissing() }];
        }
        return [];
      }}
      onSubmit={() =>
        onApply(
          adds.map((l) => l.unit!),
          keeper,
        )
      }
      slot="them-can-xem-truoc-dan"
    >
      <div className="flex flex-col gap-3">
        {needsKeeper ? (
          <div className="max-w-sm">
            <Field data-invalid={pressed && keeperMissing ? true : undefined}>
              <FieldLabel htmlFor="them-can-chon-dau-chu">{COPY.keeper()}</FieldLabel>
              <Select
                value={keeper}
                onValueChange={(v) => setKeeper(v ? String(v) : null)}
                items={AGENTS.map((a) => ({ value: a, label: a }))}
              >
                <SelectTrigger id="them-can-chon-dau-chu">
                  <SelectValue placeholder={COPY.keeperPlaceholder()} />
                </SelectTrigger>
                <SelectContent>
                  {AGENTS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-3" data-state="dem-dau">
          {(
            [
              ["add", adds.length - pending],
              ["pending", pending],
              ["block", blocks],
            ] as const
          ).map(([mark, n]) => (
            <span key={mark} className="flex items-center gap-1.5 text-sm">
              <Badge variant={MARK_VARIANT[mark]}>{markWord(mark)}</Badge>
              <span data-mark={mark}>{n}</span>
            </span>
          ))}
        </div>
        <ul className="flex flex-col gap-0.5 text-sm text-muted-foreground" data-state="cot-bo-qua">
          {PASTED_FIELDS.filter((_, i) => FROM_CATALOG.has(i)).map((f) => (
            <li key={f}>{COPY.skippedColumn(label(f))}</li>
          ))}
        </ul>
        {total > PASTE_LIMIT ? (
          <p className="text-sm text-muted-foreground">{COPY.overLimit(total, PASTE_LIMIT)}</p>
        ) : null}
        <div className="max-h-80 overflow-y-auto">
          <PastedTable lines={lines} />
        </div>
      </div>
    </FormDialog>
  );
}

/** Row 5's preview of a paste that starts on existing rows and runs past the bottom (state tran-day). */
export function OverflowPreview({
  rows,
  onClose,
}: {
  rows: readonly GridRow[];
  onClose: () => void;
}) {
  const [first, second] = rows;
  const where = (r: GridRow | undefined) => String(r?.["Listing.unitNumber"] ?? "");
  return (
    <PastePreview
      open
      title={COPY.rowPasteTitle(2)}
      changes={[
        {
          id: "gia-1",
          where: where(first),
          field: label("ListPrice"),
          from: "2,1 tỷ",
          to: "2,25 tỷ",
        },
        {
          id: "gia-2",
          where: where(second),
          field: label("ListPrice"),
          from: "2,47 tỷ",
          to: "2,5 tỷ",
        },
      ]}
      skipped={[{ id: "beyond-rows", where: COPY.beyondRows(3), why: "" }]}
      wrong={[]}
      same={0}
      busy={false}
      onApply={onClose}
      onClose={onClose}
    />
  );
}
