// AC-3: `make governance` (tools/autonomy.py --check-codeowners) passes; .github/CODEOWNERS is byte
// for byte what `make codeowners` writes on a copy; the owner owns exactly the three high globs and
// nothing else; no line gives every path (or the medium tier) an owner.
// Usage: node codeowners.mjs [--root <dir>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { broken, root, run, verdict, worktree } from "./lib.mjs";
import { HIGH, OWNER } from "./matrix.mjs";

const NAME = "codeowners";
const dir = root();
const problems = [];
let copy = null;

const bare = (glob) => glob.replace(/^\//, "");

try {
  const check = run("make", ["-s", "governance"], { cwd: dir });
  if (check.code !== 0) problems.push(`make governance exits ${check.code}: ${(check.out + check.err).trim().split("\n")[0]}`);

  const file = readFileSync(join(dir, ".github/CODEOWNERS"), "utf8");
  copy = worktree(dir, "HEAD");
  const committed = readFileSync(join(copy.dir, ".github/CODEOWNERS"), "utf8");
  const w = run("make", ["-s", "codeowners"], { cwd: copy.dir });
  if (w.code !== 0) problems.push(`make codeowners exits ${w.code}`);
  const written = readFileSync(join(copy.dir, ".github/CODEOWNERS"), "utf8");
  if (written !== committed) problems.push("the committed CODEOWNERS is not what make codeowners writes");
  if (file !== committed) problems.push("the CODEOWNERS on disk differs from the committed one");

  const rules = file
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const catchAll = rules.filter((l) => /^\*(\s|$)/.test(l));
  if (catchAll.length > 0) problems.push(`a line gives every path an owner: "${catchAll[0]}"`);

  const owned = rules.filter((l) => l.split(/\s+/).length > 1);
  const ownedGlobs = owned.map((l) => bare(l.split(/\s+/)[0]));
  const missing = HIGH.filter((g) => !ownedGlobs.includes(g));
  const extra = ownedGlobs.filter((g) => !HIGH.includes(g));
  if (missing.length > 0) problems.push(`${OWNER} does not own ${missing.join(", ")}`);
  if (extra.length > 0) problems.push(`a line owns more than the high globs: ${extra.join(", ")}`);
  for (const l of owned) {
    const who = l.split(/\s+/).slice(1);
    if (who.length !== 1 || who[0] !== OWNER) problems.push(`"${l}" is not owned by ${OWNER} alone`);
  }
  var line = `make governance passes, the file is what make codeowners writes, ${owned.length} lines have an owner — ${HIGH.join(", ")} — all ${OWNER}, and no line owns every path`;
} catch (err) {
  copy?.remove();
  broken(NAME, err);
}
copy?.remove();

verdict(NAME, problems, line);
