// Reads test cases and their own time budgets from source, by syntax (E4, E5).
// casesOf(text, name, runner) -> [{ title, line, budget, sure }]: `budget` is null under the common limit; `sure` is false
// when the budget sits in a branch, so it may not apply to every size. `title` is a RegExp built from the case's title.
import { createRequire } from "node:module";
import { join } from "node:path";

const ts = createRequire(join(process.cwd(), "package.json"))("typescript");

const isFn = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n);
const rootName = (e) => {
  while (ts.isPropertyAccessExpression(e) || ts.isCallExpression(e)) e = e.expression;
  return ts.isIdentifier(e) ? e.text : "";
};
const titleRe = (node) => {
  const raw = node.getText().replace(/^["'`]|["'`]$/g, "");
  const parts = raw.split(/\$\{[^}]*\}|%[sdj]|\$\w+/).map((x) => x.replace(/\\(.)/g, "$1").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${parts.join(".*")}$`);
};

/** Playwright: the setTimeout/slow a body calls itself, outside any nested callback; {text, sure} or null. */
function bodyBudget(body, onlyTop) {
  let found = null;
  const go = (n, sure) => {
    if (found?.sure) return;
    if (ts.isCallExpression(n) && /(^|\.)(setTimeout|slow)$/.test(n.expression.getText()) && /^(test|testInfo|info|t)\b/.test(n.expression.getText())) {
      found = { text: n.expression.getText().endsWith("slow") ? "slow" : (n.arguments[0]?.getText() ?? "?").replace(/_/g, ""), sure };
      return;
    }
    if (onlyTop && isFn(n)) return;
    ts.forEachChild(n, (c) => go(c, sure && !ts.isIfStatement(n) && !ts.isConditionalExpression(n)));
  };
  if (body) ts.forEachChild(body, (c) => go(c, true));
  return found;
}

/** Playwright: the budget a file or a describe body gives every case under it. */
function scopeBudget(body) {
  for (const st of body?.statements ?? []) {
    if (!ts.isExpressionStatement(st) || !ts.isCallExpression(st.expression)) continue;
    const call = st.expression;
    const name = call.expression.getText();
    if (/^test(\.describe)?\.(setTimeout|slow)$/.test(name)) return { text: name.endsWith("slow") ? "slow" : call.arguments[0].getText().replace(/_/g, ""), sure: true };
    const cfg = /describe\.configure$/.test(name) && /timeout:\s*([\w_]+)/.exec(call.getText());
    if (cfg) return { text: cfg[1].replace(/_/g, ""), sure: true };
    if (/^test\.beforeEach$/.test(name)) {
      const fn = [...call.arguments].reverse().find(isFn);
      const b = fn && bodyBudget(fn.body, true);
      if (b) return b;
    }
  }
  return null;
}

/** Vitest: the time argument of it()/describe(): a number, a name, or { timeout }. */
function argBudget(call) {
  const a = [...call.arguments].slice(1).find((x) => !isFn(x));
  if (!a) return null;
  if (ts.isObjectLiteralExpression(a)) {
    const p = a.properties.find((x) => x.name?.getText() === "timeout");
    return p ? { text: p.initializer.getText().replace(/_/g, ""), sure: true } : null;
  }
  return { text: a.getText().replace(/_/g, ""), sure: true };
}

export function casesOf(text, name, runner) {
  const src = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, name.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  const e2e = runner === "playwright";
  // A function of the file that declares cases for its callers: they live under the budget of the describe that calls it,
  // and only when every call has one.
  const shared = new Map(src.statements.filter((s) => ts.isFunctionDeclaration(s) && s.name).map((s) => [s.name.text, { body: s, calls: [] }]));
  const walk = (n, inherited) => {
    let own = inherited;
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) shared.get(n.expression.text)?.calls.push(inherited);
    if (ts.isCallExpression(n) && ["it", "test", "describe"].includes(rootName(n.expression)) && n.arguments.length > 1) {
      const callee = n.expression.getText();
      const fn = [...n.arguments].reverse().find(isFn);
      if (fn && /describe/.test(callee) && !/configure/.test(callee)) own = (e2e ? scopeBudget(fn.body) : argBudget(n)) ?? inherited;
      else if (fn && !/beforeEach|afterEach|beforeAll|afterAll|step$|describe|extend|use$/.test(callee)) {
        const b = (e2e ? bodyBudget(fn.body, true) : argBudget(n)) ?? inherited;
        out.push({ title: titleRe(n.arguments[0]), line: src.getLineAndCharacterOfPosition(n.getStart()).line + 1, budget: b?.text ?? null, sure: b?.sure ?? true });
      }
    }
    ts.forEachChild(n, (c) => walk(c, own));
  };
  const whole = e2e ? scopeBudget(src) : null;
  for (const s of src.statements) if (!(ts.isFunctionDeclaration(s) && s.name)) walk(s, whole);
  // Bodies are read once their callers are known; a function nobody has called yet waits for the next pass.
  const left = new Set(shared.values());
  for (let pass = 0; left.size && pass <= shared.size; pass += 1)
    for (const f of [...left]) {
      if (!f.calls.length && pass < shared.size) continue;
      left.delete(f);
      walk(f.body, f.calls.length && f.calls.every(Boolean) ? f.calls[0] : whole);
    }
  return out;
}

/** The case a measured title belongs to; the longest pattern wins, so `a ${x}` never hides `a b`. */
export const caseFor = (cases, title) =>
  cases.filter((c) => c.title.test(title)).sort((a, b) => b.title.source.length - a.title.source.length)[0] ?? null;
