// AC-4: what the pull request changes, against where HEAD left origin/main.
//   - governance/autonomy.yaml: only owners.medium (the owner, then nobody) and the high list (now
//     the three globs); every other key, and every line outside those two places, as on main;
//   - .github/CODEOWNERS: nothing outside the generated block (the block is AC-3's);
//   - besides them only this record, its design doc and new wiki log entries;
//   - tools/autonomy.py and the policy of the base rank the pull request high;
//   - HEAD merges into origin/main without a conflict;
//   - every non-merge commit passes tools/commit_msg.py of the base.
// Usage: node change-set.mjs [--root <dir>]

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { broken, git, prBase, root, run, show, verdict, yaml } from "./lib.mjs";
import { HIGH, OWNER, SLUG } from "./matrix.mjs";

const NAME = "change-set";
const dir = root();
const problems = [];
const POLICY = "governance/autonomy.yaml";
const BEGIN = "# BEGIN generated";
const END = "# END generated";

const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The policy text without the two places the owner changed: the high block and the medium line. */
function untouched(text) {
  const lines = text.split("\n");
  const start = lines.indexOf("high:");
  const end = lines.indexOf("rules:");
  if (start < 0 || end < start) throw new Error(`${POLICY} has no "high:" block before "rules:"`);
  return [...lines.slice(0, start), ...lines.slice(end)].filter((l) => !/^ {2}medium:/.test(l)).join("\n");
}

/** CODEOWNERS without its generated block. */
function outsideBlock(text) {
  const a = text.indexOf(BEGIN);
  const b = text.indexOf(END);
  if (a < 0 || b < a) throw new Error(".github/CODEOWNERS has no generated block");
  return text.slice(0, a) + text.slice(b + END.length);
}

try {
  const base = prBase(dir);
  const changed = git(dir, "diff", "--name-status", base, "HEAD")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => l.split("\t"));
  const allowed = ([status, path]) =>
    path === POLICY ||
    path === ".github/CODEOWNERS" ||
    path.startsWith(`_acceptance/${SLUG}/`) ||
    new RegExp(`^docs/superpowers/specs/\\d{4}-\\d{2}-\\d{2}-${SLUG}-design\\.md$`).test(path) ||
    (status === "A" && /^wiki\/log\/[^/]+\.md$/.test(path));
  for (const c of changed.filter((c) => !allowed(c))) problems.push(`the pull request changes ${c[1]} (${c[0]})`);

  const before = show(dir, base, POLICY);
  const after = show(dir, "HEAD", POLICY);
  if (before === null || after === null) throw new Error(`${POLICY} is missing at the base or HEAD`);
  const [b, a] = [yaml(before), yaml(after)];
  if (!eq(b.owners?.medium, [OWNER]) || !eq(a.owners?.medium, [])) {
    problems.push(`owners.medium goes ${JSON.stringify(b.owners?.medium)} → ${JSON.stringify(a.owners?.medium)}, expected ["${OWNER}"] → []`);
  }
  if (!eq(a.high, HIGH)) problems.push(`high is ${JSON.stringify(a.high)}, expected ${JSON.stringify(HIGH)}`);
  const rest = (p) => {
    const c = structuredClone(p);
    delete c.high;
    if (c.owners) delete c.owners.medium;
    return c;
  };
  const keys = [...new Set([...Object.keys(rest(b)), ...Object.keys(rest(a))])].filter((k) => !eq(rest(b)[k], rest(a)[k]));
  if (keys.length > 0) problems.push(`${POLICY} changes more than owners.medium and high: ${keys.join(", ")}`);
  if (untouched(before) !== untouched(after)) problems.push(`${POLICY} changes a line outside owners.medium and the high block`);

  const co = [show(dir, base, ".github/CODEOWNERS"), show(dir, "HEAD", ".github/CODEOWNERS")];
  if (co.includes(null)) throw new Error(".github/CODEOWNERS is missing at the base or HEAD");
  if (outsideBlock(co[0]) !== outsideBlock(co[1])) problems.push(".github/CODEOWNERS changes outside its generated block");

  const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
  if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");

  const tmp = mkdtempSync(join(tmpdir(), "ad-cs-"));
  try {
    for (const f of ["tools/autonomy.py", "tools/repo_ontology.py", "tools/commit_msg.py", POLICY]) {
      const text = show(dir, base, f);
      if (text === null) throw new Error(`the base has no ${f}`);
      writeFileSync(join(tmp, f.split("/")[1]), text);
    }
    // The base's classifier and the base's policy judge the pull request, as CI does.
    const cls = run("python3", ["-I", join(tmp, "autonomy.py"), "--root", dir, "--policy", join(tmp, "autonomy.yaml"), "--base", base, "--head", "HEAD"], { cwd: dir });
    let tier = `exit ${cls.code}`;
    try {
      tier = JSON.parse(cls.out).tier;
    } catch {
      /* stays the exit code */
    }
    if (tier !== "high") problems.push(`the base's autonomy.py and policy rank the pull request ${tier}, expected high`);

    const shas = git(dir, "rev-list", "--no-merges", `${base}..HEAD`).trim().split("\n").filter(Boolean);
    shas.forEach((sha, i) => {
      writeFileSync(join(tmp, `MSG-${i}`), git(dir, "log", "-1", "--format=%B", sha));
      const r = run("python3", ["-I", join(tmp, "commit_msg.py"), join(tmp, `MSG-${i}`)]);
      if (r.code !== 0) problems.push(`the commit ${sha.slice(0, 8)} does not pass the base's commit rule`);
    });
    var line = `${changed.length} files changed: owners.medium and the high list of the policy, the generated CODEOWNERS block, and only this record, its design doc and wiki log otherwise; the base ranks it high; it merges into origin/main; ${shas.length} commits pass the base's rule`;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} catch (err) {
  broken(NAME, err);
}

verdict(NAME, problems, line);
