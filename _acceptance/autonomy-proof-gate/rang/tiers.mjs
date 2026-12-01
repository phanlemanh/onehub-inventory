// AC-1: tools/autonomy.py, under the policy committed at HEAD, ranks every path of the matrix as
// written; a deleted or disabled test is raised to medium while an added test stays low; a
// dependency bot's update is ranked by its semver level; the policy names `gate` as its proof.
// Usage: node tiers.mjs [--root <dir>]

import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { autonomy, broken, commitAll, root, verdict, worktree } from "./lib.mjs";
import { BOT_TIERS, PATH_TIERS, TEST_CHANGES, TEST_FILE } from "./matrix.mjs";

const NAME = "tiers";
const dir = root();
const problems = [];
const copies = [];

try {
  // Paths, one call each, so one wrong path cannot hide behind the highest tier of a set.
  for (const [path, want] of Object.entries(PATH_TIERS)) {
    const r = autonomy(dir, "--files", path);
    const got = r.json?.tier ?? `exit ${r.code}`;
    if (got !== want) problems.push(`${path} is ${got}, expected ${want}`);
    if (r.json && r.json.proof !== "gate") problems.push(`the policy names proof "${r.json.proof}", expected "gate"`);
  }

  // Test code changed on a copy of HEAD, one commit each, ranked by --base HEAD~1.
  for (const [kind, want] of Object.entries(TEST_CHANGES)) {
    const c = worktree(dir, "HEAD");
    copies.push(c);
    const p = join(c.dir, TEST_FILE);
    const text = readFileSync(p, "utf8");
    if (kind === "deleted") unlinkSync(p);
    if (kind === "disabled") writeFileSync(p, text.replace(/^(\s*)it\(/m, "$1it.skip("));
    if (kind === "added") writeFileSync(p, `${text}\nit("one more case", () => {});\n`);
    commitAll(c.dir, "test: break");
    const r = autonomy(c.dir, "--base", "HEAD~1", "--head", "HEAD");
    const got = r.json?.tier ?? `exit ${r.code}`;
    if (got !== want) problems.push(`a ${kind} test (${TEST_FILE}) is ${got}, expected ${want}`);
  }

  // Dependency bot updates.
  for (const [level, want] of Object.entries(BOT_TIERS)) {
    const r = autonomy(dir, "--files", "package.json", "--author", "dependabot[bot]", "--update-type", `version-update:semver-${level}`);
    const got = r.json?.tier ?? `exit ${r.code}`;
    if (got !== want) problems.push(`a dependabot ${level} update is ${got}, expected ${want}`);
  }
} catch (err) {
  copies.forEach((c) => c.remove());
  broken(NAME, err);
}
copies.forEach((c) => c.remove());

const low = Object.entries(PATH_TIERS).filter(([, t]) => t === "low").length;
const high = Object.entries(PATH_TIERS).length - low;
verdict(
  NAME,
  [...new Set(problems)],
  `under the policy at HEAD (proof gate) ${low} paths are low and ${high} high as written; a deleted or disabled test is medium, an added one low; dependabot patch low, minor medium, major high`,
);
