// E3 (AC-3): nothing a test asserts is loosened, and nothing retries, skips or stretches a test.
// Usage: node kiem-diff.mjs [--base <rev>] [--at <rev>] [--tep <repo path>=<copy>]...
// Compares every file this branch changes, outside this dossier and wiki/log/, with the merge-base of HEAD and
// origin/main, line by line (diff -U0). Once the row is on main, chay.sh gives --base and --at: the main it was merged
// into and the merge itself, so what other rows change later never shows up here. Files: only the three test files of the dossier. No removed or
// changed line may lie in an `expect` statement of the base, from the word to its closing `;`, so an assertion Prettier
// breaks over lines (`await expect` / `.poll(…)` / `.toBe(2);`) counts as one; no added line may hold retries, test.slow, describe.configure, setTimeout(, .skip(, .fixme( or .only(.
// The line reading is not enough by itself: an assertion can be put in a comment, wrapped in an «if» or left behind an
// early return with no line of it removed. So both old files are also read as syntax trees: every `expect` statement of
// the base must still stand, word for word, in the same test or function and under the same blocks, and no old test or
// function may gain a `return`. A renamed file counts as one deleted and one added.
// A copy given with --tep stands in for the file, so a red side can be read without touching the tree.
// Exit 0 in bounds; 1 with «ngoài phép: <file>: …» per line or file out of bounds; 2 when there is nothing of the
// branch's own to read.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

const SLUG = "thong-bao-khong-che-menu";
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const copies = Object.fromEntries(
  args.flatMap((a, i) => (a === "--tep" ? [args[i + 1].split("=")] : [])),
);
const git = (...a) =>
  execFileSync("git", a, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 << 20,
    stdio: ["ignore", "pipe", "pipe"],
  });
// The base is where this branch last met main, so main moving on, or main merged into the branch, never shows up as
// this branch's change. Once the branch is in main there is nothing of its own to read.
const head = git("rev-parse", "HEAD").trim();
const base = opt("--base") ?? git("merge-base", "HEAD", "origin/main").trim();
const at = opt("--at");
if (base === head && !opt("--base")) {
  console.error("kiem-diff: không còn thay đổi riêng để soi (nhánh đã nằm trong origin/main)");
  process.exit(2);
}

