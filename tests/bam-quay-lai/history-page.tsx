// Row BL-1, AC-10: the inventory's grid on the browser's own history, for history.test.tsx and long-walks.test.tsx. The
// router does what Next's does: it listens before the page and draws a step gone back to before the page hears of it,
// takes in a transition each address the history is given without its own state, hears nothing of the record panel's,
// keeps with each step what the page read for it, and gives the step a bare state when the page is read again.
import { act, cleanup, render } from "@testing-library/react";
import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

const Shown = createContext({ search: "", read: "" });
/** Stands in for `useSearchParams`. */
export const useShown = () => new URLSearchParams(useContext(Shown).search);

/** What the router's own steps have in their state: its mark, and the filters of the page it read for the step. */
const ROUTER = "__NA";
const READ = "read";
/**
 * The pages the router has, by those filters. Reading the page again it drops them all; a page it does not have, it
 * reads. What Next itself does with an answer that is not for the page it asked for is not played here: it was so
 * before this row, and no word of the grid changes it.
 */
const has = new Set<string>();
const TOWNHOUSE = "Unit.propertySubType:Townhouse";

/** The filters an address tells, in one order whatever theirs is. */
const FILTER_WORDS = ["status", "filter"];
const filtersOf = (search: string) => {
  const told = [...new URLSearchParams(search)].filter(([word]) => FILTER_WORDS.includes(word));
  return new URLSearchParams(told.sort()).toString();
};
const recordOf = (search: string) => new URLSearchParams(search).get("record");
const here = () => window.location.search;
/** The address on show with a word set, or gone. */
const withWord = (word: string, value: string | null) => {
  const next = new URLSearchParams(here());
  if (value === null) next.delete(word);
  else next.set(word, value);
  return `/inventory${next.size === 0 ? "" : `?${next}`}`;
};

/** The filters of the list on show, how many lists there were, and the address the grid shares with its page. */
let holds = "";
let drawn = 0;
let page: ReturnType<typeof useGridAddress>;
/** The open record follows the row chosen in the list: drawn at a step whose unit the list does not have, it writes one. */
export const PANEL = { follows: false };
/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
const Grid = () => <Region key={usePlaceChange().reopened} />;
function Region() {
  const address = useGridAddress();
  const { search } = useContext(Shown);
  const [opened] = useState(filtersOf(search));
  useLayoutEffect(() => {
    if (!PANEL.follows || filtersOf(search) === opened) return;
    window.history.replaceState(window.history.state, "", withWord("record", "2"));
    window.dispatchEvent(new Event("record-move"));
  }, [opened, search]);
  useEffect(() => {
    page = address;
  });
  useEffect(() => {
    holds = opened;
    drawn++;
  }, [opened]);
  return null;
}
let take: (search: string, read: string) => void = () => {};
const readHere = () => String(window.history.state?.[READ] ?? filtersOf(here()));
/** At a step whose page the router does not have it reads that; the answer comes when everybody has heard of the step. */
const arrive = (read: string) => {
  if (has.has(read)) return;
  queueMicrotask(() => {
    const anew = filtersOf(here());
    has.add(anew);
    if (read === anew) return;
    window.history.replaceState({ [ROUTER]: true, [READ]: anew }, "");
    take(here(), anew);
  });
};
/** The address the router knows: it takes one at once, and draws it in a transition. */
let known = "";
/** The entry was pressed at its own address: the router means to make a step yet, and does so when it reads again. */
let owes = false;
function Page() {
  const [shown, setShown] = useState({ search: here(), read: readHere() });
  const filters = useMemo(() => ({ read: shown.read }), [shown.read]);
  // It may listen before the page or after it: before, here, as when a person comes from another screen.
  // The step the page was loaded at is the router's too, whatever its state was.
  useInsertionEffect(() => {
    const state = {
      ...window.history.state,
      [ROUTER]: true,
      [READ]: readHere(),
    };
    window.history.replaceState(state, "");
  }, []);
  useLayoutEffect(() => {
    // The step tells what was read for it when it was left, and that is what the router puts on it again.
    const popped = ({ state }: PopStateEvent) => {
      if (state === null) return;
      const read = String((state as Record<string, unknown> | null)?.[READ] ?? filtersOf(here()));
      known = here();
      owes = false;
      flushSync(() => setShown({ search: here(), read }));
      window.history.replaceState({ ...window.history.state, [ROUTER]: true, [READ]: read }, "");
      arrive(read);
    };
    window.addEventListener("popstate", popped);
    return () => window.removeEventListener("popstate", popped);
  }, []);
  useEffect(() => {
    known = here();
    take = (search, read) => {
      known = search;
      startTransition(() => setShown({ search, read }));
    };
    const own = {
      push: window.history.pushState,
      replace: window.history.replaceState,
    };
    const heard = (put: History["pushState"]): History["pushState"] =>
      function (data: Record<string, unknown> | null, unused, to) {
        const read = data?.[READ] ?? readHere();
        put.call(window.history, { ...data, [ROUTER]: true, [READ]: read }, unused, to);
        if (!to || data?.[ROUTER]) return;
        owes = false;
        take(here(), readHere());
      };
    window.history.pushState = heard(own.push);
    window.history.replaceState = heard(own.replace);
    return () => {
      window.history.pushState = own.push;
      window.history.replaceState = own.replace;
    };
  }, []);
  return (
    <Shown value={shown}>
      <GridVisits filters={filters}>
        <Grid />
      </GridVisits>
    </Shown>
  );
}

