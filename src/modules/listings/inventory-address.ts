// The words of the inventory's address that its grid and its record panel read themselves (row BL-1, decision 0111).
// The proxy holds them back from Next, which then takes every filter of the inventory for one page, and hands them to
// that page in a header of the request. A filter picked in place only rewrites the address: with the words in it Next
// would take the page to be another one than the one it reads anew. Pure: the proxy, the page and the tests use it.
import { QUERY_WORD } from "./ui/query-words";

/** Held back; `them` and `gui` open the draft and the send panel (record-panel.tsx, a client file). */
export const HELD_WORDS: readonly string[] = [
  QUERY_WORD.status,
  QUERY_WORD.filter,
  QUERY_WORD.place,
  QUERY_WORD.record,
  "them",
  "gui",
];

/** The header that tells the page what was held back. The proxy alone writes it: one that comes from outside is dropped. */
export const HELD_HEADER = "x-inventory-held";

/** The longest text the header may have: a server refuses a request whose headers are too long. */
const HELD_MAX = 4_000;

/**
 * An address in two: what Next is told, and what is held back for the page. Null where the address goes as it is. One
 * that asks for a unit does: the server sends the person on to that unit's record, so asked for again after the record
 * was closed it has to reach the server again.
 */
export function holdBack(search: URLSearchParams): { told: URLSearchParams; held: string } | null {
  if (search.has(QUERY_WORD.unit)) return null;
  const [told, held] = [new URLSearchParams(), new URLSearchParams()];
  for (const [word, value] of search) (HELD_WORDS.includes(word) ? held : told).append(word, value);
  const text = held.toString();
  return held.size === 0 || text.length > HELD_MAX ? null : { told, held: text };
}

type Query = Record<string, string | string[] | undefined>;

/**
 * The query of the address the person opened: the one Next gives with the words held back in it again. Of the header
 * only those words are taken, and none at all where Next gives one itself: such an address was not held back.
 */
export function wholeQuery(query: Query, held: string | null): Query {
  if (held === null || HELD_WORDS.some((word) => query[word] !== undefined)) return query;
  const params = new URLSearchParams(held);
  const back = HELD_WORDS.filter((word) => params.has(word)).map((word) => {
    const all = params.getAll(word);
    return [word, all.length > 1 ? all : all[0]] as const;
  });
  return { ...query, ...Object.fromEntries(back) };
}
