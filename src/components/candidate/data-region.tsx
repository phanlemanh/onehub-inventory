"use client";

import {
  createColumnHelper,
  useTable,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type SortingState,
  type ColumnVisibilityState,
} from "@tanstack/react-table";
import { Maximize2Icon, Minimize2Icon } from "lucide-react";
import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ClipboardEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { Badge } from "@/components/reui/badge";
import {
  DataGrid,
  DataGridContainer,
  dataGridFeatures,
  type DataGridCellSelectionSnapshot,
  type DataGridCellsChangeDetails,
} from "@/components/reui/data-grid/data-grid";
import {
  DataGridCellSelection,
  type DataGridCellSelectionApi,
  parseDataGridClipboardText,
} from "@/components/reui/data-grid/data-grid-cell-selection";
import { DataGridColumnHeader } from "@/components/reui/data-grid/data-grid-column-header";
import { DataGridScrollArea } from "@/components/reui/data-grid/data-grid-scroll-area";
import { DataGridTableRowExpand } from "@/components/reui/data-grid/data-grid-table";
import { DataGridTableVirtual } from "@/components/reui/data-grid/data-grid-table-virtual";
import { Frame, FramePanel } from "@/components/reui/frame";
import { useShellFocus } from "@/components/templates/shell-focus";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { DisplayMenu } from "./display-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Checkbox } from "@/components/ui/checkbox";
import { EMPTY } from "@/lib/format";
import { cn } from "@/lib/utils";

import {
  DENSITY_ROW_CLASS,
  densityFor,
  editModeFor,
  fittedWidthCh,
  fullWidthCh,
  spreadSpareCh,
  type FieldKey,
  type TypedColumn,
} from "./column-kind";
import { useActionPermission, type PermissionAction } from "./action-permission";
import { CellEditor } from "./cell-editor";
import { useScrollEdge } from "./scroll-edge";
import { ColumnFilterCell, type FilterOption } from "./column-filter-cell";
import { FilterMark, FilterStrip, stripChips, type StripNote } from "./filter-strip";
import { moneyDealsOf } from "./filter-words";
import { GRID_COPY, GRID_I18N } from "./grid-copy";
import {
  GROUP_ID_PREFIX,
  STATUS_ORDER,
  cellText,
  clearedFilters,
  columnCellText,
  filterIsEmpty,
  filterModeOf,
  filterRows,
  groupRows,
  rowNumbers,
  sortRows,
  viewWithin,
  type ColumnFilter,
  type ColumnFilters,
  type EmptyGroup,
  type GridView,
  type SortBy,
} from "./grid-view";
import {
  ColumnResizeHandle,
  ColumnResizeProvider,
  RESIZE_HANDLE_SLOT,
  RESIZE_LINE_SLOT,
  useKeptPlace,
} from "./column-resize-handle";
import { layOut, takeEdge, useColumnWidths, type LaidColumn } from "./column-sizes";
import { emptyMissingCells } from "./paste-block";
import { PhoneList, type RegionPhoneList } from "./phone-list";
import { usePhoneLayout } from "./use-phone-layout";
import { DRAFT_OPEN, followTarget } from "./record-follow";
import {
  RecordPanel,
  useRecordAddress,
  useRecordHref,
  type RecordGuard,
  type RecordView,
} from "./record-panel";
import { RegionToolbar } from "./region-header";
import { RowPickProvider, useRowPick, type RowPick } from "./row-pick";
import { RowActions, type RecordAction } from "./row-actions";
import { TouchTarget } from "./touch-target";
import {
  RegionEmpty,
  RegionError,
  RegionForbidden,
  RegionLoading,
  RegionNoMatch,
  RegionPartial,
  RegionPartialEmpty,
} from "./region-state";
import { gridKeyAction } from "./grid-keys";
import { TypedCell } from "./typed-cell";
import { useChange } from "./use-change";

/** One row: its id, its values by field, and the cells locked for now with the reason. */
export type GridRow = {
  id: string;
  transaction?: "sale" | "lease";
  /**
   * Row 18b (Hỏi-10): a row drawn in the muted text token — a record shown apart from the list, such as a removed
   * contact found by its whole number. It stands above the list, whatever the filters and the sort say: it is not of the
   * list they narrow (S4-r11 t5). Its row actions stay; absent, the row draws as before.
   */
  muted?: boolean;
  locked?: Partial<Record<FieldKey, string>>;
  /**
   * Row BH-2: what the row is also found by and never shows — every active code of its unit (other than the one shown),
   * and its bare unit number. Absent, a row is found by what it shows.
   */
  findBy?: { codes?: readonly string[]; bare?: string };
} & Partial<Record<FieldKey, unknown>>;

/** The cell whose editor is open; each opening is an object of its own. */
type OpenCell = {
  rowId: string;
  field: FieldKey;
  initialText?: string;
  anchor: Element;
  /** Closes this opening, and nothing once another one took its place. */
  close: CellEditSession["close"];
};

/** One cell being edited: the screen draws the editor and calls `close` when it saved or gave up. */
export type CellEditSession = {
  row: GridRow;
  field: FieldKey;
  /** The character typed to start editing; absent for F2 and double-click. */
  initialText?: string;
  /** Closes the editor and gives the keyboard back to the cell; `next` moves to the next cell (Tab). */
  close: (move?: "next") => void;
};

export type RegionCellEdit = {
  /** The permission-table action every edit runs; without it the cells stay plain text. */
  action: PermissionAction;
  fields: readonly FieldKey[];
  /** Whether the row is the viewer's own, for an own-scope permission. */
  mine?: (row: GridRow) => boolean;
  /** The label of the editor: the field and the row, for screen readers. */
  label: (row: GridRow, field: FieldKey) => string;
  render: (session: CellEditSession) => ReactNode;
  /**
   * Pasting a region from a sheet (row 5): the grid says which cell each pasted word lands on and hands them over;
   * nothing is written here. The screen reads the words with its own rules and shows its preview.
   */
  paste?: (paste: RegionPaste) => void;
  /** A paste landed while the session may not run `action`: nothing opens, the screen says why. */
  pasteRefused?: () => void;
};

/** One pasted word and the cell it lands on. `open` says whether the cell may be edited now (permission, lock). */
export type PastedCell = {
  row: GridRow;
  field: FieldKey;
  raw: string;
  open: boolean;
  /** The label of the group when the word landed on a group's header row. */
  group?: string;
};

/** A pasted region read onto the grid: its cells in reading order, and how much of it fell outside the grid. */
export type RegionPaste = {
  cells: PastedCell[];
  beyond: { rows: number; columns: number };
};

export type RegionStatus = "ready" | "loading" | "error" | "partial" | "forbidden";

/**
 * Row 12b (them-can-tren-luoi): what the add row under the grid is told of the rows above it — the ids of the rows the
 * region holds, of the rows the filters leave, and the fields of the columns shown, in the order the grid shows them.
 * A unit just added is in `rowIds` only once the rows were read again: before that the row cannot say the filters hide
 * it.
 */
export type AddRowContext = {
  rowIds: ReadonlySet<string>;
  shownIds: ReadonlySet<string>;
  visibleFields: readonly FieldKey[];
};

/** The add row's place: the grid's last row (the table's appended row), or the line under the empty region. */
const ADD_ROW_SLOT = "grid-add-row";

/** The controls of a column's head: its sort and filter buttons, its filter box, the box that ticks every row. */
const HEAD_CONTROLS = 'thead :is(button, input, [role="button"], [role="checkbox"])';

/** Row heights of the two densities (h-8, h-12, plus the 1px row border), for the virtual body to place rows before measuring them. */
const ROW_HEIGHT_PX = { dense: 33, normal: 49 } as const;

/**
 * Viewport height of the grid: rows scroll inside it in one run, like a sheet; the page itself does not scroll. From
 * 1024 the grid takes the screen less the App Shell's top bar, the page header, the toolbar and the footer, so the
 * footer (row count, selection hint) stays on screen; a height the region sets once as a custom property. Below 1024
 * (row luoi-cao-het-man-dien-thoai) the grid runs from its measured top to the foot of the work area: the phone's and
 * the tablet's own lines of the region's heights.
 */
const VIEWPORT_HEIGHT_CLASS =
  "h-(--region-phone-height) md:h-(--region-tablet-height) lg:h-(--region-height)";

/**
 * In full screen the grid ends at the screen's bottom edge: the screen less the name strip, toolbar and footer, a
 * height the region sets once as a custom property.
 */
// Repeated under lg: so it beats the lg: height of the normal page, which would otherwise win from 1024 (AC-11).
const FULL_SCREEN_HEIGHT_CLASS =
  "group-data-full-screen/region:h-(--region-full-height) lg:group-data-full-screen/region:h-(--region-full-height)";
/**
 * D2 (owner, BH session 2026-11-27, row VP10-3): the sideways scrollbar sits in its own 12 px track under the last row
 * instead of lying on it, the track has a ground of its own, and the right edge fades while columns remain to its right
 * (a layer over the grid, placed by what `useScrollEdge` reads from the viewport it watches).
 */
const GRID_EDGE_CLASS =
  "relative data-edge-overflow:[&_[data-slot=data-grid-scroll-area]]:pb-3 [&_[data-slot=data-grid-scrollbar][data-orientation=horizontal]]:bg-muted";
/** The vendor's scrollbar size, 12 px for the track of D2 (both scrollbars, as the prototype approved). */
const GRID_EDGE_STYLE = { "--data-grid-scrollbar-size": "0.75rem" } as CSSProperties;
const REGION_HEIGHTS = {
  // Below 1024 (row luoi-cao-het-man-dien-thoai): from the grid's top, read off the screen by the region
  // (`--grid-top`, which already holds the page head, a toolbar on two lines and the «Đang lọc» strip), down to the
  // foot of the work area. Phone: the footer and the frame's bottom 42, the content's 16 padding and the room kept for
  // the bottom bar 64 = 122 px. Tablet: 42, 16 and the inset's 8 margin = 66 px. Never under 16rem, so a phone on its
  // side still shows rows and the page scrolls instead.
  "--region-phone-height": "max(16rem, calc(100dvh - var(--grid-top, 13.75rem) - 7.625rem))",
  "--region-tablet-height": "max(16rem, calc(100dvh - var(--grid-top, 13.5rem) - 4.125rem))",
  // The screen less everything around the rows, top to bottom (owner, BH session 2026-11-27: the grid ends 16 px above
  // the work area's bottom, like every other edge of the content): the inset's 8 px margin, the top bar 48, the content's
  // 16 padding, the page header 32 and the 16 gap, the region's head down to the column headers 96, the footer and the
  // frame's bottom 42, the content's 16 padding and the inset's 8 margin = 282 px.
  // Less the «Đang lọc» strip while it shows (row VP11-3), measured with its gap by the region (`--strip-height`).
  // The toolbar is measured the same way (row IA-3: it wraps at 1024 once the views button joins it), so the fixed part
  // leaves out its one row and gap, 36 px: 282 − 36 = 246 px, and the full screen's 160 − 36 = 124 px.
  // D1 (owner, BH session 2026-11-27, row VP10-3): one frame and no visible title give back the title strip and the
  // outer frame's padding and border, 47 px: 246 − 47 = 199 px, and 124 − 47 = 77 px. The grid still ends 16 px above
  // the work area's bottom, which is the inset's 8 px margin above the screen's, and the page never scrolls (measured at
  // 1024 × 768 and 1440 × 900).
  "--region-height": "calc(100dvh - 12.4375rem - var(--strip-height, 0px))",
  "--region-full-height": "calc(100dvh - 4.8125rem - var(--strip-height, 0px))",
} as CSSProperties;

const noSubscribe = () => () => undefined;

/** Narrowest a number, money or date column gets under the always-shown filter row, in ch: room for a rule like «<=5». */
const FILTER_MIN_CH = 11;
/** Narrowest a text or value column gets, in ch: «Chứa…» and a four-digit unit code inside its opener stay whole. */
const TEXT_FILTER_MIN_CH = 8.3;
/**
 * What the first column's header needs beside its words, in px: the sort button's icon and padding and the cell's own
 * padding, so its sort button is never cut or covered by the next frozen header (row 2e). Fixed pixels, not ch: dense
 * rows shrink the ch, not the buttons.
 */
const HEADER_CONTROLS_PX = 48;
/**
 * Pinning lives in each column header's menu, «Ghim bên trái» and «Ghim bên phải» ticked while the column is pinned and
 * pressed again to let go (owner, BH session 2026-11-27, «Duyệt cả sáu điểm», L4): the vendor's «Bỏ ghim» button beside
 * a pinned header, which only the second frozen column ever showed, is hidden on every header.
 */
const NO_UNPIN_CLASS = "[&_span:has(>button>svg.lucide-pin-off)]:hidden";

/**
 * The last pinned column at the start casts a shadow over the columns scrolling under it (L4), on top of the grid's own
 * 1 px line.
 */
const PINNED_EDGE_CLASS =
  "[&_:is(td,th)[data-pinned=start][data-last-col=start]]:shadow-pinned-edge";

/** Room the group's open-close button takes in front of a group label, in ch. */
const GROUP_TOGGLE_CH = 4;

/** Id of the row-number column, the first frozen column. */
export const ROW_NUMBER_ID = "row-number";

/** Id of the row-actions column, pinned last: one «…» per row (row 9e). */
export const ROW_ACTIONS_ID = "row-actions";

/** Width of the row-actions column, in ch: the «…» button and its padding. */
const ROW_ACTIONS_CH = 6;
/**
 * What a button's own padding and border add to its words, in ch, with the cell's padding (`directActions`): 46 px at
 * most, a little over 4 ch. Words are counted at one ch a letter, wider than they are drawn, so nothing more is kept for
 * them: at 5 ch three columns scrolled sideways at 1024 where a digit is drawn 9 px wide (Linux, CI).
 */
const DIRECT_ACTION_PADDING_CH = 4;

/** Width of the row-actions column in ch: the «…», or the longest of the buttons a row shows instead of it. */
export function rowActionsCh(direct?: readonly string[]): number {
  return direct
    ? Math.max(...direct.map((words) => words.length)) + DIRECT_ACTION_PADDING_CH
    : ROW_ACTIONS_CH;
}

/**
 * The width the columns share, in ch of the grid's text: the region's width less the row numbers, the «…» column when
 * the rows have actions, and the divider. Null until the width is read. Row 13a, round 5: without the «…» kept out, the
 * spare width filled the region and the last column slid under the pinned «…» at 1440.
 */
export function columnRoomCh(
  widthCh: number | null,
  baseChPx: number,
  chPx: number,
  rowNumberCh: number,
  hasRowActions: boolean,
  actionsCh: number = ROW_ACTIONS_CH,
): number | null {
  if (widthCh === null) return null;
  return (widthCh * baseChPx) / chPx - rowNumberCh - (hasRowActions ? actionsCh : 0) - 1;
}

