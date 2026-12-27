// The scan behind design.md, «Cả lớp lỗi»; a reading aid, not a measure: it always exits 0. Run from the repository root.
// Every callback of expect.poll / toPass, and every function they call in the same file, that asks more than one thing of
// the page with at least one of the asks waiting for its element (getAttribute, innerText, textContent, inputValue, boundingBox…).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";
const files = execFileSync(
  "git",
  ["ls-files", "tests/e2e", "tests/e2e-db", "tools/e2e_templates"],
  { encoding: "utf8" },
)
  .split("\n")
  .filter((f) => /\.ts$/.test(f));
const WAIT = new Set([
  "getAttribute",
  "innerText",
  "textContent",
  "inputValue",
  "boundingBox",
  "isChecked",
  "isEnabled",
  "isDisabled",
  "innerHTML",
  "evaluate",
]);
const NOW = new Set([
  "count",
  "isVisible",
  "isHidden",
  "allInnerTexts",
  "allTextContents",
  "evaluateAll",
  "all",
]);
for (const f of files) {
  const t = readFileSync(f, "utf8");
  const s = ts.createSourceFile(f, t, 99, true);
  const fn = new Map();
  const walk = (n, c) => {
    c(n);
    const inPage =
      ts.isCallExpression(n) &&
      /\.(evaluate|evaluateAll|evaluateHandle|addInitScript)$/.test(n.expression.getText(s));
    if (inPage) {
      walk(n.expression, c);
      return;
    }
    ts.forEachChild(n, (x) => walk(x, c));
  };
  walk(s, (n) => {
    if (ts.isFunctionDeclaration(n) && n.name) fn.set(n.name.text, n);
    if (ts.isVariableDeclaration(n) && n.initializer && ts.isArrowFunction(n.initializer))
      fn.set(n.name.getText(s), n.initializer);
  });
  const asks = (n, seen = new Set()) => {
    const o = [];
    walk(n, (x) => {
      if (ts.isCallExpression(x)) {
        const e = x.expression;
        if (ts.isPropertyAccessExpression(e)) {
          const k = e.name.text;
          const on = e.expression.getText(s);
          if (k === "evaluate" && /^(page|p|tab|other)$/.test(on)) o.push("N:page.evaluate");
          else if (WAIT.has(k)) o.push("W:" + k);
          else if (NOW.has(k)) o.push("N:" + k);
        } else if (ts.isIdentifier(e) && fn.has(e.text) && !seen.has(e.text)) {
          seen.add(e.text);
          o.push(...asks(fn.get(e.text), seen));
        }
      }
    });
    return o;
  };
  walk(s, (n) => {
    if (!ts.isCallExpression(n)) return;
    const e = n.expression.getText(s);
    let cb;
    if (/^expect\.poll$|\.poll$/.test(e)) cb = n.arguments[0];
    else if (/\.toPass$/.test(e)) {
      const m = n.expression.expression;
      cb = m.arguments?.[0];
    }
    if (!cb) return;
    const a = asks(cb);
    if (a.length > 1 && a.some((x) => x[0] === "W"))
      console.log(
        `${f}:${s.getLineAndCharacterOfPosition(n.getStart(s)).line + 1}  ${a.join(" ")}`,
      );
  });
}
