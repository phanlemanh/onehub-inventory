// Row BL-1, AC-10: the inventory's grid on the browser's own history, for history.test.tsx and long-walks.test.tsx. The
// router does what Next's does: it listens before the page and draws a step gone back to before the page hears of it (the
// frame alone hears of it earlier, as in the product),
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

import { isAwayFromPage, useAskBeforeLeavingPage } from "@/components/candidate/leave-page";
import { hearPageMoves } from "@/components/candidate/page-moves";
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
export const PANEL = { follows: false, to: "2" };
/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
const Grid = () => <Region key={usePlaceChange().reopened} />;
function Region() {
  const address = useGridAddress();
  const { search } = useContext(Shown);
  const [opened] = useState(filtersOf(search));
  useLayoutEffect(() => {
    if (!PANEL.follows || filtersOf(search) === opened) return;
    window.history.replaceState(window.history.state, "", withWord("record", PANEL.to));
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
/** The record panel's part in the frame: what an address opens, and its question, for the real frame to ask through. */
const placeOf = ({ pathname, search }: { pathname: string; search: string }) =>
  `${pathname} ${recordOf(search)}`;
/** The record panel has no question for the frame while one stands: the way is free then. */
const askOnce = (go: () => void) => (asked ? go() : leaveOpenRecord(go));
function Panel() {
  const [, moved] = useState(0);
  // It is drawn again at each address of its own, at each step the browser goes to, and with its page.
  useContext(Shown);
  useEffect(() => {
    const read = () => moved((n) => n + 1);
    window.addEventListener("record-move", read);
    window.addEventListener("popstate", read);
    return () => {
      window.removeEventListener("record-move", read);
      window.removeEventListener("popstate", read);
    };
  }, []);
  // As the panel does (`heldWhileAway`): the address is another step's while the frame takes the person back.
  const [open, setOpen] = useState(recordOf(here()));
  const now = isAwayFromPage() ? open : recordOf(here());
  if (now !== open) setOpen(now);
  useAskBeforeLeavingPage(now === null ? null : askOnce, placeOf);
  return null;
}
let take: (search: string, read: string) => void = () => {};
const readHere = () => String(window.history.state?.[READ] ?? filtersOf(here()));
/** How often it did so. */
let reads = 0;
/** At a step whose page the router does not have it reads that; the answer comes when everybody has heard of the step. */
const arrive = (read: string) => {
  if (has.has(read)) return;
  queueMicrotask(() => {
    const anew = filtersOf(here());
    has.add(anew);
    if (read === anew) return;
    reads++;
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
  const [, again] = useState(0);
  useEffect(() => {
    redraws = () => again((n) => n + 1);
  }, []);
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
      givesUp();
      const search = here();
      late = () => flushSync(() => setShown({ search, read }));
      if (!isSlow) late();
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
      <Panel />
    </Shown>
  );
}

/**
 * What each step of the history should tell: the filters it was left with. Steps of one `stretch` differ by the open unit
 * alone, and going between them keeps the list. Another screen has no filters. A walk never leaves the page: jsdom says
 * nothing where there is no step.
 */
let steps: { filters: string | null; stretch: number; record: string | null }[];
let stretches: number;
/**
 * The browser: which step of the tab is on show, each with a key it keeps. jsdom has no Navigation API, and older browsers
 * have none either. This hears of a step before the frame does, as the browser knows of it before any page.
 */
const keys: string[] = ["0"];
let on = 0;
let made = 0;
let by = 0;
let came: () => void = () => {};
const madeStep = () => {
  keys.length = ++on;
  keys.push(`${++made}`);
};
const entryAt = (index: number) => ({ key: keys[index]!, index });
type HearsEntry = (event: { navigationType: string; from: ReturnType<typeof entryAt> }) => void;
const hearsEntry = new Set<HearsEntry>();
export const NAVIGATION = {
  get currentEntry() {
    return entryAt(on);
  },
  addEventListener: (_: "currententrychange", hears: HearsEntry) => void hearsEntry.add(hears),
  removeEventListener: (_: "currententrychange", hears: HearsEntry) =>
    void hearsEntry.delete(hears),
};
{
  const { history } = window;
  const [put, go] = [history.pushState, history.go];
  history.pushState = (...step) => {
    madeStep();
    put.apply(history, step);
  };
  history.go = (n = 0) => {
    by = n;
    go.call(history, n);
  };
  // Captured, as the frame hears it, and before the frame: what is captured comes first in jsdom.
  const tells = () => {
    const from = entryAt(on);
    on += by;
    by = 0;
    for (const hears of [...hearsEntry]) hears({ navigationType: "traverse", from });
    came();
  };
  window.addEventListener("popstate", tells, true);
}
// As src/instrumentation-client.ts does, before the router is there.
hearPageMoves();

/** The step of `steps` on show; the first of them is the one at `first`. */
let first = 0;
const at = () => on - first;
const pushed = (filters: string | null, stretch = ++stretches) => {
  steps = [...steps.slice(0, at()), { filters, stretch, record: recordOf(here()) }];
};
/** What comes while the frame takes the person back: the page drawn by something of its own, the panel's word that it moved
 * the record, or an address the router took a moment before. Whether it did come then, and what it did to the step. */
export const AWAY = {
  comes: null as "a draw" | "the panel's word" | "an address of before" | null,
  told: false,
  changed: false,
};
let redraws: () => void = () => {};
/** The router draws the step it was told of last: at once, or a moment late, as it does while the page is busy. */
let late: () => void = () => {};
let isSlow = false;
/** The window has come to where it is going, and back again where the frame took it back. */
const landed = async (go: () => void) => {
  do {
    const step = new Promise<void>((ok) => (came = ok));
    go();
    await step;
    // Once everybody has heard of it, and what they left for that moment is done: nothing else comes before.
    await null;
    if (AWAY.comes && isAwayFromPage()) {
      const { comes } = AWAY;
      AWAY.comes = null;
      const was = JSON.stringify([window.history.state, window.location.href]);
      if (comes === "the panel's word") window.dispatchEvent(new Event("record-move"));
      else if (comes === "a draw") flushSync(redraws);
      else late();
      AWAY.told = isAwayFromPage();
      AWAY.changed = JSON.stringify([window.history.state, window.location.href]) !== was;
    }
    go = () => {};
  } while (isAwayFromPage());
};
/** Between steps of one stretch the list keeps its filters: the one come to has them from then on. */
const carry = (from: (typeof steps)[number]) => {
  const to = steps[at()]!;
  if (to.stretch === from.stretch) to.filters = from.filters;
};
const travel = async (by: number): Promise<boolean> => {
  const [from, to] = [steps[at()]!, steps[at() + by]];
  if (!to) return false;
  if (to.filters === null) {
    // Another screen: the person sees it, and goes on the same way.
    if (Math.abs(by) > 1 || (steps[at() + 2 * by]?.filters ?? null) === null) return false;
    cleanup();
    await gone(by);
    await home(by);
    return true;
  }
  await gone(by);
  carry(from);
  return true;
};
const gone = (by: number) => landed(() => window.history.go(by));
/** The grid writes a filter picked in place, and tells the page (use-filter-address.ts). */
const pick = (word: string, value: string | null): boolean => {
  const to = withWord(word, value);
  if (to === window.location.pathname + here()) return false;
  window.history.replaceState(page!.state(), "", to);
  page!.wrote(here());
  holds = filtersOf(here());
  steps[at()] = { ...steps[at()]!, filters: holds };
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
  const { filters, stretch } = steps[at()]!;
  window.history.pushState(window.history.state, "", withWord("record", id));
  pushed(filters, stretch);
  window.dispatchEvent(new Event("record-move"));
  return true;
};
/** Words typed in the open unit: whoever would close it is asked first, and `answer` is what the person then says. */
let typed = false;
let asked: (() => void) | null = null;
let answer: "stays" | "goes" | null = null;
/** How often one thing done was asked about: the frame and the grid must not both ask. */
let times = 0;
/** Stands in for the record panel's question: with the answer to go, what is typed is dropped. */
export const leaveOpenRecord = (go: () => void) => {
  if (!typed) return go();
  times++;
  asked = () => {
    typed = false;
    go();
  };
};
/** Where the page's own filters change on the way, the grid went without a question before row BL-1 too, and still does. */
const withWords = async (to: "stays" | "goes", go: () => void | Promise<unknown>) => {
  typed = true;
  answer = to;
  await go();
  return true;
};
const isOpen = () => recordOf(here()) !== null;

/**
 * Whether the way there is asked about. To another record, or none, the frame asks; where the same one stays open and the
 * list is another, the grid does. In a browser with no Navigation API the frame takes every step for one Back: what it
 * does at any other is not walked here (told to the frame's owner).
 */
const canAsk = (by: number) => {
  const [from, to] = [steps[at()]!, steps[at() + by]];
  if (!isOpen() || !to || to.filters === null) return false;
  if (to.record === from.record) return to.stretch !== from.stretch && to.filters !== from.filters;
  return by === -1 || (window as Partial<Window>).navigation !== undefined;
};

/**
 * Back, asked about by the frame, and Back once more: while the question stands, or `onTheWay` back from the first, where
 * the browser joins the two and the person ends two steps back. The frame lets that one go, except where it opens what is
 * open already: there it takes the person to have come back, and tells nobody of the step.
 */
const backAgain = (to: "stays" | "goes", onTheWay: boolean) => {
  const [from, two] = [steps[at()]!, steps[at() - 2]];
  if (!canAsk(-1) || (steps[at() - 1]?.record ?? null) === from.record) return false;
  if (onTheWay && (two?.filters ?? null) === null) return false;
  return withWords(to, async () => {
    if (onTheWay) {
      const { go } = window.history;
      let gone = 0;
      window.history.go = (n) => go.call(window.history, ++gone === 2 ? -1 : n);
      await landed(() => window.history.go(-1));
      window.history.go = go;
    } else {
      await landed(() => window.history.go(-1));
      asked = null;
      await landed(() => window.history.go(-1));
    }
    carry(from);
    const isKept = steps[at()]!.record === from.record;
    // The grid asks about the list it is to leave there, in the place of the frame's question.
    if (isKept && times === 2) times = 1;
    else if (times < 2) asked = answer = null;
  });
};

/** While the page of a link is on its way the router shows no address told meanwhile; going elsewhere gives the link up. */
let givesUp: () => void = () => {};
/** The entry pressed: the list is whole at once, and its link is still on its way when the person goes elsewhere. */
const pressesAndGoes = async (by: number): Promise<boolean> => {
  const to = steps[at() + by];
  if (!new URLSearchParams(here()).has("status") || (to?.filters ?? null) === null) return false;
  startTransition(() => new Promise<void>((ok) => (givesUp = ok)));
  page!.wrote("");
  holds = "";
  const before = reads;
  const went = await travel(by);
  // The list is opened again there; where its page is read again too, it is another list, and other steps keep their own.
  if (reads !== before) steps[at()]!.stretch = ++stretches;
  return went;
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
    if (!again) {
      const { filters, stretch } = steps[at()]!;
      madeStep();
      pushed(filters, stretch);
    }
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
  "presses «Tất cả hàng», and goes Back before its page has come": () => pressesAndGoes(-1),
  "presses «Tất cả hàng», and goes Forward before its page has come": () => pressesAndGoes(1),
  "goes Back": () => travel(-1),
  "goes Forward": () => travel(1),
  "goes Back twice": () => travel(-2),
  "goes Forward twice": () => travel(2),
  "is asked at the entry, and stays": () =>
    isOpen() && here() !== "?record=1" && here() !== "?record=2" && withWords("stays", entry),
  "is asked at the entry, and goes": () => isOpen() && withWords("goes", entry),
  "is asked at Back, and stays": () => canAsk(-1) && withWords("stays", () => travel(-1)),
  "is asked at Back, and goes": () => canAsk(-1) && withWords("goes", () => travel(-1)),
  "is asked at Forward, and stays": () => canAsk(1) && withWords("stays", () => travel(1)),
  "is asked at Forward, and goes": () => canAsk(1) && withWords("goes", () => travel(1)),
  "is asked at Back twice, and stays": () => canAsk(-2) && withWords("stays", () => travel(-2)),
  "is asked at Back twice, and goes": () => canAsk(-2) && withWords("goes", () => travel(-2)),
  "is asked at Back twice, the page drawn on the way": () =>
    canAsk(-2) &&
    withWords("stays", () => {
      AWAY.told = AWAY.changed = false;
      AWAY.comes = "a draw";
      return travel(-2);
    }),
  "is asked at Back, and goes Back again": () => backAgain("goes", false),
  "is asked at Back, and goes Back again on the way": () => backAgain("goes", true),
  "is asked at Back, goes Back again on the way, and stays": () => backAgain("stays", true),
  "is asked at two Backs, the first not drawn before the second, and stays": () => {
    const [from, one, two] = [steps[at()]!, steps[at() - 1], steps[at() - 2]];
    if (!isOpen() || !one || (two?.filters ?? null) === null) return false;
    if (one.record !== from.record || one.filters === from.filters || two!.record === from.record)
      return false;
    return withWords("stays", async () => {
      isSlow = true;
      await landed(() => window.history.go(-1));
      AWAY.comes = "an address of before";
      await landed(() => window.history.go(-1));
      isSlow = false;
      // The frame asks about the second, and the grid about the list of the first, in its place.
      if (times === 2) times = 1;
    });
  },
  "is asked by the list at Back, goes Back again, and lets go only then": () => {
    const [from, one, two] = [steps[at()]!, steps[at() - 1], steps[at() - 2]];
    if (!isOpen() || !one || !two || [one, two].some(({ record }) => record !== from.record))
      return false;
    if (one.filters === from.filters || two.filters !== from.filters) return false;
    return withWords("goes", async () => {
      await landed(() => window.history.go(-1));
      steps[at()] = { ...from };
      await landed(() => window.history.go(-1));
    });
  },
  "is asked by the list at Back, comes Forward again, and lets go only then": () => {
    const [from, one] = [steps[at()]!, steps[at() - 1]];
    if (!isOpen() || one?.record !== from.record || !canAsk(-1)) return false;
    return withWords("goes", async () => {
      await landed(() => window.history.go(-1));
      steps[at()] = { ...from };
      await landed(() => window.history.go(1));
    });
  },
  "is asked at Back twice, the panel's word on the way": () =>
    canAsk(-2) &&
    withWords("stays", () => {
      AWAY.told = AWAY.changed = false;
      AWAY.comes = "the panel's word";
      return travel(-2);
    }),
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
    (steps[at() - 1]?.filters ?? null) !== null && elsewhere(() => home(-2)),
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
  first = on + 1;
  stretches = 0;
  for (const { search, state } of began) {
    window.history.pushState(state && { [ROUTER]: true, ...state }, "", `/inventory${search}`);
    const ofBefore = state?.["gridStretch"] !== undefined && steps.length > 0;
    pushed(filtersOf(search), ofBefore ? steps.at(-1)!.stretch : undefined);
  }
  await act(async () => void render(<Page />));
  try {
    for (const name of walk) {
      const lists = drawn;
      const from = steps[at()]!;
      let done = false;
      await act(async () => {
        done = await DOES[name]!();
      });
      const nobodyAsked = answer !== null && asked === null;
      const wentAt = on;
      if (answer === "goes" && asked)
        await act(async () => {
          // The frame goes there now; the grid, asked where the window already is, does not.
          const { go } = window.history;
          let goes = false;
          window.history.go = (n) => {
            goes = true;
            go.call(window.history, n);
          };
          const step = new Promise<void>((ok) => (came = ok));
          asked!();
          window.history.go = go;
          if (goes) await step;
          if (on !== wentAt) carry(from);
        });
      // Where the grid asked, the step the person was being taken to is given the address they stay at.
      if (answer === "stays" && asked) steps[at()] = { ...from };
      if (steps[at()]) steps[at()]!.record = recordOf(here());
      const twice = times > 1;
      times = 0;
      typed = false;
      asked = answer = null;
      if (!done && passOver) continue;
      if (!done) return null;
      if (!nobodyAsked) DID.add(name);
      if (twice) return `«${name}» asked twice`;
      if (isAwayFromPage()) return `after «${name}»: the window is at a step the person is not at`;
      const told = filtersOf(here());
      const left = steps[at()]!.filters;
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
