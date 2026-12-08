// Row 3c (lich-su-cua-can): a sample screen reads no server. The record's slots that read the server (the history
// part, the confirm button) draw only with the page's words table, so on a sample grid the record gets no words table.
import type { FullRecordInput } from "./listing-record";

/** The record input a grid hands its record: as given on live data, without the slots' words on a sample grid. */
export function recordInputFor(
  full: FullRecordInput | undefined,
  live: boolean,
): FullRecordInput | undefined {
  if (full === undefined || live || full.words === undefined) return full;
  const sample = { ...full };
  delete sample.words;
  return sample;
}
