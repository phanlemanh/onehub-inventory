// AC-6: each measure is green on the tree as it is, and red with its own message on a copy broken in
// exactly one of the ways it watches for. Copies are detached worktrees of HEAD with the break
// committed, or GitHub handed over as a file with --github.
// Usage: node --test two-way.mjs

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import { HERE, git, github, root, run, worktree } from "./lib.mjs";

const dir = root([]);
const copies = [];
const scratch = mkdtempSync(join(tmpdir(), "ad-2w-"));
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

/**
 * A copy of HEAD where each [file, edit] is applied, `then` runs in the copy (for example
 * `make codeowners`), and the result is committed with `message`.
 */
function committedCopy(message, edits, then = null) {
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
  }
  if (then) assert.equal(run(then[0], then.slice(1), { cwd: c.dir }).code, 0, `${then.join(" ")} failed in the copy`);
  git(c.dir, "add", "-A");
  git(c.dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", message);
  return c.dir;
}
const copyOf = (file, edit, then = null) => committedCopy("test: one break", [[file, edit]], then);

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

const POLICY = "governance/autonomy.yaml";

for (const name of ["tiers", "policy", "codeowners", "change-set", "limits"]) {
  test(`${name} is green on the tree`, () => {
    const r = measure(name);
    assert.equal(r.code, 0, r.out);
    assert.ok(r.out.startsWith(`${name}: `), r.out);
  });
}

// tiers
test("tiers is red when ontology/** is high again", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, '  - "governance/**"\n', '  - "governance/**"\n  - "ontology/**"\n'));
  red("tiers", "ontology/entities/listing.yaml is high, expected low", "--root", at);
});

test("tiers is red when the workflows leave the high tier", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, '  - ".github/workflows/**"\n', ""));
  red("tiers", ".github/workflows/ci.yml is low, expected high", "--root", at);
});

test("tiers is red when a deleted test is no longer raised", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, "test_deletions_raise_to: medium", "test_deletions_raise_to: low"));
  red("tiers", "a deleted test (src/modules/listings/edit-rules.test.ts) is low, expected medium", "--root", at);
});

test("tiers is red when a loosened agent guard is no longer raised", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, "  test_deletions_raise_to: medium\n", "  test_deletions_raise_to: medium\n  agent_guard_removals_raise_to: low\n"));
  red("tiers", "an agent guard loosened in ontology/entities/zz-measure.yaml is low, expected high", "--root", at);
});

test("tiers is red when the acceptance gate stops asking a signature for tools/**", () => {
  const at = copyOf("_acceptance/config.yaml", (t) => t.replace(/\n {4}- "tools\/\*\*"[^\n]*/, ""));
  red("tiers", "tools/autonomy.py is T2 at the acceptance gate, expected T3", "--root", at);
});

// policy
test("policy is red when the proof is gone", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, '  check: "gate"\n', '  check: ""\n'));
  red("policy", "the policy is refused: default: low lets code merge with no person", "--root", at);
});

test("policy is red when the agent pipeline makes gate the setup's own check", () => {
  const at = copyOf(".github/workflows/pr-pipeline.yml", () => "name: pr-pipeline\non: pull_request\njobs: {}\n");
  red("policy", "the policy is refused: proof.check: gate is this repository's own check", "--root", at);
});

// codeowners
test("codeowners is red when the catch-all owner comes back", () => {
  const at = copyOf(".github/CODEOWNERS", (t) =>
    replaceOnce(t, "A path with no owner needs no person: the checks decide.\n", "A path with no owner needs no person: the checks decide.\n*  @phanlemanh\n"),
  );
  red("codeowners", 'a line gives every path an owner: "*  @phanlemanh"', "--root", at);
});

test("codeowners is red when the owner owns more than the three globs", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, '  - "governance/**"\n', '  - "governance/**"\n  - "ontology/**"\n'), ["make", "-s", "codeowners"]);
  red("codeowners", "a line owns more than the high globs: ontology/**", "--root", at);
});

// change-set
test("change-set is red when the pull request touches tools/autonomy.py", () => {
  const at = copyOf("tools/autonomy.py", (t) => `${t}# one more line\n`);
  red("change-set", "the pull request changes tools/autonomy.py (M)", "--root", at);
});

test("change-set is red when the policy changes another key", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, "merge_method: merge\n", "merge_method: squash\n"));
  red("change-set", "changes more than owners.medium and high: merge_method", "--root", at);
});

test("change-set is red when the policy changes a line outside the two places", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, 'is itself "high" and must be done by a human.', 'is itself "high".'));
  red("change-set", "changes a line outside owners.medium and the high block", "--root", at);
});

test("change-set is red when owners.medium keeps the owner", () => {
  const at = copyOf(POLICY, (t) => replaceOnce(t, "  medium: []\n", '  medium: ["@phanlemanh"]\n'));
  red("change-set", 'owners.medium goes ["@phanlemanh"] → ["@phanlemanh"]', "--root", at);
});

test("change-set is red when CODEOWNERS changes outside its block", () => {
  const at = copyOf(".github/CODEOWNERS", (t) => `# a hand-written line\n${t}`);
  red("change-set", ".github/CODEOWNERS changes outside its generated block", "--root", at);
});

test("change-set is red when a commit breaks the commit rule", () => {
  const at = committedCopy("one break with no type", [["_acceptance/autonomy-defaults/note.md", () => "a note\n"]]);
  red("change-set", "does not pass the base's commit rule", "--root", at);
});

// limits
test("limits is red when the branch rule stops requiring gate", () => {
  const g = github();
  const checks = g.ruleset.rules.find((r) => r.type === "required_status_checks").parameters;
  checks.required_status_checks = checks.required_status_checks.filter((c) => c.context !== "gate");
  red("limits", "the rule does not require gate", "--github", file("github-gate.json", g));
});

test("limits is red when AGENTS.md drops the merge rule", () => {
  const at = copyOf("AGENTS.md", (t) => replaceOnce(t, "Do not merge a pull request yourself.", "Merge your pull requests."));
  red("limits", "AGENTS.md no longer says agents do not merge what is not low", "--root", at);
});

test("limits says the sentence that keeps high sits in a low, T1 file", () => {
  const r = measure("limits");
  assert.equal(r.code, 0, r.out);
  assert.ok(r.out.includes("AGENTS.md itself is low and T1: a pull request that drops the sentence merges with no person"), r.out);
});

test("limits says so when the other ruleset starts asking a code owner review", () => {
  // GitHub's own answer, one key changed: the pull request rule of a ruleset other than RULESET.
  const g = github();
  const other = g.effective.find((r) => r.type === "pull_request" && r.ruleset_id !== g.ruleset.id);
  assert.ok(other, "only one ruleset asks pull request rules on the default branch");
  other.parameters.require_code_owner_review = true;
  const r = measure("limits", "--github", file("github-co.json", g));
  assert.equal(r.code, 0, r.out);
  assert.ok(r.out.includes("a code owner review, so GitHub keeps the high tier"), r.out);
});
