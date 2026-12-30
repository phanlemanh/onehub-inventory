// Whether a red run proves the guard: the assertion that is red has to carry the pinned words as its own, at the start of what it
// says, and the product has to have answered. The name of a test and the code printed around it hold those words too, so a run
// that is red for any other reason would pass for a proof. What counts as falling over is told by sap.ts, the reader of row ZL-4
// (547661bed), kept here word for word; `failures` comes from its pha.mjs.
import { stripVTControlCharacters } from "node:util";

import { assertionsWith, fellOver, misread } from "./sap.ts";

/** An assertion of vitest or Playwright starts with its own words; anything else thrown does not count, whatever it holds. */
const says = (said: string, want: string, start: RegExp): boolean => {
  const [mark] = start.exec(said) ?? [];
  if (mark === undefined || !said.startsWith(want, mark.length)) return false;
  // «card in a note» is not «card in a notebook»: after the words comes the end, or what was expected.
  return /^(?:$|[\s:])/.test(said.slice(mark.length + want.length));
};

/** What is wrong with a red run, or null when the pinned assertion is red on an answer of the product. `said`: one message. */
export function wrongRed(said: string, want: string): string | null {
  if (!says(said, want, /^(?:\w*Error: )?/)) return `red without «${want}»`;
  const fell = fellOver(said);
  return fell ? `THE PRODUCT FELL OVER, «${fell}»: this break proves nothing` : null;
}
/** The part of a run's output that tells its failures: vitest's list of failed tests, or Playwright's first failure on. */
export function failures(out: string): string {
  const plain = stripVTControlCharacters(out);
  const start = plain.search(/^.*⎯ Failed (?:Tests|Suites) |^ +1\) \[/m);
  // Playwright sets a failure in by four spaces, the signs of a difference with it.
  return start < 0 ? "" : plain.slice(start).replace(/^ {4}/gm, "");
}
/** What the assertion with these words says, for whoever reads the log and does not take this file at its word. */
export const heard = (out: string, want: string): string =>
  (assertionsWith(failures(out), want)[0] ?? "")
    .split("\n")
    .slice(0, 6)
    .map((line) => `    ${line.slice(0, 220)}`)
    .join("\n");
/** The same of everything vitest or Playwright printed: every assertion that carries the words is looked at. */
export function wrongRun(out: string, want: string): string | null {
  const said = assertionsWith(out, want).filter((one) =>
    says(one, want, /^\s*(?:→ )?(?:AssertionError|Error): /),
  );
  if (said.length === 0) return `red without «${want}»`;
  const fell = said.map(fellOver);
  return fell.includes(null)
    ? null
    : `THE PRODUCT FELL OVER, «${fell[0]}»: this break proves nothing`;
}

const WANT = "the photo stays";
const RUNS: readonly [out: string, proof: boolean][] = [
  ["AssertionError: the photo stays: expected 1 to be +0", true],
  [
    "   → the photo stays: expected 1 to be +0\nAssertionError: the photo stays: expected 1 to be +0",
    true,
  ],
  ["    Error: the photo stays\n\n    expect(received).toBe(expected)\n+ 1", true],
  // The words in the name of the test, in the code around it, in what was expected or got, and in what somebody threw.
  ["FAIL a.test.ts > the photo stays\nAssertionError: expected 1 to be 2", false],
  [
    'AssertionError: other words: expected 1 to be 2\n  12|   expect(n, "the photo stays").toBe(2)',
    false,
  ],
  ["AssertionError: other words: expected 1 to be 2\n- the photo stays", false],
  ["AssertionError: other words: expected 1 to be 2\n+ the photo stays", false],
  ["TypeError: the photo stays: x is not a function", false],
  ["AssertionError: the photo staystrue: expected 1 to be 2", false],
  ["AssertionError: the photo stays: expected 500 to be 404", false],
  ["AssertionError: the photo stays: expected '42883' to be null", false],
  ["", false],
];
/** Whole outputs, as they are printed: the failures begin at a line of their own, and Playwright sets them in. */
const PRINTED: readonly [out: string, proof: boolean][] = [
  [`⎯⎯⎯ Failed Tests 1 ⎯⎯⎯\n FAIL a.test.ts\nAssertionError: ${WANT}: expected 1 to be +0`, true],
  [
    `  1) [1440] › a.spec.ts:1:1 › x\n\n    Error: ${WANT}\n\n    - Expected\n    + Received\n\n    -   0,\n    +   1,`,
    true,
  ],
  [
    `  1) [1440] › a.spec.ts:1:1 › x\n\n    Error: ${WANT}\n\n    - Expected\n    + Received\n\n    -   "status": 409,\n    +   "status": 500,`,
    false,
  ],
  [`stdout | a.test.ts\nError: ${WANT}: said by the product\n Tests  1 passed (1)`, false],
];
/** Both kinds, written by hand: `pha.mjs vua` asks for them, so that this file cannot stop telling them apart unnoticed. */
export const misreadRuns = (): string[] => [
  ...misread(),
  ...RUNS.filter(([out, proof]) => (wrongRun(out, WANT) === null) !== proof).map(([out]) => out),
  ...PRINTED.filter(([out, proof]) => (wrongRun(failures(out), WANT) === null) !== proof).map(
    ([out]) => out,
  ),
];
