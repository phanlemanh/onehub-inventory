// AC-7 (E8): every measure of this dossier is green on the tree and red, with its pinned words, on a git copy of HEAD
// with one planted fault committed on top. node_modules is linked from the repository.
// Usage: node --test _acceptance/skills-guard-inline-code/rang/two-way.mjs

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { GUARD, INLINE_READS, INLINE_WRITES } from "./matrix.mjs";
import { HERE, git, root, run } from "./lib.mjs";

const REPO = root([]);
const measure = (name, ...args) => run("node", [join(HERE, name), ...args], { cwd: REPO });

/** A clone of HEAD (with origin/main) with `plant(dir)` committed on top; `done()` removes it. */
function brokenCopy(plant) {
  const dir = join(mkdtempSync(join(tmpdir(), "sgi-tw-")), "c");
  git(REPO, "clone", "-q", "--no-hardlinks", REPO, dir);
  git(dir, "checkout", "-q", git(REPO, "rev-parse", "HEAD").trim());
  git(dir, "fetch", "-q", REPO, "refs/remotes/origin/main:refs/remotes/origin/main");
  symlinkSync(join(REPO, "node_modules"), join(dir, "node_modules"));
  plant(dir);
  git(dir, "add", "-A", "--", ".", ":!node_modules");
  git(dir, "-c", "user.name=two-way", "-c", "user.email=two-way@example.invalid", "commit", "-q", "--no-verify", "-m", "test: planted fault");
  return { dir, done: () => rmSync(dirname(dir), { recursive: true, force: true }) };
}

/** Replace `from` with `to` in the copy's guard; the plant must change exactly one place. */
function editGuard(d, from, to) {
  const text = readFileSync(join(d, GUARD), "utf8");
  assert.equal(text.split(from).length - 1, 1, `${GUARD} does not hold exactly one ${JSON.stringify(from)}`);
  writeFileSync(join(d, GUARD), text.replace(from, to));
}

function red(r, words) {
  assert.notEqual(r.code, 0, `expected red, got green: ${r.out}`);
  assert.ok(r.out.includes(words), `expected "${words}" in: ${r.out}${r.err}`);
}

test("green: inline-shapes (writes, reads), unit-cases and change-set pass on the tree", () => {
  for (const args of [["inline-shapes.mjs", "--part", "writes"], ["inline-shapes.mjs", "--part", "reads"], ["unit-cases.mjs"], ["change-set.mjs"]]) {
    const r = measure(...args);
    assert.equal(r.code, 0, `${args.join(" ")}: ${r.out}${r.err}`);
  }
});

test("inline-shapes --part writes and unit-cases are red when the guard reads the whole line only", () => {
  const c = brokenCopy((d) => editGuard(d, "[line, ...codeSpans(line)]", "[line]"));
  try {
    const sed = INLINE_WRITES.findIndex((w) => w.name === "sed -i");
    red(
      run("node", [join(HERE, "inline-shapes.mjs"), "--part", "writes", "--root", c.dir]),
      `the check does not report ".claude/skills/inline-${String(sed + 1).padStart(2, "0")}/SKILL.md:1: writes under governance/ (sed -i)"`,
    );
    red(run("node", [join(HERE, "unit-cases.mjs"), "--root", c.dir]), `has a failed case: reports sed -i inside inline code: ${INLINE_WRITES[sed].line}`);
  } finally {
    c.done();
  }
});

test("inline-shapes --part reads is red when the guard reports a code span that names governance/", () => {
  const c = brokenCopy((d) => editGuard(d, "const SHAPES: { name: string; re: RegExp }[] = [", 'const SHAPES: { name: string; re: RegExp }[] = [\n  { name: "named", re: /^governance\\// },'));
  try {
    red(run("node", [join(HERE, "inline-shapes.mjs"), "--part", "reads", "--root", c.dir]), "the check fails on the inline read-only tree");
  } finally {
    c.done();
  }
});

test("unit-cases is red when an inline case leaves the guard test", () => {
  const c = brokenCopy((d) => {
    const text = readFileSync(join(d, GUARD), "utf8");
    const kept = text.split("\n").filter((l) => !l.includes(JSON.stringify(INLINE_READS[0])));
    assert.equal(kept.length, text.split("\n").length - 1, `${GUARD} has no single line holding ${INLINE_READS[0]}`);
    writeFileSync(join(d, GUARD), kept.join("\n"));
  });
  try {
    red(run("node", [join(HERE, "unit-cases.mjs"), "--root", c.dir]), `has no passing case for the inline read: ${INLINE_READS[0]}`);
  } finally {
    c.done();
  }
});

test("change-set is red on a commit that changes governance/", () => {
  const c = brokenCopy((d) => writeFileSync(join(d, "governance/autonomy.yaml"), readFileSync(join(d, "governance/autonomy.yaml"), "utf8") + "# planted\n"));
  try {
    red(run("node", [join(HERE, "change-set.mjs"), "--root", c.dir]), "changes governance/autonomy.yaml, which this round leaves");
  } finally {
    c.done();
  }
});
