// AC-6: each measure is green on the tree as it is, and red with its own message on a copy broken in
// exactly one of the ways it watches for. Copies are detached worktrees of HEAD with the break
// committed there, or the diff and the messages handed over with --files and --messages.
// Usage: node --test two-way.mjs

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

import { HERE, git, root, run, worktree } from "./lib.mjs";

const dir = root([]);
const copies = [];
const scratch = mkdtempSync(join(tmpdir(), "rs0110-2w-"));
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

for (const name of ["apply-again", "kept", "wiki-lint", "change-set", "tier-same"]) {
  test(`${name} is green on the tree`, () => {
    const r = measure(name);
    assert.equal(r.code, 0, r.out);
    assert.ok(r.out.startsWith(`${name}: `), r.out);
  });
}

test("apply-again: a taken file that is not what the tag writes", () => {
  const at = committedCopy(["tools/outside.py", (t) => `${t}# one more line\n`]);
  red("apply-again", at, "writes a tools/outside.py that is not HEAD's");
});

test("kept: AGENTS.md taken from the upgrade, or edited", () => {
  const at = committedCopy(["AGENTS.md", (t) => `${t}\nOne more rule.\n`]);
  red("kept", at, "AGENTS.md is not the base's (the owner's rules)");
});

test("kept: the settings lose the deny line on governance/", () => {
  const at = committedCopy([".claude/settings.json", (t) => replaceOnce(t, '      "Edit(./governance/**)",\n', "")]);
  red("kept", at, '.claude/settings.json of HEAD lacks "Edit(./governance/**)"');
});

test("kept: governance/outside.toml committed", () => {
  const at = committedCopy(["governance/outside.toml", () => "# recipes\n"]);
  red("kept", at, "HEAD has governance/outside.toml: governance/ is the owner's");
});

test("kept: something calls ontology_checks", () => {
  const at = committedCopy(["tools/autonomy_card.py", (t) => `${t}\nimport ontology_checks  # noqa\n`]);
  red("kept", at, "tools/ontology_checks.py is called by tools/autonomy_card.py");
});

test("wiki-lint: the repository's side dropped (no check of decision numbers)", () => {
  const at = committedCopy(["tools/wiki_lint.py", (t) => replaceOnce(t, "    check_decision_numbers(root, rep, page_types)\n", "")]);
  red("wiki-lint", at, "a second decision page numbered 0046 is not an error naming both pages");
});

test("wiki-lint: the 0.11.0 side unused (an ignored missing file is a broken link)", () => {
  const at = committedCopy(["tools/wiki_lint.py", (t) => replaceOnce(t, "if not dest.exists() and not_drawn(root, dest):", "if False:")]);
  red("wiki-lint", at, "a link to a missing file git ignores is not reported as not drawn yet");
});

test("change-set: the pull request touches CI", () => {
  const files = git(dir, "diff", "--name-only", "d6f095ec77e5292719417e26ef25ea2f303ab21e...HEAD").split("\n").filter(Boolean);
  red("change-set", dir, "the pull request changes .github/workflows/ci.yml, which it must not touch", "--files", [...files, ".github/workflows/ci.yml"].join(","));
});

test("change-set: the pull request lays governance/outside.toml", () => {
  const files = git(dir, "diff", "--name-only", "d6f095ec77e5292719417e26ef25ea2f303ab21e...HEAD").split("\n").filter(Boolean);
  red("change-set", dir, "the pull request changes governance/outside.toml, which it must not touch", "--files", [...files, "governance/outside.toml"].join(","));
});

test("change-set: a commit that breaks the base's rule", () => {
  const f = join(scratch, "messages.json");
  writeFileSync(f, JSON.stringify(["Upgrade repo-setup\n"]));
  red("change-set", dir, 'the commit "Upgrade repo-setup" does not pass the base\'s rule', "--messages", f);
});

test("kept: a skill tells agents to run ontology_checks", () => {
  const at = committedCopy([".claude/skills/review-change/SKILL.md", (t) => `${t}\nRun \`python3 tools/ontology_checks.py\` on the model.\n`]);
  red("kept", at, "tools/ontology_checks.py is called by .claude/skills/review-change/SKILL.md");
});

test("tier-same: a new tool that reads a low path as medium", () => {
  const f = join(scratch, "autonomy.py");
  writeFileSync(f, replaceOnce(readFileSync(join(dir, "tools/autonomy.py"), "utf8"), 'tier, reason = "low", REASON_LOW', 'tier, reason = "medium", REASON_LOW'));
  red("tier-same", dir, "the docs set: the base's tool says low, HEAD's says medium", "--tool", f);
});
