/**
 * A day written dd/mm/yyyy, shortened to dd/mm/yy for the one line of each listing of a unit (row VP10-3, h-103): the whole
 * line fits a list 376 px wide with the year kept (row 1024). Anything not in that shape is returned as it came.
 */
export function shortDay(day: string): string {
  const m = /^(\d{2}\/\d{2}\/)\d{2}(\d{2})$/.exec(day);
  return m ? `${m[1]}${m[2]}` : day;
}
