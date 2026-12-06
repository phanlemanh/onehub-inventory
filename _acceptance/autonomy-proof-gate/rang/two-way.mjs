// AC-7: each measure is green on the tree as it is, and red with its own message on a copy broken in
// exactly one of the ways it watches for. Copies are detached worktrees of HEAD with the break
// committed, or GitHub, ci.yml and the kit handed over as files with --github, --runs, --ci, --kit.
// Usage: node --test two-way.mjs

import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import { HERE, REPO, git, kitRoot, root, run, worktree } from "./lib.mjs";
import { BOT_PRS, PR, RULESET } from "./matrix.mjs";

const dir = root([]);
const copies = [];
const scratch = mkdtempSync(join(tmpdir(), "apg-2w-"));
after(() => {
  copies.forEach((c) => c.remove());
  rmSync(scratch, { recursive: true, force: true });
});

function measure(name, ...extra) {
  const r = run("node", [join(HERE, `${name}.mjs`), ...extra], { cwd: dir });
  return { code: r.code, out: (r.out + r.err).trim() };
}

/** `text` with `from` replaced by `to`; `from` must be there exactly once. */
function replaceOnce(text, from, to) {
  assert.equal(text.split(from).length, 2, `"${from}" is not once in the file`);
  return text.replace(from, to);
}

/** A copy of HEAD where each [file, edit] is applied and the result committed with `message`. */
function committedCopy(message, ...edits) {
  const c = worktree(dir, "HEAD");
  copies.push(c);
  for (const [file, edit] of edits) {
    const p = join(c.dir, file);
    let text = "";
    try {
      text = readFileSync(p, "utf8");
    } catch {
      /* a new file */
    }
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, edit(text));
    git(c.dir, "add", "--", file);
  }
  git(c.dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", message);
  return c.dir;
}

function red(name, message, ...extra) {
  const r = measure(name, ...extra);
  assert.equal(r.code, 1, `${name} is not red: ${r.out}`);
  assert.ok(r.out.includes(message), `${name} is red without "${message}": ${r.out}`);
}

function file(name, content) {
  const p = join(scratch, name);
  writeFileSync(p, typeof content === "string" ? content : JSON.stringify(content));
  return p;
}

function api(path) {
  const r = run("gh", ["api", path]);
  assert.equal(r.code, 0, `gh api ${path}: ${r.err}`);
  return JSON.parse(r.out);
}

for (const name of ["tiers", "codeowners", "gate-every-pr", "signoff-still", "ruleset", "change-set"]) {
  test(`${name} is green on the tree`, () => {
    const r = measure(name);
    assert.equal(r.code, 0, r.out);
    assert.ok(r.out.startsWith(`${name}: `), r.out);
  });
}

test("tiers is red when tools/** is no longer high", () => {
  const at = committedCopy("test: one break", ["governance/autonomy.yaml", (t) => replaceOnce(t, '  - "tools/**"\n', "")]);
  red("tiers", "tools/x.py is low, expected high", "--root", at);
});

test("tiers is red when a deleted test is no longer raised", () => {
  const at = committedCopy("test: one break", ["governance/autonomy.yaml", (t) => replaceOnce(t, "test_deletions_raise_to: medium", "test_deletions_raise_to: low")]);
  red("tiers", "a deleted test (src/modules/listings/edit-rules.test.ts) is low, expected medium", "--root", at);
});

test("codeowners is red when the catch-all owner comes back", () => {
  const at = committedCopy("test: one break", [
    ".github/CODEOWNERS",
    (t) => replaceOnce(t, "A path with no owner needs no person: the checks decide.\n", "A path with no owner needs no person: the checks decide.\n*  @phanlemanh\n"),
  ]);
  red("codeowners", 'a line gives every path an owner: "*  @phanlemanh"', "--root", at);
});

test("gate-every-pr is red when the gate job skips dependabot", () => {
  const ci = readFileSync(join(dir, ".github/workflows/ci.yml"), "utf8");
  const broken = replaceOnce(ci, "  gate:\n    runs-on: ubuntu-latest\n", "  gate:\n    if: github.actor != 'dependabot[bot]'\n    runs-on: ubuntu-latest\n");
  red("gate-every-pr", "the gate job has an if: github.actor != 'dependabot[bot]'", "--ci", file("ci.yml", broken));
});