/**
 * The narrowest the grid can be drawn in normal text, in ch: the row numbers and the columns at their floors, plus the
 * «…» column and the divider when the rows have actions, the same parts `columnRoomCh` keeps out. Row 13a, round 6:
 * measured without them, a grid a few ch too wide stayed in normal text and its last column slid under the «…».
 */
export function minimumGridCh(
  rowNumberCh: number,
  columnsCh: number,
  hasRowActions: boolean,
  actionsCh: number = ROW_ACTIONS_CH,
): number {
  return rowNumberCh + columnsCh + (hasRowActions ? actionsCh + 1 : 0);
}

/** The most of the region's width the pinned columns may take before the second frozen column lets go. */
const PINNED_SHARE = 0.7;

/**
 * The widest the first frozen column may be on a narrow region with row actions, in ch of the grid's text: the row
 * numbers, the first column and the «…» stay within the frozen share, so the columns sliding under them keep room to be
 * read (row 13a, a contact's long name filled a phone). Never below the column's own floor; its text is cut with «…».
 * `roomCh` is the region's width in the same ch.
 */
export function frozenFirstColumnCapCh(
  roomCh: number,
  rowNumberCh: number,
  floorCh: number,
  actionsCh: number = ROW_ACTIONS_CH,
): number {
  return Math.max(floorCh, roomCh * PINNED_SHARE - rowNumberCh - actionsCh);
}

/** What one row offers in its «…»: the actions by permission-table name, whether the row is the viewer's own. */
export interface RegionRowActions {
  actions: readonly RecordAction[];
  mine: boolean;
}

/** How many leading data columns stay put while the grid scrolls sideways, after the row numbers. */
export const FROZEN_COLUMNS = 2;

/**
 * Hỏi-8 (scope gate of row VP10-3): on the screen that asks for it (`lockFirstColumn`, the inventory), the first column,
 * the unit's code, is always pinned, and nothing offers to unpin it. The header reads the column through this view,
 * whose `getCanPin()` is false; with nothing else to put in a menu the supplier's header then draws a plain sort button,
 * no menu (owner 2026-12-12, AC-6). The table keeps the real column, so the sticky pin stays. One view per column, so
 * the header's memo keeps its identity.
 */
const pinLockedViews = new WeakMap<object, object>();
function pinLocked<T extends object>(column: T): T {
  const known = pinLockedViews.get(column);
  if (known) return known as T;
  const view = new Proxy(column, {
    get(target, key) {
      if (key === "getCanPin") return () => false;
      const value: unknown = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  pinLockedViews.set(column, view);
  return view;
}

/** The keys the sheet grid moves by: pressed on a row's unit code, they go to the grid (ruling D-1211-19). */
const GRID_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
]);

/**
 * Row BHH2: how a control the screen puts at the left of the toolbar changes the grid in place, by the way of the chips
 * and the column filters: the rows, the sort, the groups, the open record and what is typed in it all stay.
 */
export interface RegionDoor {
  /**
   * Sets or drops the filter of one column and sets the hidden columns, together. An open cell editor saves first, as on
   * any press outside it; one that still asks (words not understood, a price to confirm) keeps the grid as it is, since
   * its row could leave from under it. `onDone` runs only when the grid changed.
   */
  narrow: (change: {
    field: FieldKey;
    value: ColumnFilter | undefined;
    hidden: readonly FieldKey[];
    /** True: a cell editor that still asks closes and lets the change through, where it would hold the table otherwise. */
    overEditor?: boolean;
    onDone?: () => void;
  }) => void;
  /** Sets the hidden columns alone. */
  hide: (hidden: readonly FieldKey[]) => void;
}

/** The table's state for a set of hidden columns. */
function hiddenState(hidden: readonly FieldKey[]): ColumnVisibilityState {
  return Object.fromEntries(hidden.map((field) => [field, false]));
}

/** The region's working button and whether the viewer may use it; a button without permission never shows. */
export interface RegionAction {
  node: ReactNode;
  allowed: boolean;
}

/** How the region opens a row in the record panel: the screen says what one record shows, nothing else. */
export interface RegionRecord {
  render: (row: GridRow) => RecordView;
  /**
   * A new record, drafted in the same panel at the address's `?them=1` (VP10-4); absent, the address opens no draft.
   */
  draft?: () => RecordView;
  /**
   * What stands in the frame once the open row is no longer among the rows (row NQ-E): somebody took it away while the
   * person was in its record. Given the row as it was last read. Absent, the frame closes.
   */
  gone?: (row: GridRow) => RecordView;
  /** Controlled address, for tests and for screens that keep it elsewhere; the page address otherwise. */
  address?: { openId: string | null; navigate: (id: string | null) => void };
}

/** The header shows the count and the search box only when the rows it would count are on screen. */
export function headerShowsRows(status: RegionStatus): boolean {
  return status === "ready" || status === "partial";
}

/**
 * Opens a record (null closes); `replace` changes the address in place instead of adding a history entry; `onStay` runs
 * when the person chooses to stay with what they typed.
 */
type RecordNavigate = (id: string | null, how?: { replace?: boolean; onStay?: () => void }) => void;

/** The page address of the open record, as `useRecordAddress` gives it. */
type RecordAddress = ReturnType<typeof useRecordAddress>;

/**
 * The panel when the page address holds the open record; it hands its `navigate` to the grid's open buttons. The region
 * owns the address and passes it down (VP11-2): the grid and the panel read the one open record in the same render.
 */
function AddressedPanel({
  rows,
  ids,
  record,
  address,
  onReady,
  returnFocus,
}: {
  rows: readonly GridRow[];
  ids: readonly string[];
  record: RegionRecord;
  address: RecordAddress;
  onReady: (navigate: RecordNavigate) => void;
  returnFocus?: (id: string) => boolean;
}) {
  const { openId, navigate, draftOpen, closeDraft } = address;
  // The grid's open buttons go through the panel's question: a record being edited or drafted asks before it goes.
  const guard = useRef<RecordGuard | null>(null);
  const guarded = useCallback<RecordNavigate>(
    (id, how) => {
      const ask = guard.current;
      const go = () => navigate(id, { replace: how?.replace });
      if (ask) ask(go, how?.onStay);
      else go();
    },
    [navigate],
  );
  useEffect(() => onReady(guarded), [onReady, guarded]);
  return (
    <PanelFor
      rows={rows}
      ids={ids}
      record={record}
      openId={openId}
      navigate={navigate}
      returnFocus={returnFocus}
      draft={record.draft ? { open: draftOpen, onClose: closeDraft } : undefined}
      guardRef={guard}
    />
  );
}

function PanelFor({
  rows,
  ids,
  record,
  openId,
  navigate,
  returnFocus,
  draft,
  guardRef,
}: {
  rows: readonly GridRow[];
  ids: readonly string[];
  record: RegionRecord;
  openId: string | null;
  navigate: (id: string | null) => void;
  returnFocus?: (id: string) => boolean;
  draft?: { open: boolean; onClose: () => void };
  guardRef?: MutableRefObject<RecordGuard | null>;
}) {
  const byId = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  // The open row as it was last read: a row this frame never showed (an old link) opens nothing.
  const [shown, setShown] = useState<GridRow | null>(null);
  const row = openId === null ? undefined : byId.get(openId);
  const last = row ?? (shown?.id === openId ? shown : null);
  if (last !== shown) setShown(last);
  const gone = row === undefined && last !== null ? record.gone : undefined;
  const known = row !== undefined || gone ? openId : null;
  const drafting = record.draft;
  return (
    <RecordPanel
      ids={ids}
      openId={known}
      onNavigate={navigate}
      render={(id) => (gone && last ? gone(last) : record.render(byId.get(id) as GridRow))}
      returnFocus={returnFocus}
      draft={draft && drafting ? { ...draft, render: drafting } : undefined}
      guardRef={guardRef}
    />
  );
}

/** Gives the focus to the region, which takes none on a press: only until it moves on. True, for `returnFocus`. */
function focusRegion(region: HTMLElement | null): true {
  if (!region) return true;
  region.tabIndex = -1;
  region.addEventListener("blur", () => region.removeAttribute("tabindex"), { once: true });
  region.focus({ preventScroll: true });
  return true;
}

/** The record the panel shows (VP11-2): its row is tinted. A row id, DRAFT_OPEN, or null. */
const OpenRowContext = createContext<string | null>(null);

/**
 * The mark of the open record's row, in its row-number cell (VP11-2, AC-6): the region tints the row that holds it.
 * The grid draws its rows itself and takes no attribute per row, so the row is found by what it holds.
 */
function OpenRowMark({ id }: { id: string }) {
  return useContext(OpenRowContext) === id ? (
    <span
      data-record-open-row=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-primary"
    />
  ) : null;
}

/**
 * The open row's tint (VP11-2, AC-6): the row-open token, the secondary blue laid 60 % over the background, a solid tint
 * in light and dark, so frozen cells still cover what scrolls under them and the row reads apart from a ticked row (muted)
 * and a hovered one. The owner 08/12 found the accent tint all but invisible on the dark card, where accent and muted
 * are one grey («Làm dấu rõ hơn»). Full secondary took the status badges of that row under 4.5:1 (4.26 at the least, in
 * dark; S4 round 1 of gui-link), so the token keeps every badge on it at 4.5:1. The row's left edge is the open-row mark
 * itself, 4 px of the primary colour, drawn in the row-number cell.
 */
const OPEN_ROW_TINT = "[&_tr:has([data-record-open-row])>td]:bg-row-open";

// ---- Row 16 (gui-link): ticking rows in the number column, only for a region given `rowSelection` ------------------

/**
 * The tick box's width in ch of the grid's text (16 px). The box takes the number's place, centred where the number is,
 * never beside it (AC-7, the owner 08/12); no grid has an open button in this column any more (the owner 08/12, in
 * place of VP11-2 AC-3), so the column is as wide as the wider of the two and keeps that width in every state.
 */
const TICK_BOX_CH = 2;

/** A ticked row's tint: the muted token, solid, so frozen cells still cover what scrolls under them. */
// A row both open and ticked keeps the open row's tint: the open record is the one thing on screen to find.
const TICKED_ROW_TINT =
  "[&_tr:has([data-row-ticked]):not(:has([data-record-open-row]))>td]:bg-muted";

/**
 * Row 18b: a muted row's text, in the system's muted text token — never an opacity on the text, so it keeps the token's
 * contrast. The row is marked in its number cell, since the grid takes no attribute per row.
 */
const MUTED_ROW_TEXT = "[&_tr:has([data-row-muted])>td]:text-muted-foreground";

/**
 * Row DT-9: a group name the screen gave runs on over the empty cells to its right, as text does in a spreadsheet. Its
 * own column is too narrow for it: two complexes of one project would read the same once cut. A pinned cell shows nothing
 * outside itself, so there the name goes on over more lines, and its number of rows drops below it.
 */
const GROUP_NAME_RUNS_ON =
  "[&_td:has([data-slot=group-name])]:overflow-visible [&_td_:has(>[data-slot=group-name])]:overflow-visible " +
  "[&_td[data-pinned]_[data-slot=group-name]]:w-auto [&_td[data-pinned]_[data-slot=group-name]]:flex-wrap " +
  "[&_td[data-pinned]_[data-slot=group-name-text]]:whitespace-normal";

/** What the number column's boxes use of the region: the rows shown, in the order shown, and the tick itself. */
interface RowTicks {
  shownIds: readonly string[];
  /** Ticks or unticks a row; with Shift, every shown row from the last row ticked to this one, the same way. */
  tick(id: string, range: boolean): void;
}
const RowTicksContext = createContext<RowTicks | null>(null);

/** Shift+Space and nothing else held. */
const shiftSpace = (event: KeyboardEvent<HTMLElement>) =>
  event.key === " " && event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey;

/**
 * One row's tick box, in its number's place: shown on the row under the pointer, on a touch device, while it has the
 * keyboard, and on every row once any row is ticked — and the number is not shown then (RowNumberText). Never a Tab
 * stop: Shift+Space ticks the selected cell's row.
 */
function RowTick({ id, code }: { id: string; code: string }) {
  const pick = useRowPick();
  const ticks = useContext(RowTicksContext);
  if (!pick || !ticks) return null;
  const ticked = pick.ticked(id);
  return (
    <span
      data-slot="row-tick"
      className={cn(
        "absolute inset-0 flex items-center justify-center",
        pick.count > 0
          ? "opacity-100"
          : "opacity-0 in-[tr:hover]:opacity-100 has-focus-visible:opacity-100 pointer-coarse:opacity-100",
      )}
    >
      <Checkbox
        checked={ticked}
        aria-label={pick.label(code)}
        data-row-ticked={ticked ? "" : undefined}
        data-cell-interactive=""
        tabIndex={-1}
        onClick={(event) => {
          event.preventDefault();
          ticks.tick(id, event.shiftKey);
        }}
      />
    </span>
  );
}

/**
 * A row's number, where its tick box is not shown: hidden on the row under the pointer, on a touch device and while the
 * cell has the keyboard when the grid has ticks, and gone from every row once any row is ticked (AC-7: the box takes the
 * number's place). On a grid that opens records the open button also takes its place on the hovered row (VP11-2).
 */
function RowNumberText({ n, selectable }: { n: number | undefined; selectable: boolean }) {
  const around = useRowPick();
  const pick = selectable ? around : null;
  if (pick && pick.count > 0) return null;
  return (
    <span
      data-slot="row-number"
      data-row-number={n}
      className={cn(
        "text-muted-foreground tabular-nums",
        pick &&
          "in-[tr:hover]:invisible pointer-coarse:invisible in-[td:has(:focus-visible)]:invisible",
      )}
    >
      {n}
    </span>
  );
}

/**
 * The number column's header on a grid with ticks: «#», and the box for the rows shown in its place on the pointer, on a
 * touch device, while it has the keyboard and once any row is ticked. The box is placed against the header cell as the
 * rows' boxes are against theirs (RowTick), not inside the header's padding, so the column's boxes stand on one line.
 */
function RowNumberHeader() {
  const pick = useRowPick();
  const anyTicked = (pick?.count ?? 0) > 0;
  return (
    <>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center",
          !anyTicked &&
            "opacity-0 in-[th:hover]:opacity-100 pointer-coarse:opacity-100 has-focus-visible:opacity-100",
        )}
      >
        <AllRowsTick />
      </span>
      {anyTicked ? null : (
        <span
          data-slot="row-number-sign"
          className="in-[th:hover]:invisible pointer-coarse:invisible in-[th:has(:focus-visible)]:invisible"
        >
          {GRID_COPY.rowNumberHeader}
        </span>
      )}
    </>
  );
}

