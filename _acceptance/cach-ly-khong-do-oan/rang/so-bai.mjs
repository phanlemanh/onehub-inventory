// E9 (AC-9): between the two isolation test files of before and of now no deadline grew, no case went or was switched
// off, and no assertion went or changed what it asks. Read from the TypeScript syntax tree, so formatting does not count;
// only the message argument of expect() may differ.
import { readFileSync } from "node:fs";

import ts from "typescript";

import { before, end } from "./chung.mjs";

const FILES = ["tests/db/cach-ly.db.test.ts", "tests/db/cach-ly-hai-luot.db.test.ts"];
const DEFAULT_TIMEOUT = 60_000; // testTimeout of vitest.db.config.ts
const OFF = new Set(["skip", "only", "todo", "fails"]);

const children = (n) => {
  const out = [];
  n.forEachChild((c) => void out.push(c));
  return out;
};
/** The shape of a node without its layout: kind, operator, and the text of the leaves. */
const shape = (n) => {
  const c = children(n);
  const op = n.operator === undefined ? "" : ts.tokenToString(n.operator);
  return c.length ? `(${n.kind}${op} ${c.map(shape).join(" ")})` : `${n.kind}:${n.text ?? n.getText()}`;
};
const number = (n) => (n && ts.isNumericLiteral(n) ? Number(n.text.replaceAll("_", "")) : undefined);

function read(name, text) {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
  const constants = new Map(); // deadline constant → ms
  const cases = new Map(); // case name → { off, timeout, waits, asserts }
  const outside = { off: "", timeout: DEFAULT_TIMEOUT, waits: [], asserts: [] };
  const value = (n) => number(n) ?? (n && ts.isIdentifier(n) ? constants.get(n.text) : undefined);

  /** The words of a call chain: it.skip(…) → ["it", "skip"]. */
  const chain = (e) =>
    ts.isPropertyAccessExpression(e) ? [...chain(e.expression), e.name.text]
      : ts.isCallExpression(e) ? chain(e.expression) : ts.isIdentifier(e) ? [e.text] : [];
  /** The expect(…) call a chain starts from. */
  const root = (e) => {
    if (ts.isCallExpression(e) && ts.isIdentifier(e.expression)) return e.expression.text === "expect" ? e : undefined;
    return ts.isCallExpression(e) || ts.isPropertyAccessExpression(e) ? root(e.expression) : undefined;
  };
  const assertion = (e, at) => {
    const parts = [];
    const walk = (n) => {
      if (n === at) parts.push(`expect ${n.arguments[0] ? shape(n.arguments[0]) : ""}`);
      else if (ts.isCallExpression(n)) {
        walk(n.expression);
        parts.push(`(${n.arguments.map(shape).join(", ")})`);
      } else if (ts.isPropertyAccessExpression(n)) {
        walk(n.expression);
        parts.push(`.${n.name.text}`);
      }
    };
    walk(e);
    return { shape: parts.join(""), text: e.getText().replace(/\s+/g, " ").slice(0, 160) };
  };

  const visit = (n, at, off) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && /TIMEOUT|DEADLINE/.test(n.name.text) && number(n.initializer))
      constants.set(n.name.text, number(n.initializer));
    if (ts.isCallExpression(n)) {
      const words = chain(n.expression);
      const flag = words.slice(1).filter((w) => OFF.has(w)).join(".");
      if (words[0] === "describe" && n.arguments.length) off = off || flag;
      if (words[0] === "it" && n.arguments[1] && (ts.isArrowFunction(n.arguments[1]) || ts.isFunctionExpression(n.arguments[1]))) {
        const title = n.arguments[0].getText().slice(1, -1);
        const it = { off: off || flag, timeout: value(n.arguments[2]) ?? DEFAULT_TIMEOUT, waits: [], asserts: [] };
        cases.set(title, it);
        visit(n.arguments[1].body, it, off);
        return;
      }
      if (words[0] === "it" && flag) cases.set(n.arguments[0].getText().slice(1, -1), { ...outside, off: flag, waits: [], asserts: [] });
      const start = root(n);
      if (start && n !== start) {
        at.asserts.push(assertion(n, start));
        for (const a of start.arguments) visit(a, at, off);
        return;
      }
      for (const [i, a] of n.arguments.entries())
        if ((number(a) ?? 0) >= 1000) at.waits.push({ where: `${words.at(-1)}#${i}`, ms: number(a) });
    }
    n.forEachChild((c) => visit(c, at, off));
  };
  visit(file, outside, "");
  cases.set("(ngoài ca)", outside);
  return { constants, cases };
}

