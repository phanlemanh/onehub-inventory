"use client";

// The stand-in add row of row 12b (design §Cách làm «Dòng trống cuối bảng»). DataRegion has no slot for it yet, so the
// prototype places its own row inside the region's scroll body, after the last building group (or in the region body
// when the region shows its empty state), and lines its cells up with the grid's header cells. The code cell is the
// store's suggestion block of row 12 (ReUI Autocomplete), fed by the stand-in lookup; nothing is written anywhere.
import { PlusIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import type { GridRow } from "@/components/candidate/data-region";
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/reui/autocomplete";
import { Button } from "@/components/ui/button";

import { COPY, isListed, lookup, type CatalogUnit } from "./them-can-tren-luoi-data";

const noSubscribe = () => () => undefined;

/** How long the stand-in search takes, so «Đang tìm…» shows while a person types. */
const SEARCH_MS = 400;

/** How long the grid takes to lay out its rows before the add row scrolls into view. */
const SETTLE_MS = 200;

/**
 * The add row's cells take the widths of the grid's row-number cell and of its code and building cells together, set as
 * custom properties on the region's wrapper so the row's classes read them.
 */
const NUMBER_WIDTH = "--add-row-number";
const CODE_WIDTH = "--add-row-code";
/** The height of the grid's body rows, which follows the density the person chose. */
const ROW_HEIGHT = "--add-row-height";
/** The tallest a grid row gets (normal density, 49 px), with room to spare. */
const MAX_ROW_PX = 64;

/**
 * The element the add row is drawn into: the region's scroll body after the table, or the region's body when there is
 * no table (empty state). Kept in place while the region redraws.
 */
function useAddRowHost(regionRef: RefObject<HTMLElement | null>): HTMLElement | null {
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  const [host] = useState<HTMLElement | null>(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );
  useEffect(() => {
    const root = regionRef.current;
    if (!root || !host) return;
    const place = () => {
      // The grid's scroll body after the table; with no table (the empty state), the region's body after its words.
      const into =
        root.querySelector('[data-slot="data-region-scroll-content"]') ??
        root.querySelector('[data-slot="data-region-body"]');
      if (into && host.parentElement !== into) into.appendChild(host);
    };
    place();
    const watch = new MutationObserver(place);
    watch.observe(root, { childList: true, subtree: true });
    return () => {
      watch.disconnect();
      host.remove();
    };
  }, [regionRef, host]);
  return mounted ? host : null;
}

/** Measures the header cells as the grid lays them out, and again when they change. */
function useHeaderWidths(regionRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const root = regionRef.current;
    if (!root) return;
    const measure = () => {
      const cells = root.querySelectorAll<HTMLElement>(
        '[data-slot="data-grid-table"] thead tr:first-child > th',
      );
      if (cells.length < 3) return;
      const w = (i: number) => cells[i]!.getBoundingClientRect().width;
      root.style.setProperty(NUMBER_WIDTH, `${w(0)}px`);
      root.style.setProperty(CODE_WIDTH, `${w(1) + w(2)}px`);
      // The tallest of the first body rows (a data row, not a group's header row); the no-match message's row, far
      // taller than any data row, does not count.
      const heights = [
        ...root.querySelectorAll<HTMLElement>('[data-slot="data-grid-table"] tbody tr'),
      ]
        .slice(0, 6)
        .map((tr) => tr.getBoundingClientRect().height)
        .filter((h) => h <= MAX_ROW_PX);
      const body = Math.max(0, ...heights);
      if (body > 0) root.style.setProperty(ROW_HEIGHT, `${body}px`);
    };
    const sizes = new ResizeObserver(measure);
    const watchHead = () => {
      const head = root.querySelector('[data-slot="data-grid-table"] thead');
      if (head) sizes.observe(head);
    };
    const watch = new MutationObserver(watchHead);
    watch.observe(root, { childList: true, subtree: true });
    watchHead();
    return () => {
      sizes.disconnect();
      watch.disconnect();
    };
  }, [regionRef]);
}

/** What the add row says after an Enter. */
export type RowMessage =
  | { kind: "listed"; code: string; rowId: string }
  | { kind: "failed" }
  | { kind: "added"; code: string; hidden: boolean }
  | null;

export interface AddRowProps {
  regionRef: RefObject<HTMLElement | null>;
  rows: readonly GridRow[];
  /** The code typed when the state opens. */
  initialCode?: string;
  initialOpen?: boolean;
  initialMessage?: RowMessage;
  /** The state opens with the keyboard in the code cell. */
  focus?: boolean;
  /** The next Enter that would add fails, as with no network (state loi). */
  failOnce?: boolean;
  /** A filter hides rows: an added row may not show (state no-results). */
  filtered?: boolean;
  /** A team lead always goes through the draft, where the list agent is chosen (AC-8). */
  viaDraft?: boolean;
  onAdd: (unit: CatalogUnit) => void;
  onDraft: (code: string) => void;
  onOpenRecord: (rowId: string) => void;
  onPaste: (text: string) => void;
}

function suggestionText(u: CatalogUnit): string {
  return [u.code, u.building, u.subdivision].join(" · ");
}

