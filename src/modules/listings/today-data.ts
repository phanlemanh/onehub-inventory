import type { TodayQueue } from "./today-queue";

// Row 14 (hom-nay): what the Today screen is given. A type only, so the screen (a client component) and the sample source
// can name it; the database read lives in today-read.ts.

/** What Today shows: the list and the two counts, from the one rule. */
export interface TodayData {
  queue: TodayQueue;
}
