// Which case of a test file each line belongs to, read from TypeScript's syntax tree (row 3i, E10, taken from BH-6). The first versions
// (row 18d, then this row) went by how a line looks and is indented, and gave lines to the wrong case in a file whose
// cases are written any other way; a wrong case can read as an exempted one, and the check is then green for nothing.
import ts from "typescript";

export const OUTSIDE = "(ngoài ca)";
export const BODY = "(thân)";

const ROOTS = new Set(["describe", "it", "test"]);
/** Calls on those roots that open no case: hooks, settings, and the steps inside a case. */
const NOT_CASES = new Set(
  "beforeAll beforeEach afterAll afterEach step use extend configure setTimeout slow info expect".split(" "),
);

/** The names of `test.describe.skip`, `it.each(rows)`, `it.each\`…\`` from the root on; null when the root is another. */
function namesOf(callee) {
  const names = [];
  let at = callee;
  for (;;) {
    if (ts.isPropertyAccessExpression(at)) {
      names.unshift(at.name.text);
      at = at.expression;
    } else if (ts.isCallExpression(at)) at = at.expression;
    else if (ts.isTaggedTemplateExpression(at)) at = at.tag;
    else if (ts.isParenthesizedExpression(at)) at = at.expression;
    else break;
  }
  return ts.isIdentifier(at) && ROOTS.has(at.text) ? [at.text, ...names] : null;
}

const isFunction = (node) => ts.isArrowFunction(node) || ts.isFunctionExpression(node);

/** The title and kind of a call that opens a case or a describe; null for any other call. */
function opened(call, source) {
  const names = namesOf(call.expression);
  if (!names || names.some((n) => NOT_CASES.has(n))) return null;
  const [title, ...rest] = call.arguments;
  // `test.skip(() => wide, "why")` and `test.describe(() => {})` carry no title; a case carries one and a body.
  if (!title || isFunction(title) || !rest.some((a) => isFunction(a) || ts.isIdentifier(a))) return null;
  return {
    describe: names.includes("describe"),
    title: ts.isStringLiteralLike(title) ? title.text : title.getText(source).replace(/^`|`$/g, ""),
  };
}

const PARSED = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

/**
 * `caseOf[n]`: the case of line n, counted from 1 — «describe › test», «describe › (thân)», «(ngoài ca)». `code`: the lines
 * a token stands on, so a comment is free wherever it stands and a line of a long string never reads as one. `titles`:
 * every case. Two cases of one name in one place are told apart by their order. A file that is not a script is one piece.
 */
export function readCases(file, text) {
  const count = text.split("\n").length;
  const caseOf = Array(count + 1).fill(OUTSIDE);
  const code = new Set();
  const titles = new Set();
  if (!PARSED.test(file)) {
    text.split("\n").forEach((line, i) => line.trim() !== "" && code.add(i + 1));
    return { caseOf, code, titles };
  }
  const kind = /\.(tsx|jsx)$/.test(file) ? ts.ScriptKind.TSX : undefined;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  if (source.parseDiagnostics.length > 0)
    throw new Error(`${file}: không đọc được cú pháp — ${ts.flattenDiagnosticMessageText(source.parseDiagnostics[0].messageText, " ")}`);
  const lineOf = (at) => source.getLineAndCharacterOfPosition(at).line + 1;
  const visit = (node, describes, inCase) => {
    let [path, held] = [describes, inCase];
    const open = ts.isCallExpression(node) && !inCase ? opened(node, source) : null;
    if (open) {
      let name = [...describes, open.title].join(" › ");
      if (open.describe) path = [...describes, open.title];
      else {
        for (let n = 2; titles.has(name); n += 1) name = `${[...describes, open.title].join(" › ")} #${n}`;
        titles.add(name);
        held = true;
      }
      for (let l = lineOf(node.getStart(source)); l <= lineOf(node.end); l += 1)
        caseOf[l] = open.describe ? `${name} › ${BODY}` : name;
    }
    const children = node.getChildren(source);
    if (children.length === 0 && node.end > node.getStart(source) && !ts.isJSDoc(node))
      for (let l = lineOf(node.getStart(source)); l <= lineOf(node.end); l += 1) code.add(l);
    for (const child of children) if (!ts.isJSDoc(child)) visit(child, path, held);
  };
  visit(source, [], false);
  return { caseOf, code, titles };
}

/** Standing controls of the reader itself: each is a shape the line-by-line readers got wrong. Returns what is wrong. */
export function readerFaults() {
  const file = "doi-chung.test.ts";
  const text = [
    'describe("A", () => {', // 1
    "  const rows = [1];", // 2
    "  it.each(rows)(", // 3
    '    "một %s",', // 4
    "    (n) => {", // 5
    "      expect(n).toBe(1);", // 6
    "    },", // 7
    "  );", // 8
    '  it("hai", () => {', // 9
    "    const s = `", // 10
    "})", // 11
    "// not a comment", // 12
    "`;", // 13
    "    // a comment", // 14
    "    expect(s).toBeTruthy(); });", // 15
    "});", // 16
    'for (const k of ["x"])', // 17
    "  test(`ba: ${k}`, async () => {", // 18
    '    await test.step("bước", async () => {', // 19
    "      expect(k).toBe(1);", // 20
    "    });", // 21
    "  });", // 22
    'test("hai", () => {});', // 23
  ].join("\n");
  const { caseOf, code, titles } = readCases(file, text);
  const want = {
    2: "A › (thân)", 4: "A › một %s", 6: "A › một %s", 8: "A › một %s", 11: "A › hai", 12: "A › hai", 15: "A › hai",
    16: "A › (thân)", 17: OUTSIDE, 20: "ba: ${k}", 22: "ba: ${k}", 23: "hai",
  };
  const found = [];
  for (const [line, ca] of Object.entries(want))
    if (caseOf[line] !== ca) found.push(`dòng ${line} thuộc «${caseOf[line]}», phải là «${ca}»`);
  if (titles.size !== 4) found.push(`${titles.size} ca, phải là 4`);
  if (!code.has(12)) found.push("dòng 12, trong một chuỗi dài, bị coi là chú thích");
  if (code.has(14)) found.push("dòng 14, một chú thích, bị coi là mã");
  return found;
}
