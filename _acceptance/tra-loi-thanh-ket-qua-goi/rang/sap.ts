// A break has to change what the product answers. One that only makes it fall over is red too, and proves nothing of the guard: a
// door that answers 500 also «did not refuse with 409». Read by pha.mjs on what the red assertion says it got. Begun in the record
// hop-thu-giao-va-quyen (row ZL-3); that of so-co-zalo-va-ket-ban (row ZL-4) also reads what Postgres raises, lists of answers and what Playwright received.
// The code is ZL-4's as it stands at 547661bed, word for word.

/** What says by itself that the product fell over, whatever was waited for. */
const FELL: readonly RegExp[] = [
  /\bexpected 500 to\b/,
  /\bto (?:include|contain) 500\b/,
  /^\+\s+"?status"?: 500\b/m,
  /^\s*(?:Received|Expected value):\s+500\b/m,
  /(?:\bexpected\s+|^\+.*|^\s*Received.*)['" ]server-error\b/m,
  /\b(?:Type|Reference|Syntax|Range)Error\b/,
  /\bsyntax error at\b|\b(?:function|column|relation|operator|type) \S.* does not exist\b|\bhas no field\b/,
  /\bis ambiguous\b|\bviolates \S+(?: \S+)? constraint\b|\binvalid input syntax for\b/,
  // What Postgres raises by itself. A guard of the product says its own name first: `messaging_nobody_left_behind: …`.
  /^\s*(?:→ )?error: (?!\w+_\w+: ).*/m,
  /\brejected "error: (?!\w+_\w+: )/,
];

/** What a door answers when it did its work or refused. Beside one of these a 500 is an answer; beside a width it is a width. */
const ANSWERS = new Set([200, 201, 202, 204, 304, 400, 401, 403, 404, 405, 409, 410, 413, 415, 422, 429]);
/** The classes of a mistake in the statement or of a server in trouble. 42501 is a refusal; classes 40 and 57 are locks and waiting. */
const CODE = /['"](?!42501)((?:0A|08|21|22|23|25|26|28|2F|34|3D|3F|42|54|55|58|P0|XX)[0-9A-Z]{3})['"]/g;

/** The two sides of an assertion, in each of the ways it is printed: its first line, the difference, Playwright's own lines. */
function sides(said: string): { got: string; wanted: string }[] {
  const lines = said.split("\n");
  const of = (shape: RegExp) => lines.filter((line) => shape.test(line)).join("\n");
  const all = [
    { got: of(/^\+ /), wanted: of(/^- /) },
    { got: of(/^\s*(?:Received\b.*|Expected value):/), wanted: of(/^\s*Expected(?! value)\b.*:/) },
  ];
  const first =
    /\bexpected (.*?) (?:not )?to (be|deeply|strictly|include|contain|match|have|equal|throw)\b(.*)/.exec(lines[0] ?? "");
  if (first) {
    const [, got = "", verb = "", wanted = ""] = first;
    all.push({ got, wanted });
    // `expect([403, 404]).toContain(status)` prints what came on the other side.
    if (verb === "include" || verb === "contain") all.push({ got: wanted, wanted: got });
  }
  return all;
}

const numbers = (text: string) =>
  (text.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, "").match(/(?<![\w.])\d+(?![\w.])/g) ?? []).map(Number);

/** A 500 stands where an answer was waited for; where the two sides do not pair, one answer among what was waited for is enough. */
function answered500(got: string, wanted: string): boolean {
  const [came, waited] = [numbers(got), numbers(wanted)];
  return came.some(
    (n, at) =>
      n === 500 &&
      (came.length === waited.length ? ANSWERS.has(waited[at]!) : waited.some((other) => ANSWERS.has(other))),
  );
}

/** A code that came more often than it was waited for: a test that waits for just that code is not refused. */
function strayCode(got: string, wanted: string): string | undefined {
  const codes = (text: string) => [...text.matchAll(CODE)].map((found) => found[1]!);
  const waited = codes(wanted);
  return codes(got).find((code) => {
    const at = waited.indexOf(code);
    if (at >= 0) waited.splice(at, 1);
    return at < 0;
  });
}

/** The part that shows it, or null when the red assertion got an answer. */
export function fellOver(said: string): string | null {
  for (const shape of FELL) {
    const found = shape.exec(said);
    if (found) return found[0].trim();
  }
  for (const { got, wanted } of sides(said)) {
    if (answered500(got, wanted)) return `500 among ${got.trim()}`;
    const code = strayCode(got, wanted);
    if (code) return `SQLSTATE ${code}`;
  }
  return null;
}

/** What the runner prints of each assertion that carries these words, from its first line to the next one, without the code around it. */
export function assertionsWith(out: string, want: string): string[] {
  // Postgres writes `error:`: what a guard of the database raises, in its own words.
  const first = /^\s*(?:→ )?(?:\w*Error|error): /;
  const parts: string[][] = [];
  for (const line of out.split("\n")) {
    if (first.test(line)) parts.push([line]);
    else if (!/^\s*(?:❯|\d+\|)/.test(line)) parts.at(-1)?.push(line);
  }
  const kept = /^[+-] |^\s*(?:Received|Expected)\b.*:/;
  // What was waited for is kept to be compared, but the words have to stand in what came.
  const waited = /^- |^\s*Expected(?! value)\b/;
  return parts
    .map((lines) => lines.filter((line, n) => n === 0 || kept.test(line)).join("\n"))
    .filter((said) => said.split("\n").some((line, n) => (n === 0 || !waited.test(line)) && line.includes(want)));
}

/** Both kinds, as the runners print them: `pha.mjs vua` asks for them, so that this file cannot stop telling them apart unnoticed. */
const KNOWN: readonly [said: string, fell: boolean][] = [
  ["AssertionError: E reply kept went through: expected 500 to be 409", true],
  ["AssertionError: x: expected [ 403, 404 ] to include 500", true],
  ['AssertionError: x: expected { status: 500 } to match\n+   "status": 500,', true],
  ["Error: x\n\nExpected value: 500\nReceived array: [403, 404]", true],
  ["AssertionError: x: expected '42883' to be '42501'", true],
  ["AssertionError: x\n+ TypeError: Cannot read properties of null", true],
  ['error: column "kept_by" does not exist', true],
  // A list of answers.
  ["AssertionError: x: expected [ 200, 500 ] to deeply equal [ 200, 409 ]", true],
  ["AssertionError: sent back for nothing: expected [ 500, 1 ] to deeply equal [ 200, 1 ]", true],
  ["AssertionError: x: expected [ 200, 500 ] to deeply equal [ 200 ]", true],
  ["AssertionError: x: expected [ 500, 500 ] to include 409", true],
  ["AssertionError: x: expected [ …(3) ] to deeply equal [ …(3) ]\n    200,\n-   409,\n+   500,", true],
  // Playwright.
  ["Error: x\n\nexpect(received).toBe(expected) // Object.is equality\n\nExpected: 409\nReceived: 500", true],
  ["Error: x\n\nexpect(received).toEqual(expected)\n\n- Expected  - 1\n+ Received  + 1\n\n-   409,\n+   500,", true],
  ['Error: x\n\nExpected: "sent"\nReceived: "server-error"', true],
  // The word of a door.
  ["AssertionError: x: expected 'server-error' to be 'not-allowed'", true],
  ["AssertionError: x: expected 'server-error' to be undefined", true],
  ['AssertionError: x\n-   "why": "not-allowed",\n+   "why": "server-error",', true],
  // Codes of Postgres, and its own words.
  ["AssertionError: x: expected '42702' to be '42501'", true],
  ["AssertionError: x: expected '22P02' to be undefined", true],
  ["AssertionError: x: expected '23502' to be '23514'", true],
  ["AssertionError: x: expected 'P0002' to be '42501'", true],
  ["AssertionError: x: expected [ '42501', '55000' ] to deeply equal [ '42501', '42501' ]", true],
  ['AssertionError: x: expected { code: \'XX000\' } to match object\n-   "code": "42501",\n+   "code": "XX000",', true],
  ['Error: x\n\nExpected: "42501"\nReceived: "0A000"', true],
  ['error: null value in column "kept_by" of relation "x" violates not-null constraint', true],
  ["error: query returned no rows", true],
  ['AssertionError: promise rejected "error: division by zero" instead of resolving', true],

  ["error: messaging_nobody_left_behind: the conversation moved", false],
  ['AssertionError: promise rejected "error: messaging_place_task: not a task" instead of resolving', false],
  ["AssertionError: E reply kept went through: expected 202 to be 409", false],
  ["AssertionError: x: expected '42501' to be undefined", false],
  ['AssertionError: x\n-   "status": 500,\n+   "status": 200,', false],
  ["Error: ghost viewer\n\nLocator: getByText('…')\nExpected: 0\nReceived: 1", false],
  ["AssertionError: sent back for nothing: expected [ 409, 3 ] to deeply equal [ 200, 1 ]", false],
  ["AssertionError: a failure is told: expected [ 200, 1 ] to deeply equal [ 500, 1 ]", false],
  ["AssertionError: both fail: expected [ 500, 200 ] to deeply equal [ 500, 409 ]", false],
  // A 500 that is no answer: a width, a number of milliseconds, a number inside words.
  ["AssertionError: x: expected [ 0, 500 ] to deeply equal [ 0, 480 ]", false],
  ["AssertionError: x: expected { left: 12, width: 500 } to deeply equal { left: 12, width: 360 }", false],
  ["AssertionError: x: expected [ '500 m²' ] to deeply equal [ '409 m²' ]", false],
  ["Error: x\n\nExpected: 409\nReceived: 200", false],
  // A test that waits for that very code, and got another refusal or none.
  ["AssertionError: x: expected undefined to be '23514'", false],
  ["AssertionError: x: expected '42501' to be '23514'", false],
  ["AssertionError: x: expected [ '23503', undefined ] to deeply equal [ '23503', '42501' ]", false],
  ['Error: x\n\nExpected: "42702"\nReceived: "42501"', false],
];
/** The words of a red assertion have to be kept whole on the way: what is read here must be what the runner printed. */
const CARRIED: readonly [out: string, want: string, fell: boolean | null][] = [
  ["Error: guard\n\nExpected: 409\nReceived: 500\n\n   at x.spec.ts:1:1", "guard", true],
  ["Error: guard\n\nExpected: 409\nReceived: 200\n\n   at x.spec.ts:1:1", "guard", false],
  ['Error: x\n\nExpected: "the pinned words"\nReceived: "others"', "the pinned words", null],
  ["AssertionError: x\n- the pinned words\n+ others", "the pinned words", null],
  ["AssertionError: x\n- others\n+ the pinned words", "the pinned words", false],
  ["AssertionError: x\n   12| expect(a, 'the pinned words')", "the pinned words", null],
];
export const misread = (): string[] => [
  ...KNOWN.filter(([said, fell]) => (fellOver(said) !== null) !== fell).map(([said]) => said),
  ...CARRIED.filter(([out, want, fell]) => {
    const [said] = assertionsWith(out, want);
    return fell === null ? said !== undefined : said === undefined || (fellOver(said) !== null) !== fell;
  }).map(([out]) => out),
];
