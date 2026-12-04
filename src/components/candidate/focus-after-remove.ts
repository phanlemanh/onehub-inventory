// Where the keyboard goes after a row is removed (design/behaviors.md, ledger row focus-after-action; record
// ap-quyet-dinh-thiet-ke-0312, AC-6): to the next row, in the same column; after the last row, to the row before; when
// no row is left, to the heading of the list. The list reads again from the server after a remove, so the focus is set
// once the removed row has left the page, never before.

/** A row of a list: a grid row, a list item, or a menu item. */
const ROW = 'tr[data-row-id], [role="listitem"], li';
/** What names a list: a heading, a frame's title, a sidebar group's label. */
const HEADING =
  'h1, h2, h3, h4, h5, h6, [role="heading"], [data-slot="frame-panel-title"], [data-slot="sidebar-group-label"]';
const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex], [role="combobox"]';

/** Where focus stood when a remove began. */
export interface FocusMemo {
  /** The list the row stands in. */
  container: HTMLElement;
  row: HTMLElement;
  /** The row's place among the list's rows. */
  index: number;
  /** The grid's row id, when the row is a grid row. */
  rowId: string | null;
  /**
   * The column: the cell's column id or part name and the place of the control among the cell's controls, else the
   * place of the control among the row's controls.
   */
  col: { attr: "data-col-id" | "data-part"; value: string; nth: number } | { nth: number };
  /** What names the list, for when no row is left. */
  heading: HTMLElement | null;
}

const rowsOf = (container: HTMLElement) =>
  Array.from(container.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.matches(ROW),
  );

const focusablesOf = (row: HTMLElement) =>
  Array.from(row.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.closest("[hidden], [inert]"),
  );

/** The nearest heading above the list, inside the closest section that has one. */
export function headingOf(container: HTMLElement): HTMLElement | null {
  for (let at = container.parentElement; at; at = at.parentElement) {
    const before = Array.from(at.querySelectorAll<HTMLElement>(HEADING)).filter(
      (h) =>
        !container.contains(h) &&
        (h.compareDocumentPosition(container) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
    );
    if (before.length > 0) return before[before.length - 1]!;
  }
  return null;
}

/** Remembers the row and column of `from` (the control the person pressed); null when it stands in no list. */
export function rememberFocus(from: Element | null): FocusMemo | null {
  const row = from?.closest<HTMLElement>(ROW);
  const container = row?.parentElement;
  if (!from || !row || !container) return null;
  const index = rowsOf(container).indexOf(row);
  const cell = from.closest<HTMLElement>("[data-col-id], [data-part]");
  const control = from.closest<HTMLElement>(FOCUSABLE) ?? (from as HTMLElement);
  const col: FocusMemo["col"] =
    cell && row.contains(cell)
      ? {
          attr: cell.hasAttribute("data-col-id") ? "data-col-id" : "data-part",
          value: cell.getAttribute(cell.hasAttribute("data-col-id") ? "data-col-id" : "data-part")!,
          nth: Math.max(0, focusablesOf(cell).indexOf(control)),
        }
      : { nth: Math.max(0, focusablesOf(row).indexOf(control)) };
  return {
    container,
    row,
    index,
    rowId: row.getAttribute("data-row-id"),
    col,
    heading: headingOf(container),
  };
}

/** The row focus goes to, and its column, once the removed row has left the list; null when no row is left. */
export function focusTarget(memo: FocusMemo): HTMLElement | null {
  if (!memo.container.isConnected) return null;
  const rows = rowsOf(memo.container);
  if (rows.length === 0) return null;
  return rows[Math.min(memo.index, rows.length - 1)] ?? null;
}

function focusHeading(heading: HTMLElement | null) {
  if (!heading?.isConnected) return;
  if (!heading.matches(FOCUSABLE)) heading.tabIndex = -1;
  heading.focus();
}

const nthOf = (controls: HTMLElement[], nth: number) =>
  controls[Math.min(nth, controls.length - 1)] ?? null;

/**
 * Puts focus in `row` at the remembered column: the same control of the same cell, else the row's control at the same
 * place, else the row itself.
 */
function focusIn(row: HTMLElement, col: FocusMemo["col"]) {
  const cell =
    "attr" in col
      ? row.querySelector<HTMLElement>(`[${col.attr}="${CSS.escape(col.value)}"]`)
      : null;
  const control =
    (cell ? nthOf(focusablesOf(cell), col.nth) : null) ?? nthOf(focusablesOf(row), col.nth);
  if (control) {
    control.focus();
    return;
  }
  row.tabIndex = -1;
  row.focus();
}

/**
 * Waits until the removed row has left the page (the list read again), then focuses the next row in the same column,
 * the row before when the last went, or the heading when none is left. A grid passes `focusCell`, which moves the
 * grid's selected cell and the document focus together. Gives up quietly after `timeoutMs`.
 */
export function restoreFocus(
  memo: FocusMemo,
  options: { focusCell?: (rowId: string, columnId: string) => void; timeoutMs?: number } = {},
): Promise<HTMLElement | null> {
  const deadline = Date.now() + (options.timeoutMs ?? 10_000);
  return new Promise((resolve) => {
    const attempt = () => {
      const gone = !memo.row.isConnected || !memo.container.contains(memo.row);
      if (!gone) {
        if (Date.now() < deadline) setTimeout(attempt, 32);
        else resolve(null);
        return;
      }
      const target = focusTarget(memo);
      if (!target) {
        focusHeading(memo.heading);
        resolve(memo.heading);
        return;
      }
      const rowId = target.getAttribute("data-row-id");
      if (options.focusCell && rowId && "attr" in memo.col && memo.col.attr === "data-col-id")
        options.focusCell(rowId, memo.col.value);
      else focusIn(target, memo.col);
      resolve(target);
    };
    attempt();
  });
}
