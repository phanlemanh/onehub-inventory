// A break has to change what the product answers. One that only makes it fall over is red too, and proves nothing of the guard: a door
// that answers 500 also «did not refuse with 409». Read by pha.mjs and pha.pw.ts, on what the red assertion says it got.
const FELL: readonly RegExp[] = [
  /\bexpected 500 to\b/,
  /\bexpected \[ 500, /,
  /^\+\s+500,?$/m,
  /\bto (?:include|contain) 500\b/,
  /^\+\s+"?status"?: 500\b/m,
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
  const first = /^\s*(?:→ )?\w*Error: /;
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
  ["AssertionError: x: expected [ 500, { error: 'server-error' } ] to deeply equal [ 200, {} ]", true],
  ["AssertionError: x\n- Expected\n+ Received\n\n  [\n-   200,\n+   500,", true],
  ["AssertionError: x: expected 'server-error' to be 'not-owner'", true],
  ["AssertionError: x: expected [ 200, { price: 500 } ] to deeply equal [ 404, {} ]", false],
  ["AssertionError: x\n+   1500,", false],
  ["AssertionError: E reply kept went through: expected 500 to be 409", true],
  ["AssertionError: x: expected [ 403, 404 ] to include 500", true],
  ['AssertionError: x: expected { status: 500 } to match\n+   "status": 500,', true],
  ["Error: x\n\nExpected value: 500\nReceived array: [403, 404]", true],
  ["AssertionError: x: expected '42883' to be '42501'", true],
  ["AssertionError: x\n+ TypeError: Cannot read properties of null", true],
  ["AssertionError: E reply kept went through: expected 202 to be 409", false],
  ["AssertionError: x: expected '42501' to be undefined", false],
  ['AssertionError: x\n-   "status": 500,\n+   "status": 200,', false],
  ["Error: ghost viewer\n\nLocator: getByText('…')\nExpected: 0\nReceived: 1", false],
];
export const misread = (): string[] =>
  KNOWN.filter(([said, fell]) => (fellOver(said) !== null) !== fell).map(([said]) => said);
