// @vitest-environment jsdom
// Row BL-1: words typed fast in a filter. React draws the router's new address aside first, and a key pressed meanwhile
// draws the page again at the address before: the grid must take both for its own.
import { act, cleanup, render } from "@testing-library/react";
import {
  createContext,
  startTransition,
  Suspense,
  use,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { usePlaceChange } from "@/components/templates/app-shell/place-change";
import { GridVisits, useGridAddress } from "@/modules/listings/ui/grid-visit";

const Shown = createContext("");
const useShown = () => new URLSearchParams(useContext(Shown));
vi.mock("next/navigation", () => ({
  useSearchParams: () => useShown(),
}));

let drawn = 0;
let grids = 0;
let write: (search: string) => void = () => {};
/** The list opens the address anew as the inventory's does: a new grid, or the same one with its region drawn again. */
function Grid() {
  useEffect(() => void grids++, []);
  return <Region key={usePlaceChange().reopened} />;
}
function Region() {
  const page = useGridAddress();
  useEffect(() => {
    write = (search) => page!.wrote(search);
  });
  useEffect(() => void drawn++, []);
  return null;
}

/** Part of the page that is not ready for some addresses: what React draws for them waits, not on show. */
const waits = new Map<string, Promise<void>>();
function Part({ children }: { children?: ReactNode }) {
  const wait = waits.get(useContext(Shown));
  if (wait) use(wait);
  return children;
}
let show: (search: string) => void = () => {};
function Page() {
  const [search, setSearch] = useState("");
  useEffect(() => {
    show = (to) => startTransition(() => setSearch(to));
  }, []);
  return (
    <Shown value={search}>
      <Suspense>
        <GridVisits filters={FILTERS}>
          <Grid />
        </GridVisits>
        <Part />
      </Suspense>
    </Shown>
  );
}
const FILTERS = {};
const typed = (words: string) => `?filter=Listing.unitNumber%3A${words}`;

beforeEach(() => {
  drawn = grids = 0;
  window.history.replaceState(null, "", "/inventory");
});
afterEach(() => {
  cleanup();
  waits.clear();
});

it("a key pressed while the address of the key before is drawn aside keeps the grid", async () => {
  await act(async () => void render(<Page />));
  let ready = () => {};
  waits.set(typed("z"), new Promise<void>((ok) => (ready = ok)));
  for (const words of ["z", "zz"]) {
    // The real router takes the address in the very call that puts it in the window.
    await act(async () => {
      window.history.replaceState(null, "", `/inventory${typed(words)}`);
      show(typed(words));
      write(typed(words));
    });
    expect(drawn, `the box typed in was drawn anew at ${words}`).toBe(1);
  }
  await act(async () => ready());
  expect(drawn, "the box typed in was drawn anew").toBe(1);
  // Control: an address the grid did not write still draws it anew.
  await act(async () => {
    window.history.pushState(null, "", "/inventory?status=Active");
    show("?status=Active");
  });
  expect(drawn, "list does not match the address").toBe(2);
  expect(grids, "what the grid holds went with it").toBe(1);
});
