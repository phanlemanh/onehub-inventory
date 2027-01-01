import type { Listing } from "@/generated/ontology";
import type { AskMark } from "@/modules/messaging";

/** Where a row stands in its frame: an answer to read first, a question that only waits last, for the owner or for the team lead. */
const place = (mark: AskMark | undefined): number =>
  mark?.kind === "replied" ? 0 : mark?.kind === "waiting" || mark?.kind === "held" ? 2 : 1;

/** Row ZL-5: the rows of a frame of Today by what became of their questions; inside each part today's own order stands. */
export function byAsk<T extends { listing: Listing }>(
  items: readonly T[],
  marks: Readonly<Record<string, AskMark>>,
): T[] {
  return items.toSorted((a, b) => place(marks[a.listing.id]) - place(marks[b.listing.id]));
}
