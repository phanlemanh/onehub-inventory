// A break has to change what the product answers. One that only makes it fall over is red too, and proves nothing of the guard: a door
// that answers 500 also «did not refuse with 409». Read by pha.mjs on what the red assertion says it got. The same file stands in
// the record hop-thu-giao-va-quyen (row ZL-3), where it was written.
const FELL: readonly RegExp[] = [
  /\bexpected 500 to\b/,
  /\bexpected [[{].*\b500\b.* to \w/,
  /^\+\s+500,?$/m,
  /\bto (?:include|contain) 500\b/,
  /^\+\s+"?status"?: 500\b/m,
  /\b(?:Received|Expected value):\s+500\b/,
  /(?:expected |^\+.*|Received.*)['" ]server-error\b/m,
  /\b(?:Type|Reference|Syntax|Range)Error\b/,
  /\bsyntax error at\b|\b(?:function|column|relation|operator|type) \S.* does not exist\b|\bhas no field\b/,
  /(?:expected |to (?:include|contain|deep equally contain) |^\+\s+(?:"\w+": )?|Received:\s+|Expected value:\s+)['"](?!42501|P0001)(?:0A|21|22|23|25|2F|42|55|P0|XX)[0-9A-Z]{3}['"]/m,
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
    .map((lines) => lines.filter((line, n) => n === 0 || /^[+-] |^\s*(?:Received|Expected value):/.test(line)).join("\n"))
    .filter((said) => said.split("\n").some((line) => !line.startsWith("- ") && line.includes(want)));
}

/** Both kinds, written by hand: `pha.mjs vua` asks for them, so that this file cannot stop telling them apart unnoticed. */
const KNOWN: readonly [said: string, fell: boolean][] = [
  ["AssertionError: E reply kept went through: expected 500 to be 409", true],
  ["AssertionError: x: expected [ 403, 404 ] to include 500", true],
  ['AssertionError: x: expected { status: 500 } to match\n+   "status": 500,', true],
  ["Error: x\n\nExpected value: 500\nReceived array: [403, 404]", true],
  ["AssertionError: x: expected '42883' to be '42501'", true],
  ["AssertionError: x\n+ TypeError: Cannot read properties of null", true],
  ['error: column "kept_by" does not exist', true],
  ["error: messaging_nobody_left_behind: the conversation moved", false],
  ["AssertionError: E reply kept went through: expected 202 to be 409", false],
  ["AssertionError: x: expected '42501' to be undefined", false],
  ['AssertionError: x\n-   "status": 500,\n+   "status": 200,', false],
  ["Error: ghost viewer\n\nLocator: getByText('…')\nExpected: 0\nReceived: 1", false],
  // A list of answers, wherever the fallen one stands in it.
  ["AssertionError: x: expected [ 200, 500 ] to deeply equal [ 200, 409 ]", true],
  ["AssertionError: x: expected [ 500, { error: 'server-error' } ] to deeply equal [ 200, {} ]", true],
  ["AssertionError: x\n- Expected\n+ Received\n-   200,\n+   500,", true],
  ["AssertionError: x: expected [ 200, 200 ] to deeply equal [ 200, 500 ]", false],
  ["AssertionError: x\n+   1500,", false],
  ["Error: x\n\nExpected: 409\nReceived: 500", true],
  ["Error: x\n\nExpected: 500\nReceived: 409", false],
  ["AssertionError: x: expected 'server-error' to be 'stale'", true],
  ["AssertionError: x: expected 'stale' to be 'server-error'", false],
  ["AssertionError: x: expected '23505' to be '42501'", true],
  ["AssertionError: x: expected 'P0001' to be '42501'", false],
];
/** Failures as vitest and Playwright print them: the words count in what each says, not in the name of the case or the code around it. */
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
  "    Error: words of a scene",
  "    Expected: 409",
  "    Received: 500",
].join("\n");
const COUNTS: readonly [want: string, times: number, fell: boolean][] = [
  ["words of a check", 1, false],
  ["words of the database", 1, false],
  ["words of a scene", 1, true],
  ["words of the case", 0, false],
  ["words of the code", 0, false],
];
export const misread = (): string[] => [
  ...KNOWN.filter(([said, fell]) => (fellOver(said) !== null) !== fell).map(([said]) => said),
  ...COUNTS.filter(([want, times, fell]) => {
    const found = assertionsWith(PRINTED, want);
    return found.length !== times || found.some((said) => fellOver(said) !== null) !== fell;
  }).map(([want]) => want),
];
