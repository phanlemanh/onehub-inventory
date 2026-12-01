// AC-1: tools/autonomy.py, under the policy committed at HEAD, ranks every path of the matrix as
// written and names `gate` as its proof; the acceptance gate's tier of each path (from
// _acceptance/config.yaml, read with the classifier's own glob rule) is as written; a deleted or
// disabled test is raised to medium while an added test stays low; loosening an agent guard in
// ontology/ is raised to high while an unrelated ontology edit stays low; a dependency bot's update
// is ranked by its semver level.
// Usage: node tiers.mjs [--root <dir>]

import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { autonomy, broken, commitAll, gateTiers, root, verdict, worktree } from "./lib.mjs";
import { BOT_TIERS, GUARD_CHANGES, ONTOLOGY_FILE, PATH_TIERS, TEST_CHANGES, TEST_FILE } from "./matrix.mjs";

const NAME = "tiers";
const dir = root();
const problems = [];
const copies = [];

const GUARDED = (agent) =>
  `name: ZzMeasure\nactions:\n  - name: publishListing\n    agent: ${agent}\n  - name: archiveListing\n    agent: confirm\n`;

try {
  // Paths, one call each, so one wrong path cannot hide behind the highest tier of a set.
  const gate = gateTiers(dir, Object.keys(PATH_TIERS));
  for (const [path, [want, wantGate]] of Object.entries(PATH_TIERS)) {
    const r = autonomy(dir, "--files", path);
    const got = r.json?.tier ?? `exit ${r.code}`;
    if (got !== want) problems.push(`${path} is ${got}, expected ${want}`);
    if (r.json && r.json.proof !== "gate") problems.push(`the policy names proof "${r.json.proof}", expected "gate"`);
    if (gate[path] !== wantGate) problems.push(`${path} is ${gate[path]} at the acceptance gate, expected ${wantGate}`);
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

  // An agent guard in ontology/: one commit adds a guarded action, the next loosens it or not.
  for (const [kind, want] of Object.entries(GUARD_CHANGES)) {
    const c = worktree(dir, "HEAD");
    copies.push(c);
    const p = join(c.dir, ONTOLOGY_FILE);
    writeFileSync(p, GUARDED("forbidden"));
    commitAll(c.dir, "feat: guard");
    writeFileSync(p, kind === "loosened" ? GUARDED("allowed") : `${GUARDED("forbidden")}description: one more line\n`);
    commitAll(c.dir, "feat: change");
    const r = autonomy(c.dir, "--base", "HEAD~1", "--head", "HEAD");
    const got = r.json?.tier ?? `exit ${r.code}`;
    if (got !== want) problems.push(`an agent guard ${kind} in ${ONTOLOGY_FILE} is ${got}, expected ${want}`);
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

const rows = Object.values(PATH_TIERS);
const high = rows.filter(([t]) => t === "high").length;
const lowBy = (g) => rows.filter(([t, x]) => t === "low" && x === g).length;
verdict(
  NAME,
  [...new Set(problems)],
  `under the policy at HEAD (proof gate) ${high} paths are high and ${rows.length - high} low as written; of the low ones the acceptance gate asks a signature for ${lowBy("T3")}, a record for ${lowBy("T2")} and nothing for ${lowBy("T1")}; the file that decides T3, _acceptance/config.yaml, is itself ${PATH_TIERS["_acceptance/config.yaml"].join(" and ")}; a deleted or disabled test is medium, an added one low; a loosened agent guard is high, an unrelated ontology edit low; dependabot patch low, minor medium, major high`,
);
