// AC-5: the pin commit changes exactly its 7 files, and the branch, from where it leaves origin/main
// to HEAD, changes nothing beyond the source row, the design exports, the wiki log and this record.
// Usage: node change-list.mjs [--root <repository>] [--pin <rev>]
import path from "node:path";

import { branchBase, git, head, lines, option, ROOT, run } from "./lib.mjs";
import { BRANCH_MAY_CHANGE, PIN, PIN_CHANGES } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const found = [];
const changed = (from, to) => lines(git(root, "diff", "--name-only", "--no-renames", from, to)).sort();
const rev = option("--pin", PIN);
const got = changed(`${rev}~1`, rev);
for (const file of got) if (!PIN_CHANGES.includes(file)) found.push(`pin commit changed outside the list: ${file}`);
for (const file of PIN_CHANGES) if (!got.includes(file)) found.push(`pin commit did not change: ${file}`);
const may = (file) => BRANCH_MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));
const base = branchBase(root);
const merged = base === head(root) || run("git", ["merge-base", "--is-ancestor", "HEAD", "origin/main"], root).status === 0;
if (!merged) for (const file of changed(base, "HEAD")) if (!may(file)) found.push(`branch changed beyond the pin and this record: ${file}`);
for (const line of found) process.stdout.write(`changes: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    merged
      ? `changes: the pin commit changes its ${got.length} files; the branch is in origin/main already, so only the commit was compared\n`
      : `changes: the pin commit changes its ${got.length} files; the branch changes nothing beyond them and this record (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