/**
 * What each step of the history should tell: the filters it was left with. Steps of one `stretch` differ by the open unit
 * alone, and going between them keeps the list. Another screen has no filters. A walk never leaves the page: jsdom says
 * nothing where there is no step.
 */
let steps: { filters: string | null; stretch: number; key: string }[];
let keys = 0;
let at: number;
let stretches: number;
/** jsdom has no Navigation API: this one says which step is on show, and that it changed, as newer browsers do. */
class Steps extends EventTarget {
  get currentEntry() {
    return { key: steps[at]!.key };
  }
}
export const NAVIGATION = new Steps();
// The browser tells it before `popstate`; and at the window the router's listener comes first, whatever the page asks.
let goes = false;
window.addEventListener("popstate", () => {
  if (!goes) return;
  goes = false;
  const change = new Event("currententrychange");
  NAVIGATION.dispatchEvent(Object.assign(change, { navigationType: "traverse" }));
});
const pushed = (filters: string | null, stretch = ++stretches) => {
  steps = [...steps.slice(0, ++at), { filters, stretch, key: `${++keys}` }];
};
const travel = async (by: number): Promise<boolean> => {
  const [from, to] = [steps[at]!, steps[at + by]];
  if (!to) return false;
  if (to.filters === null) {
    // Another screen: the person sees it, and goes on the same way.
    if (Math.abs(by) > 1 || (steps[at + 2 * by]?.filters ?? null) === null) return false;
    cleanup();
    at += by;
    await gone(by);
    await home(by);
    return true;
  }
  at += by;
  if (to.stretch === from.stretch) to.filters = from.filters;
  await gone(by);
  return true;
};
const gone = async (by: number) => {
  const heard = new Promise((ok) => window.addEventListener("popstate", ok, { once: true }));
  goes = true;
  window.history.go(by);
  await heard;
};
/** The grid writes a filter picked in place, and tells the page (use-filter-address.ts). */
const pick = (word: string, value: string | null): boolean => {
  const to = withWord(word, value);
  if (to === window.location.pathname + here()) return false;
  window.history.replaceState(page!.state(), "", to);
  page!.wrote(here());
  holds = filtersOf(here());
  steps[at] = { ...steps[at]!, filters: holds };
  return true;
};
/** The router goes to the whole inventory: a step of its own, unless the address is that one already. */
const entry = () => {
  const state = { [ROUTER]: true, [READ]: "" };
  owes = here() === "";
  if (!owes) {
    window.history.pushState(state, "", "/inventory");
    pushed("");
  } else window.history.replaceState(state, "", "/inventory");
  has.add("");
  take("", "");
};
/** The router writes the address it knows: a unit opened since is not in it. */
const readAgain = () => {
  const read = filtersOf(known);
  has.clear();
  has.add(read);
  const step = owes && here() !== known;
  window.history[step ? "pushState" : "replaceState"](
    { [ROUTER]: true, [READ]: read },
    "",
    `/inventory${known}`,
  );
  if (step) pushed(read);
  owes &&= !step;
  take(known, read);
};