/** The number column's header box: ticks every row shown, or unticks them when all are; hidden rows keep theirs. */
function AllRowsTick() {
  const pick = useRowPick();
  const ticks = useContext(RowTicksContext);
  if (!pick || !ticks) return null;
  const shownTicked = ticks.shownIds.filter((id) => pick.ticked(id)).length;
  const all = ticks.shownIds.length > 0 && shownTicked === ticks.shownIds.length;
  return (
    <Checkbox
      data-slot="row-tick-all"
      checked={all}
      indeterminate={!all && shownTicked > 0}
      aria-label={pick.labelAll}
      onClick={(event) => {
        event.preventDefault();
        pick.toggleShown(ticks.shownIds);
      }}
    />
  );
}

/** A plain left click: no other button, no modifier key. Anything else is the browser's (a new tab, a new window). */
export function isPlainClick(event: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * The unit code, the row's open door (VP11-2, AC-2): a real link to the same page with the record open, so ⌘/Ctrl-click
 * and a middle click open a new tab there; a plain click opens the record in place. One click opens it (the grid's
 * two-step press for controls in a cell does not apply); the rest of the cell selects like a sheet. It is never a Tab
 * stop: keys belong to the grid, and any navigation key is handed over to it.
 */
function RecordCodeLink({
  id,
  onOpen,
  onKeyDown,
  children,
}: {
  id: string;
  onOpen: (id: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  children: ReactNode;
}) {
  const href = useRecordHref();
  return (
    // A link, read as one: the kit's link look on a real anchor (a Base UI button on an anchor reads as a button).
    <a
      href={href(id)}
      // No side padding, no side border: they took 22 px of a column as wide as its longest code, so a company of short
      // codes read «LK05-…» (row BH-6). The code stands on the column's edge like every other word. The room after it
      // keeps the press area as wide as it was, and is given up before a letter is; none before it, where a press selects
      // the cell.
      className={cn(
        buttonVariants({ variant: "link", size: "sm" }),
        "w-full gap-0 border-x-0 px-0 after:w-5 after:shrink-99999",
      )}
      data-slot="record-code"
      data-record-open={id}
      data-cell-interactive=""
      tabIndex={-1}
      onClick={(event) => {
        if (!isPlainClick(event)) return;
        event.preventDefault();
        onOpen(id);
      }}
      onKeyDown={onKeyDown}
    >
      {children}
    </a>
  );
}

/** How long a row just brought into view is kept there while the region settles its height (round 5 of IA-3). */
const HOLD_IN_VIEW_MS = 1000;
/** A person moving the grid themselves: any of these ends the hold, so the grid is never scrolled against them. */
const OWN_MOVES = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
/** The hold running in each region, so bringing another row into view ends the one before. */
const holdsInView = new WeakMap<HTMLElement, () => void>();

/**
 * Keeps a row just brought into view there while the region settles: the toolbar and the strips above the grid are
 * measured a frame after the page mounts, and the viewport shrinks under a row that sat at its bottom edge. When the
 * viewport shrinks within a second, the row is brought back; a viewport that keeps its height or grows is left alone,
 * and a wheel, touch, press or key of the person's own ends the hold.
 */
function holdRowInView(box: HTMLElement, cellOf: () => HTMLElement | null): void {
  holdsInView.get(box)?.();
  const viewport = box.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
  if (!viewport || typeof ResizeObserver === "undefined") return;
  let height = viewport.clientHeight;
  const observer = new ResizeObserver(() => {
    const now = viewport.clientHeight;
    const shrank = now < height;
    height = now;
    if (shrank) cellOf()?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  });
  const stop = () => {
    observer.disconnect();
    clearTimeout(timer);
    for (const move of OWN_MOVES) box.removeEventListener(move, stop, true);
    if (holdsInView.get(box) === stop) holdsInView.delete(box);
  };
  const timer = setTimeout(stop, HOLD_IN_VIEW_MS);
  for (const move of OWN_MOVES) box.addEventListener(move, stop, true);
  observer.observe(viewport);
  holdsInView.set(box, stop);
}

/**
 * Brings a row into the grid's view: its cell when the row is drawn, else the scroll box moves to where the row sits
 * (the body draws only the rows in view) and the cell is brought in once drawn.
 *
 * A link naming a record, or a reload, moves the record while the page mounts (S4 round 7). The rows are in the table
 * then, but the virtual body has drawn none and its scroll box has no height; a frame later the body attaches its scroll
 * box and puts it back at the top, over a scroll made before. So until the cell is drawn, each frame measures again and
 * puts the box back where the row sits when it is not there, for a second at most.
 */
export function scrollRowIntoView(
  box: HTMLElement | null,
  rowId: string,
  columnId: string,
  indexOf: () => number,
): void {
  if (!box) return;
  const cellOf = () =>
    box.querySelector<HTMLElement>(
      `tr[data-row-id="${CSS.escape(rowId)}"] td[data-col-id="${CSS.escape(columnId)}"]`,
    );
  const now = cellOf();
  if (now) {
    // A test document without layout has no scrolling to do.
    now.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    holdRowInView(box, cellOf);
    return;
  }
  let tries = 60;
  const settle = () => {
    const cell = cellOf();
    if (cell) {
      cell.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      holdRowInView(box, cellOf);
      return;
    }
    const index = indexOf();
    if (index < 0) return;
    const scroller = [
      box.querySelector<HTMLElement>('[data-slot="data-grid-table-viewport"]'),
      box.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]'),
    ].find((el) => el !== null && el.scrollHeight > el.clientHeight);
    const drawn = box.querySelector<HTMLElement>("tbody tr[data-row-id]");
    if (scroller && drawn) {
      const top = Math.max(0, index * drawn.offsetHeight - scroller.clientHeight / 2);
      if (Math.abs(scroller.scrollTop - top) > drawn.offsetHeight) scroller.scrollTop = top;
    }
    if (tries-- > 0) requestAnimationFrame(settle);
  };
  settle();
}

/** A row of the table: a data row, or a group row holding the data rows under one value. */
type TableRow = GridRow & {
  /** Where the row stands in reading order, on through the groups; group rows have none. */
  rowNumber?: number;
  group?: { label: string; count: number; field: FieldKey; named?: true };
  subRows?: TableRow[];
};

const helper = createColumnHelper<typeof dataGridFeatures, TableRow>();

const isGroup = (row: TableRow) => row.group !== undefined;

/**
 * Width of the content area in ch, measured on the element itself so the density follows the real layout. Where a phone
 * shows cards there is no table to measure: once it is turned past 768 px the table is another element, and is measured
 * from then on (row NQ-E). A screen without cards draws its table on a phone too, and measures it there.
 */
function useWidthInCh(asCards: boolean) {
  const boxRef = useRef<HTMLDivElement>(null);
  const chRef = useRef<HTMLSpanElement>(null);
  const denseChRef = useRef<HTMLSpanElement>(null);
  const [widthCh, setWidthCh] = useState<number | null>(null);
  const [chPx, setChPx] = useState(8);
  const [denseChPx, setDenseChPx] = useState(7);
  // True once the width was read on the grid's own scroll viewport, the room the columns really get. Until then the
  // width is the outer box's, and the density chosen from it may still flip (normal to dense), which starts the virtual
  // body again: rows drawn anew, the selected cell lost. The region reports itself ready only after this.
  const [onViewport, setOnViewport] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    const ch = chRef.current;
    if (!box || !ch || asCards) return;
    // The room the columns really get is the grid's scroll viewport, inside the frame's border and padding: measured on
    // the outer box, the spare width shared out ran past it by those insets, which a slightly wider font (Linux, CI)
    // turned into a sideways scroll at 1440 (row 2e). The viewport mounts after the first measure, so it is watched too.
    let watched: Element | null = null;
    const measure = () => {
      const one = ch.getBoundingClientRect().width || 8;
      setChPx(one);
      setDenseChPx(denseChRef.current?.getBoundingClientRect().width || one);
      const viewport = box.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]');
      if (viewport && viewport !== watched) {
        watched = viewport;
        observer.observe(viewport);
      }
      setWidthCh((viewport ? viewport.clientWidth : box.getBoundingClientRect().width) / one);
      setOnViewport(viewport !== null);
    };
    const observer = new ResizeObserver(measure);
    const mounts = new MutationObserver(() => {
      if (box.querySelector('[data-slot="scroll-area-viewport"]') !== watched) measure();
    });
    measure();
    observer.observe(box);
    mounts.observe(box, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mounts.disconnect();
    };
  }, [asCards]);
  return { boxRef, chRef, denseChRef, widthCh, chPx, denseChPx, onViewport };
}

/**
 * The rows «Trước» and «Sau» walk (row ZL-4): the ones shown, in their order. A row that left the table by its own change
 * while its record is open (the filter it was found by no longer holds) keeps its place, right after the nearest row
 * before it that is still shown, until the record moves on. A person who changes the filters, the order or the grouping
 * (`view` is another object then) asked for another list: nothing is kept, and both buttons are off as in row 3a.
 */
function useWalkIds(
  ids: readonly string[],
  openId: string | null,
  view: unknown,
): readonly string[] {
  // The last list the open row stood in, and the arrangement it was read under.
  const [seen, setSeen] = useState({ ids, view });
  const sameView = seen.view === view;
  const inside = openId === null || ids.includes(openId);
  if ((inside || !sameView) && (seen.ids !== ids || !sameView)) setSeen({ ids, view });
  return useMemo(() => {
    const at = inside || !sameView ? -1 : seen.ids.indexOf(openId);
    if (at < 0 || openId === null) return ids;
    const before = seen.ids.slice(0, at).findLast((id) => ids.includes(id));
    const place = before === undefined ? 0 : ids.indexOf(before) + 1;
    return [...ids.slice(0, place), openId, ...ids.slice(place)];
  }, [ids, inside, openId, sameView, seen.ids]);
}

/**
 * The values a value column holds, in the order a reader expects: statuses in STATUS_ORDER, a column that declares an
 * order in that one with the values outside it last (row 3i), others as they come.
 */
export function filterOptions(column: TypedColumn, rows: readonly GridRow[]): FilterOption[] {
  if (filterModeOf(column) !== "values") return [];
  const seen = new Map<string, string>();
  for (const row of rows) {
    const value = row[column.field];
    if (value === null || value === undefined || value === "") continue;
    const key = String(value);
    if (!seen.has(key)) seen.set(key, columnCellText(column, value));
  }
  const options = [...seen.entries()].map(([value, label]) => ({ value, label }));
  const order: readonly string[] | undefined =
    column.filterBy?.as === "choice"
      ? column.filterBy.order
      : column.kind === "status"
        ? STATUS_ORDER
        : undefined;
  if (order) {
    const at = (value: string) => {
      const index = order.indexOf(value);
      return index === -1 ? order.length : index;
    };
    return options.sort((a, b) => at(a.value) - at(b.value));
  }
  return options;
}

function filtersFrom(state: ColumnFiltersState): ColumnFilters {
  const filters: ColumnFilters = {};
  for (const entry of state) filters[entry.id as FieldKey] = entry.value as ColumnFilter;
  return filters;
}

const LOCKED_IN = '[data-slot="data-region-scroll-content"] td[data-col-id]';
const LOCK_REASON = '[data-slot="cell-lock-reason"]';

/**
 * Why a locked cell does not open, shown beside it on a press (row 3i, AC-6): a tablet has no pointer to rest on the
 * cell, where the same words are the cell's title. One hint serves the whole region. The press goes on to the grid,
 * which selects the cell; the next press, key or scroll puts the hint away.
 */
