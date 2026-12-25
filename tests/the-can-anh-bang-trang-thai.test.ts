// Row ZL-7 (E9): the states the browser goes through (tests/e2e/the-can-anh-trang-thai.ts) are the rows of the table the owner
// approved, one for one, so a state nobody looks at is not counted as passed.
import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { ERASE_STATES, STATES } from "./e2e/the-can-anh-trang-thai";

const DESIGN = "_acceptance/the-can-va-anh-chu-gui/design.md";

it("the states are the rows of the table the owner approved", () => {
  const [, table] = /<<<UX-STATE-TABLE([\s\S]*)UX-STATE-TABLE>>>/.exec(
    readFileSync(DESIGN, "utf8"),
  )!;
  const rows = [...table!.matchAll(/^\| ST-(\S+) \|/gm)].map(([, name]) => name!);
  expect(rows).toHaveLength(29);
  const here = [
    ...Object.entries(STATES).map(([name, { row }]) => `inbox-${row ?? name}`),
    ...Object.keys(ERASE_STATES),
  ];
  expect([...new Set(here)].sort()).toEqual([...rows].sort());
});
