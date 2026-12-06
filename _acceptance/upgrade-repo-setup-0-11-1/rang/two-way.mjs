// AC-8: each measure is green on the tree as it is, and red with its own message on a copy broken in
// exactly one of the ways it watches for. Copies are detached worktrees of HEAD with the break
// committed there, or a file, the diff or the messages handed over with --tool, --policy-head,
// --files and --messages.
// Usage: node --test two-way.mjs

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { HERE, git, kitRoot, prBase, root, run, worktree } from "./lib.mjs";
import { GONE_SKILL, WIKI_LOG_DIR, WIKI_LOG_MENTION } from "./matrix.mjs";

const dir = root([]);
const copies = [];
const scratch = mkdtempSync(join(tmpdir(), "rs0111-2w-"));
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

/** A copy of HEAD where each [file, edit] is applied and the result committed. */
function committedCopy(...edits) {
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
    writeFileSync(p, edit(text));
    git(c.dir, "add", "--", file);
  }
  git(c.dir, "-c", "user.name=measure", "-c", "user.email=measure@example.invalid", "commit", "-q", "--no-verify", "-m", "test: one break");
  return c.dir;
}

function red(name, at, message, ...extra) {
  const r = measure(name, "--root", at, ...extra);
  assert.equal(r.code, 1, `${name} is not red: ${r.out}`);
  assert.ok(r.out.includes(message), `${name} is red without "${message}": ${r.out}`);
}

const prFiles = () => git(dir, "diff", "--name-only", `${prBase(dir)}...HEAD`).split("\n").filter(Boolean);

for (const name of ["apply-again", "resolved", "replay", "tiers", "gate-still", "change-set", "live-gate"]) {
  test(`${name} is green on the tree`, () => {
    const r = measure(name);
    assert.equal(r.code, 0, r.out);
    assert.ok(r.out.startsWith(`${name}: `), r.out);
  });
}

test("apply-again: a taken file that is not what the tag writes", () => {
  const at = committedCopy(["tools/sdlc_counterweights.py", (t) => `${t}# one more line\n`]);
  red("apply-again", at, "writes a tools/sdlc_counterweights.py that is not HEAD's");
});

test("resolved: CODEOWNERS is not the 0.11.1 side", () => {
  const at = committedCopy([".github/CODEOWNERS", (t) => replaceOnce(t, "/tools/outside.py  @phanlemanh\n", "")]);
  red("resolved", at, ".github/CODEOWNERS of HEAD is not the 0.11.1 side of its marked blocks");
});

test("resolved: AGENTS.md loses a line of the repository's side", () => {
  const at = committedCopy(["AGENTS.md", (t) => replaceOnce(t, "- Never delete or weaken a test to get green.\n- Never loosen", "- Never loosen")]);
  red("resolved", at, 'AGENTS.md of HEAD lost the repository\'s line "- Never delete or weaken a test to get green."');
});

test("resolved: a skill points to the removed skill", () => {
  const at = committedCopy([".claude/skills/verify/SKILL.md", (t) => `${t}\nFollow \`${GONE_SKILL}SKILL.md\`.\n`]);
  red("resolved", at, `.claude/skills/verify/SKILL.md names ${GONE_SKILL}, which the repository removed`);
});

test("replay: a policy that calls a person for a rewritten test", () => {
  const f = join(scratch, "policy.yaml");
  writeFileSync(f, replaceOnce(readFileSync(join(dir, "governance/autonomy.yaml"), "utf8"), "test_deletions_raise_to: low", "test_deletions_raise_to: medium"));
  red("replay", dir, "this pull request: 24 high and 1 medium (25 call a person), not 24 and 0 (24)", "--policy-head", f);
});

test("tiers: a tool that reads a low path as medium", () => {
  const f = join(scratch, "autonomy.py");
  writeFileSync(f, replaceOnce(readFileSync(join(dir, "tools/autonomy.py"), "utf8"), 'tier, reason = "low", REASON_LOW', 'tier, reason = "medium", REASON_LOW'));
  red("tiers", dir, "the docs (docs/van-hanh/README.md) is medium, not low", "--tool", f);
});

test("gate-still: migrations taken out of the T3 paths", () => {
  const at = committedCopy(["_acceptance/config.yaml", (t) => replaceOnce(t, '    - "db/**"', '    - "db/nothing/**"')]);
  red("gate-still", at, `a change to db/migrations/9999_example.sql passes the gate of the kit ${kitRoot(dir).tag} without a dossier`);
});

test("change-set: the pull request touches the CI that runs the gate", () => {
  red("change-set", dir, "the pull request changes .github/workflows/ci.yml, which it must not touch", "--files", [...prFiles(), ".github/workflows/ci.yml"].join(","));
});

test("change-set: AGENTS.md changes beyond the heading", () => {
  const at = committedCopy(["AGENTS.md", (t) => `${t}\nOne more rule.\n`]);
  red("change-set", at, "AGENTS.md adds");
});

test("change-set: a commit that breaks the base's rule", () => {
  const f = join(scratch, "messages.json");
  writeFileSync(f, JSON.stringify(["Upgrade repo-setup\n"]));
  red("change-set", dir, 'the commit "Upgrade repo-setup" does not pass the base\'s rule', "--messages", f);
});

test("change-set: no wiki log entry names the pull request", () => {
  red("change-set", dir, `naming ${WIKI_LOG_MENTION}, not exactly one that does`, "--files", prFiles().filter((f) => !f.startsWith(WIKI_LOG_DIR)).join(","));
});

test("live-gate: the workflow did not hold a change it should", () => {
  red("live-gate", dir, "the workflow put the pull request at tier high, not low", "--tier", "low");
});

test("live-gate: a commit GitHub never ran", () => {
  red("live-gate", dir, "there is no run of \"Autonomy gate\" on 00000000", "--sha", "0".repeat(40));
});

test("resolved: the standing permission stops forbidding governance/", () => {
  const at = committedCopy(["AGENTS.md", (t) => replaceOnce(t, "- merge a change to `.github/workflows/`, or edit `governance/`;\n", "- merge a change to `.github/workflows/`;\n")]);
  red("resolved", at, "AGENTS.md no longer says");
});