test("gate-every-pr is red when the gate job reads the policy", () => {
  const ci = readFileSync(join(dir, ".github/workflows/ci.yml"), "utf8");
  const broken = replaceOnce(
    ci,
    "      - name: pre-merge-check\n",
    "      - name: tier\n        run: python3 tools/autonomy.py --base origin/main --github\n      - name: pre-merge-check\n",
  );
  red("gate-every-pr", "the gate job reads the policy: run: python3 tools/autonomy.py --base origin/main --github", "--ci", file("ci-tier.yml", broken));
});

test("gate-every-pr is red when a dependabot PR's gate was skipped", () => {
  const ok = [{ name: "gate", status: "completed", conclusion: "success" }];
  const runs = Object.fromEntries([...BOT_PRS, PR].map((n) => [String(n), ok]));
  runs[String(BOT_PRS[0])] = [{ name: "gate", status: "completed", conclusion: "skipped" }];
  red("gate-every-pr", `#${BOT_PRS[0]} has no reported gate (gate runs: completed/skipped)`, "--runs", file("runs.json", runs));
});

test("signoff-still is red when the gate reads the policy", () => {
  const kit = join(scratch, "kit");
  cpSync(kitRoot(dir), kit, { recursive: true });
  const lib = join(kit, "lib/evidence-core.cjs");
  writeFileSync(lib, `${readFileSync(lib, "utf8")}\n// reads governance/autonomy.yaml\n`);
  red("signoff-still", "the gate reads the policy: lib/evidence-core.cjs", "--kit", kit);
});

test("ruleset is red when the branch rule stops requiring gate", () => {
  const found = api(`repos/${REPO}/rulesets`).find((r) => r.name === RULESET);
  const ruleset = api(`repos/${REPO}/rulesets/${found.id}`);
  const checks = ruleset.rules.find((r) => r.type === "required_status_checks").parameters;
  checks.required_status_checks = checks.required_status_checks.filter((c) => c.context !== "gate");
  const github = { ruleset, repo: api(`repos/${REPO}`), production: api(`repos/${REPO}/environments/production`) };
  red("ruleset", "the rule does not require gate", "--github", file("github.json", github));
});

function github() {
  const found = api(`repos/${REPO}/rulesets`).find((r) => r.name === RULESET);
  return { ruleset: api(`repos/${REPO}/rulesets/${found.id}`), repo: api(`repos/${REPO}`), production: api(`repos/${REPO}/environments/production`) };
}

test("ruleset is red when production loses its reviewer", () => {
  const g = github();
  g.production.protection_rules = g.production.protection_rules.filter((p) => p.type !== "required_reviewers");
  red("ruleset", "production no longer requires @phanlemanh to approve", "--github", file("github-rev.json", g));
});

test("ruleset is red when production loses its branch rule", () => {
  const g = github();
  g.production.protection_rules = g.production.protection_rules.filter((p) => p.type !== "branch_policy");
  g.production.deployment_branch_policy = null;
  red("ruleset", "production lost its branch rule", "--github", file("github-br.json", g));
});

test("change-set is red when the pull request touches ci.yml", () => {
  const at = committedCopy("test: one break", [".github/workflows/ci.yml", (t) => `${t}# one more line\n`]);
  red("change-set", "the pull request changes .github/workflows/ci.yml (M)", "--root", at);
});

test("change-set is red when the policy changes a third line, and ranks with the base's policy", () => {
  // The third line takes HEAD's high list away: ranked by HEAD's policy the pull request would not
  // be high, so a measure that read HEAD's policy would also say "ranks the pull request".
  const at = committedCopy("test: one break", ["governance/autonomy.yaml", (t) => replaceOnce(t, "\nhigh:\n", "\nhigh_off:\n")]);
  red("change-set", "governance/autonomy.yaml changes more than the two lines", "--root", at);
  const r = measure("change-set", "--root", at);
  assert.ok(!r.out.includes("ranks the pull request"), `change-set ranked with HEAD's policy: ${r.out}`);
});

test("change-set is red when a commit breaks the commit rule", () => {
  const at = committedCopy("one break with no type", ["_acceptance/autonomy-proof-gate/note.md", () => "a note\n"]);
  red("change-set", "does not pass the base's commit rule", "--root", at);
});
