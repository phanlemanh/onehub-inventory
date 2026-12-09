// AC-6 of auto-merge-without-prompt: every measure of this record is green on the tree as it is and
// red, naming what broke, on a copy broken in exactly one way. The permission measure is the
// repository's own test file, run unchanged against a copy of .claude/settings.json in a folder of
// its own; the AGENTS.md measure is agents.mjs, handed an old or broken copy.
// Copies live in .acceptance-runs/auto-merge-without-prompt/two-way/ (gitignored), never in the record.
// Usage: node --test _acceptance/auto-merge-without-prompt/rang/two-way.mjs

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const RUNS = join(ROOT, ".acceptance-runs/auto-merge-without-prompt/two-way");
// The last commit before PR #195: AGENTS.md there still has the two old sentences.
const BEFORE_PR = "52dd741a";
// The count the executor quyen_kho of _acceptance/config.yaml requires.
const COUNT = /Tests +47 passed \(47\)/;

function run(cmd, args) {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

const settings = () => JSON.parse(readFileSync(join(ROOT, ".claude/settings.json"), "utf8"));
const testSource = () => readFileSync(join(ROOT, "tests/permissions.test.ts"), "utf8");

/** Runs the real permission test against a copy of the settings, changed by `change`. */
function permissionRun(name, change = () => {}, editTest = (source) => source) {
  const dir = join(RUNS, name);
  mkdirSync(join(dir, "tests"), { recursive: true });
  mkdirSync(join(dir, ".claude"), { recursive: true });
  const copy = settings();
  change(copy.permissions);
  writeFileSync(join(dir, ".claude/settings.json"), JSON.stringify(copy, null, 2));
  writeFileSync(join(dir, "tests/permissions.test.ts"), editTest(testSource()));
  writeFileSync(
    join(dir, "vitest.config.mjs"),
    'export default { test: { include: ["tests/permissions.test.ts"] } };\n',
  );
  return run("npx", ["vitest", "run", "--root", dir, "--reporter=verbose"]);
}

/** The executor quyen_kho's own verdict on a run: exit 0 and exactly 47 passed. */
const quyenKhoGreen = (r) => r.code === 0 && COUNT.test(r.out);

function drop(rules, text) {
  const i = rules.findIndex((rule) => rule.includes(text));
  assert.ok(i >= 0, `no rule containing ${text}`);
  rules.splice(i, 1);
}

function redNaming(r, ...names) {
  assert.equal(quyenKhoGreen(r), false, "a broken copy stayed green");
  assert.notEqual(r.code, 0, "the test file exited 0 on a broken copy");
  // A FAIL line, not just the name: the verbose reporter prints passing cases by name too.
  const failed = r.out.split("\n").filter((line) => /^\s*FAIL\s/.test(line));
  for (const n of names)
    assert.ok(
      failed.some((line) => line.includes(`> ${n}`)),
      `the red run has no FAIL line naming: ${n}`,
    );
}

test("G0 a sound copy is green with exactly 47 passed", () => {
  const r = permissionRun("g0-sound");
  assert.ok(quyenKhoGreen(r), r.out.slice(-800));
});

test("R1 re-adding the prompt on --auto turns the test red", () => {
  const r = permissionRun("r1-ask-auto", (p) => p.ask.unshift("Bash(gh pr merge *--auto*)"));
  redNaming(r, "auto-merge by policy is not asked or denied: gh pr merge 6 --auto --merge");
});

test("R2 denying --auto turns the test red", () => {
  const r = permissionRun("r2-deny-auto", (p) => p.deny.push("Bash(gh pr merge *--auto*)"));
  redNaming(r, "auto-merge by policy is not asked or denied", "keeps the deny list line for line");
});

for (const flag of ["--squash", "--rebase", "--admin"]) {
  test(`R3 removing the prompt on ${flag} turns the test red`, () => {
    const r = permissionRun(`r3-drop${flag}`, (p) => drop(p.ask, flag));
    redNaming(r, `off-policy merge asks: gh pr merge ${flag} 6`);
    if (flag !== "--admin") redNaming(r, "auto-merge with an off-policy method still asks");
  });
}

for (const name of ["gh pr review", "gh release create"]) {
  test(`R4 removing the kept prompt on ${name} turns the test red`, () => {
    const r = permissionRun(`r4-drop-${name.replace(/ /g, "-")}`, (p) => drop(p.ask, name));
    redNaming(r, `kept rule still asks: ${name}`);
  });
}

test("R5 adding an allow line turns the test red", () => {
  const r = permissionRun("r5-allow-add", (p) => p.allow.push("Bash(gh pr merge:*)"));
  redNaming(r, "keeps the allow list line for line");
});

test("R6 editing a deny line in place turns the test red", () => {
  const r = permissionRun("r6-deny-edit", (p) => {
    p.deny[p.deny.indexOf("Edit(./governance/**)")] = "Edit(./governance/*.md)";
  });
  redNaming(r, "keeps the deny list line for line");
});

test("C1 a test file with one case skipped fails the 47 count of quyen_kho", () => {
  const r = permissionRun("c1-skip-one", undefined, (source) => {
    const from = 'it("auto-merge with an off-policy method still asks"';
    assert.equal(source.split(from).length, 2, "the case to skip is not there once");
    return source.replace(from, 'it.skip("auto-merge with an off-policy method still asks"');
  });
  assert.equal(r.code, 0, "skipping a case should not fail the file itself");
  assert.equal(quyenKhoGreen(r), false, "quyen_kho accepted 46 passed");
});

/** Runs lists.mjs on a copy of the settings, changed by `change`. */
function listsRun(name, change) {
  mkdirSync(RUNS, { recursive: true });
  const file = join(RUNS, `${name}.json`);
  const copy = settings();
  change(copy.permissions);
  writeFileSync(file, JSON.stringify(copy, null, 2));
  return run("node", [join(HERE, "lists.mjs"), "--settings", file]);
}

test("L0 the three-list measure is green on the tree", () => {
  const r = run("node", [join(HERE, "lists.mjs")]);
  assert.equal(r.code, 0, r.out);
});

test("L1 removing a second ask line is red, naming the line", () => {
  const r = listsRun("l1-ask-drop-admin", (p) => drop(p.ask, "--admin"));
  assert.equal(r.code, 1);
  assert.ok(r.out.includes("lists: ask list is not the old list minus"), r.out);
  assert.ok(r.out.includes("missing Bash(gh pr merge *--admin*)"), r.out);
});

test("L2 editing a deny line in place is red", () => {
  const r = listsRun("l2-deny-edit", (p) => {
    p.deny[p.deny.indexOf("Bash(rm -rf:*)")] = "Bash(rm -rf /tmp:*)";
  });
  assert.equal(r.code, 1);
  assert.ok(r.out.includes("lists: deny list changed"), r.out);
});

test("L3 putting the --auto prompt back is red, naming it as added", () => {
  const r = listsRun("l3-ask-auto-back", (p) => p.ask.unshift("Bash(gh pr merge *--auto*)"));
  assert.equal(r.code, 1);
  assert.ok(r.out.includes("added Bash(gh pr merge *--auto*)"), r.out);
});

const agents = (...extra) => run("node", [join(HERE, "agents.mjs"), ...extra]);

test("A0 the AGENTS.md measure is green on the tree", () => {
  const r = agents();
  assert.equal(r.code, 0, r.out);
});

test("A1 AGENTS.md from before PR #195 is red, naming both sentences", () => {
  mkdirSync(RUNS, { recursive: true });
  const file = join(RUNS, "a1-agents-before.md");
  writeFileSync(file, run("git", ["show", `${BEFORE_PR}:AGENTS.md`]).out);
  const r = agents("--agents", file);
  assert.equal(r.code, 1);
  for (const n of ["workflow line missing", "old workflow line present", "closing line missing"])
    assert.ok(r.out.includes(`agents: ${n}`), `not named: ${n}\n${r.out}`);
});

test("A2 merge_method squash is red: the auto-merge AGENTS.md asks for would prompt", () => {
  mkdirSync(RUNS, { recursive: true });
  const file = join(RUNS, "a2-autonomy-squash.yaml");
  const yaml = readFileSync(join(ROOT, "governance/autonomy.yaml"), "utf8");
  assert.match(yaml, /^merge_method: merge$/m);
  writeFileSync(file, yaml.replace(/^merge_method: merge$/m, "merge_method: squash"));
  const r = agents("--autonomy", file);
  assert.equal(r.code, 1);
  assert.ok(r.out.includes("agents: merge_method squash: auto-merge by policy would ask"), r.out);
});
