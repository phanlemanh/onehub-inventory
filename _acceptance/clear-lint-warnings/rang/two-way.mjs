// E6 (AC-6): every probe of this record turns green on the sound tree and red, with its pinned message, on its broken
// side; every probe names the tree it measured, and that tree is the one under grading (git, from this folder).
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const TREE = execFileSync("git", ["-C", HERE, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();

function run(probe, ...args) {
  const r = spawnSync(process.execPath, [join(HERE, probe), ...args], { encoding: "utf8", timeout: 600_000 });
  return { code: r.status, out: r.stdout + r.stderr };
}

function rootOf(name, out) {
  const line = out.split("\n").find((l) => l.startsWith(`${name}: root `));
  if (!line) throw new Error(`${name}: no root line in output`);
  return line.slice(`${name}: root `.length);
}

const CASES = [
  { probe: "lint-zero.mjs", name: "lint-zero", sound: [], broken: ["--plant"], pinned: "lint-zero: problems: src/app/__plant.tsx:1 @typescript-eslint/no-unused-vars" },
  { probe: "scope-matrix.mjs", name: "scope-matrix", sound: [], broken: ["--break=probe"], pinned: "scope-matrix: rules differ at _acceptance/x/rang/y.mjs [] got [@typescript-eslint/no-unused-vars]" },
  { probe: "scope-matrix.mjs", name: "scope-matrix", sound: [], broken: ["--break=app"], pinned: "scope-matrix: rules differ at src/app/x.tsx [@typescript-eslint/no-unused-vars] got []" },
  { probe: "scope-matrix.mjs", name: "scope-matrix", sound: [], broken: ["--break=expr-wide"], pinned: "scope-matrix: rules differ at _acceptance/x/contract-check.mjs [@typescript-eslint/no-unused-expressions] got []" },
  { probe: "scope-matrix.mjs", name: "scope-matrix", sound: [], broken: ["--break=anon-wide"], pinned: "scope-matrix: rules differ at _acceptance/x/tool.ts [import/no-anonymous-default-export] got []" },
  { probe: "scope-matrix.mjs", name: "scope-matrix", sound: [], broken: ["--break=rang-anywhere"], pinned: "scope-matrix: rules differ at src/app/rang/y.mjs [@typescript-eslint/no-unused-vars] got []" },
];

for (const c of CASES) {
  test(`${c.probe} ${c.broken.join(" ")}: sound is green on this tree`, () => {
    const r = run(c.probe, ...c.sound);
    assert.equal(r.code, 0, r.out);
    assert.equal(rootOf(c.name, r.out), TREE);
  });
  test(`${c.probe} ${c.broken.join(" ")}: broken is red with the pinned message`, () => {
    const r = run(c.probe, ...c.broken);
    assert.equal(r.code, 1, r.out);
    assert.ok(r.out.includes(c.pinned), r.out);
    assert.equal(rootOf(c.name, r.out), TREE);
  });
}

// E4's broken side: a temporary worktree at HEAD where a probe of a closed round really changes, committed or not.
const OTHER = "_acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs";
for (const kind of ["committed", "uncommitted"]) {
  test(`probes-untouched: a ${kind} change to another record is red with the pinned message`, (t) => {
    const wt = realpathSync(mkdtempSync(join(tmpdir(), "probes-untouched-")));
    execFileSync("git", ["-C", TREE, "worktree", "add", "--detach", wt, "HEAD"], { stdio: "ignore" });
    t.after(() => execFileSync("git", ["-C", TREE, "worktree", "remove", "--force", wt], { stdio: "ignore" }));
    appendFileSync(join(wt, OTHER), "// changed\n");
    if (kind === "committed") {
      execFileSync("git", ["-C", wt, "-c", "user.name=probe", "-c", "user.email=probe@example.invalid", "commit", "-qam", "probe"], { stdio: "ignore" });
    }
    const r = run("probes-untouched.mjs", "--root", wt);
    assert.equal(r.code, 1, r.out);
    assert.ok(r.out.includes(`probes-untouched: files of other records changed: ${OTHER}`), r.out);
    assert.equal(rootOf("probes-untouched", r.out), wt);
  });
}

test("probes-untouched: sound is green on this tree", () => {
  const r = run("probes-untouched.mjs");
  assert.equal(r.code, 0, r.out);
  assert.equal(rootOf("probes-untouched", r.out), TREE);
});

test("a root line from another tree is caught", () => {
  assert.notEqual(rootOf("lint-zero", "lint-zero: root /tmp/elsewhere\n"), TREE);
  assert.throws(() => rootOf("lint-zero", "lint-zero: 0 errors\n"), /no root line/);
});
