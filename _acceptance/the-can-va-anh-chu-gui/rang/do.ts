// Whether a red run proves the guard: the assertion that is red has to carry the pinned words as its own, at the start of what it
// says, and the product has to have answered. The name of a test and the code printed around it hold those words too, so a run
// that is red for any other reason would pass for a proof. What counts as falling over is told by the reader of row ZL-3.
import { assertionsWith, fellOver, misread } from "../../hop-thu-giao-va-quyen/rang/sap.ts";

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
/** Both kinds, written by hand: `pha.mjs vua` asks for them, so that this file cannot stop telling them apart unnoticed. */
export const misreadRuns = (): string[] => [
  ...misread(),
  ...RUNS.filter(([out, proof]) => (wrongRun(out, WANT) === null) !== proof).map(([out]) => out),
];
