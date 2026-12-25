// A break has to change what the product answers. One that only makes it fall over is red too, and proves nothing of the guard: a door
// that answers 500 also «did not refuse with 409». Read by pha.mjs and pha.pw.ts, on what the red assertion says it got.
const FELL: readonly RegExp[] = [
  /\bexpected 500 to\b/,
  /\bto (?:include|contain) 500\b/,
  /\bexpected \[ 500, /,
  /^\+\s+"?status"?: 500\b/m,
  /^\+\s+500,?$/m,
  /\b(?:Received|Expected value):\s+500\b/,
  /(?:expected|^\+.*|Received.*)['" ]+server-error\b/m,
  /\b(?:Type|Reference|Syntax|Range)Error\b/,
  /\bsyntax error at\b|\b(?:function|column|relation|operator|type) \S.* does not exist\b|\bhas no field\b/,
  /\b42(?:601|703|804|883|P01|P02|P10|P13)\b/,
];
/** The part that shows it, or null when the red assertion got an answer. */
export function fellOver(said: string): string | null {
  for (const shape of FELL) {
    const found = shape.exec(said);
    if (found) return found[0].trim();
  }
  return null;
}

/** What vitest prints of each assertion that carries these words, from its first line to the next one, without the code around it. */
export function assertionsWith(out: string, want: string): string[] {
  // Postgres writes `error:`: what a guard of the database raises, in its own words.
  const first = /^\s*(?:→ )?(?:\w*Error|error): /;
  const parts: string[][] = [];
  for (const line of out.split("\n")) {
    if (first.test(line)) parts.push([line]);
    else if (!/^\s*(?:❯|\d+\|)/.test(line)) parts.at(-1)?.push(line);
  }
  return parts
    .map((lines) => lines.filter((line, n) => n === 0 || /^[+-] /.test(line)).join("\n"))
    .filter((said) => said.split("\n").some((line) => !line.startsWith("- ") && line.includes(want)));
}

/** Both kinds, written by hand: `pha.mjs vua` asks for them, so that this file cannot stop telling them apart unnoticed. */
const KNOWN: readonly [said: string, fell: boolean][] = [
  ["AssertionError: E reply kept went through: expected 500 to be 409", true],
  ["AssertionError: x: expected [ 403, 404 ] to include 500", true],
  ['AssertionError: x: expected { status: 500 } to match\n+   "status": 500,', true],
  ["Error: x\n\nExpected value: 500\nReceived array: [403, 404]", true],
  ["AssertionError: x: expected [ 500, 500 ] to deeply equal [ 200, 409 ]\n-   200,\n+   500,", true],
  ["AssertionError: x: expected [ 500, { error: 'server-error' } ] to deeply equal [ 200, {} ]", true],
  ["AssertionError: x: expected 'server-error' to be 'stale'", true],
  ['error: column "kept_by" does not exist', true],
  ["error: messaging_nobody_left_behind: the conversation moved", false],
  ["AssertionError: x: expected [ 200, { price: 500 } ] to deeply equal [ 404, {} ]", false],
  ["AssertionError: x\n+   1500,", false],
  ["AssertionError: x: expected '42883' to be '42501'", true],
  ["AssertionError: x\n+ TypeError: Cannot read properties of null", true],
  ["AssertionError: E reply kept went through: expected 202 to be 409", false],
  ["AssertionError: x: expected '42501' to be undefined", false],
  ['AssertionError: x\n-   "status": 500,\n+   "status": 200,', false],
  ["AssertionError: x\n-   500,\n+   200,", false],
  ["AssertionError: x: expected 'stale' to be 'server-error'", false],
  ["Error: ghost viewer\n\nLocator: getByText('…')\nExpected: 0\nReceived: 1", false],
];
/** Two failures as vitest prints them, one raised by the database: the words count in what each says, not in the code around it. */
const PRINTED = [
  " FAIL  x.test.ts > a case with «words of the case»",
  "AssertionError: words of a check: expected 1 to be 2",
  "- 2",
  "+ 1",
  " ❯ x.test.ts:7:9",
  "     7|     expect(n, 'words of the code').toBe(2);",
  " FAIL  x.test.ts > another",
  "error: words of the database",
  " ❯ node_modules/pg/lib/client.js:694:17",
].join("\n");
const COUNTS: readonly [want: string, times: number][] = [
  ["words of a check", 1],
  ["words of the database", 1],
  ["words of the case", 0],
  ["words of the code", 0],
];
export const misread = (): string[] => [
  ...KNOWN.filter(([said, fell]) => (fellOver(said) !== null) !== fell).map(([said]) => said),
  ...COUNTS.filter(([want, times]) => assertionsWith(PRINTED, want).length !== times).map(
    ([want]) => want,
  ),
];