/** The record panel hands the state of the step on (record-panel.tsx); opening, going on to another and closing are each a step. */
const unit = (id: string | null): true => {
  window.history.pushState(window.history.state, "", withWord("record", id));
  pushed(steps[at]!.filters, steps[at]!.stretch);
  window.dispatchEvent(new Event("record-move"));
  return true;
};
/** Words typed in the open unit: whoever would close it is asked first, and `answer` is what the person then says. */
let typed = false;
let asked: (() => void) | null = null;
let answer: "stays" | "goes" | null = null;
/** Stands in for the record panel's question. */
export const leaveOpenRecord = (go: () => void) => {
  if (typed) asked = go;
  else go();
};
/** Where the page's own filters change on the way, the grid went without a question before row BL-1 too, and still does. */
const withWords = async (to: "stays" | "goes", go: () => void | Promise<unknown>) => {
  typed = true;
  answer = to;
  await go();
  return true;
};
const isOpen = () => recordOf(here()) !== null;

/** Going there is another list's step: the grid asks. Closing the unit is the panel's own question. */
const canAsk = (by: number) => {
  const to = steps[at + by];
  return (
    isOpen() &&
    !!to &&
    to.filters !== null &&
    to.filters !== steps[at]!.filters &&
    to.stretch !== steps[at]!.stretch
  );
};

/** The grid is not there while another screen is on show; that screen tells no filters. */
const elsewhere = async (then: () => void | Promise<void>) => {
  window.history.pushState({ [ROUTER]: true, [READ]: "" }, "", "/");
  cleanup();
  owes = false;
  pushed(null);
  await then();
  return true;
};
const home = async (by: number) => {
  at += by;
  await gone(by);
  render(<Page />);
  arrive(readHere());
};

/** The things of `DOES` that some walk did. */
export const DID = new Set<string>();