function Message({
  message,
  onOpenRecord,
}: {
  message: RowMessage;
  onOpenRecord: (rowId: string) => void;
}): ReactNode {
  if (!message) return null;
  if (message.kind === "listed")
    return (
      <span data-state="da-co-tin" className="flex items-center gap-2">
        <span>{COPY.alreadyListed()}</span>
        <Button variant="link" size="sm" onClick={() => onOpenRecord(message.rowId)}>
          {COPY.openRecord}
        </Button>
      </span>
    );
  if (message.kind === "failed")
    return (
      <span role="alert" data-state="loi" className="text-destructive">
        {COPY.failed}
      </span>
    );
  return (
    <span data-state="vua-them" className="text-muted-foreground">
      {message.hidden ? COPY.addedHidden(message.code) : COPY.added(message.code)}
    </span>
  );
}

export function AddRow(props: AddRowProps) {
  const host = useAddRowHost(props.regionRef);
  useHeaderWidths(props.regionRef);
  const [code, setCode] = useState(props.initialCode ?? "");
  const [open, setOpen] = useState(props.initialOpen ?? false);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState<RowMessage>(props.initialMessage ?? null);
  const [failNext, setFailNext] = useState(props.failOnce ?? false);
  const highlighted = useRef<CatalogUnit | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!host) return;
    // The person has scrolled to the end of the grid, where the add row is (the grid scrolls inside its own frame).
    // After the header cells were measured and the row took the grid's row height.
    const id = setTimeout(() => {
      const viewport = props.regionRef.current?.querySelector<HTMLElement>(
        '[data-slot="data-grid-scroll-area"] [data-slot="scroll-area-viewport"]',
      );
      if (viewport) viewport.scrollTop = viewport.scrollHeight;
      if (props.focus) input.current?.focus({ preventScroll: true });
    }, SETTLE_MS);
    return () => clearTimeout(id);
  }, [props.focus, props.regionRef, host]);

  const found = lookup(code);
  const units = searching ? [] : found.units;
  const typed = code.trim();
  const status = searching
    ? COPY.searching
    : typed && units.length === 0
      ? `${COPY.notInCatalog(typed)} · ${COPY.enterOpensDraft()}`
      : units.length > 1
        ? COPY.manyHint(units.length)
        : null;

  const type = (value: string) => {
    setCode(value);
    setMessage(null);
    setOpen(value.trim() !== "");
    setSearching(value.trim() !== "");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSearching(false), SEARCH_MS);
  };

  const take = (unit: CatalogUnit) => {
    setOpen(false);
    const listed = props.rows.find((r) => r["Listing.unitNumber"] === unit.code);
    if (listed) {
      setCode(unit.code);
      setMessage({ kind: "listed", code: unit.code, rowId: listed.id });
      return;
    }
    if (props.viaDraft) {
      props.onDraft(unit.code);
      return;
    }
    if (failNext) {
      setCode(unit.code);
      setFailNext(false);
      setMessage({ kind: "failed" });
      return;
    }
    props.onAdd(unit);
    setCode("");
    setMessage({ kind: "added", code: unit.code, hidden: props.filtered ?? false });
    input.current?.focus();
  };

  const enter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || (open && highlighted.current)) return;
    event.preventDefault();
    if (!typed) return;
    const all = lookup(typed).units;
    if (all.length === 1) take(all[0]!);
    else props.onDraft(typed);
  };

  const paste = (event: ClipboardEvent<HTMLInputElement>) => {
    // Design §4: a paste into the add row's code cell always goes through the preview, even a single line.
    event.preventDefault();
    setOpen(false);
    props.onPaste(event.clipboardData.getData("text/plain"));
  };

  if (!host) return null;
  return createPortal(
    <div
      role="group"
      aria-label={COPY.rowName()}
      data-slot="them-can-dong-trong"
      className="sticky left-0 flex min-h-(--add-row-height,2rem) items-stretch border-b bg-background text-sm"
    >
      <span
        aria-hidden="true"
        className="flex w-(--add-row-number,3rem) shrink-0 items-center justify-end border-e px-3 text-muted-foreground"
      >
        <PlusIcon className="size-3.5" />
      </span>
      <span className="flex w-(--add-row-code,15rem) shrink-0 items-center border-e p-0.5">
        <Autocomplete
          items={units}
          mode="none"
          value={code}
          open={open && (units.length > 0 || status !== null)}
          onOpenChange={setOpen}
          autoHighlight={units.length === 1}
          onItemHighlighted={(unit) => {
            highlighted.current = unit;
          }}
          onValueChange={(value, details) => {
            if (details.reason === "item-press") return;
            type(value);
          }}
          itemToStringValue={(u: CatalogUnit) => u.code}
        >
          <AutocompleteInput
            ref={input}
            size="sm"
            aria-label={COPY.rowName()}
            placeholder={COPY.placeholder()}
            autoComplete="off"
            onKeyDown={enter}
            onPaste={paste}
          />
          <AutocompleteContent data-slot="them-can-goi-y">
            <AutocompleteStatus>{status}</AutocompleteStatus>
            <AutocompleteList>
              {(u: CatalogUnit) => (
                <AutocompleteItem
                  key={u.upi}
                  value={u}
                  onClick={() => take(u)}
                  data-listed={isListed(u.code, props.rows) || undefined}
                >
                  {suggestionText(u)}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </span>
      <span aria-live="polite" className="flex min-w-0 items-center gap-2 px-3">
        <Message message={message} onOpenRecord={props.onOpenRecord} />
      </span>
    </div>,
    host,
  );
}
