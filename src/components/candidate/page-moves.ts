// The browser's own moves, back and forward, heard before the router hears of them. The router goes where the browser went
// and draws the page again at once, before whoever comes after it is told. And a browser tells the listeners of the window
// in the order they came, whether they capture or not. So this one has to come first: src/instrumentation-client.ts puts it
// in place before the page is interactive.

/** Told in this order: who made the step, then the question about typed words, then who keeps the page's address. */
const ORDER = ["step", "question", "address"] as const;
type HearsAs = (typeof ORDER)[number];

/** Answers true to keep the move from everybody told after, the router among them. */
type MoveHearer = () => boolean;
type Hearers = Record<HearsAs, Set<MoveHearer>>;

/** Kept on the window: one list, in however many bundles this file is. */
const HEARERS = Symbol.for("onehub.page-moves");

/** Starts to hear the browser's moves, once, whoever asks. */
export function hearPageMoves(): Hearers {
  const page = window as typeof window & { [HEARERS]?: Hearers };
  if (page[HEARERS]) return page[HEARERS];
  const hearers: Hearers = { step: new Set(), question: new Set(), address: new Set() };
  page[HEARERS] = hearers;
  window.addEventListener(
    "popstate",
    (event) => {
      const isKept = ORDER.some((as) => [...hearers[as]].some((hear) => hear()));
      if (isKept) event.stopImmediatePropagation();
    },
    true,
  );
  return hearers;
}

/** Tells `hear` of every move of the browser from now on; gives back what ends it. */
export function hearMovesFirst(as: HearsAs, hear: MoveHearer): () => void {
  const hearers = hearPageMoves()[as];
  hearers.add(hear);
  return () => void hearers.delete(hear);
}
