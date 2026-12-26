"use client";

import { PencilIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";

import { Badge } from "@/components/reui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { DisplayKind } from "@/generated/display";
import type { ListingStandardStatus } from "@/generated/ontology";
import { cn } from "@/lib/utils";

import { EMPTY, STATUS_TONE, formatByKind, statusLabel, statusTone } from "@/lib/format";

import { alignFor, type EditMode, type ValueTone } from "./column-kind";
import { GRID_COPY } from "./grid-copy";
import { TruncatedText } from "./truncated-text";

const TEXT_KINDS: readonly DisplayKind[] = ["text", "person", "select"];

/** The badge of a value that has a colour of its own (row NQ-C): the tones the statuses use. */
const TONE_BADGE = { waiting: "warning-light", done: "success-light" } as const;

const isEmpty = (value: unknown): boolean => value === null || value === undefined || value === "";

const isStatus = (value: unknown): value is ListingStandardStatus =>
  typeof value === "string" && value in STATUS_TONE;

function CellValue({
  kind,
  value,
  tone,
  transaction,
  locked,
}: {
  kind: DisplayKind;
  value: unknown;
  tone?: ValueTone | undefined;
  transaction?: "sale" | "lease";
  locked: boolean;
}) {
  const hint = locked ? "never" : "cut";
  if (isEmpty(value)) return <>{EMPTY}</>;
  if (tone)
    return (
      <Badge variant={TONE_BADGE[tone]} data-tone={tone} className="min-w-0 shrink">
        <TruncatedText text={String(value)} hint={hint} />
      </Badge>
    );
  if (kind === "status") {
    if (!isStatus(value)) return <>{String(value)}</>;
    return (
      <Badge variant={statusTone(value)} data-status={value} className="min-w-0 shrink">
        <TruncatedText text={statusLabel(value, transaction)} hint={hint} />
      </Badge>
    );
  }
  if (kind === "boolean") return <>{value ? GRID_COPY.yes : GRID_COPY.no}</>;
  if (TEXT_KINDS.includes(kind)) return <TruncatedText text={String(value)} />;
  // A number cut without a sign would read as another number, and a date on two lines makes its row taller (row BH-5).
  return <TruncatedText text={formatByKind(kind, value)} hint={hint} />;
}

/**
 * One cell, shown by its display kind. A cell the viewer may not edit looks like plain text; a cell that is locked for
 * now draws no padlock (VP11, owner 2026-11-27) and says why on hover, to screen readers, and on a press
 * (LockReasonHint of data-region.tsx, row 3i; design/behaviors.md, read-only cell).
 */
export function TypedCell({
  kind,
  value,
  tone,
  transaction,
  lockedReason,
  editMode,
  pencil,
}: {
  kind: DisplayKind;
  value: unknown;
  /** The colour of a value shown as a label (row NQ-C); absent, the value is drawn by its kind. */
  tone?: ValueTone | undefined;
  transaction?: "sale" | "lease";
  lockedReason?: string;
  /** Where this cell is edited, when the region is editable (design/behaviors.md, edit data). */
  editMode?: EditMode;
  /**
   * The pencil of in-place editing (VP11): `room` keeps its place in a column that edits in place, so every row of the
   * column lines up; `shown` also draws it, on a cell this session may edit now. It shows while the cell is hovered,
   * and on the selected cell where the device cannot hover (a tablet).
   */
  pencil?: "room" | "shown";
}) {
  const align = alignFor(kind);
  const props = {
    "data-slot": "typed-cell",
    "data-kind": kind,
    "data-align": align,
    "data-edit": editMode,
    "data-pencil": pencil,
    className: cn(
      align === "right"
        ? "flex min-w-0 items-center justify-end gap-1 text-right tabular-nums"
        : "flex min-w-0 items-center justify-start gap-1 text-left",
      pencil && "relative pe-5",
    ),
    title: lockedReason ? `${GRID_COPY.lockedPrefix}: ${lockedReason}` : undefined,
    "aria-description": lockedReason ? `${GRID_COPY.lockedPrefix}: ${lockedReason}` : undefined,
  };
  const content = (
    <>
      {lockedReason ? (
        <span data-slot="cell-lock-reason" className="sr-only">
          {`${GRID_COPY.lockedPrefix}: ${lockedReason}`}
        </span>
      ) : null}
      <CellValue
        kind={kind}
        value={value}
        tone={tone}
        transaction={transaction}
        locked={lockedReason !== undefined}
      />
    </>
  );
  if (pencil !== "shown") return <span {...props}>{content}</span>;
  return <PencilHint {...props}>{content}</PencilHint>;
}

/** How long the mouse rests on a cell before the pencil's hint opens: the kit's tooltip delay. */
const HINT_DELAY_MS = 600;

const PENCIL_CLASS =
  "pointer-events-none absolute inset-y-0 end-0 flex items-center text-muted-foreground opacity-0 transition-opacity in-[td:hover]:opacity-100 pointer-coarse:in-data-cell-focused:opacity-100";

/**
 * The value of a cell the session may edit now, with the pencil and its hint (VP11-2, AC-10). The pencil takes no
 * pointer, so a `title` on it never showed; the hint is the kit's tooltip, anchored on the pencil and opened by the
 * mouse resting on the value. Nothing here takes a press: a touch goes to the cell, which it selects (VP11, AC-6 on a
 * tablet) — a tooltip trigger around the value swallowed the tablet's tap.
 */
function PencilHint({ children, ...props }: ComponentProps<"span">) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span
      {...props}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(true), HINT_DELAY_MS);
      }}
      onPointerLeave={() => {
        clearTimeout(timer.current);
        setOpen(false);
      }}
    >
      {children}
      <Tooltip open={open} onOpenChange={(next) => !next && setOpen(false)}>
        <TooltipTrigger
          render={<span data-slot="cell-pencil" aria-hidden="true" className={PENCIL_CLASS} />}
        >
          <PencilIcon className="size-3.5" />
        </TooltipTrigger>
        <TooltipContent side="top" align="end">
          {GRID_COPY.editHint}
        </TooltipContent>
      </Tooltip>
    </span>
  );
}
