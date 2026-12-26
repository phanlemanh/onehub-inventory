// What a red run threw. dem.mjs prints it line by line behind a mark; hai-chieu.mjs reads the reason of a red from there and
// never from the source a reporter prints around it, where the sentence of a check that never ran stands too. A break must
// change what the product answers: one that only makes it fall over is red as well, and proves nothing of the rule.
const FIRST = "THROWN · ";
const NEXT = "THROWN + ";
// eslint-disable-next-line no-control-regex
const plain = (text) => text.replace(/\u001b\[[0-9;]*m/g, "");
const isFrame = (line) => /^\s*(?:>\s*)?\d+\s*\|/.test(line) || /^\s+at /.test(line) || /^\s*❯/.test(line);

/** One message as marked lines: what it says, without the stack and the code frame. */
export function marked(message) {
  const lines = plain(message).split("\n");
  const end = lines.findIndex(isFrame);
  return (end < 0 ? lines : lines.slice(0, end))
    .filter((line) => line.trim())
    .map((line, n) => `${n === 0 ? FIRST : NEXT}${line.trim()}`);
}

/** The messages in what a reporter printed: each from its error line to its code frame. */
export function messagesIn(text) {
  const found = [];
  let now = null;
  for (const line of plain(text).split("\n")) {
    if (/^\s*(?:\w*Error|Test timeout\b.*?)(?:: |\.$|$)/.test(line)) found.push((now = [line]));
    else if (isFrame(line)) now = null;
    else now?.push(line);
  }
  return found.map((lines) => lines.join("\n"));
}

const FELL = [
  /\bexpected 500 to\b/,
  // A whole answer or a list of answers compared at once: vitest writes it on one line.
  /\bexpected [[{].*\b500\b.* to (?:deeply|strictly|match|include|contain)/,
  /\bto (?:include|contain) 500\b/,
  /^\+\s+"?status"?: 500\b/m,
  /\b(?:Received|Expected value):\s+500\b/,
  /(?:expected|^\+.*|Received.*)['" ]server-error\b/m,
  /\b(?:Type|Reference|Syntax|Range)Error\b/,
  /\bsyntax error at\b|\b(?:function|column|relation|operator|type) \S.* does not exist\b|\bhas no field\b/,
  /\b42(?:601|703|804|883|P01|P02|P10|P13)\b/,
];

/** What marked output says of a sentence: "red" when a check threw it, "fell" when only broken code did, "absent" otherwise. */
export function reasonOf(output, says) {
  const messages = [];
  for (const line of output.split("\n")) {
    if (line.startsWith(FIRST)) messages.push([line.slice(FIRST.length)]);
    else if (line.startsWith(NEXT)) messages.at(-1)?.push(line.slice(NEXT.length));
  }
  const named = messages.map((lines) => lines.join("\n")).filter((said) => said.split("\n")[0].includes(says));
  if (named.length === 0) return "absent";
  return named.some((said) => !FELL.some((shape) => shape.test(said))) ? "red" : "fell";
}

const SAYS = "bộ vai cũ";
/** Written by hand: hai-chieu.mjs asks for them first, so this file cannot stop telling the three apart unnoticed. */
const KNOWN = [
  ["red", `    Error: ${SAYS}\n\n    expect(received).toEqual(expected)\n\n      10 |   expect(a)`],
  ["red", `AssertionError: ${SAYS}: expected 200 to be 409 // Object.is equality\n    at x.ts:1:2`],
  ["absent", `    Error: expect(locator).toBeVisible() failed\n\n    > 9 |  visible();\n      10 |   expect(a, "${SAYS}")`],
  ["absent", `AssertionError: another check: expected 1 to be 2\n    at x.ts:1:2\n   9| expect(a, "${SAYS}")`],
  ["absent", `    Test timeout of 60000ms exceeded.\n\n      10 |   expect(a, "${SAYS}")`],
  ["fell", `AssertionError: ${SAYS}: expected 500 to be 409 // Object.is equality\n    at x.ts:1:2`],
  ["fell", `AssertionError: ${SAYS}: expected { status: 500, …(1) } to deeply equal { status: 200, body: { ok: true } }\n    at x.ts:1:2`],
  ["fell", `AssertionError: ${SAYS}: expected [ 200, 500 ] to deeply equal [ 200, 409 ]\n    at x.ts:1:2`],
  ["red", `AssertionError: ${SAYS}: expected { status: 409, …(1) } to deeply equal { status: 404, body: { a: 1 } }\n    at x.ts:1:2`],
  ["red", `AssertionError: ${SAYS}: expected [ 200, 200 ] to deeply equal [ 200, 409 ]\n    at x.ts:1:2`],
  ["fell", `AssertionError: ${SAYS}: expected { status: 500 } to match\n- "status": 409\n+   "status": 500,\n    at x.ts:1:2`],
];
export const misread = () =>
  KNOWN.filter(([want, text]) => reasonOf(messagesIn(text).flatMap(marked).join("\n"), SAYS) !== want).map(
    ([want, text]) => `${want}: ${text}`,
  );
