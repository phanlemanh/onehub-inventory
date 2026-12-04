// E6 (AC-6): every probe of this record is green on the tree under grading and red, with its pinned message, on a
// broken copy of it (temporary folder: architecture/ or wiki/ copied for real and broken there, the rest linked back).
// Every probe names the tree it measured.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import { copyTree } from "./lib.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TREE = execFileSync("git", ["-C", HERE, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const MODULES = join("architecture", "modules.yaml");

function run(probe, ...args) {
  const runner = probe.endsWith(".sh") ? "bash" : process.execPath;
  const r = spawnSync(runner, [join(HERE, probe), ...args], { encoding: "utf8", timeout: 600_000 });
  return { code: r.status, out: r.stdout + r.stderr };
}

/** A copy whose tools/wiki_lint.py has exact texts replaced, each [from, to]. tests/ is a real copy too, because the
 * vitest file finds wiki_lint.py from its own place; so is wiki/, because that file copies wiki/ and writes into the
 * copy, and a link would carry those writes back to the tree under grading. */
function brokenLint(...pairs) {
  const dir = copyTree(["tools", "tests", "wiki"]);
  const file = join(dir, "tools", "wiki_lint.py");
  let text = readFileSync(file, "utf8");
  for (const [from, to] of pairs) {
    assert.ok(text.includes(from), `wiki_lint.py no longer holds ${from}`);
    text = text.replace(from, to);
  }
  writeFileSync(file, text);
  return dir;
}

function rootOf(name, out) {
  const line = out.split("\n").find((l) => l.startsWith(`${name}: root `));
  if (!line) throw new Error(`${name}: no root line in output`);
  return line.slice(`${name}: root `.length);
}

/** A copy whose architecture/modules.yaml has exact texts replaced, each [from, to]. */
function brokenModules(...pairs) {
  const dir = copyTree(["architecture"]);
  let text = readFileSync(join(dir, MODULES), "utf8");
  for (const [from, to] of pairs) {
    assert.ok(text.includes(from), `modules.yaml no longer holds ${from}`);
    text = text.replace(from, to);
  }
  writeFileSync(join(dir, MODULES), text);
  return dir;
}

function lines(n) {
  const body = ["---", "type: index", "title: Wiki", "---", "", "# Wiki", ""];
  while (body.length < n) body.push(`- line ${body.length}`);
  return body.join("\n") + "\n";
}

/** A copy whose wiki/index.md is an index kept by hand, 110 lines long; inGit: the copy is a git repository and the
 * index is in its git index, the way a repository that still keeps a one-file index has it. */
function handIndex(inGit) {
  const dir = copyTree(["wiki"]);
  writeFileSync(join(dir, "wiki", "index.md"), lines(110));
  if (inGit) {
    execFileSync("git", ["init", "-q", dir]);
    execFileSync("git", ["-C", dir, "add", "-f", "wiki/index.md"]);
  }
  return dir;
}

/** A copy whose hand-written head of the drawn index, wiki/index.head.md, is 90 lines long. */
function longHead() {
  const dir = copyTree(["wiki"]);
  writeFileSync(join(dir, "wiki", "index.head.md"), lines(90));
  return dir;
}

/** A copy where identity's members.ts no longer reads the members table. */
function membersElsewhere() {
  const dir = copyTree(["src"]);
  writeFileSync(join(dir, "src", "modules", "identity", "members.ts"), "export {};\n");
  return dir;
}

const IDENTITY = "owns: [Company, Member]";
const CONFIG = "owns: [CompanyLabel";
const BROKEN = [
  {
    probe: "warnings-zero.mjs",
    name: "warnings-zero",
    make: () => brokenModules([IDENTITY, "owns: [Company]"]),
    pinned: "boundaries.py warning architecture/modules.yaml: entity 'Member' has no owning module",
  },
  {
    probe: "warnings-zero.mjs",
    name: "warnings-zero",
    make: () => handIndex(false),
    pinned: "wiki_lint.py warning wiki/index.md: 110 lines; keep the entry page short (< 80)",
  },
  {
    probe: "warnings-zero.mjs",
    name: "warnings-zero",
    make: () => handIndex(true),
    pinned: "wiki_lint.py warning wiki/index.md: 110 lines; keep the entry page short (< 80)",
  },
  {
    probe: "warnings-zero.mjs",
    name: "warnings-zero",
    make: longHead,
    pinned: "wiki_lint.py warning wiki/index.head.md: 90 lines; keep the entry page short (< 80)",
  },
  {
    probe: "owner-of-member.mjs",
    name: "owner-of-member",
    make: membersElsewhere,
    pinned: "owner-of-member: src/modules/identity/members.ts does not read company_members",
  },
  {
    probe: "owner-of-member.mjs",
    name: "owner-of-member",
    make: () => brokenModules([IDENTITY, "owns: [Company]"]),
    pinned: "owner-of-member: entities with no owner: Member",
  },
  {
    probe: "owner-of-member.mjs",
    name: "owner-of-member",
    make: () => brokenModules([IDENTITY, "owns: [Company]"], [CONFIG, "owns: [Member, CompanyLabel"]),
    pinned: "owner-of-member: Member owned by company-config, expected identity",
  },
  {
    probe: "e2.sh",
    name: "e2",
    make: () => brokenLint(["ENTRY_PAGE_MAX_LINES = 80", "ENTRY_PAGE_MAX_LINES = 100"]),
    pinned: "FAIL  tests/wiki-lint-index-length.test.ts > wiki_lint · length of the entry page > break: the hand-written head of a drawn index, 90 lines, is warned",
  },
  {
    probe: "e2.sh",
    name: "e2",
    make: () =>
      brokenLint(["    if not drawn_index:\n        check_length(root, rep, index)", "    check_length(root, rep, index)"]),
    pinned: "FAIL  tests/wiki-lint-index-length.test.ts > wiki_lint · length of the entry page > a drawn index is not held to the length: it lists every page",
  },
];

for (const probe of ["warnings-zero.mjs", "owner-of-member.mjs", "e2.sh"]) {
  const name = probe.replace(/\.(mjs|sh)$/, "");
  test(`${probe}: sound is green on this tree`, () => {
    const r = run(probe);
    assert.equal(r.code, 0, r.out);
    assert.equal(rootOf(name, r.out), TREE);
  });
}

for (const c of BROKEN) {
  test(`${c.probe}: red with the pinned message on a copy (${c.pinned.slice(0, 50)})`, (t) => {
    const dir = c.make();
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const r = run(c.probe, "--root", dir);
    assert.equal(r.code, 1, r.out);
    assert.ok(r.out.includes(c.pinned), r.out);
    assert.equal(rootOf(c.name, r.out), dir);
  });
}

test("a root line from another tree is caught", () => {
  assert.notEqual(rootOf("warnings-zero", "warnings-zero: root /tmp/elsewhere\n"), TREE);
  assert.throws(() => rootOf("warnings-zero", "warnings-zero: 0 errors\n"), /no root line/);
});
