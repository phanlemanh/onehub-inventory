// khong-doi.sh, tried on a small repository made for each case: green where only main changed an older test, red with the same
// sentence in each of the three ways a row can change one.
// Run: node --test _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/khong-doi-thu.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "khong-doi.sh");
const SENTENCE = "an older test was changed by this row";
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

// Nothing of the machine's own settings or of the repository this runs in reaches the small one.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
Object.assign(env, { GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" });
const WHO = ["-c", "user.name=row", "-c", "user.email=row@localhost", "-c", "core.hooksPath=/dev/null"];

/** A base with two older tests; main has gone on and changed line 1 of the first one; the row has work of its own. */
function world() {
  const dir = mkdtempSync(join(tmpdir(), "khong-doi-"));
  made.push(dir);
  const git = (...args) => execFileSync("git", [...WHO, ...args], { cwd: dir, env, encoding: "utf8" }).trim();
  const put = (file, text) => writeFileSync(join(dir, file), text);
  const save = (words) => {
    git("add", "-A");
    git("commit", "-q", "-m", words);
  };
  git("init", "-q", "-b", "main");
  put("old-1.test.ts", "one\ntwo\nthree\nfour\nfive\n");
  put("old-2.test.ts", "kept\n");
  put("list.txt", "old-1.test.ts\nold-2.test.ts\n");
  save("base");
  const base = git("rev-parse", "HEAD");
  git("switch", "-q", "-c", "row");
  put("own.test.ts", "the row's own\n");
  save("row: its own test");
  git("switch", "-q", "main");
  put("old-1.test.ts", "ONE\ntwo\nthree\nfour\nfive\n");
  save("main: an older test");
  git("switch", "-q", "row");
  const ask = (from = base, list = "list.txt") => {
    const r = spawnSync("bash", [SCRIPT, from, list], { cwd: dir, env, encoding: "utf8" });
    return { code: r.status, said: r.stderr, out: r.stdout };
  };
  return { git, put, save, ask };
}

test("green: main changed an older test and the row only merged it", () => {
  const w = world();
  w.git("merge", "-q", "--no-edit", "main");
  const r = w.ask();
  assert.equal(r.code, 0, r.said);
  assert.match(r.out, /no older test was changed by this row: 2 files/);
});

test("red: an older test changed and not saved yet", () => {
  const w = world();
  w.put("old-2.test.ts", "weaker\n");
  const r = w.ask();
  assert.equal(r.code, 1);
  assert.ok(r.said.includes(`${SENTENCE}, in the working tree: old-2.test.ts`), r.said);
});

test("red: an older test changed in the row's own history, even when a later one puts it back", () => {
  const w = world();
  w.put("old-2.test.ts", "weaker\n");
  w.save("row: a weaker test");
  const r = w.ask();
  assert.equal(r.code, 1);
  assert.ok(r.said.includes(`${SENTENCE}, in its own history: `) && r.said.includes("a weaker test"), r.said);
  w.put("old-2.test.ts", "kept\n");
  w.save("row: put back");
  assert.equal(w.ask().code, 1);
});

test("red: an older test changed while a merge was settled", () => {
  const w = world();
  w.git("merge", "-q", "--no-commit", "--no-ff", "main");
  w.put("old-1.test.ts", "ONE\ntwo\nthree\nfour\nweaker\n");
  w.save("merge main");
  const r = w.ask();
  assert.equal(r.code, 1);
  assert.ok(r.said.includes(`${SENTENCE}, while a merge was settled: `) && r.said.includes("+weaker"), r.said);
});

test("not measured, never green: an empty list, and a base this tree does not stand on", () => {
  const w = world();
  w.put("none.txt", "");
  assert.equal(w.ask(undefined, "none.txt").code, 2);
  assert.equal(w.ask(w.git("rev-parse", "main")).code, 2);
});
