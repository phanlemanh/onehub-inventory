// @vitest-environment jsdom
// Row BL-1, AC-10: every order in which the grid writes its address, the router takes it and the person goes somewhere.
// The router here does what Next's does: each change of the window's address is taken in a transition of that same
// moment, and what is drawn for it can wait while the next one comes, so an address in between is never on show.
import { act, cleanup, render } from "@testing-library/react";
import {
  createContext,
  startTransition,
  Suspense,
  use,
  useContext,
  useEffect,
  useState,
} from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { hearPageMoves } from "@/components/candidate/page-moves";
import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

// As src/instrumentation-client.ts does, before the router is there.
hearPageMoves();

interface Taken {
  search: string;
  /** The drawing of this address waits for it. */
  until: Promise<void> | null;
}
const Shown = createContext<Taken>({ search: "", until: null });
const useShown = () => new URLSearchParams(useContext(Shown).search);
vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));

const NONE = "";
const A = "?status=Active";
const B = "?status=Incomplete";
const FILTERS = {};

/** What the grid on show is filtered by, and how many grids there were. */
let holds = "";
let drawn = 0;
/** How many grids did so: the page is never read again here, so what one holds must not go. */
let grids = 0;
let wrote: (search: string) => void = () => {};
/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
function Grid() {
  useEffect(() => void grids++, []);
  return <Region key={usePlaceChange().reopened} />;
}
function Region() {
  const page = useGridAddress();
  const [opened] = useState(useContext(Shown).search);
  useEffect(() => {
    wrote = (search) => page!.wrote(search);
  });
  useEffect(() => {
    holds = opened;
    drawn++;
  }, [opened]);
  return null;
}
function Wait() {
  const { until } = useContext(Shown);
  if (until) use(until);
  return null;
}
let take: (taken: Taken) => void = () => {};
function Page({ search }: { search: string }) {
  const [taken, setTaken] = useState<Taken>({ search, until: null });
  useEffect(() => {
    take = (to) => startTransition(() => setTaken(to));
  }, []);
  return (
    <Shown value={taken}>
      <Suspense>
        <GridVisits filters={FILTERS}>
          <Grid />
        </GridVisits>
        <Wait />
      </Suspense>
    </Shown>
  );
}

let until: Promise<void> | null = null;
let ready = () => {};
const wait = () => {
  until ??= new Promise<void>((ok) => (ready = ok));
};
const show = () =>
  act(async () => {
    ready();
    until = null;
  });

const WAYS = {
  "the grid writes": (to: string) => {
    take({ search: to, until });
    window.history.replaceState(null, "", `/inventory${to}`);
    wrote(to);
    holds = to;
  },
  "the person goes to": (to: string) => {
    take({ search: to, until });
    window.history.pushState(null, "", `/inventory${to}`);
  },
  "Back or Forward brings": (to: string) => {
    window.history.replaceState(null, "", `/inventory${to}`);
    const popped = () => take({ search: to, until });
    // The router hears after the frame, and with it the grid.
    window.addEventListener("popstate", popped, { once: true });
    window.dispatchEvent(new PopStateEvent("popstate"));
  },
};
type Way = keyof typeof WAYS;
const STEPS = (Object.keys(WAYS) as Way[]).flatMap((way) =>
  [NONE, A, B].flatMap((to) => [
    { way, to, shown: true },
    { way, to, shown: false },
  ]),
);
type Step = (typeof STEPS)[number];

const word = (to: string) => (to === NONE ? "no filter" : to === A ? "A" : "B");
const said = (steps: Step[]) =>
  steps.map((s) => `${s.way} ${word(s.to)}${s.shown ? "" : ", not on show yet"}`).join("; ");

/** What is wrong with the grid once the steps are over, or nothing. */
async function wrong(start: string, steps: Step[]): Promise<string | null> {
  drawn = grids = 0;
  until = null;
  window.history.replaceState(null, "", `/inventory${start}`);
  await act(async () => void render(<Page search={start} />));
  let lists = 1;
  try {
    for (const [i, step] of steps.entries()) {
      const had = holds;
      if (!step.shown) wait();
      await act(async () => WAYS[step.way](step.to));
      if (!step.shown && i < steps.length - 1) continue;
      await show();
      // The list stays where the grid wrote last itself, and opens anew where the person went.
      if (step.way !== "the grid writes" && had !== step.to) lists++;
      if (holds !== step.to) return `filtered by ${word(holds)} at the address of ${word(step.to)}`;
      if (drawn !== lists) return `the list opened ${drawn} times, ${lists} expected`;
      if (grids !== 1) return `${grids} grids, one expected`;
    }
    return null;
  } finally {
    cleanup();
  }
}

afterEach(cleanup);

describe("the grid and the address agree, and no grid is drawn for nothing", () => {
  const ORDERS = STEPS.flatMap((one) =>
    STEPS.flatMap((two) => STEPS.map((three) => [one, two, three])),
  );
  it("counts every order", () => {
    // 3 ways, 3 addresses, on show or not: 18 steps, three in a row.
    expect(ORDERS).toHaveLength(5832);
  });
  for (const start of [NONE, A])
    for (const way of Object.keys(WAYS) as Way[])
      it(`opened at ${word(start)}, first ${way}`, async () => {
        const bad: string[] = [];
        for (const steps of ORDERS.filter(([first]) => first!.way === way)) {
          const what = await wrong(start, steps);
          if (what) bad.push(`${said(steps)} → ${what}`);
        }
        expect(bad.length, `${bad.length} orders wrong, such as: ${bad[0]}`).toBe(0);
      }, 60_000);
});
