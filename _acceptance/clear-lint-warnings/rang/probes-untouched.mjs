// E4 (AC-4): the branch changes no file of another acceptance record, committed or not: the gate re-checks a record whose
// folder a change touches, so a probe of a closed round edited here would make its evidence stale.
// --root <dir> measures another checkout of this repository (a temporary worktree with a real change to another
// record): the broken side of the two-way pair goes through git, not through a list handed to the probe.
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

import { fail, ROOT as HOME } from "./lib.mjs";

const NAME = "probes-untouched";
const OWN = "_acceptance/clear-lint-warnings/";

const rootAt = process.argv.indexOf("--root");
const ROOT = rootAt > 0 ? resolve(process.argv[rootAt + 1]) : HOME;
const git = (...args) => execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8" }).trim();

console.log(`${NAME}: root ${ROOT}`);
let base;
for (const ref of ["origin/main", "main"]) {
  try {
    base = git("merge-base", "HEAD", ref);
    break;
  } catch {
    // try the next name of the main branch
  }
}
if (!base) fail(NAME, "no merge base with origin/main or main");
const committed = git("diff", "--name-only", `${base}...HEAD`, "--", "_acceptance/").split("\n");
// -z keeps each entry whole: a trimmed text output would cut the first letter of the first path (" M path").
const uncommitted = execFileSync("git", ["-C", ROOT, "status", "--porcelain", "-z", "--", "_acceptance/"], { encoding: "utf8" })
  .split("\0")
  .map((entry) => entry.slice(3));
const others = [...new Set([...committed, ...uncommitted])].filter((p) => p && !p.startsWith(OWN));
if (others.length > 0) fail(NAME, `files of other records changed: ${others.join(", ")}`);
console.log(`${NAME}: no file of another record changed since ${base.slice(0, 8)}`);
