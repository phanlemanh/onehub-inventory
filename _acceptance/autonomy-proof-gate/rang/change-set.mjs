// AC-6: what the pull request changes, against where HEAD left origin/main.
//   - governance/autonomy.yaml: exactly the owner's two lines (default and proof.check);
//   - .github/CODEOWNERS: exactly the one catch-all line removed;
//   - besides them only this record, its design doc and new wiki log entries;
//   - tools/autonomy.py of the base ranks the pull request high;
//   - HEAD merges into origin/main without a conflict;
//   - every non-merge commit passes tools/commit_msg.py of the base.
// Usage: node change-set.mjs [--root <dir>]

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { broken, git, prBase, root, run, show, verdict } from "./lib.mjs";
import { CODEOWNERS_REMOVED, POLICY_LINES, SLUG } from "./matrix.mjs";

const NAME = "change-set";
const dir = root();
const problems = [];

/** The removed and added lines of one file between two commits, no context. */
function lines(base, path) {
  const d = git(dir, "diff", "--unified=0", base, "HEAD", "--", path).split("\n");
  return {
    removed: d.filter((l) => l.startsWith("-") && !l.startsWith("---")).map((l) => l.slice(1)),
    added: d.filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)),
  };
}
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

try {
  const base = prBase(dir);
  const changed = git(dir, "diff", "--name-status", base, "HEAD")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => l.split("\t"));
  const allowed = ([status, path]) =>
    path === "governance/autonomy.yaml" ||
    path === ".github/CODEOWNERS" ||
    path.startsWith(`_acceptance/${SLUG}/`) ||
    new RegExp(`^docs/superpowers/specs/\\d{4}-\\d{2}-\\d{2}-${SLUG}-design\\.md$`).test(path) ||
    (status === "A" && /^wiki\/log\/[^/]+\.md$/.test(path));
  for (const c of changed.filter((c) => !allowed(c))) problems.push(`the pull request changes ${c[1]} (${c[0]})`);

  const policy = lines(base, "governance/autonomy.yaml");
  if (!same(policy.removed, POLICY_LINES.removed) || !same(policy.added, POLICY_LINES.added)) {
    problems.push(`governance/autonomy.yaml changes more than the two lines: -${JSON.stringify(policy.removed)} +${JSON.stringify(policy.added)}`);
  }
  const owners = lines(base, ".github/CODEOWNERS");
  if (!same(owners.removed, CODEOWNERS_REMOVED) || owners.added.length > 0) {
    problems.push(`.github/CODEOWNERS changes more than the catch-all line: -${JSON.stringify(owners.removed)} +${JSON.stringify(owners.added)}`);
  }

  const mt = run("git", ["-C", dir, "merge-tree", "--write-tree", "--quiet", "origin/main", "HEAD"]);
  if (mt.code !== 0) problems.push("HEAD does not merge into origin/main without a conflict");

  const tmp = mkdtempSync(join(tmpdir(), "apg-cs-"));
  try {
    for (const f of ["tools/autonomy.py", "tools/repo_ontology.py", "tools/commit_msg.py", "governance/autonomy.yaml"]) {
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
    if (tier !== "high") problems.push(`the base's autonomy.py ranks the pull request ${tier}, expected high`);

    const shas = git(dir, "rev-list", "--no-merges", `${base}..HEAD`).trim().split("\n").filter(Boolean);
    shas.forEach((sha, i) => {
      writeFileSync(join(tmp, `MSG-${i}`), git(dir, "log", "-1", "--format=%B", sha));
      const r = run("python3", ["-I", join(tmp, "commit_msg.py"), join(tmp, `MSG-${i}`)]);
      if (r.code !== 0) problems.push(`the commit ${sha.slice(0, 8)} does not pass the base's commit rule`);
    });
    var line = `${changed.length} files changed: the owner's two policy lines, the one CODEOWNERS line, and only this record, its design doc and wiki log otherwise; the base ranks it high; it merges into origin/main; ${shas.length} commits pass the base's rule`;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} catch (err) {
  broken(NAME, err);
}

verdict(NAME, problems, line);