/** What a person does, or the page itself; false where it is not there to be done. */
export const DOES: Record<string, () => boolean | Promise<boolean>> = {
  "opens a unit": () => !isOpen() && unit("1"),
  "goes on to another unit": () => isOpen() && unit(recordOf(here()) === "1" ? "2" : "1"),
  "closes the unit": () => isOpen() && unit(null),
  "picks a status": () => pick("status", "Hold"),
  "picks another status": () => pick("status", "Active"),
  "takes the status off": () => pick("status", null),
  "picks a type tab": () => pick("filter", TOWNHOUSE),
  // The browser itself makes the step, with no state, and tells the page as of Back; pressed again it makes none, and the
  // step loses its state.
  "follows the link inside the page": () => {
    const again = window.location.hash !== "";
    const put = History.prototype[again ? "replaceState" : "pushState"];
    put.call(window.history, null, "", "#content");
    if (!again) pushed(steps[at]!.filters, steps[at]!.stretch);
    window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
    return true;
  },
  "presses the entry": () => {
    entry();
    return true;
  },
  "presses «Tất cả hàng»": () => {
    // The grid takes its filters off itself, and tells the address before the link is followed (use-geo-place.ts).
    if (!new URLSearchParams(here()).has("status")) return false;
    page!.wrote("");
    holds = "";
    entry();
    return true;
  },
  "goes Back": () => travel(-1),
  "goes Forward": () => travel(1),
  "goes Back twice": () => travel(-2),
  "goes Forward twice": () => travel(2),
  "is asked at the entry, and stays": () =>
    isOpen() && here() !== "?record=1" && here() !== "?record=2" && withWords("stays", entry),
  "is asked at the entry, and goes": () => isOpen() && withWords("goes", entry),
  "is asked at Forward, and stays": () => canAsk(1) && withWords("stays", () => travel(1)),
  "is asked at Forward, and goes": () => canAsk(1) && withWords("goes", () => travel(1)),
  "is asked at Back twice, and stays": () => canAsk(-2) && withWords("stays", () => travel(-2)),
  "is asked at Back twice, and goes": () => canAsk(-2) && withWords("goes", () => travel(-2)),
  "loads the page again": () => {
    cleanup();
    owes = false;
    has.clear();
    has.add(filtersOf(here()));
    const state = { ...window.history.state, [READ]: filtersOf(here()) };
    window.history.replaceState(state, "");
    render(<Page />);
    return true;
  },
  "goes to another screen and Back": () => elsewhere(() => home(-1)),
  "goes to another screen and Back twice": () =>
    (steps[at - 1]?.filters ?? null) !== null && elsewhere(() => home(-2)),
  "goes to another screen and in again": () =>
    elsewhere(() => {
      window.history.pushState({ [ROUTER]: true, [READ]: "" }, "", "/inventory");
      pushed("");
      render(<Page />);
      arrive("");
    }),
  "has the page read again": () => {
    // A call is logged.
    readAgain();
    return true;
  },
};

export const seen = () => ({ holds, drawn, address: here() });

/** A step the history has before the page is opened, with its state; steps with a name are of one stretch here. */
interface Before {
  search: string;
  state: Record<string, unknown> | null;
}

/**
 * What is wrong after some step of a walk, or nothing. A step that is not there to be done ends the walk — a shorter one
 * has it — or is passed over.
 */
export async function wrong(
  walk: readonly string[],
  passOver = false,
  began: readonly Before[] = [{ search: "", state: null }],
): Promise<string | null> {
  holds = "";
  has.clear();
  drawn = 0;
  owes = false;
  has.add("");
  steps = [];
  at = -1;
  stretches = 0;
  for (const { search, state } of began) {
    window.history.pushState(state && { [ROUTER]: true, ...state }, "", `/inventory${search}`);
    const ofBefore = state?.["gridStretch"] !== undefined && at >= 0;
    pushed(filtersOf(search), ofBefore ? steps[at]!.stretch : undefined);
  }
  await act(async () => void render(<Page />));
  try {
    for (const name of walk) {
      const lists = drawn;
      const from = steps[at]!;
      let done = false;
      await act(async () => {
        done = await DOES[name]!();
      });
      const nobodyAsked = answer !== null && asked === null;
      if (answer === "goes" && asked) await act(async () => asked!());
      // The step the person was being taken to is given the address they stay at.
      if (answer === "stays" && asked) steps[at] = { ...from, key: steps[at]!.key };
      typed = false;
      asked = answer = null;
      if (!done && passOver) continue;
      if (!done) return null;
      if (!nobodyAsked) DID.add(name);
      const told = filtersOf(here());
      const left = steps[at]!.filters;
      if (holds !== told) return `after «${name}»: list of «${holds}», address of «${told}»`;
      if (holds !== left) return `after «${name}»: «${holds}», left with «${left}»`;
      if (name === "presses the entry" && holds !== "") return "the entry left a filter on";
      if (/^(picks|takes|opens|closes|goes on|has)/.test(name) && drawn !== lists)
        return `«${name}» drew the list anew`;
    }
    return null;
  } finally {
    cleanup();
  }
}
