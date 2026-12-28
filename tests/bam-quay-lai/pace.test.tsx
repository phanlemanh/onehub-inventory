// @vitest-environment jsdom
// Row BL-1, AC-10: the grid writes faster than the page is drawn. React keeps its own pace here (no `act`), so it passes
// over some addresses and shows others after the grid has written the next one, which orders.test.tsx cannot bring about.
import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

const Shown = createContext({ search: "", nth: 0 });
const useShown = () => new URLSearchParams(useContext(Shown).search);
vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));

const FILTERS = {};
const WORDS = ["", "?status=Active", "?status=Incomplete"];
/** The time each of twelve parts of the page takes to draw. */
let slow = 0;
let drawn = 0;
/** How many grids there were: the page is never read again here, so what one holds must not go. */
let grids = 0;
let last = 0;
let onShow = { search: "", nth: 0 };
let passedOver = 0;
let late = 0;
let take: (search: string) => void = () => {};
let wrote: (search: string) => void = () => {};
let press: () => void = () => {};

/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
function Grid() {
  useEffect(() => void grids++, []);
  return <Region key={usePlaceChange().reopened} />;
}
function Region() {
  const page = useGridAddress();
  const [, setKeys] = useState(0);
  useEffect(() => {
    wrote = (search) => page!.wrote(search);
    press = () => setKeys((n) => n + 1);
  });
  useEffect(() => void drawn++, []);
  return null;
}
const work = {
  done: () => {
    const from = performance.now();
    while (performance.now() - from < slow);
    return true;
  },
};
function Slow() {
  useContext(Shown);
  return work.done() ? null : "";
}
function Page() {
  const [shown, setShown] = useState(onShow);
  useEffect(() => {
    take = (search) => {
      const nth = ++last;
      startTransition(() => setShown({ search, nth }));
    };
  }, []);
  useLayoutEffect(() => {
    passedOver += Math.max(0, shown.nth - onShow.nth - 1);
    if (shown.nth < last) late++;
    onShow = shown;
  }, [shown]);
  return (
    <Shown value={shown}>
      <GridVisits filters={FILTERS}>
        <Grid />
      </GridVisits>
      {Array.from({ length: 12 }, (_, i) => (
        <Slow key={i} />
      ))}
    </Shown>
  );
}

const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
const before = env.IS_REACT_ACT_ENVIRONMENT;
let root: ReturnType<typeof createRoot>;
beforeEach(() => {
  env.IS_REACT_ACT_ENVIRONMENT = false;
  window.history.replaceState(null, "", "/inventory");
  root = createRoot(document.body.appendChild(document.createElement("div")));
  root.render(<Page />);
});
afterEach(() => {
  root.unmount();
  env.IS_REACT_ACT_ENVIRONMENT = before;
});

const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const settled = () => vi.waitFor(() => expect(onShow.nth).toBe(last), 5_000);

it("keeps the grid through its own writes, and opens the list anew for each place the person goes", async () => {
  await vi.waitFor(() => expect(drawn).toBe(1));
  let lists = 1;
  for (const [round, ms] of [0, 1, 3, 6, 3, 1].entries()) {
    slow = ms;
    let at = "";
    for (let i = 0; i < 40; i++) {
      at = WORDS[(i * 7 + round + (i % 5)) % 3]!;
      take(at);
      window.history.replaceState(null, "", `/inventory${at}`);
      wrote(at);
      if (i % 3 === 0) press();
      await pause([0, 1, 4, 9, 25, 40][(i * 5 + round) % 6]!);
    }
    // The person goes on at once: to where the grid was before its last write, too.
    const to = WORDS[(WORDS.indexOf(at) + 1 + (round % 2)) % 3]!;
    take(to);
    window.history.pushState(null, "", `/inventory${to}`);
    lists++;
    await settled();
    await vi.waitFor(() => expect(drawn, "lists opened").toBe(lists));
    expect(grids, "what the grid holds went with it").toBe(1);
  }
  // The pace that the case is about did come about.
  expect(passedOver).toBeGreaterThan(0);
  expect(late, "an address on show after the next was written").toBeGreaterThan(0);
}, 60_000);
