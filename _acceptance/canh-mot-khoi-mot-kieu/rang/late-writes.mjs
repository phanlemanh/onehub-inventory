// Where a screen writes its state after a wait (record canh-mot-khoi-mot-kieu, o-go-dang-luu.md): every `setX(…)` that
// comes after an `await` of its function, or in a `.then`. A value taken at the press and written there may go over what
// the person did meanwhile. Reads only. Usage, from the repository root: node rang/late-writes.mjs [--handed] [file…]
// `--handed` prints instead what a function was handed and calls after its wait (`onDone()`, `done()`, `props.onClose()`):
// the write is then in the parent, where this scan sees no wait. So are the moves to another address (`router.push`).
// With no file named it reads every screen file (`.tsx`) but those of `messaging`, which another row reads.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";

const handed = process.argv.includes("--handed");
const given = process.argv.slice(2).filter((a) => a !== "--handed");
const files = given.length > 0 ? given : execFileSync("git", ["ls-files", "src/**/*.tsx", "src/**/*.ts"], { encoding: "utf8" })
  .split("\n").filter((f) => f && !/\.test\.|components\/(ui|reui)\/|generated/.test(f))
  .filter((f) => !handed || (f.endsWith(".tsx") && !f.includes("/messaging/")));
const TELLS = /^on[A-Z]|^(done|finish|commit|save|refresh|close|leave|told|say|reload|changed)$/;
let count = 0;
const used = new Set();
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (!handed && !/\bset[A-Z]\w*\(/.test(text)) continue;
  const tree = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const isFunction = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n) || ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n);
  const waits = (n) => ts.isAwaitExpression(n) || (ts.isForOfStatement(n) && n.awaitModifier);
  /** The first wait of a function that is its own, not of one inside it. */
  const firstWait = (fn) => {
    let at = Infinity;
    const look = (n) => {
      if (waits(n)) at = Math.min(at, n.end);
      ts.forEachChild(n, (c) => (isFunction(c) ? undefined : look(c)));
    };
    if (fn.body) look(fn.body);
    return at;
  };
  // Run later too: what is given to `.then`, to a send that waits its turn, and to the two hooks that save a form.
  const LATER = /^(then|catch|finally|send|useForm|useContactSave)$/;
  const inThen = (fn) => {
    const call = fn.parent;
    if (!ts.isCallExpression(call) || !call.arguments.includes(fn)) return false;
    const { expression: by } = call;
    return LATER.test(ts.isPropertyAccessExpression(by) ? by.name.text : by.getText());
  };
  /** The names a component or a function takes out of its parameters. */
  const taken = new Set();
  const names = (n) => {
    if (ts.isParameter(n)) {
      if (ts.isIdentifier(n.name)) taken.add(n.name.text);
      else n.name.elements.forEach((e) => e.name && ts.isIdentifier(e.name) && taken.add(e.name.text));
    }
    ts.forEachChild(n, names);
  };
  names(tree);
  const writes = (by) => {
    if (!handed) return ts.isIdentifier(by) && /^set[A-Z]/.test(by.text) && by.text !== "setTimeout";
    if (ts.isIdentifier(by)) return by.text !== "still" && (taken.has(by.text) || TELLS.test(by.text));
    if (!ts.isPropertyAccessExpression(by)) return false;
    return TELLS.test(by.name.text) || by.getText() === "router.push" || by.getText() === "router.replace";
  };
  const visit = (n, late) => {
    if (isFunction(n)) {
      const at = late || inThen(n) ? -1 : firstWait(n);
      const inner = (c) => {
        if (isFunction(c)) return visit(c, c.pos > at && at !== Infinity);
        if (ts.isCallExpression(c) && c.pos > at && writes(c.expression)) {
          count += 1;
          used.add(file);
          console.log(`${file}:${tree.getLineAndCharacterOfPosition(c.getStart()).line + 1}: ${c.getText().replace(/\s+/g, " ").slice(0, 150)}`);
        }
        ts.forEachChild(c, inner);
      };
      if (n.body) inner(n.body);
      return;
    }
    ts.forEachChild(n, (c) => visit(c, false));
  };
  visit(tree, false);
}
console.log(`${count} ${handed ? "calls of what was handed in" : "writes"} after a wait, in ${used.size} files`);
