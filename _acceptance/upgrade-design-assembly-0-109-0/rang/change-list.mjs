// AC-9: the adopt commit changes exactly its 41 files and the keep commit its 2, and the branch, from
// where it leaves origin/main to HEAD, changes nothing beyond them and this record's own files.
// Usage: node change-list.mjs [--root <repository>] [--adopt <rev>] [--keep <rev>]
//   (--adopt and --keep stand in for the pinned commits, for the break copies)
import path from "node:path";

import { branchBase, git, head, lines, option, ROOT, run } from "./lib.mjs";
import { ADOPT, ADOPT_CHANGES, BRANCH_MAY_CHANGE, KEEP, KEEP_CHANGES } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const found = [];
const changed = (from, to) => lines(git(root, "diff", "--name-only", "--no-renames", from, to)).sort();

function commitList(label, rev, expected) {
  const got = changed(`${rev}~1`, rev);
  for (const file of got) if (!expected.includes(file)) found.push(`${label} commit changed outside the list: ${file}`);
  for (const file of expected) if (!got.includes(file)) found.push(`${label} commit did not change: ${file}`);
  return got.length;
}
const adoptCount = commitList("adopt", option("--adopt", ADOPT), ADOPT_CHANGES);
const keepCount = commitList("keep", option("--keep", KEEP), KEEP_CHANGES);

const may = (file) => BRANCH_MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));
const base = branchBase(root);
const merged = base === head(root) || run("git", ["merge-base", "--is-ancestor", "HEAD", "origin/main"], root).status === 0;
if (!merged) {
  for (const file of changed(base, "HEAD")) {
    if (!may(file)) found.push(`branch changed beyond the adopt and this record: ${file}`);
  }
}
for (const line of found) process.stdout.write(`changes: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    merged
      ? `changes: the adopt commit changes its ${adoptCount} files and the keep commit its ${keepCount}; the branch is in origin/main already, so only the commits were compared\n`
      : `changes: the adopt commit changes its ${adoptCount} files and the keep commit its ${keepCount}; the branch changes nothing beyond them and this record (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
