// AC-2: .github/CODEOWNERS agrees with the policy at HEAD: `--check-codeowners` passes, the file is
// byte for byte what `--write-codeowners` writes on a copy, no line gives every path an owner, and
// the owner owns every `high` glob of the policy.
// Usage: node codeowners.mjs [--root <dir>]

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { broken, root, run, verdict, worktree, yaml } from "./lib.mjs";
import { OWNER } from "./matrix.mjs";

const NAME = "codeowners";
const dir = root();
const problems = [];
let copy = null;

try {
  const check = run("python3", ["-I", "tools/autonomy.py", "--check-codeowners"], { cwd: dir });
  if (check.code !== 0) problems.push(`--check-codeowners exits ${check.code}: ${(check.out + check.err).trim().split("\n")[0]}`);

  const file = readFileSync(join(dir, ".github/CODEOWNERS"), "utf8");
  copy = worktree(dir, "HEAD");
  // The copy carries what is committed; measure the committed file the same way.
  const committed = readFileSync(join(copy.dir, ".github/CODEOWNERS"), "utf8");
  const w = run("python3", ["-I", "tools/autonomy.py", "--write-codeowners"], { cwd: copy.dir });
  if (w.code !== 0) problems.push(`--write-codeowners exits ${w.code}`);
  const written = readFileSync(join(copy.dir, ".github/CODEOWNERS"), "utf8");
  if (written !== committed) problems.push("the committed CODEOWNERS is not what --write-codeowners writes");
  if (file !== committed) problems.push("the CODEOWNERS on disk differs from the committed one");

  const lines = file.split("\n").map((l) => l.trim());
  const catchAll = lines.filter((l) => /^\*\s+@/.test(l));
  if (catchAll.length > 0) problems.push(`a line gives every path an owner: "${catchAll[0]}"`);

  const policy = yaml(readFileSync(join(dir, "governance/autonomy.yaml"), "utf8"));
  const owned = new Set(lines.filter((l) => l.includes(OWNER)).map((l) => l.split(/\s+/)[0]));
  const missing = (policy.high ?? []).filter((g) => ![...owned].some((p) => p.replace(/^\//, "") === g.replace(/^\//, "")));
  if (missing.length > 0) problems.push(`${OWNER} does not own the high globs: ${missing.join(", ")}`);
  if ((policy.low ?? []).some((g) => [...owned].some((p) => p.replace(/^\//, "") === g))) {
    problems.push(`${OWNER} owns a low glob`);
  }
  var highCount = (policy.high ?? []).length;
} catch (err) {
  copy?.remove();
  broken(NAME, err);
}
copy?.remove();

verdict(
  NAME,
  problems,
  `--check-codeowners passes, the file is what --write-codeowners writes, no line owns every path, and ${OWNER} owns all ${highCount} high globs`,
);
