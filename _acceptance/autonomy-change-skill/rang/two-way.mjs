// AC-6 (E6): every measure is green on the tree and red, with its pinned words, on a copy with a planted fault.
// Copies are local clones of this repository with one commit on top; node_modules is linked from the repository.
// Usage: node --test _acceptance/autonomy-change-skill/rang/two-way.mjs

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

import { BASE, GUARD, MANIFEST, SKILL, SKILL_NAME } from "./matrix.mjs";
import { HERE, git, root, run, show } from "./lib.mjs";

const REPO = root([]);
const measure = (name, ...args) => run("node", [join(HERE, name), ...args], { cwd: REPO });

/** A clone of HEAD with `plant(dir)` committed on top; `done()` removes it. */
function brokenCopy(plant) {
  const dir = join(mkdtempSync(join(tmpdir(), "acs-tw-")), "c");
  git(REPO, "clone", "-q", "--no-hardlinks", REPO, dir);
  git(dir, "checkout", "-q", git(REPO, "rev-parse", "HEAD").trim());
  symlinkSync(join(REPO, "node_modules"), join(dir, "node_modules"));
  plant(dir);
  git(dir, "add", "-A", "--", ".", ":!node_modules");
  git(dir, "-c", "user.name=two-way", "-c", "user.email=two-way@example.invalid", "commit", "-q", "--no-verify", "-m", "test: planted fault");
  return { dir, done: () => rmSync(dirname(dir), { recursive: true, force: true }) };
}

function red(r, words) {
  assert.notEqual(r.code, 0, `expected red, got green: ${r.out}`);
  assert.ok(r.out.includes(words), `expected "${words}" in: ${r.out}${r.err}`);
}

function tmpFile(name, text) {
  const d = mkdtempSync(join(tmpdir(), "acs-tw-f-"));
  writeFileSync(join(d, name), text);
  return join(d, name);
}

test("green: skill-gone, guard-shapes, guard-real and change-set pass on the tree", () => {
  for (const m of ["skill-gone.mjs", "guard-shapes.mjs", "guard-real.mjs", "change-set.mjs"]) {
    const r = measure(m);
    assert.equal(r.code, 0, `${m}: ${r.out}${r.err}`);
  }
});

test("skill-gone is red when the skill is back", () => {
  const c = brokenCopy((d) => {
    mkdirSync(dirname(join(d, SKILL)), { recursive: true });
    writeFileSync(join(d, SKILL), show(REPO, BASE, SKILL));
  });
  try {
    red(run("node", [join(HERE, "skill-gone.mjs"), "--root", c.dir]), "HEAD still has");
  } finally {
    c.done();
  }
});

test("skill-gone is red when the manifest stops hashing the skill", () => {
  const c = brokenCopy((d) => {
    const m = JSON.parse(readFileSync(join(d, MANIFEST), "utf8"));
    delete m.files[SKILL];
    writeFileSync(join(d, MANIFEST), JSON.stringify(m, null, 2) + "\n");
  });
  try {
    const r = run("node", [join(HERE, "skill-gone.mjs"), "--root", c.dir]);
    red(r, "no longer hashes");
    // The positive control from the writer itself: apply.py, not the manifest reader, says the skill comes back.
    red(r, `would bring ${SKILL} back (created)`);
  } finally {
    c.done();
  }
});

test("skill-gone is red when a live file still names the skill", () => {
  const c = brokenCopy((d) => writeFileSync(join(d, "README.md"), readFileSync(join(d, "README.md"), "utf8") + `\nSee ${SKILL_NAME}.\n`));
  try {
    red(run("node", [join(HERE, "skill-gone.mjs"), "--root", c.dir]), `still names ${SKILL_NAME}: README.md`);
  } finally {
    c.done();
  }
});

test("guard-real is red when the guard no longer reads the skills", () => {
  const c = brokenCopy((d) => writeFileSync(join(d, GUARD), 'import { it } from "vitest";\nit("reads nothing", () => {});\n'));
  try {
    red(run("node", [join(HERE, "guard-real.mjs"), "--root", c.dir]), "the check passes on a copy of HEAD that has");
  } finally {
    c.done();
  }
});

test("guard-shapes is red when the guard drops one write shape", () => {
  const c = brokenCopy((d) => {
    const text = readFileSync(join(d, GUARD), "utf8");
    const kept = text.split("\n").filter((l) => !l.includes('name: "perl -pi"'));
    assert.equal(kept.length, text.split("\n").length - 1, `${GUARD} has no single line naming the perl -pi shape`);
    writeFileSync(join(d, GUARD), kept.join("\n"));
  });
  try {
    red(run("node", [join(HERE, "guard-shapes.mjs"), "--root", c.dir]), "writes under governance/ (perl -pi)");
  } finally {
    c.done();
  }
});

test("change-set is red on a governance/ change, a kept skill and a bad title", () => {
  const status = tmpFile("status", `M\tgovernance/autonomy.yaml\nA\t${GUARD}\n`);
  const okMsg = tmpFile("ok.json", JSON.stringify(["test: guard"]));
  red(measure("change-set.mjs", "--status", status, "--messages", okMsg), "changes governance/autonomy.yaml, which this round leaves");
  red(measure("change-set.mjs", "--status", status, "--messages", okMsg), `${SKILL} is not deleted`);
  const clean = tmpFile("clean", `D\t${SKILL}\nA\t${GUARD}\n`);
  const bad = tmpFile("bad.json", JSON.stringify(["Remove the skill"]));
  red(measure("change-set.mjs", "--status", clean, "--messages", bad), `the commit "Remove the skill" does not pass the base's rule`);
});
