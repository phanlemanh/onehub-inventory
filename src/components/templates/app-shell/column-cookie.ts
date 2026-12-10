// Shared by the server layout (first paint) and the client second column (later changes).

/** Cookie that remembers whether the person folded the second column (UI preference, no company data). */
export const COLUMN_COOKIE = "app_shell_cot2";
export const COLUMN_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Open unless the person folded it. */
export function columnOpenFromCookie(value: string | undefined): boolean {
  return value !== "0";
}

/** Cookie that remembers the width the person dragged the second column to (row IA-3, Hỏi-2; UI preference). */
export const COLUMN_WIDTH_COOKIE = "app_shell_cot2_rong";

/** The second column's width bounds and its width until the person drags it, in px (row IA-3, AC-7). */
export const COLUMN_WIDTH = { min: 192, max: 320, initial: 224, step: 16 } as const;

/** Keeps a width inside the bounds, whole pixels. */
export function clampColumnWidth(width: number): number {
  return Math.round(Math.min(COLUMN_WIDTH.max, Math.max(COLUMN_WIDTH.min, width)));
}

/** The remembered width; the initial width when there is none or it is not a width the column can take. */
export function columnWidthFromCookie(value: string | undefined): number {
  const width = Number(value);
  if (value === undefined || value === "" || !Number.isFinite(width)) return COLUMN_WIDTH.initial;
  if (width < COLUMN_WIDTH.min || width > COLUMN_WIDTH.max) return COLUMN_WIDTH.initial;
  return Math.round(width);
}

/** The cookie line that remembers a width for a year on every path. */
export function columnWidthCookie(width: number): string {
  return `${COLUMN_WIDTH_COOKIE}=${clampColumnWidth(width)}; path=/; max-age=${COLUMN_COOKIE_MAX_AGE}; samesite=lax`;
}