/** What `now` lost or loosened against `old`. */
function loosened(old, now) {
  const out = [];
  for (const [name, ms] of old.constants)
    if (!((now.constants.get(name) ?? Infinity) <= ms)) out.push(`hạn tăng: ${name}`);
  for (const [name, was] of old.cases) {
    const is = now.cases.get(name);
    if (!is) {
      out.push(`mất ca: ${name}`);
      continue;
    }
    if (is.off !== was.off) out.push(`ca bị tắt: ${name} (${is.off || "bật"})`);
    if (is.timeout > was.timeout) out.push(`hạn tăng: ${name}`);
    was.waits.forEach((w, i) => {
      if (is.waits[i]?.where !== w.where || is.waits[i].ms > w.ms) out.push(`hạn tăng: ${name} · ${w.where}`);
    });
    if (is.waits.length > was.waits.length) out.push(`hạn thêm: ${name}`);
    const left = is.asserts.map((a) => a.shape);
    for (const a of was.asserts) {
      const i = left.indexOf(a.shape);
      if (i < 0) out.push(`đổi khẳng định: ${name}: ${a.text}`);
      else left.splice(0, i + 1);
    }
  }
  return out;
}

const faults = [];
const count = { "hạn": 0, "ca": 0, "khẳng định": 0 };
for (const f of FILES) {
  const old = read(f, before(f));
  count["hạn"] += old.constants.size + [...old.cases.values()].reduce((n, c) => n + c.waits.length, 0);
  count["ca"] += old.cases.size - 1;
  count["khẳng định"] += [...old.cases.values()].reduce((n, c) => n + c.asserts.length, 0);
  faults.push(...loosened(old, read(f, readFileSync(f, "utf8"))).map((l) => `${f}: ${l}`));
}
console.log(`đã so với bản gốc: ${Object.entries(count).map(([k, v]) => `${v} ${k}`).join(", ")}`);
for (const [k, v] of Object.entries(count)) if (v === 0) faults.push(`không đọc được ${k} nào`);

// Red direction: one change in a copy of the file of now, and the words it must be called by.
const first = readFileSync(FILES[0], "utf8");
const oldFirst = read(FILES[0], before(FILES[0]));
const five = '  it(\n    "a deleted, two harmless and an unparsable break file are each named",';
const fiveEnd = first.indexOf("    RUNNER_TIMEOUT,\n  );\n", first.indexOf(five));
const RED = [
  ["hạn tăng: RUNNER_TIMEOUT", (t) => t.replace("RUNNER_TIMEOUT = 300_000", "RUNNER_TIMEOUT = 600_000")],
  ["mất ca: ", (t) => t.slice(0, t.indexOf(five)) + t.slice(fiveEnd + "    RUNNER_TIMEOUT,\n  );\n".length)],
  ["đổi khẳng định: ", (t) => t.replace("expect(r.code, r.out).toBe(0)", "expect(r.code, r.out).toBe(1)")],
  ["ca bị tắt: ", (t) => t.replace(five, five.replace("it(", "it.skip("))],
];
for (const [want, change] of RED) {
  const copy = change(first);
  const got = copy === first ? [] : loosened(oldFirst, read(FILES[0], copy));
  console.log(`chiều đỏ «${want}»: ${got[0] ?? "—"}`);
  // A constant that grew also shows in the cases that use it: the first fault is the pinned one, the rest its kind.
  const kind = want.slice(0, want.indexOf(":") + 1);
  if (!got[0]?.startsWith(want) || !got.every((g) => g.startsWith(kind))) faults.push(`chiều đỏ: cần «${want}», được ${JSON.stringify(got)}`);
}
end("E9", faults);
