#!/usr/bin/env node
// E12 of row NQ-B: a test file that was there before this row and that this row changed may not lose a case or an
// assertion, and the tests of the shared form dialog and of the call result panel may not be changed at all. The files
// come from `git diff` with rang/base.txt, never from a list written by hand. Reads git and the disk; runs no test.
// Usage: node old-tests.mjs [--red]   (--red: the same check on copies that lost a case or an assertion)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const BASE = readFileSync(join(HERE, "base.txt"), "utf8").trim();
const git = (...args) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** Shared by the whole product: this row leaves them as they are. */
const UNTOUCHED = [
  "tests/ap-0312/bo-thay-doi.test.tsx",
  "tests/ap-0312/nut-gui.test.tsx",
  "tests/ngan-goi-hoi-truoc-khi-bo.test.tsx",
  "tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts",
];

/** The cases (`it(`, `test(`, with `.each`, not `.skip`) and the assertions (`expect(`) a test file holds, from its code. */
function count(file, text) {
  const kind = file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const n = { cases: 0, assertions: 0 };
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const called = node.expression.getText(source);
      if (/^(it|test)(\.each\b[\s\S]*)?$/.test(called) && node.arguments.length > 1) n.cases += 1;
      if (/^expect(\.soft|\.poll)?$/.test(called)) n.assertions += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return n;
}

/** What is wrong between the base and now, one line each. `now` is null when the file is gone. */
function problems(pairs, changed) {
  const out = [];
  for (const { file, before, now } of pairs) {
    if (now === null) {
      out.push(`${file}: fewer cases than the base`);
      continue;
    }
    const was = count(file, before);
    const is = count(file, now);
    if (is.cases < was.cases) out.push(`${file}: fewer cases than the base`);
    if (is.assertions < was.assertions) out.push(`${file}: fewer assertions than the base`);
  }
  for (const file of UNTOUCHED) if (changed.includes(file)) out.push(`${file}: changed by this row`);
  return out;
}

const read = (file) => {
  try {
    return readFileSync(join(ROOT, file), "utf8");
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
};
// No renames: a file moved away reads as gone, not as unchanged.
const changed = git("diff", "--name-only", "--no-renames", "--diff-filter=MD", BASE)
  .split("\n")
  .filter((f) => /\.(test|spec)\.tsx?$/.test(f));
if (changed.length === 0) throw new Error("no old test changed since the base: wrong base.txt?");
const pairs = changed.map((file) => ({ file, before: git("show", `${BASE}:${file}`), now: read(file) }));

if (process.argv[2] === "--red") {
  const file = "tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts";
  const pair = pairs.find((p) => p.file === file);
  if (!pair) throw new Error(`${file} is not among the changed tests`);
  // The file as the base has it, then with one whole case or one «nothing was written» line taken out.
  const without = (pick) => {
    const source = ts.createSourceFile(file, pair.before, ts.ScriptTarget.Latest, true);
    let hit = null;
    const visit = (node) => {
      if (!hit && ts.isExpressionStatement(node) && pick(node.getText(source))) hit = node;
      if (!hit) ts.forEachChild(node, visit);
    };
    visit(source);
    if (!hit) throw new Error("the red copy found nothing to take out");
    return pair.before.slice(0, hit.getStart(source)) + pair.before.slice(hit.end);
  };
  const noCase = without((t) => t.startsWith("test("));
  const noWrite = without((t) => /^expect\([\s\S]*saves\(page\)[\s\S]*toEqual\(\[\]\);$/.test(t));
  const copies = [
    ["one case gone", { ...pair, now: noCase }, [], `${file}: fewer cases than the base`],
    ["the «0 writes» line gone", { ...pair, now: noWrite }, [], `${file}: fewer assertions than the base`],
    ["the whole file gone", { ...pair, now: null }, [], `${file}: fewer cases than the base`],
    ["a shared test changed", { ...pair, now: pair.before }, [UNTOUCHED[0]], `${UNTOUCHED[0]}: changed by this row`],
  ];
  for (const [name, copy, touched, want] of copies) {
    const got = problems([copy], touched);
    if (!got.includes(want)) throw new Error(`red copy «${name}» said ${JSON.stringify(got)}, not «${want}»`);
    console.log(`red copy «${name}»: ${want}`);
  }
  const same = problems([{ ...pair, now: pair.before }], []);
  if (same.length > 0) throw new Error(`the copy with nothing taken out is red: ${same}`);
  console.log("copy with nothing taken out: green");
} else {
  for (const { file, before, now } of pairs) {
    const was = count(file, before);
    const is = now === null ? { cases: 0, assertions: 0 } : count(file, now);
    console.log(`${file}: cases ${was.cases} -> ${is.cases}, assertions ${was.assertions} -> ${is.assertions}`);
  }
  const wrong = problems(pairs, changed);
  if (wrong.length > 0) {
    console.error(wrong.join("\n"));
    process.exit(1);
  }
  console.log(`old tests: ${pairs.length} files changed since ${BASE.slice(0, 9)}, none lost a case or an assertion`);
}
