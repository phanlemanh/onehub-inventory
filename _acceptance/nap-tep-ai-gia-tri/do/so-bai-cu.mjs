// Eval E6, the part that runs no test: against the point this branch left main, no old import test lost a case, and no
// old test or fixture changed but the three «ĐN» cases the owner let change (Hỏi-3), line by line as written here.
//   node _acceptance/nap-tep-ai-gia-tri/do/so-bai-cu.mjs          compare, red with the name of the file
//   node _acceptance/nap-tep-ai-gia-tri/do/so-bai-cu.mjs --ghi    count the cases at that point into so-ca-goc.json
//   node _acceptance/nap-tep-ai-gia-tri/do/so-bai-cu.mjs --ghi --tren <sha>   the same, for a branch that stands on a row
//     not in main yet: the point is that row's commit until main holds it, then the point this branch left main again
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const PINNED = join(HERE, "so-ca-goc.json");
const SIGNED = "tests/nhap-excel-gia-tri.test.ts";
const REMOVED = [
  '  ["direction short unknown", S("Unit.directionFaces"), "ĐN", "ask", null, "unknown-value"],',
  '  it("37 cells «ĐN» and «đn» in one column make exactly one question", () => {',
  '    const rows = Array.from({ length: 37 }, (_, i) => [`A-${i}`, i % 2 ? "ĐN" : "đn"]);',
  '      ["A-1", "ĐN"],',
  '      ["A-2", "đn"],',
  '      ["A-3", "Đn"],',
];
const ADDED = [
  '  ["direction short", S("Unit.directionFaces"), "ĐN", "fixed", "Đông Nam", "short-spelling"],',
  '  it("37 cells «Đ-N» and «đ-n» in one column make exactly one question", () => {',
  '    const rows = Array.from({ length: 37 }, (_, i) => [`A-${i}`, i % 2 ? "Đ-N" : "đ-n"]);',
  '      ["A-1", "Đ-N"],',
  '      ["A-2", "đ-n"],',
  '      ["A-3", "Đ - n"],',
];
const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 }).trimEnd();
const holds = (older, newer) => {
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", older, newer], { cwd: ROOT, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
};
const given = process.argv.indexOf("--tren");
const stackedOn =
  given > 0 ? git("rev-parse", "--verify", `${process.argv[given + 1]}^{commit}`) : JSON.parse(readFileSync(PINNED, "utf8")).stackedOn;
const leftMain = git("merge-base", "HEAD", "origin/main");
const isStacked = Boolean(stackedOn) && !holds(stackedOn, "origin/main");
// The row underneath must be in this branch and hold all of main this branch has, or its commit would hide changes.
if (isStacked && !(holds(stackedOn, "HEAD") && holds(leftMain, stackedOn)))
  throw new Error(`${stackedOn} is not a row this branch stands on`);
const base = isStacked ? stackedOn : leftMain;
// The point is from before this row: a commit that holds its table is this row's own and would hide what it changed.
if (git("ls-tree", "--name-only", base, "src/modules/imports/shared-words.ts") !== "")
  throw new Error(`${base} already holds the words of this row`);

/**
 * The cases of each import test file of a tree, as `vitest list` names them: a table of cases counts once, so a row cut
 * from a table is caught by the comparison of lines below, not by this count.
 */
function casesOf(tree) {
  const counts = {};
  for (const args of [
    ["tests/nhap-", "tests/nap-tep-", "src/modules/imports"],
    ["-c", "vitest.db.config.ts", "tests/db/nhap-", "tests/db/nap-tep-"],
  ]) {
    const out = execFileSync("npx", ["vitest", "list", ...args, "--json"], {
      cwd: tree,
      encoding: "utf8",
      maxBuffer: 1 << 28,
      env: { ...process.env, NO_COLOR: "1" },
    });
    for (const c of JSON.parse(out.slice(out.indexOf("[\n")))) {
      const file = relative(tree, c.file);
      counts[file] = (counts[file] ?? 0) + 1;
    }
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

if (process.argv.includes("--ghi")) {
  const tree = join(ROOT, ".acceptance-runs/nap-tep-ai-gia-tri", `goc-${Date.now()}`);
  mkdirSync(dirname(tree), { recursive: true });
  git("worktree", "add", "--detach", tree, base);
  try {
    execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
    const files = casesOf(tree);
    writeFileSync(PINNED, `${JSON.stringify({ commit: base, ...(isStacked ? { stackedOn } : {}), files }, null, 2)}\n`);
    console.log(`${Object.keys(files).length} tệp bài ở ${base}`);
  } finally {
    git("worktree", "remove", "--force", tree);
  }
  process.exit(0);
}

const wrong = [];
const pinned = JSON.parse(readFileSync(PINNED, "utf8"));
if (pinned.commit !== base) wrong.push(`counted at ${pinned.commit}, not where this branch left main (${base}): run --ghi`);
const now = casesOf(ROOT);
for (const [file, n] of Object.entries(pinned.files))
  if ((now[file] ?? 0) < n) wrong.push(`cases lost: ${file} (${now[file] ?? 0}, was ${n})`);

const changed = git("diff", "--name-only", "--diff-filter=a", base, "--", "tests", "src/**/*.test.ts", "src/**/*.test.tsx", "evals")
  .split("\n")
  .filter(Boolean);
const lines = git("diff", "-U0", base, "--", SIGNED).split("\n");
const of = (sign) => lines.filter((l) => l.startsWith(sign) && !l.startsWith(sign.repeat(3))).map((l) => l.slice(1));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const file of changed)
  if (file !== SIGNED || !same(of("-"), REMOVED) || !same(of("+"), ADDED)) wrong.push(`signed test changed: ${file}`);
for (const line of wrong) console.error(line);
console.log(`${Object.keys(pinned.files).length} tệp bài cũ, ${Object.values(pinned.files).reduce((a, b) => a + b, 0)} ca ở gốc; ${wrong.length} chỗ lệch`);
process.exit(wrong.length === 0 ? 0 : 1);
