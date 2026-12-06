// The open record follows the selected row (VP11-2, AC-4; owner 2026-12-04 «Chọn ô (lối A)»): while a record is open,
// selecting a cell of another row moves the record to that row. One rule, used by the data region.

/**
 * The row the open record moves to when the selection lands on `selectedRowId`, or null when it stays: nothing is open,
 * nothing is selected, the selection is on the open row, on a group row, or on a row the grid does not show. A draft
 * counts as open (`openId` is then the draft's marker and never a row id): selecting a row while drafting goes to it,
 * through the panel's question when something is typed.
 */
export function followTarget(
  openId: string | null,
  selectedRowId: string | null,
  isGroupRow: boolean,
  ids: readonly string[],
): string | null {
  if (openId === null || selectedRowId === null || isGroupRow) return null;
  if (selectedRowId === openId) return null;
  return ids.includes(selectedRowId) ? selectedRowId : null;
}

/** What `followTarget` reads as the open record while a new record is drafted: no row has this id. */
export const DRAFT_OPEN = "\u0000draft";