function LockReasonHint({ region }: { region: RefObject<HTMLElement | null> }) {
  const [shown, setShown] = useState<{ reason: string; at: DOMRect } | null>(null);
  const open = shown !== null;

  useEffect(() => {
    const root = region.current;
    if (!root) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      // A control inside the cell (the mark of a value that differs) answers its own press.
      if (!target || target.closest("button, a, input")) return;
      const cell = target.closest(LOCKED_IN);
      const reason = cell?.querySelector(LOCK_REASON)?.textContent;
      if (cell && reason) setShown({ reason, at: cell.getBoundingClientRect() });
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [region]);

  useEffect(() => {
    if (!open) return;
    const away = () => setShown(null);
    const on = ["pointerdown", "keydown", "scroll", "resize"] as const;
    for (const name of on) window.addEventListener(name, away, true);
    return () => {
      for (const name of on) window.removeEventListener(name, away, true);
    };
  }, [open]);

  if (!shown) return null;
  const place = {
    "--cell-left": `${shown.at.left}px`,
    "--cell-top": `${shown.at.top}px`,
    "--cell-width": `${shown.at.width}px`,
    "--cell-height": `${shown.at.height}px`,
  } as CSSProperties;
  return createPortal(
    <Tooltip open>
      <TooltipTrigger
        render={
          <span
            aria-hidden="true"
            className="pointer-events-none fixed top-(--cell-top) left-(--cell-left) h-(--cell-height) w-(--cell-width)"
            style={place}
          />
        }
      />
      <TooltipContent data-lock-reason="" side="top">
        {shown.reason}
      </TooltipContent>
    </Tooltip>,
    document.body,
  );
}

/**
 * The shared grid of every data region: header, typed columns, one continuous run of rows, the region states
 * (design/states.md), and the sheet habits of row 2a — a selected cell moved by the keyboard, a range copied as
 * tab-separated text, sort by a header, one filter per column, rows grouped under one field, columns shown or hidden.
 * Screens give columns by field and rows; alignment, width, format, density and these habits follow the kind.
 */
export function DataRegion({
  title,
  columns,
  rows,
  status = "ready",
  onRetry,
  onCancel,
  emptyWhy,
  emptyAction,
  action,
  headAction,
  lead,
  toolbarFilter,
  rowActions,
  directActions,
  record,
  editable = false,
  cellEdit,
  initialFilters,
  groupBy,
  emptyGroup,
  initialView,
  onViewChange,
  hiddenAtFirst,
  phoneList,
  cellMark,
  unappliedFromAddress,
  rowSelection,
  addRow,
  lockFirstColumn = false,
  resizeName,
}: {
  title: string;
  columns: readonly TypedColumn[];
  rows: readonly GridRow[];
  status?: RegionStatus;
  /** Loads the region again; without it there is no «Thử lại» button. */
  onRetry?: () => void;
  /** Stops a long load; offered after ten seconds of loading. */
  onCancel?: () => void;
  /** Why this region is empty, in the screen's words; the general reason when absent. */
  emptyWhy?: string;
  emptyAction?: ReactNode;
  /** How the rows are shown beyond «Hiển thị» (the saved views): one group with it. The main button is `headAction`. */
  action?: RegionAction;
  /**
   * The page head's main button (the add button of the screen), already gated by PermittedAction. Full screen hides the page head,
   * so the region shows the same button in its toolbar there — one button, two places by mode (ruling V-1211-6).
   */
  headAction?: ReactNode;
  /**
   * A row drawn above the toolbar, such as the inventory's status chips (row IA-3, AC-2); on a phone, above the cards.
   * Its height is taken off the grid's viewport with the «Đang lọc» strip's (`--strip-height`). Without it the region
   * draws and measures as before.
   */
  lead?: ReactNode;
  /**
   * Row BH-4: a filter control at the left of the toolbar's one line; without it the left stays empty and the line is the
   * same (row BH-7). `told` names the column whose filter the control says, so its chip leaves the «Đang lọc» strip;
   * several controls, several columns (row BHH2). On a phone `node` stands where `lead` would. `door` changes the grid in
   * place. The left of the line is the named container `lead`, all the room the tools at the right leave.
   */
  toolbarFilter?: {
    node: ReactNode;
    told?: FieldKey | readonly FieldKey[];
    door?: Ref<RegionDoor>;
  };
  /** Each row's actions, shown as one «…» in a column pinned last; a row with nothing permitted shows none. */
  rowActions?: (row: GridRow) => RegionRowActions;
  /**
   * The words of every ordinary action a row can have, when there are one or two in all, none removes anything and a row
   * offers one at a time: each row then shows its action as a button instead of a «…» (design/behaviors.md, luật «…» 2;
   * row DT-11). The words also size the column.
   */
  directActions?: readonly string[];
  /** Rows open in the record panel. */
  record?: RegionRecord;
  /** Cells say where they are edited: in the cell or in the record panel, by kind. */
  editable?: boolean;
  /** Cells edited in place (row 4): which fields, under which permission, and the editor the screen draws. */
  cellEdit?: RegionCellEdit;
  /** Column filters the region opens with, e.g. a status shortcut of the App Shell. */
  initialFilters?: ColumnFilters;
  /** The field rows may be grouped under; the toolbar offers «Nhóm theo …» only when the screen names one. */
  groupBy?: FieldKey;
  /**
   * Row DT-9: names the group of a row whose grouping cell is empty (the inventory: its complex or project). Without it
   * such rows share the group «Chưa ghi». Keep it the same function while the rows are the same.
   */
  emptyGroup?: EmptyGroup;
  /**
   * The arrangement the region opens with (row 2c, a saved view): filters, sort, grouping, hidden columns.
   * Parts naming a column the region does not have are dropped. Wins over `initialFilters`. Give the region a new
   * `key` to open another one.
   */
  initialView?: GridView;
  /** Hears the arrangement after each change the person makes (and once on opening). */
  onViewChange?: (view: GridView) => void;
  /**
   * Columns that start hidden when no arrangement is given (row 19: a column offered in the Cột menu, off until the
   * person turns it on). A given `initialView` decides on its own.
   */
  hiddenAtFirst?: readonly FieldKey[];
  /** Row 2b: below 768 px the rows show as the screen's cards instead of the table. */
  phoneList?: RegionPhoneList<GridRow>;
  /**
   * A small mark the screen draws after a cell's value (row 3h: a value that differs from the shared catalog); null
   * for none. It never changes the cell's words or colour; a control inside it carries `data-cell-interactive`.
   */
  cellMark?: (row: GridRow, field: FieldKey) => ReactNode;
  /**
   * Filters the page address named that this region could not apply (row VP11-3, AC-8): told as a removable note in
   * the «Đang lọc» strip, never counted as a filter.
   */
  unappliedFromAddress?: { count: number; onRemove: () => void };
  /**
   * Row 16 (gui-link): rows the screen lets a person tick for one action — a tick box before each row number, one in the
   * number column's header for the rows shown, Shift+Space and Shift+click, and the screen's strip under the toolbar.
   * Absent, the region draws no tick at all and stays as it was.
   */
  rowSelection?: RowPick;
  /**
   * Row 12b: the screen's add row, drawn as the table's last row after every group (outside the virtual rows), and
   * under the empty region's words; never while loading, after an error, or in the phone list.
   */
  addRow?: (ctx: AddRowContext) => ReactNode;
  /**
   * Hỏi-8 of row VP10-3: the first column stays pinned and nothing offers to unpin it; its header is a plain sort button.
   * Only the inventory's unit code (AC-6); every other grid keeps the menu that pins and unpins its first column.
   */
  lockFirstColumn?: boolean;
  /**
   * Row BH-5: the table's name. Given, a person drags its columns' edges, and the widths they choose are kept in this
   * browser under that name, so two tables must never share one (tests/column-resize-shared.test.tsx reads them all).
   * Without it the table has no edge to drag and reads no kept width. A phone has none either.
   */
  resizeName?: string;
}) {
  // VP4: undefined until the browser knows the width; meanwhile both layouts are drawn and CSS shows one.
  const phoneLayout = usePhoneLayout();
  const isPhone = phoneLayout === true;
  const twoLayouts = phoneLayout === undefined && phoneList !== undefined;
  // One confirmation for every row's removing action: a row scrolled out of the virtual body keeps it open.
  const removing = useChange();
  const [opening] = useState(() => (initialView ? viewWithin(initialView, columns) : undefined));
  const [sorting, setSorting] = useState<SortingState>(() =>
    (opening?.sort ?? []).map((s) => ({ id: s.field, desc: s.direction === "desc" })),
  );
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(() =>
    Object.entries(opening?.filters ?? initialFilters ?? {})
      .filter(([, value]) => !filterIsEmpty(value))
      .map(([id, value]) => ({ id, value })),
  );
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    hiddenState(opening?.hidden ?? hiddenAtFirst ?? []),
  );
  const [grouped, setGrouped] = useState(opening?.grouped ?? false);
  const [expanded, setExpanded] = useState<ExpandedState>(true);
  const [selectedCells, setSelectedCells] = useState(0);
  // Editing in place (row 4): a cell opens only when the permission table gives the session the edit action, the
  // field is one the screen opened, and the row does not lock it.
  const permitted = useActionPermission();
  const [editing, setEditing] = useState<OpenCell | null>(null);
  /** The same, read by an editor that closes itself once its save is answered: another cell may be open by then. */
  const editingNow = useRef<OpenCell | null>(null);
  const editCell = useCallback((cell: OpenCell | null) => {
    editingNow.current = cell;
    setEditing(cell);
  }, []);
  useImperativeHandle(
    toolbarFilter?.door,
    (): RegionDoor => ({
      narrow: ({ field, value, hidden, overEditor = false, onDone }) => {
        const change = () => {
          const open = editingNow.current;
          if (open !== null) {
            // An editor that still asks holds the table; one whose row the screen has taken away is not drawn, and holds nothing.
            if (!overEditor && rows.some((row) => row.id === open.rowId)) return;
            editCell(null);
          }
          setColumnFilters((state) => [
            ...state.filter((entry) => entry.id !== field),
            ...(value === undefined || filterIsEmpty(value) ? [] : [{ id: field, value }]),
          ]);
          setColumnVisibility(hiddenState(hidden));
          onDone?.();
        };
        // The editor saves a beat after the pointer is up (cell-editor.tsx); this press is heard before that.
        if (editingNow.current === null) change();
        else setTimeout(change, 0);
      },
      hide: (hidden) => setColumnVisibility(hiddenState(hidden)),
    }),
    [rows, editCell],
  );
  // Screens build `cellEdit` anew on each of their renders (its editor closes over their state), so the rule below keeps
  // the one it was made from until what it decides changes — the action and the fields. Changing with every new object
  // made the columns new, and new columns draw every cell's content again: right after the grid opened (the screen
  // hears the first arrangement and renders once more) a cell a person or a test was on was replaced (VP11, G-2811-25).
  // `mine` is the session's own rule and does not change while the action and fields stay.
  const editRule = cellEdit ? `${cellEdit.action}|${cellEdit.fields.join(",")}` : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps -- kept by what it decides: `editRule`
  const ruleEdit = useMemo(() => cellEdit, [editRule]);
  const canEdit = useCallback(
    (row: GridRow, field: FieldKey): boolean => {
      if (!ruleEdit || !ruleEdit.fields.includes(field) || row.locked?.[field]) return false;
      return permitted(ruleEdit.action, ruleEdit.mine ? ruleEdit.mine(row) : true);
    },
    [permitted, ruleEdit],
  );
  // Full screen, like a sheet's: the whole page goes full screen (browser bars hidden, menus still open on top) and the
  // App Shell steps aside, so the region alone fills the screen. Esc, handled by the browser, leaves it.
  const shell = useShellFocus();
  const [fullScreen, setFullScreen] = useState(false);
  const canFullScreen = useSyncExternalStore(
    noSubscribe,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const setShellFocused = shell.setFocused;
  const fullScreenButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onChange = () => {
      if (document.fullscreenElement) return;
      setFullScreen(false);
      setShellFocused(false);
      // Back where the keyboard was: the button that entered full screen.
      requestAnimationFrame(() => fullScreenButtonRef.current?.focus());
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [setShellFocused]);
  // Leaving the screen in full screen (Back, a gesture, a link — row 2c, Ngoài-5 of 2a): the region goes, so it gives
  // the screen back to the App Shell and to the browser's own bars.
  useEffect(
    () => () => {
      setShellFocused(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    },
    [setShellFocused],
  );
  const toggleFullScreen = () => {
    if (fullScreen) {
      if (document.fullscreenElement) void document.exitFullscreen();
      setFullScreen(false);
      setShellFocused(false);
      return;
    }
    void document.documentElement.requestFullscreen().then(
      () => {
        setFullScreen(true);
        setShellFocused(true);
      },
      () => undefined,
    );
  };
  const {
    boxRef,
    chRef,
    denseChRef,
    widthCh,
    chPx: baseChPx,
    denseChPx,
    onViewport,
  } = useWidthInCh(phoneList !== undefined && isPhone);

  const filters = useMemo(() => filtersFrom(columnFilters), [columnFilters]);
  const activeFilterCount = columns.filter((c) => !filterIsEmpty(filters[c.field])).length;
  const sortBy: SortBy | null = sorting[0]
    ? { field: sorting[0].id as FieldKey, direction: sorting[0].desc ? "desc" : "asc" }
    : null;
  const groupColumn = groupBy ? columns.find((c) => c.field === groupBy) : undefined;
  const isGrouped = grouped && groupColumn !== undefined;
  const hiddenKey = columns
    .filter((c) => columnVisibility[c.field] === false)
    .map((c) => c.field)
    .join("|");
  const view = useMemo(
    (): GridView => ({
      filters,
      sort: sortBy ? [sortBy] : [],
      grouped: isGrouped,
      hidden: hiddenKey === "" ? [] : (hiddenKey.split("|") as FieldKey[]),
    }),
    [filters, sortBy?.field, sortBy?.direction, isGrouped, hiddenKey], // eslint-disable-line react-hooks/exhaustive-deps -- sortBy is a new object each render: keyed on its field and direction so the memo holds
  );
  const viewListener = useRef(onViewChange);
  useEffect(() => {
    viewListener.current = onViewChange;
  });
  useEffect(() => {
    viewListener.current?.(view);
  }, [view]);

  // Filter, then sort, then group: a sort orders rows inside each group, numbers run on through the groups.
  const shown = useMemo(
    () => [
      ...rows.filter((row) => row.muted),
      ...sortRows(
        filterRows(
          rows.filter((row) => !row.muted),
          columns,
          filters,
        ),
        columns,
        sortBy,
      ),
    ],
    [rows, columns, filters, sortBy?.field, sortBy?.direction], // eslint-disable-line react-hooks/exhaustive-deps -- sortBy is a new object each render: keyed on its field and direction so the memo holds
  );
  const data = useMemo((): TableRow[] => {
    if (!isGrouped || !groupColumn) {
      const numbers = rowNumbers(shown);
      return shown.map((row) => ({ ...row, rowNumber: numbers.get(row.id) }));
    }
    const groups = groupRows(shown, groupColumn, emptyGroup);
    const numbers = rowNumbers(groups);
    return groups.map((g): TableRow => ({
      id: g.id,
      group: {
        label: g.label,
        count: g.rows.length,
        field: groupColumn.field,
        ...(g.named ? { named: true } : {}),
      },
      subRows: g.rows.map((row) => ({ ...row, rowNumber: numbers.get(row.id) })),
    }));
  }, [shown, isGrouped, groupColumn, emptyGroup]);
  // Ids of the data rows in the order they are read (through the groups): the record panel steps through them.
  const readingIds = useMemo(
    () => data.flatMap((row) => (row.subRows ? row.subRows.map((sub) => sub.id) : [row.id])),
    [data],
  );

  // Widths follow the rows the region holds, not the rows a filter leaves, so columns do not jump while typing.
  const fitted = useMemo(
    () =>
      columns.map((column) =>
        fittedWidthCh(
          column,
          rows.map((row) => row[column.field]),
        ),
      ),
    [columns, rows],
  );
  const full = useMemo(
    () =>
      columns.map((column) =>
        fullWidthCh(
          column,
          rows.map((row) => row[column.field]),
        ),
      ),
    [columns, rows],
  );
  const options = useMemo(
    () => new Map(columns.map((column) => [column.field, filterOptions(column, rows)])),
    [columns, rows],
  );
  // The row-number column counts too: digits of the last row number, or a tick box where it is wider, plus padding.
  const rowNumberCh = Math.max(String(rows.length).length, rowSelection ? TICK_BOX_CH : 0) + 3;
  /**
   * The narrowest a column may be, in ch of the given text size: a number's rule, a short code, and for the first
   * column its whole title and sort button (fixed pixels, so dense text needs more ch). Applied BEFORE the spare room is
   * shared and before density is chosen, so the columns always fit the region they are measured for (row 2e: applied
   * after, they pushed the eighth column out at 1440 wherever the font ran a little wider).
   */
  const floorCh = useCallback(
    (i: number, px: number): number => {
      const column = columns[i];
      if (!column) return 0;
      const kindFloor = filterModeOf(column) === "number" ? FILTER_MIN_CH : TEXT_FILTER_MIN_CH;
      // The first column's header keeps its whole title and sort button; others may cut their title.
      const headerFloor = i === 0 ? (column.header.length * baseChPx + HEADER_CONTROLS_PX) / px : 0;
      return Math.max(kindFloor, headerFloor);
    },
    [columns, baseChPx],
  );
  const hasRowActions = rowActions !== undefined;
  const actionsCh = rowActionsCh(directActions);
  const totalMinCh = minimumGridCh(
    rowNumberCh,
    fitted.reduce((sum, w, i) => sum + Math.max(w, floorCh(i, baseChPx)), 0),
    hasRowActions,
    actionsCh,
  );
  // Full screen is for seeing the most rows, as on a sheet: rows stay dense there whatever the width.
  const density = fullScreen
    ? "dense"
    : widthCh === null
      ? "normal"
      : densityFor(totalMinCh, widthCh);
  // Dense rows use the smaller text, so their columns are sized in the smaller text's ch: a grid that overflows in
  // normal text shrinks with its text instead of keeping normal-text widths. Density itself is decided in normal ch.
  const chPx = density === "dense" ? denseChPx : baseChPx;
  // Spare room on a wide screen goes to columns that cut their text (a long project name), never below the fit.
  // The filter row is always there (row 2e, owner 2026-11-13): every column is at least wide enough to type a short rule.
  const widths = useMemo(() => {
    const floored = fitted.map((w, i) => Math.max(w, floorCh(i, chPx)));
    const room = columnRoomCh(widthCh, baseChPx, chPx, rowNumberCh, hasRowActions, actionsCh);
    // When the floors push the columns past the room (dense text still too wide, as on a font a little wider than
    // here), the columns that already cut their text — a long project name — give the difference back first, never
    // below their own floor; columns that show their text whole keep it (row 2e: eight columns at 1440 on CI).
    // Only when giving back makes them fit: a phone's grid scrolls sideways anyway, and squeezing a column there helps
    // nobody.
    const cutting = floored
      .map((w, i) => ({ i, cut: (full[i] ?? w) - w }))
      .filter((c) => c.cut > 0)
      .sort((a, b) => b.cut - a.cut);
    const canGive = cutting.reduce(
      (sum, { i }) => sum + Math.max(0, (floored[i] ?? 0) - floorCh(i, chPx)),
      0,
    );
    const over = room === null ? 0 : floored.reduce((sum, w) => sum + w, 0) - room;
    if (over > 0 && over <= canGive) {
      let short = over;
      for (const { i } of cutting) {
        if (short <= 0) break;
        const give = Math.min(short, (floored[i] ?? 0) - floorCh(i, chPx));
        if (give <= 0) continue;
        floored[i] = (floored[i] ?? 0) - give;
        short -= give;
      }
    }
    const spread = spreadSpareCh(
      floored,
      full.map((w, i) => Math.max(w, floored[i] ?? 0)),
      room,
    );
    // While grouped, the grouping column also holds the group's open-close button in front of its label.
    return spread.map((w, i) =>
      isGrouped && columns[i]?.field === groupColumn?.field ? w + GROUP_TOGGLE_CH : w,
    );
  }, [
    fitted,
    full,
    widthCh,
    baseChPx,
    chPx,
    rowNumberCh,
    hasRowActions,
    actionsCh,
    floorCh,
    isGrouped,
    columns,
    groupColumn,
  ]);

  // On a narrow region with row actions the two pinned sides would cover each other (a phone): only the row numbers and
  // the first column stay frozen there (below), and that first column is held to the rest of the frozen share.
  const pinnedCh =
    rowNumberCh + widths.slice(0, FROZEN_COLUMNS).reduce((sum, w) => sum + w, 0) + actionsCh;
  const pinnedTooWide =
    rowActions !== undefined && widthCh !== null && pinnedCh > widthCh * PINNED_SHARE;
  const firstCapCh =
    pinnedTooWide && widthCh !== null
      ? frozenFirstColumnCapCh(
          (widthCh * baseChPx) / chPx,
          rowNumberCh,
          floorCh(0, chPx),
          actionsCh,
        )
      : null;

  // Row BH-5: the edges a person drags. The edges read their widths from a context (ColumnResizeProvider), not from here.
  const resizable = resizeName !== undefined && !isPhone;
  const columnWidths = useColumnWidths(resizable ? resizeName : undefined);

  // Header cells, kept apart from the widths: a header renderer is a component to the table, so a new one each time the
  // widths move (a scroll bar coming or going as rows filter out) would draw the filter boxes again and drop the focus
  // of the box being typed in (row 2c, Ngoài-4 of 2a).
  const headers = useMemo(
    () =>
      columns.map(
        (column, index) =>
          helper.accessor((row: TableRow) => row[column.field], {
            id: column.field,
            header: ({ column: tableColumn }) => (
              <div data-slot="sheet-header" className="flex w-full min-w-0 flex-col py-1">
                {/* The mark of a filtered column after its title (row VP11-3, AC-5); it reads the column's filter
                    itself, so this renderer stays the same function while a box is typed in. */}
                <div
                  className={cn(
                    "flex min-w-0 items-center gap-1",
                    column.align === "right" && "justify-end",
                    // A title longer than its dragged column is cut at the cell's side, not drawn over the next title.
                    // On the left the box reaches 4 px further: the focus ring of the sort button is drawn there.
                    resizable && "-me-2 overflow-x-clip pe-2",
                    resizable &&
                      (column.align === "right" ? "-ms-2 justify-end-safe ps-2" : "-ms-3 ps-3"),
                  )}
                >
                  <DataGridColumnHeader
                    column={index === 0 && lockFirstColumn ? pinLocked(tableColumn) : tableColumn}
                    title={column.header}
                    className={column.align === "right" ? "ms-auto" : undefined}
                  />
                  <FilterMark column={tableColumn} />
                </div>
                <ColumnFilterCell
                  spec={column}
                  column={tableColumn}
                  options={options.get(column.field) ?? []}
                />
                {resizable ? (
                  <ColumnResizeHandle columnId={column.field} title={column.header} />
                ) : null}
              </div>
            ),
          }).header,
      ),
    [columns, options, lockFirstColumn, resizable],
  );

  const recordAddress = record?.address;
  const addressNavigate = useRef<RecordNavigate | null>(null);
  const onAddressReady = useCallback((navigate: RecordNavigate) => {
    addressNavigate.current = navigate;
  }, []);
  // The selection follows the record (VP11-2, AC-6), moved where the record is moved: see `selectRecordRow` below.
  const recordMoved = useRef<(open: string | null) => void>(() => {});
  const onAddressMove = useCallback(
    (open: string | null, draftOpen: boolean) => recordMoved.current(draftOpen ? DRAFT_OPEN : open),
    [],
  );
  // The one open record (VP11-2): the region holds the page address and hands it to the panel, so the tinted row, the
  // selected cell and the panel read the same record in the same render — no effect reports it back. A page that keeps
  // the record in its own address says which one is open.
  const pageAddress = useRecordAddress(undefined, onAddressMove);
  const openRow: string | null = recordAddress
    ? recordAddress.openId
    : record
      ? pageAddress.draftOpen
        ? DRAFT_OPEN
        : pageAddress.openId
      : null;
  // Hiding a column changes no list, so it is not part of the arrangement.
  const arrangement = useMemo(
    () => ({ filters, field: sortBy?.field, direction: sortBy?.direction, isGrouped }),
    [filters, sortBy?.field, sortBy?.direction, isGrouped],
  );
  const walkIds = useWalkIds(
    readingIds,
    openRow !== null && rows.some((row) => row.id === openRow) ? openRow : null,
    arrangement,
  );
  const openRowRef = useRef<string | null>(null);
  const followingRef = useRef<string | null>(null);
  // A layout effect, so the row is current before any effect of the same render reads a selection (VP11-2); a move of
  // the record also sets it at once, before the selection moves (`selectRecordRow`).
  useLayoutEffect(() => {
    openRowRef.current = openRow;
    followingRef.current = null;
  }, [openRow]);
  // A page's own address moves the selection the same way, where it is navigated.
  const controlledNavigate = useCallback(
    (id: string | null) => {
      recordAddress?.navigate(id);
      recordMoved.current(id);
    },
    [recordAddress],
  );
  const openRecord = record
    ? (id: string) => {
        if (recordAddress) controlledNavigate(id);
        else addressNavigate.current?.(id);
      }
    : undefined;
  const opensRecord = record !== undefined;
  // Closing the record gives focus back to the row's unit code and makes its cell the grid's selected cell, so the
  // sheet keys run on from there at once (ruling D-1211-19). The code button hands any navigation key to the grid.
  const selectionApi = useRef<DataGridCellSelectionApi | null>(null);
  // After a row's remove, the grid selects the next row's cell in the same column (ledger row focus-after-action).
  const focusGridCell = useCallback(
    (rowId: string, columnId: string) => selectionApi.current?.focusCell(rowId, columnId),
    [],
  );
  const selectCellRef = useRef<((id: string) => void) | null>(null);
  const firstField = columns[0]?.field;
  const selectable = rowSelection !== undefined;
  const rowIds = useRef<ReadonlySet<string>>(new Set());
  useEffect(() => {
    rowIds.current = new Set(rows.map((row) => row.id));
  }, [rows]);
  const returnFocusToCell = useCallback((id: string) => {
    // Its row was taken away while the record was open (row NQ-E): the keyboard goes on from the list itself.
    if (!rowIds.current.has(id)) return focusRegion(regionRef.current);
    selectCellRef.current?.(id);
    return false;
  }, []);
  const handOverKey = useCallback(
    (id: string, event: KeyboardEvent<HTMLElement>) => {
      const api = selectionApi.current;
      if (!api || !firstField) return;
      // Copy: focus moves to the grid before the browser fires its copy, so the grid copies its selected cells.
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") {
        api.focusCell(id, firstField);
        return;
      }
      if (!GRID_KEYS.has(event.key)) return;
      event.preventDefault();
      api.focusCell(id, firstField);
      document.activeElement?.dispatchEvent(
        new globalThis.KeyboardEvent("keydown", {
          key: event.key,
          code: event.code,
          shiftKey: event.shiftKey,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          altKey: event.altKey,
          bubbles: true,
          cancelable: true,
        }),
      );
    },
    [firstField],
  );
  const openRef = useRef(openRecord);
  const handOverKeyRef = useRef(handOverKey);
  useEffect(() => {
    openRef.current = openRecord;
    handOverKeyRef.current = handOverKey;
  });

  // Row 16: the rows shown, in the order shown (through the groups), for the header box and a Shift+click range; the
  // last row ticked is where a range starts.
  const shownIds = useMemo(
    () =>
      selectable
        ? data.flatMap((row) =>
            isGroup(row) ? (row.subRows ?? []).map((sub) => sub.id) : [row.id],
          )
        : [],
    [data, selectable],
  );
  const tickAnchor = useRef<string | null>(null);
  const rowTicks: RowTicks | null = rowSelection
    ? {
        shownIds,
        tick: (id, range) => {
          const from = tickAnchor.current === null ? -1 : shownIds.indexOf(tickAnchor.current);
          const to = shownIds.indexOf(id);
          tickAnchor.current = id;
          if (!range || from < 0 || to < 0) {
            rowSelection.toggle(id);
            return;
          }
          // The range takes the clicked row's new state: ticks the rows not ticked, or unticks the ticked ones.
          const on = !rowSelection.ticked(id);
          const span = shownIds.slice(Math.min(from, to), Math.max(from, to) + 1);
          rowSelection.toggleShown(span.filter((r) => rowSelection.ticked(r) !== on));
        },
      }
    : null;

  // The group label sits in the grouping column, or in the first data column shown when that one is hidden.
  const visibleFields = columns
    .map((column) => column.field)
    .filter((field) => columnVisibility[field] !== false);
  const groupLabelField =
    groupColumn && visibleFields.includes(groupColumn.field) ? groupColumn.field : visibleFields[0];
  // The group's row count sits in the next column shown, so the label keeps its column's whole width. A name the screen
  // gave (row DT-9) is not a value of the grouping column: it stands with the count, where it has room, and the grouping
  // cell says «—» as the rows under it do.
  const groupCountField =
    visibleFields[visibleFields.indexOf(groupLabelField as FieldKey) + 1] ?? groupLabelField;

  // Frozen columns: the row numbers and the first columns at the start, the row actions at the end. Pinning is the
  // person's to change (the header menu); the row actions always stay last. On a narrow region with row actions the
  // two pinned sides would cover each other (a phone), so only the row numbers and the first column stay frozen there.
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(() => ({
    // Row BH-7: a table of no more columns than those keeps its last one free. With none left to scroll, a dragged edge
    // had nobody to take room from or give it to.
    start: [
      ROW_NUMBER_ID,
      ...columns.slice(0, Math.min(FROZEN_COLUMNS, columns.length - 1)).map((c) => c.field),
    ],
    end: [],
  }));
  // Hỏi-8 (`lockFirstColumn`, the inventory): the row numbers and the first column lead the start side whatever the
  // person pinned since, in that order. Every other grid keeps the person's pinning as before.
  const shownPinning = useMemo((): ColumnPinningState => {
    const lockedStart = [ROW_NUMBER_ID, ...(firstField ? [firstField] : [])];
    const personStart = columnPinning.start ?? [];
    const lockedPinning = pinnedTooWide
      ? lockedStart
      : [...lockedStart, ...personStart.filter((id) => !lockedStart.includes(id))];
    const freePinning = pinnedTooWide
      ? personStart.filter((id) => id === ROW_NUMBER_ID || id === firstField)
      : personStart;
    return {
      start: lockFirstColumn ? lockedPinning : freePinning,
      end: hasRowActions
        ? [...(columnPinning.end ?? []).filter((id) => id !== ROW_ACTIONS_ID), ROW_ACTIONS_ID]
        : (columnPinning.end ?? []),
    };
  }, [columnPinning, pinnedTooWide, lockFirstColumn, hasRowActions, firstField]);

  // Row BH-5: every column as the grid draws it, in the order it stands on screen, at its automatic width. Which columns
  // stay put is decided above from those widths, so dragging a column never lets the second frozen one go.
  const ownColumns = useMemo((): LaidColumn[] => {
    const start = shownPinning.start ?? [];
    const end = shownPinning.end ?? [];
    const place = (id: string) => (start.includes(id) ? 0 : end.includes(id) ? 2 : 1);
    const rank = (id: string) => (place(id) === 0 ? start.indexOf(id) : end.indexOf(id));
    const own = (id: string, ch: number): LaidColumn => ({
      id,
      own: Math.floor(ch * chPx),
      min: 0,
      frozen: place(id) !== 1,
      atEnd: place(id) === 2,
      resizable: false,
    });
    return [
      own(ROW_NUMBER_ID, rowNumberCh),
      ...columns.map((column, i) => ({
        ...own(
          column.field,
          i === 0 && firstCapCh !== null
            ? Math.min(widths[i] ?? column.widthCh, firstCapCh)
            : (widths[i] ?? column.widthCh),
        ),
        min: Math.floor(floorCh(i, chPx) * chPx),
        resizable: true,
      })),
      ...(hasRowActions ? [own(ROW_ACTIONS_ID, actionsCh)] : []),
    ].sort((a, b) => place(a.id) - place(b.id) || rank(a.id) - rank(b.id));
  }, [
    columns,
    widths,
    firstCapCh,
    rowNumberCh,
    chPx,
    floorCh,
    hasRowActions,
    actionsCh,
    shownPinning,
  ]);
  const roomPx = widthCh === null ? null : Math.round(widthCh * baseChPx);
  const shownColumns = useMemo(
    () => ownColumns.filter((column) => columnVisibility[column.id] !== false),
    [ownColumns, columnVisibility],
  );
  const keptWidths = columnWidths.widths;
  const boxes = useMemo(
    () => layOut(shownColumns, keptWidths, roomPx),
    [shownColumns, keptWidths, roomPx],
  );
  // With no dragged column on screen the grid is drawn from the automatic widths, exactly as a table with no edges.
  const dragged = visibleFields.some((field) => keptWidths[field] !== undefined);
  const drawnBoxes = dragged ? boxes : null;
  const sizes = useMemo(
    () =>
      Object.fromEntries(
        ownColumns.map(({ id, own }) => [id, drawnBoxes?.get(id)?.width ?? own]),
      ) as Record<string, number>,
    [ownColumns, drawnBoxes],
  );
  const laidPx = [...boxes.values()].reduce((sum, box) => sum + box.width, 0);
  // The table stays as wide as its columns, and the room after the last one stays empty: the browser would share it out.
  const tableWidthPx =
    dragged && roomPx !== null && Math.abs(laidPx - roomPx) > 0.5 ? laidPx : undefined;
  const { gridBox, keepPlace, onGridScroll } = useKeptPlace(boxes);
  const keepWidths = columnWidths.set;
  const columnResize = useMemo(() => {
    if (!resizable) return null;
    const set = (id: string, width: number | null) =>
      keepWidths(takeEdge(shownColumns, keptWidths, roomPx, id, width));
    return {
      box: (id: string) => boxes.get(id),
      set,
      drop: (id: string, width: number, by: number) => {
        if (Math.abs(by) >= 1) keepPlace(by, boxes.get(id)?.atEnd ?? false);
        set(id, width);
      },
    };
  }, [resizable, boxes, shownColumns, keptWidths, roomPx, keepWidths, keepPlace]);

  const columnDefs = useMemo(
    () => [
      helper.display({
        id: ROW_NUMBER_ID,
        // Row 16: a region with rows to tick has the box for the rows shown in the place of the column's sign.
        header: selectable ? () => <RowNumberHeader /> : GRID_COPY.rowNumberHeader,
        size: sizes[ROW_NUMBER_ID],
        enableHiding: false,
        enableSorting: false,
        enableCellSelection: false,
        cell: (info) => {
          if (isGroup(info.row.original)) return null;
          const n = info.row.original.rowNumber;
          // Row 16: the tick box at the cell's left, named by the row's first column (its code); the number is not
          // shown while the box is (RowNumberText).
          const tick = selectable ? (
            <RowTick
              id={info.row.original.id}
              code={firstField ? String(info.row.original[firstField] ?? "") : ""}
            />
          ) : null;
          const number = <RowNumberText n={n} selectable={selectable} />;
          return (
            <>
              {tick}
              {/* Placed against the cell, not the number, so it draws the row's left edge. */}
              {opensRecord ? <OpenRowMark id={info.row.original.id} /> : null}
              {info.row.original.muted ? (
                <span data-row-muted="" aria-hidden="true" hidden />
              ) : null}
              {number}
            </>
          );
        },
        meta: {
          headerTitle: GRID_COPY.rowNumberLabel,
          // Row 16: the header's box is placed against the header cell, as the rows' boxes are against theirs; a frozen
          // header is sticky already.
          headerClassName: "relative text-center",
          // A frozen cell is sticky already; a plain one is placed so the open-row mark sits against it.
          cellClassName: "relative text-center",
        },
      }),
      ...columns.map((column, index) =>
        helper.accessor((row: TableRow) => row[column.field], {
          id: column.field,
          header: headers[index],
          size: sizes[column.field],
          // The first column names the row (the unit code) and always stays; any other may be hidden.
          enableHiding: index !== 0,
          // Filters are the region's own rules (grid-view.ts); the table runs none of its own.
          filterFn: () => true,
          cell: (info) => {
            const row = info.row.original;
            if (row.group) {
              const count = (
                <Badge variant="secondary" size="sm" data-slot="group-count">
                  {GRID_COPY.sheet.groupCount(row.group.count)}
                </Badge>
              );
              const alone = groupCountField === groupLabelField;
              if (row.group.named && column.field === groupCountField) {
                return (
                  <span data-slot="group-name" className="flex w-max items-center gap-2">
                    {alone ? <DataGridTableRowExpand row={info.row} indent={0} /> : null}
                    <span data-slot="group-name-text" className="font-medium">
                      {row.group.label}
                    </span>
                    {count}
                  </span>
                );
              }
              if (column.field === groupLabelField) {
                return (
                  <span data-slot="group-label" className="flex min-w-0 items-center gap-1">
                    <DataGridTableRowExpand row={info.row} indent={0} />
                    <span className="truncate font-medium">
                      {row.group.named ? EMPTY : row.group.label || GRID_COPY.sheet.groupEmpty}
                    </span>
                    {alone ? count : null}
                  </span>
                );
              }
              return column.field === groupCountField ? count : null;
            }
            const typed = (
              <TypedCell
                kind={column.kind}
                // A column that shows codes by label draws the label (row BH-6); the cell's value stays the code.
                value={
                  column.valueLabels ? columnCellText(column, info.getValue()) : info.getValue()
                }
                tone={column.valueTones?.[String(info.getValue())]}
                transaction={row.transaction}
                lockedReason={row.locked?.[column.field]}
                editMode={editable ? editModeFor(column.kind) : undefined}
                pencil={
                  canEdit(row as GridRow, column.field)
                    ? "shown"
                    : editRule.split("|")[1]?.split(",").includes(column.field)
                      ? "room"
                      : undefined
                }
              />
            );
            const mark = cellMark?.(row as GridRow, column.field) ?? null;
            const cell =
              mark === null ? (
                typed
              ) : (
                // The mark sits right after the value, on its line; a text value too long gives way with an ellipsis.
                <span
                  data-slot="cell-with-mark"
                  className={cn(
                    "flex w-full min-w-0 items-center gap-1 whitespace-nowrap",
                    column.align === "right" ? "justify-end" : "justify-start",
                  )}
                >
                  {typed}
                  {mark}
                </span>
              );
            if (index !== 0 || !opensRecord) return cell;
            const id = row.id;
            return (
              // The negative margin keeps the row at the grid's density height: the button is taller than the text.
              // It may not grow past its cell: a long value is cut like every other text cell (row 6, sent).
              <span className="-my-1 inline-flex max-w-full min-w-0">
                <RecordCodeLink
                  id={id}
                  onOpen={(open) => openRef.current?.(open)}
                  onKeyDown={(event) => handOverKeyRef.current(id, event)}
                >
                  {cell}
                </RecordCodeLink>
              </span>
            );
          },
          meta: {
            headerTitle: column.header,
            headerClassName: cn(
              column.align === "right" ? "text-right" : "text-left",
              // The edge a person drags is placed against its header cell.
              resizable && "relative",
              NO_UNPIN_CLASS,
            ),
            cellClassName: column.align === "right" ? "text-right" : "text-left",
            // A copy carries the words the cell shows; nothing in the grid is written from here (rows 4, 5 edit).
            cellEdit: {
              editable: (row: TableRow) => !row.group && canEdit(row as GridRow, column.field),
              format: (value: unknown, row: TableRow) =>
                row.group
                  ? column.field === (row.group.named ? groupCountField : groupLabelField)
                    ? row.group.label
                    : ""
                  : columnCellText(column, value, row.transaction),
            },
          },
        }),
      ),
      ...(rowActions
        ? [
            helper.display({
              id: ROW_ACTIONS_ID,
              header: () => <span className="sr-only">{GRID_COPY.rowActions.column}</span>,
              size: sizes[ROW_ACTIONS_ID],
              enableHiding: false,
              enableSorting: false,
              cell: (info) => {
                const row = info.row.original;
                if (isGroup(row)) return null;
                const offer = rowActions(row as GridRow);
                const title = String(
                  cellText(
                    columns[0]?.kind ?? "text",
                    row[firstField as FieldKey],
                    row.transaction,
                  ),
                );
                return (
                  <span data-row-actions-for={row.id} className="-my-1 flex justify-end">
                    <RowActions
                      actions={offer.actions}
                      mine={offer.mine}
                      title={title}
                      run={removing.run}
                      inGrid
                      direct={directActions !== undefined}
                      focusCell={focusGridCell}
                    />
                  </span>
                );
              },
              meta: {
                headerTitle: GRID_COPY.rowActions.column,
                headerClassName: "text-right",
                cellClassName: "text-right",
                cellEdit: { editable: false, format: () => "" },
              },
            }),
          ]
        : []),
    ],
    [
      rowActions,
      directActions,
      removing.run,
      focusGridCell,
      firstField,
      editRule,
      columns,
      editable,
      opensRecord,
      sizes,
      resizable,
      headers,
      groupLabelField,
      groupCountField,
      canEdit,
      cellMark,
      selectable,
    ],
  );

  const table = useTable({
    features: dataGridFeatures,
    data,
    columns: columnDefs,
    getRowId: (row: TableRow) => row.id,
    getSubRows: (row: TableRow) => row.subRows,
    // Filters, sort and groups are the region's own pure rules (grid-view.ts); the table only shows their result.
    manualSorting: true,
    manualFiltering: true,
    autoResetExpanded: false,
    state: { sorting, columnFilters, columnVisibility, expanded, columnPinning: shownPinning },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnPinningChange: setColumnPinning,
    onExpandedChange: setExpanded,
    // One continuous run: every row is on the single page, the virtual body mounts only the rows in view.
    initialState: {
      pagination: { pageIndex: 0, pageSize: Number.MAX_SAFE_INTEGER },
    },
  });
  useEffect(() => {
    selectCellRef.current = (id) => {
      if (firstField && table.setFocusedCell) table.setFocusedCell(id, firstField);
    };
  });

  // The selection follows the record (VP11-2, AC-6): when the record moves to a row the selection is not on («Sau»,
  // «Trước», the open button, back and forward), that row's cell in the same column becomes the selected cell and the
  // row comes into the grid's view. It runs where the record is moved, so the record and the selection change in one
  // render; the open row is set first, so the new selection reads it and does not send the record back. Document focus
  // stays where it is (on «Sau»), so the walking buttons keep working.
  // A layout effect: the page address is read in a plain effect of useRecordAddress, declared above this one, once the
  // region has mounted (a link naming a record, a reload). Layout effects all run before plain ones, so that first read
  // finds this function and not the empty one (S4 round 7: the row was tinted, but the selection stayed off it and the
  // row stayed out of view). The rows are in the table by then; the body draws them later, which scrollRowIntoView
  // waits for.
  useLayoutEffect(() => {
    recordMoved.current = (open) => {
      openRowRef.current = open;
      followingRef.current = null;
      if (open === null || open === DRAFT_OPEN || !table.setFocusedCell) return;
      const focused = table.getFocusedCell?.();
      if (focused?.row.id === open) return;
      const column =
        focused && focused.column.getIsVisible() ? focused.column.id : (firstField ?? null);
      if (column === null) return;
      table.setFocusedCell(open, column);
      scrollRowIntoView(boxRef.current, open, column, () =>
        table.getRowsInDisplayOrder().findIndex((row) => row.id === open),
      );
    };
  });

  // The grid scrolls inside its own viewport; keyboard users must be able to reach and scroll it (WCAG 2.1.1). With cell
  // selection the grid table itself is the one keyboard stop, from the server HTML on (ReUI renders it focusable): focus
  // on the table is what moves the selected cell. ReUI's scroll area takes no props for its viewport, so the region
  // names the viewport and the table once the page runs.
  useEffect(() => {
    const viewport = boxRef.current?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    );
    if (!viewport) return;
    viewport.setAttribute("role", "region");
    viewport.setAttribute("aria-label", title);
    viewport.querySelector('table[data-slot="data-grid-table"]')?.setAttribute("aria-label", title);
    // Frozen columns and the sticky header never cover the selected cell (design/behaviors.md, focus): the browser
    // scrolls a cell into view past them, as far as the frozen columns are wide and the header is tall.
    const scrollingBox =
      viewport.querySelector<HTMLElement>('[data-slot="data-grid-table-viewport"]') ?? viewport;
    const frozen = [...viewport.querySelectorAll<HTMLElement>("thead th[data-pinned]")];
    const frozenWidth = frozen.reduce((sum, th) => sum + th.getBoundingClientRect().width, 0);
    const headHeight = viewport.querySelector("thead")?.getBoundingClientRect().height ?? 0;
    for (const box of new Set([scrollingBox, viewport])) {
      box.style.scrollPaddingLeft = `${Math.round(frozenWidth)}px`;
      box.style.scrollPaddingTop = `${Math.round(headHeight)}px`;
    }
  });

  // The keys of a selected cell: one rule, src/components/candidate/grid-keys.ts. «edit» is left to the grid, which
  // opens the editor through onCellEditRequest as F2 does; an editor's own keys never come here (it is outside the body).
  const onGridKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    // Row BH-5: so does a column's edge: Enter there gives the column its width back, whatever cell was chosen before.
    if ((event.target as Element).closest?.(`[data-slot="${RESIZE_HANDLE_SLOT}"]`)) return;
    // So does every control of a column's head: Enter or Space on its filter or its sort button works that control, and a
    // space typed in its filter box is a letter, whatever cell was chosen before. And so does what such a control opens:
    // the list of values is drawn outside the grid, but React still brings its keys here.
    if (!event.currentTarget.contains(event.target as Node)) return;
    if ((event.target as Element).closest?.(HEAD_CONTROLS)) return;
    if (rowSelection && shiftSpace(event)) {
      // Row 16: Shift+Space ticks or unticks the selected cell's row; Space alone still opens the record.
      const id = table.getFocusedCell?.()?.row.id;
      if (!id || id.startsWith(GROUP_ID_PREFIX)) return;
      event.preventDefault();
      event.stopPropagation();
      rowTicks?.tick(id, false);
      return;
    }
    if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return;
    // The add row's input keeps its own keys: Enter there adds, never acts on the cell selected before.
    if ((event.target as Element).closest?.(`[data-slot="${ADD_ROW_SLOT}"]`)) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    const focused = table.getFocusedCell?.();
    const id = focused?.row.id;
    if (!focused || !id || id.startsWith(GROUP_ID_PREFIX)) return;
    const action = gridKeyAction(event.key, {
      editable: canEdit(focused.row.original as GridRow, focused.column.id as FieldKey),
      rowActions: focused.column.id === ROW_ACTIONS_ID,
      opensRecord,
    });
    if (action === "menu") {
      const trigger = document.querySelector<HTMLElement>(
        `[data-row-actions-for="${CSS.escape(id)}"] [data-slot="row-actions"]`,
      );
      if (!trigger) return;
      event.preventDefault();
      event.stopPropagation();
      trigger.click();
      return;
    }
    if (action !== "record") return;
    event.preventDefault();
    event.stopPropagation();
    openRef.current?.(id);
  };

  // Closing the editor gives the keyboard back to the grid: the edited cell is still the selected cell, so arrows carry
  // on from it; `next` moves on as Tab does. An editor closes itself only (row NQ-B): one whose save is answered after
  // it was left moves neither the editor open now nor the focus.
  const closeEditor = useCallback(
    (cell: OpenCell, move?: "next") => {
      if (editingNow.current !== cell) return;
      editCell(null);
      requestAnimationFrame(() => {
        const viewport = document.querySelector<HTMLElement>(
          `[data-slot="data-region-scroll-content"] [tabindex="0"]`,
        );
        viewport?.focus();
        if (move === "next")
          viewport?.dispatchEvent(
            new globalThis.KeyboardEvent("keydown", { key: "Tab", bubbles: true }),
          );
      });
    },
    [editCell],
  );

  // The open record follows the selected row (VP11-2, AC-4, AC-5): a cell of another row, chosen by a click, an arrow or
  // Tab, moves the record there, in place in the address (Hỏi-1), through the panel's question when something is typed.
  // A range grown with Shift keeps its anchor, so the record stays with the anchor.
  const followRef = useRef<(rowId: string | null) => void>(() => {});
  useEffect(() => {
    followRef.current = (rowId) => {
      const to = followTarget(
        openRowRef.current,
        rowId,
        rowId?.startsWith(GROUP_ID_PREFIX) ?? false,
        readingIds,
      );
      // One question per row: the snapshots of the same selection while the record is on its way are one move.
      if (to === null) followingRef.current = null;
      if (to === null || to === followingRef.current) return;
      followingRef.current = to;
      // Staying with what was typed puts the selection back on the open row, so choosing the other row asks again.
      const onStay = () => {
        followingRef.current = null;
        const open = openRowRef.current;
        const column = table.getFocusedCell?.()?.column.id ?? firstField;
        if (open && open !== DRAFT_OPEN && column) table.setFocusedCell?.(open, column);
        // A draft has no row: the selection goes away instead.
        else if (open === DRAFT_OPEN) selectionApi.current?.clearSelection();
      };
      if (recordAddress) controlledNavigate(to);
      else addressNavigate.current?.(to, { replace: true, onStay });
    };
  });
  const onSelection = useCallback((snapshot: DataGridCellSelectionSnapshot) => {
    setSelectedCells(snapshot.visibleCellCount);
    selectionRef.current = snapshot;
    followRef.current(snapshot.focused?.rowId ?? null);
  }, []);

  // Pasting (row 5): the grid maps a pasted block onto the selected region with sheet rules (a 1×1 block fills the
  // region, a block tiles a region that is a multiple of it, otherwise it pastes once from the top-left and stops at
  // the grid's edge). The region keeps the block's size to say how much fell outside, and hands every cell on.
  const selectionRef = useRef<DataGridCellSelectionSnapshot | null>(null);
  const pastedBlock = useRef<{ rows: number; columns: number; lines: string[][] } | null>(null);
  const onPasteCapture = (event: ClipboardEvent<HTMLDivElement>) => {
    // A paste into the add row is the add row's own (row 12b), never a paste onto the grid's cells.
    if ((event.target as Element).closest?.(`[data-slot="${ADD_ROW_SLOT}"]`)) return;
    // The grid's own reader of Excel's text: a quoted cell may hold tabs and line breaks and is still one cell.
    const lines = parseDataGridClipboardText(event.clipboardData.getData("text/plain"));
    pastedBlock.current = {
      rows: Math.max(1, lines.length),
      columns: Math.max(1, ...lines.map((line) => line.length)),
      lines,
    };
  };
  const onCellsChange = (details: DataGridCellsChangeDetails<TableRow>) => {
    // Cut, Delete and fill write nothing: the grid writes only through the paste preview and the cell editor.
    if (details.source !== "paste" || !cellEdit?.paste) return;
    if (!permitted(cellEdit.action, true)) {
      cellEdit.pasteRefused?.();
      return;
    }
    const order = new Map(table.getRowsInDisplayOrder().map((r) => [r.id, r.original]));
    const index = [...order.keys()];
    const field = (id: string) => id as FieldKey;
    const cells: PastedCell[] = [
      ...details.changes.map((c) => ({
        row: c.row,
        field: field(c.columnId),
        raw: String(c.value ?? ""),
        open: true,
      })),
      ...details.rejected.flatMap((r) => {
        const row = order.get(r.rowId);
        if (!row) return [];
        return [
          {
            row,
            field: field(r.columnId),
            raw: r.raw,
            open: false,
            ...(row.group ? { group: row.group.label } : {}),
          },
        ];
      }),
    ]
      // The row's «…» column takes no words: a pasted column landing on it counts as beyond the grid.
      .filter((c) => visibleFields.includes(c.field))
      .sort(
        (a, b) =>
          index.indexOf(a.row.id) - index.indexOf(b.row.id) ||
          visibleFields.indexOf(a.field) - visibleFields.indexOf(b.field),
      );
    const block = pastedBlock.current;
    pastedBlock.current = null;
    // A row of the block shorter than the others has no word for its last columns: those cells are empty, never the
    // words the grid fills them with (it repeats the row's own cells), so they change nothing and are not listed.
    if (block) {
      // Columns in the order the grid shows them, pinned ones first, as the grid lays the block over them.
      const shown = [
        ...table.getStartVisibleLeafColumns(),
        ...table.getCenterVisibleLeafColumns(),
        ...table.getEndVisibleLeafColumns(),
      ].map((column) => column.id);
      const places = emptyMissingCells(
        cells.map((c) => ({ rowId: c.row.id, field: c.field, raw: c.raw })),
        block.lines,
        shown,
      );
      places.forEach((p, i) => (cells[i]!.raw = p.raw));
    }
    const bound = selectionRef.current?.activeBound;
    const regionRows = bound ? bound.maxRowIndex - bound.minRowIndex + 1 : 1;
    const regionColumns = bound ? bound.maxColumnIndex - bound.minColumnIndex + 1 : 1;
    const tiles =
      block !== null &&
      ((block.rows === 1 && block.columns === 1) ||
        (regionRows % block.rows === 0 && regionColumns % block.columns === 0));
    const rowsHit = new Set(cells.map((c) => c.row.id)).size;
    const columnsHit = new Set(cells.map((c) => c.field)).size;
    cellEdit.paste({
      cells,
      beyond:
        block && !tiles
          ? {
              rows: Math.max(0, block.rows - rowsHit),
              columns: Math.max(0, block.columns - columnsHit),
            }
          : { rows: 0, columns: 0 },
    });
  };

  const narrowed = activeFilterCount > 0;
  // One clear rule for «Xoá tất cả» and the no-match block's «Xoá lọc» (row VP11-3, L4): every typed and chosen filter
  // goes; the place picked in the second column stays, and so do sort, grouping and hidden columns.
  const cleared = clearedFilters(filters, columns);
  const hasClearable = columns.some(
    (c) => !filterIsEmpty(filters[c.field]) && filterIsEmpty(cleared[c.field]),
  );
  const regionRef = useRef<HTMLElement>(null);
  const titleId = useId();
  // Restarts the watch when the grid is drawn anew: a density switch keys the virtual body afresh, and the scroll area
  // is drawn only once the rows have come.
  const edge = useScrollEdge(gridBox, `${density}:${status}`);
  // The strip's height, gap included, taken off the grid's viewport so the page still does not scroll (row 2a's footer
  // in view): written straight on the region as a custom property, so a strip that wraps redraws nothing.
  // The `lead` row above the toolbar is measured into the same property (row IA-3): every measured box adds its height
  // and gap, and a region with the strip alone measures exactly as before.
  const measuredBoxes = useRef(new Set<HTMLElement>());
  const stripBoxRef = useCallback((box: HTMLDivElement | null) => {
    if (!box || typeof ResizeObserver === "undefined") return;
    const region = box.closest<HTMLElement>('[data-slot="data-region"]');
    const boxes = measuredBoxes.current;
    boxes.add(box);
    const measure = () => {
      let total = 0;
      for (const each of boxes) {
        const height = each.getBoundingClientRect().height;
        const gap = parseFloat(getComputedStyle(each.parentElement ?? each).rowGap) || 0;
        total += height > 0 ? height + gap : 0;
      }
      region?.style.setProperty("--strip-height", `${total}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => {
      observer.disconnect();
      boxes.delete(box);
      if (boxes.size === 0) region?.style.removeProperty("--strip-height");
      else measure();
    };
  }, []);
  // Below 1024 the grid's viewport starts where the grid's top sits on screen (row luoi-cao-het-man-dien-thoai): read
  // here and written on the region as `--grid-top`, again when the region's size or the window changes (a toolbar
  // that wraps, the strip, a rotated phone). Its own height does not move its top, so a write never calls for another.
  // A layout effect: the top is read before the first paint and before the plain effect that reads a record from the
  // address, so a link or a reload scrolls its row into a viewport that already has its height. A head that still grows
  // after that scroll shrinks the viewport under the row; `holdRowInView` brings the row back (AC-6 of the row).
  useLayoutEffect(() => {
    const region = regionRef.current;
    if (!region || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const area = region.querySelector<HTMLElement>('[data-slot="data-grid-scroll-area"]');
      if (!area) return;
      const top = Math.round(area.getBoundingClientRect().top + window.scrollY);
      if (region.style.getPropertyValue("--grid-top") === `${top}px`) return;
      region.style.setProperty("--grid-top", `${top}px`);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(region);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      region.style.removeProperty("--grid-top");
    };
  }, []);
  /** Focus on a column's filter control: its box under the header, or on a phone the «Lọc» button. */
  const focusFilterOf = (field: string | undefined) =>
    requestAnimationFrame(() => {
      const region = regionRef.current;
      if (!region) return;
      const own =
        field === undefined
          ? region.querySelectorAll<HTMLElement>('[data-slot="column-filter"] :is(input, button)')
          : region.querySelectorAll<HTMLElement>(
              `th[data-col-id="${CSS.escape(field)}"] [data-slot="column-filter"] :is(input, button)`,
            );
      const box = [
        ...own,
        ...region.querySelectorAll<HTMLElement>('[data-slot="phone-filter-button"]'),
        // The column of a removed chip may be hidden (row BHH2): the first filter box then, never nothing.
        ...region.querySelectorAll<HTMLElement>('[data-slot="column-filter"] :is(input, button)'),
        // A test DOM without layout has no checkVisibility: there every control counts as seen.
      ].find((el) => typeof el.checkVisibility !== "function" || el.checkVisibility());
      box?.focus();
    });
  const clearAll = () => {
    setColumnFilters(
      Object.entries(cleared)
        .filter(([, value]) => !filterIsEmpty(value))
        .map(([id, value]) => ({ id, value })),
    );
    focusFilterOf(undefined);
  };
  const deals = useMemo(() => moneyDealsOf(rows), [rows]);
  const chips = stripChips(columns, filters, { options, deals }, (field) =>
    setColumnFilters((state) => state.filter((entry) => entry.id !== field)),
  );
  // The no-match sentence names the filters on in the words of their chips (AC-9).
  const chipWords = chips.map((chip) => chip.text);
  const note: StripNote | undefined =
    unappliedFromAddress && unappliedFromAddress.count > 0
      ? {
          text: GRID_COPY.strip.unapplied(unappliedFromAddress.count),
          removeLabel: GRID_COPY.strip.removeUnapplied(unappliedFromAddress.count),
          onRemove: unappliedFromAddress.onRemove,
        }
      : undefined;
  // With no row left the no-match block offers «Xoá lọc» itself: the strip keeps its chips only, one button, not two.
  const told = new Set<string>([toolbarFilter?.told ?? []].flat());
  const untold = chips.filter((chip) => !told.has(chip.field));
  const strip =
    untold.length > 0 || note ? (
      <FilterStrip
        chips={untold}
        note={note}
        onClearAll={hasClearable && shown.length > 0 ? clearAll : undefined}
        onEmptied={focusFilterOf}
      />
    ) : null;

  const showsRows = headerShowsRows(status);
  const gridShown =
    status !== "forbidden" && status !== "loading" && status !== "error" && rows.length > 0;
  // The region's own button, and in full screen the page head's main button too (the page head is hidden there).
  const shownHeadAction = fullScreen ? headAction : undefined;
  const shownAction = action?.allowed ? action.node : undefined;
  const toolbarAction =
    status === "forbidden" || (!shownHeadAction && !shownAction) ? undefined : (
      <>
        {shownHeadAction}
        {shownAction}
      </>
    );
  // Without a grid to stand in (no row, an error) the toolbar holds the region's buttons only. D1 (owner, BH session
  // 2026-11-27): the count shows once, in the footer.
  const toolbar = (
    <RegionToolbar
      total={showsRows ? rows.length : undefined}
      shown={showsRows && narrowed ? shown.length : undefined}
      action={toolbarAction}
      showCount={false}
    />
  );
  const displayMenu =
    showsRows && rows.length > 0 ? (
      <DisplayMenu
        table={table}
        besideViews={Boolean(shownAction)}
        resetWidths={
          columns.some((column) => columnWidths.widths[column.field] !== undefined)
            ? columnWidths.reset
            : undefined
        }
        group={
          groupColumn
            ? {
                label: GRID_COPY.sheet.groupBy(groupColumn.header),
                on: isGrouped,
                set: (on) => {
                  setGrouped(on);
                  setExpanded(true);
                },
              }
            : undefined
        }
      />
    ) : null;
  // From 768px only: on a phone the toolbar wraps and the phone has no full screen of its own (row 2b). D1: an icon with
  // its name for assistive tech and a hint on hover or focus (rule of row VP12, AC-6), last in the toolbar.
  const fullScreenWords = fullScreen ? GRID_COPY.sheet.leaveFullScreen : GRID_COPY.sheet.fullScreen;
  const fullScreenTool =
    displayMenu && canFullScreen ? (
      <span className="hidden md:contents">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant={fullScreen ? "secondary" : "outline"}
                size="icon-sm"
                aria-label={fullScreenWords}
                aria-pressed={fullScreen}
                ref={fullScreenButtonRef}
                data-slot="full-screen-toggle"
                onClick={toggleFullScreen}
              />
            }
          >
            {fullScreen ? (
              <Minimize2Icon aria-hidden="true" />
            ) : (
              <Maximize2Icon aria-hidden="true" />
            )}
          </TooltipTrigger>
          <TooltipContent>{fullScreenWords}</TooltipContent>
        </Tooltip>
      </span>
    ) : null;
  /** The phone list (row 2b): the same table, drawn as the screen's cards. */
  const phoneGrid = (list: RegionPhoneList<GridRow>) => (
    <DataGrid table={table} recordCount={shown.length} i18n={GRID_I18N}>
      {lead || toolbarFilter ? (
        <div data-slot="region-lead" className="min-w-0 px-4 pb-2">
          {toolbarFilter ? toolbarFilter.node : lead}
        </div>
      ) : null}
      <PhoneList
        list={list as RegionPhoneList<TableRow>}
        data={data}
        columns={columns}
        column={(field) => table.getColumn(field)}
        options={options}
        strip={strip}
        filterCount={untold.length}
        count={
          narrowed
            ? GRID_COPY.filteredCount(shown.length, rows.length)
            : GRID_COPY.rowCount(rows.length)
        }
        group={
          groupColumn
            ? {
                label: GRID_COPY.sheet.groupBy(groupColumn.header),
                on: isGrouped,
                toggle: () => {
                  setGrouped((on) => !on);
                  setExpanded(true);
                },
              }
            : undefined
        }
        more={toolbarAction}
        rowAction={
          rowActions
            ? (row) => {
                const { actions, mine } = rowActions(row);
                return (
                  <RowActions
                    actions={actions}
                    mine={mine}
                    title={list.label(row)}
                    run={removing.run}
                    direct={directActions !== undefined}
                  />
                );
              }
            : undefined
        }
        sort={{
          columns,
          value: sorting[0] ? { field: sorting[0].id, desc: sorting[0].desc } : null,
          set: (v) => setSorting(v ? [{ id: v.field, desc: v.desc }] : []),
        }}
        onOpen={openRecord}
        noMatch={<RegionNoMatch onClear={clearAll} filters={chipWords} />}
      />
    </DataGrid>
  );
  // Row 12b: the columns shown in the grid's order (pinned ones first, as a paste lays a block over them) and the rows
  // the filters leave, for the add row under the grid.
  const shownFields = addRow
    ? [
        ...table.getStartVisibleLeafColumns(),
        ...table.getCenterVisibleLeafColumns(),
        ...table.getEndVisibleLeafColumns(),
      ]
        .map((column) => column.id as FieldKey)
        .filter((field) => columns.some((c) => c.field === field))
    : [];
  const addRowContent = addRow
    ? addRow({
        rowIds: new Set(rows.map((row) => row.id)),
        shownIds: new Set(shown.map((row) => row.id)),
        visibleFields: shownFields,
      })
    : null;
  let body: ReactNode;
  if (status === "forbidden") body = <RegionForbidden />;
  else if (status === "loading")
    body = <RegionLoading columns={columns.length} onCancel={onCancel} />;
  else if (status === "error") body = <RegionError onRetry={onRetry} />;
  else if (status === "partial" && rows.length === 0)
    body = <RegionPartialEmpty onRetry={onRetry} />;
  else if (rows.length === 0)
    body = (
      <>
        <RegionEmpty why={emptyWhy} action={emptyAction} />
        {/* Never on a phone width (AC-9); before the width is known, CSS keeps it under 768px hidden. */}
        {addRow && !isPhone ? (
          <div data-slot={ADD_ROW_SLOT} className="hidden border-t px-3 py-2 md:block">
            {addRowContent}
          </div>
        ) : null}
      </>
    );
  else if (phoneList && isPhone) body = phoneGrid(phoneList);
  else
    body = (
      <DataGrid
        table={table}
        recordCount={shown.length}
        i18n={GRID_I18N}
        // A filter that leaves no row keeps the toolbar and the filter row where they are (row 2c,
        // Ngoài-4 of 2a): only the table's body says so, and each rule can still be mended on its own.
        emptyMessage={<RegionNoMatch onClear={clearAll} filters={chipWords} />}
        // Row 12b: the add row is the table body's last row, after every group, outside the virtual rows; the grid's
        // keys walk into it with ArrowDown and back with ArrowUp.
        appendRow={
          addRow ? (
            <tr data-slot={ADD_ROW_SLOT}>
              <td colSpan={Math.max(table.getVisibleLeafColumns().length, 1)} className="p-0">
                {addRowContent}
              </td>
            </tr>
          ) : undefined
        }
        onCellSelectionChange={onSelection}
        onCellsChange={cellEdit?.paste ? onCellsChange : undefined}
        onCellEditRequest={
          cellEdit
            ? (request) => {
                const anchor = document.querySelector(
                  `[data-slot="data-region-scroll-content"] td[data-cell-focused]`,
                );
                if (!anchor) return;
                const field = request.columnId as FieldKey;
                // Asked for the cell that is open already: its editor stays as it is.
                const now = editingNow.current;
                if (now?.rowId === request.rowId && now.field === field) return;
                const cell: OpenCell = {
                  rowId: request.rowId,
                  field,
                  initialText: request.initialText,
                  anchor,
                  close: (move) => closeEditor(cell, move),
                };
                editCell(cell);
              }
            : undefined
        }
        tableLayout={{
          headerSticky: true,
          headerBackground: true,
          cellBorder: true,
          columnsPinnable: true,
          width: "fixed",
          dense: density === "dense",
          cellSelection: true,
        }}
        tableClassNames={{
          bodyRow: DENSITY_ROW_CLASS[density],
          base: tableWidthPx === undefined ? undefined : "w-(--laid-width) min-w-0",
        }}
      >
        {/* Keyed with the virtual body below: the selection binds its keys to the body's viewport once, so a body
            started again (a density switch) must bind them again. */}
        <DataGridCellSelection key={density} apiRef={selectionApi} />
        <LockReasonHint region={regionRef} />
        {editing && cellEdit
          ? (() => {
              const row = rows.find((r) => r.id === editing.rowId);
              if (!row) return null;
              return (
                <CellEditor
                  anchor={editing.anchor}
                  find={() =>
                    document.querySelector(
                      `[data-slot="data-region-scroll-content"] td[data-cell-focused]`,
                    )
                  }
                  label={cellEdit.label(row, editing.field)}
                  onClose={() => editing.close()}
                >
                  {/* Keyed: a press may open another cell straight from this one, and its editor starts afresh. */}
                  <Fragment key={`${editing.rowId}:${editing.field}`}>
                    {cellEdit.render({
                      row,
                      field: editing.field,
                      initialText: editing.initialText,
                      close: editing.close,
                    })}
                  </Fragment>
                </CellEditor>
              );
            })()
          : null}
        <div className="flex flex-col gap-2 p-3 empty:hidden">
          {lead ? (
            <div ref={stripBoxRef} data-slot="region-lead" className="min-w-0">
              {lead}
            </div>
          ) : null}
          {/* A named container: a toolbar button may drop its words when the box is narrow (round 5 of IA-3). */}
          <div
            ref={stripBoxRef}
            data-slot="toolbar-box"
            className="@container/toolbar empty:hidden"
          >
            {/* Row BH-7, one line on every grid. Left: what narrows the rows. Right: how they are shown, then full screen. */}
            <div
              data-slot="region-toolbar"
              className="flex flex-wrap items-center gap-2 in-data-record-beside:flex-nowrap in-data-record-float:mr-(--record-float-clear)"
            >
              {toolbarFilter ? (
                <div data-slot="toolbar-lead" className="@container/lead mr-auto min-w-0 flex-1">
                  {toolbarFilter.node}
                </div>
              ) : (
                <div className="mr-auto min-w-0" />
              )}
              {shownHeadAction}
              <TouchTarget spill>
                <ButtonGroup aria-label={GRID_COPY.sheet.look}>
                  {shownAction}
                  {displayMenu}
                </ButtonGroup>
              </TouchTarget>
              {fullScreenTool}
            </div>
          </div>
          <div ref={stripBoxRef} data-slot="strip-box" className="empty:hidden">
            {strip}
          </div>
        </div>
        {/* Row 16: the screen's strip for the ticked rows, across the region under its toolbar. */}
        {rowSelection?.strip}
        <div
          ref={gridBox}
          data-slot="data-region-grid"
          data-edge-overflow={edge.overflow || undefined}
          data-edge-fade={edge.fade || undefined}
          className={cn(GRID_EDGE_CLASS, "-mt-px border-t")}
          onScrollCapture={resizable ? onGridScroll : undefined}
          style={
            tableWidthPx === undefined
              ? GRID_EDGE_STYLE
              : ({ ...GRID_EDGE_STYLE, "--laid-width": `${tableWidthPx}px` } as CSSProperties)
          }
        >
          <DataGridContainer>
            <DataGridScrollArea className={`${VIEWPORT_HEIGHT_CLASS} ${FULL_SCREEN_HEIGHT_CLASS}`}>
              {/* Keyed by density: the virtual body keeps the estimate it started with for rows it has not measured, so a
                switch from normal to dense rows must start it again or the run's height (and its last rows) go wrong. */}
              <div
                data-slot="data-region-scroll-content"
                onKeyDownCapture={onGridKeyDownCapture}
                onPasteCapture={cellEdit?.paste ? onPasteCapture : undefined}
              >
                <DataGridTableVirtual key={density} estimateSize={ROW_HEIGHT_PX[density]} />
              </div>
            </DataGridScrollArea>
          </DataGridContainer>
          {resizable ? (
            <span
              aria-hidden="true"
              hidden
              data-slot={RESIZE_LINE_SLOT}
              className="pointer-events-none absolute inset-y-0 z-40 w-0.5 bg-primary"
            />
          ) : null}
          {edge.fade ? (
            <span
              aria-hidden="true"
              data-slot="scroll-fade-end"
              className="pointer-events-none absolute top-0 right-(--fade-right) bottom-(--fade-bottom) w-10 bg-linear-to-r from-transparent to-background"
              style={
                {
                  "--fade-right": `${edge.right}px`,
                  "--fade-bottom": `${edge.bottom}px`,
                } as CSSProperties
              }
            />
          ) : null}
        </div>
        <div
          data-slot="region-footer"
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t px-3 py-2"
        >
          <span data-slot="region-footer-count" className="text-sm text-muted-foreground">
            {narrowed
              ? GRID_COPY.filteredCount(shown.length, rows.length)
              : GRID_COPY.rowCount(rows.length)}
          </span>
          {selectedCells > 0 ? (
            <span data-slot="region-selection" className="text-sm text-muted-foreground">
              {GRID_COPY.sheet.selected(selectedCells)} · {GRID_COPY.sheet.copyHint}
            </span>
          ) : null}
        </div>
      </DataGrid>
    );

  return (
    <>
      {/* The record panel floats over the right of the work area, from just under the App Shell's top bar to the
          bottom of the screen (decision 0024, «Trừ thanh trên»); the rows on its left stay usable. It sits outside the
          region's frame, whose panel clips its overflow (an accessibility scan would read the panel's top as cut off),
          and right before the region in page order, so Tab from the record goes into the region (AC-6 of row 3). Full
          screen covers the whole page, so the panel stays in view there too. */}
      {removing.dialog}
      {record && showsRows ? (
        record.address ? (
          <PanelFor
            rows={rows}
            ids={walkIds}
            record={record}
            openId={record.address.openId}
            navigate={controlledNavigate}
            returnFocus={returnFocusToCell}
          />
        ) : (
          <AddressedPanel
            rows={rows}
            ids={walkIds}
            record={record}
            address={pageAddress}
            onReady={onAddressReady}
            returnFocus={returnFocusToCell}
          />
        )
      ) : null}
      <section
        ref={regionRef}
        data-slot="data-region"
        // VP4: set once the browser has taken over the server's HTML and drawn one layout only. Tests that read the
        // region wait for it (tests/e2e/phone-list.ts); the frames before it are watched by tests/e2e/bang-loe.spec.ts.
        // A table also waits for its width read on its own scroll viewport (VP11, G-2811-25): before that its density
        // may still flip and draw every row anew, and a test holding a cell from before would hold a dead one.
        data-hydrated={
          phoneLayout === undefined || (gridShown && !(phoneList && isPhone) && !onViewport)
            ? undefined
            : ""
        }
        data-full-screen={fullScreen || undefined}
        aria-labelledby={titleId}
        style={REGION_HEIGHTS}
        className={`group/region mr-(--record-pinned,0px) flex min-w-0 flex-col bg-background ${PINNED_EDGE_CLASS}`}
      >
        <span ref={chRef} aria-hidden="true" className="invisible absolute text-base">
          0
        </span>
        <span ref={denseChRef} aria-hidden="true" className="invisible absolute text-sm">
          0
        </span>
        {/* Arrangement after data-grid-editing-6: name on the frame's header strip; toolbar, table and pages in one panel. */}
        {phoneList && (isPhone || twoLayouts) && gridShown ? (
          // A phone list has no frame around it (row 2b): it runs to the screen's edges, under the page head. While the
          // width is not known (VP4) it is drawn next to the table and shown below 768 px only; the table's ref stays
          // on the table, which measures its columns.
          <div
            ref={twoLayouts ? undefined : boxRef}
            data-slot="data-region-body"
            data-layout={twoLayouts ? "phone" : undefined}
            className={cn("-mx-4 min-w-0", twoLayouts && "md:hidden")}
          >
            {/* One id per page: the table's heading names the region whenever the table is drawn too. */}
            <h2 id={isPhone ? titleId : undefined} className="sr-only">
              {title}
            </h2>
            {status === "partial" ? (
              <div className="px-4 pb-2">
                <RegionPartial onRetry={onRetry} />
              </div>
            ) : null}
            {twoLayouts ? phoneGrid(phoneList) : body}
          </div>
        ) : null}
        {phoneList && isPhone && gridShown ? null : (
          // D1 (owner, BH session 2026-11-27): one frame, the panel's own border, and no visible title; the region keeps
          // its heading for screen readers and is named by it.
          <Frame
            variant="ghost"
            className={cn(
              "min-w-0 gap-0 bg-transparent p-0",
              twoLayouts && gridShown && "max-md:hidden",
            )}
            data-layout={twoLayouts && gridShown ? "table" : undefined}
          >
            <FramePanel className="flex min-w-0 flex-col gap-3 p-0">
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
              {gridShown ? null : <div className="px-3 pt-3 empty:hidden">{toolbar}</div>}
              {status === "partial" && rows.length > 0 ? (
                <div className="px-3">
                  <RegionPartial onRetry={onRetry} />
                </div>
              ) : null}
              {/* Zero width, at least full width: the grid never widens the page; it scrolls sideways inside the region. */}
              <div
                ref={boxRef}
                data-slot="data-region-body"
                data-density={density}
                className={cn(
                  "w-0 min-w-full",
                  OPEN_ROW_TINT,
                  selectable && TICKED_ROW_TINT,
                  MUTED_ROW_TEXT,
                  GROUP_NAME_RUNS_ON,
                )}
              >
                <OpenRowContext.Provider value={openRow}>
                  <ColumnResizeProvider value={columnResize}>
                    {rowSelection ? (
                      <RowPickProvider value={rowSelection}>
                        <RowTicksContext.Provider value={rowTicks}>{body}</RowTicksContext.Provider>
                      </RowPickProvider>
                    ) : (
                      body
                    )}
                  </ColumnResizeProvider>
                </OpenRowContext.Provider>
              </div>
            </FramePanel>
          </Frame>
        )}
      </section>
    </>
  );
}

export { GRID_COPY };
// VP10-4: what a record's body and the screen's head use of the panel around it — the draft's address, the question
// before leaving a record with something typed, and a state's own foot. Screens reach the panel through this door only.
export {
  RecordFoot,
  DRAFT_SEED_PARAM,
  draftHref,
  closeRecordAddress,
  openDraftAddress,
  leaveOpenRecord,
  onRecordAddress,
  openRecordAddress,
  openRecordAsked,
  openSavedRecordAddress,
  openSeededDraftAddress,
  recordIdIn,
  seededDraftHref,
  useDraftSeed,
  useLeaveAsk,
  useRecordAsk,
  useRecordLeave,
  type RecordLeave,
  type RecordView,
} from "./record-panel";