const FILES = new Set([
  "tests/e2e-db/san-sang-ban.spec.ts",
  "tests/e2e-db/anh-can-the-gioi.ts",
  "tests/e2e-db/thong-bao-che-menu.spec.ts",
]);
const EXEMPT = [`_acceptance/${SLUG}/`, "wiki/log/"];
const ADDED_BAD = /retries|test\.slow|describe\.configure|setTimeout\(|\.skip\(|\.fixme\(|\.only\(/;
/** The 1-based lines of `text` inside an `expect` statement, from the word to its closing `;`, each with the statement's first line. */
function expectLines(text) {
  const inside = new Map();
  let first = 0;
  let open = false;
  let depth = 0;
  for (const [i, line] of text.split("\n").entries()) {
    const t = line.trim();
    if (!open && !/^(\/\/|\/?\*|import\b)/.test(t) && /\bexpect\b/.test(t)) {
      open = true;
      depth = 0;
      first = i + 1;
    }
    if (!open) continue;
    inside.set(i + 1, first);
    for (const c of t) depth += "([{".includes(c) ? 1 : ")]}".includes(c) ? -1 : 0;
    if (depth <= 0 && t.endsWith(";")) open = false;
  }
  return inside;
}

const changed = git("diff", "--name-only", "--no-renames", "-z", base, ...(at ? [at] : []), "--")
  .split("\0")
  .filter((f) => f && !EXEMPT.some((p) => f.startsWith(p)));
const files = [...new Set([...changed, ...Object.keys(copies)])];
/**
 * What an old file asserts: each `expect` chain as «<test or function> › <the blocks around it> › <its text>», and how
 * many returns each test or function holds. Two copies of one statement count as two.
 */
function asserts(text) {
  const src = ts.createSourceFile("x.ts", text, ts.ScriptTarget.Latest, true);
  const flat = (node) => node.getText(src).replace(/\s+/g, " ");
  const statements = [];
  const returns = new Map();
  const visit = (node, home, blocks) => {
    let here = home;
    let around = blocks;
    if (ts.isFunctionDeclaration(node) && node.name) here = node.name.text;
    else if (ts.isCallExpression(node) && /^test\b/.test(flat(node.expression)) && node.arguments[0])
      here = `${flat(node.expression)}(${flat(node.arguments[0])})`;
    if (here !== home) returns.set(here, 0);
    if (ts.isReturnStatement(node)) returns.set(here, (returns.get(here) ?? 0) + 1);
    if (ts.isIfStatement(node)) around = `${blocks}if(${flat(node.expression)}) `;
    else if (ts.isTryStatement(node)) around = `${blocks}try `;
    else if (ts.isIterationStatement(node, false)) around = `${blocks}loop `;
    // The whole chain once, with its `await`: a chain that loses it no longer holds the test up.
    const whole = !ts.isPropertyAccessExpression(node.parent ?? node);
    if (ts.isCallExpression(node) && whole && rootOf(node) === "expect")
      statements.push(
        `${here} › ${around}› ${flat(ts.isAwaitExpression(node.parent) ? node.parent : node)}`,
      );
    ts.forEachChild(node, (c) => visit(c, here, around));
  };
  /** The first name of a call chain: `expect` for `expect(x).not.toBe(1)` and `expect.poll(f).toBe(2)`. */
  function rootOf(node) {
    let n = node;
    while (ts.isCallExpression(n) || ts.isPropertyAccessExpression(n)) n = n.expression;
    return ts.isIdentifier(n) ? n.text : "";
  }
  visit(src, "", "");
  return { statements, returns };
}
const out = join(root, ".acceptance-runs", SLUG);
mkdirSync(out, { recursive: true });
const errors = [];
let added = 0;
let removed = 0;
let seen = 0;
let kept = 0;
for (const f of files) {
  if (!FILES.has(f)) {
    // Before its content is read: an empty file or a mode change is out of the list as well.
    errors.push(`ngoài phép: ${f}: tệp ngoài danh sách`);
    continue;
  }
  const a = join(out, "kiem-diff.a");
  // A file the base does not have is read against an empty file, so every line it brings is checked as added.
  let before;
  try {
    before = git("show", `${base}:${f}`);
  } catch {
    before = "";
  }
  writeFileSync(a, before);
  let b = copies[f] ?? join(root, f);
  if (at && !copies[f]) {
    b = join(out, "kiem-diff.b");
    rmSync(b, { force: true });
    try {
      writeFileSync(b, git("show", `${at}:${f}`));
    } catch {
      // Not in that tree: read as deleted just below.
    }
  }
  // A deleted file is the strongest loosening there is: never read it as «no line changed».
  if (!existsSync(b)) {
    errors.push(`ngoài phép: ${f}: tệp bị xoá`);
    continue;
  }
  let diff;
  try {
    diff = execFileSync("diff", ["-U0", a, b], { encoding: "utf8" });
  } catch (e) {
    // diff exits 1 when the files differ; any other exit is an error, not an empty diff.
    if (e.status !== 1) {
      errors.push(`ngoài phép: ${f}: không so được (diff thoát ${e.status})`);
      continue;
    }
    diff = e.stdout;
  }
  if (diff === "") continue;
  seen += 1;
  const was = asserts(before);
  const now = asserts(readFileSync(b, "utf8"));
  const left = [...now.statements];
  for (const s of was.statements) {
    const i = left.indexOf(s);
    if (i < 0) errors.push(`ngoài phép: ${f}: không còn câu khẳng định «${s}»`);
    else {
      left.splice(i, 1);
      kept += 1;
    }
  }
  for (const [name, n] of was.returns)
    if ((now.returns.get(name) ?? 0) > n) errors.push(`ngoài phép: ${f}: thêm return trong «${name}»`);
  const asserted = expectLines(before);
  let old = 0;
  // Only the two header lines of `diff -U0` and its hunk lines are not content.
  for (const [i, line] of diff.split("\n").entries()) {
    if (
      (i === 0 && line.startsWith("--- ")) ||
      (i === 1 && line.startsWith("+++ "))
    )
      continue;
    const hunk = line.match(/^@@ -(\d+)/);
    if (hunk) {
      old = Number(hunk[1]);
      // Lines put in between two lines of one assertion change it just as well (a `.not`, a longer timeout).
      const split = asserted.get(old) !== undefined && asserted.get(old) === asserted.get(old + 1);
      if (/^@@ -\d+,0 /.test(line) && split)
        errors.push(`ngoài phép: ${f}: chèn vào giữa câu expect ở dòng ${asserted.get(old)}`);
      continue;
    }
    const t = line.slice(1);
    if (line.startsWith("-")) {
      removed += 1;
      if (asserted.has(old)) errors.push(`ngoài phép: ${f}: bỏ «${t.trim()}»`);
      old += 1;
    } else if (line.startsWith("+")) {
      added += 1;
      if (ADDED_BAD.test(t)) errors.push(`ngoài phép: ${f}: thêm «${t.trim()}»`);
    }
  }
}
if (errors.length) {
  for (const e of errors) console.error(`kiem-diff: ${e}`);
  process.exit(1);
}
if (added + removed === 0) {
  console.error("kiem-diff: không còn thay đổi riêng để soi");
  process.exit(2);
}
console.log(
  `kiem-diff: ${seen} tệp, ${added} dòng thêm, ${removed} dòng bỏ, đều trong phép; không dòng expect nào bị bỏ; ${kept} câu khẳng định cũ còn nguyên chỗ`,
);
