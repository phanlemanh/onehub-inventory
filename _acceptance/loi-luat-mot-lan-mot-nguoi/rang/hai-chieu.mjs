// AC-4: each probe of do.mjs is green on the tree under grading and red, with its pinned message, on a copy broken in
// one place. Copies live in the system's temporary folder and are removed at the end.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { CALLS, SENTENCE } from "./do.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME = join(HERE, "..", "..", "..");
const RULES = "PRODUCT-INVARIANTS.md";
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function tmp() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "loi-luat-")));
  made.push(dir);
  return dir;
}
function run(...args) {
  const r = spawnSync(process.execPath, [join(HERE, "do.mjs"), ...args], { encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
}
function green(...args) {
  const { code, out } = run(...args);
  assert.equal(code, 0, out);
  return out;
}
function red(message, ...args) {
  const { code, out } = run(...args);
  assert.equal(code, 1, out);
  assert.ok(out.includes(message), `expected «${message}» in:\n${out}`);
}
/** A folder with `file` of the tree, `from` replaced by `to`; the replacement must find its text. */
function broken(file, from, to) {
  const text = readFileSync(join(HOME, file), "utf8");
  assert.ok(text.includes(from), `nothing to break: ${from}`);
  const dir = tmp();
  const name = file.split("/").at(-1);
  writeFileSync(join(dir, name), text.replace(from, () => to));
  return dir;
}
const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" });

test("luat", () => {
  green("luat");
  const no = "is not the approved file";
  red(no, "luat", "--root", broken(RULES, ` ${SENTENCE}`, ""));
  red(no, "luat", "--root", broken(RULES, CALLS, ""));
  red(no, "luat", "--root", broken(RULES, "## SP-4", "## SP-5"));
  const other = SENTENCE.replace("đúng một người", "vài người");
  const ledger = "_acceptance/loi-luat-mot-lan-mot-nguoi/decisions.jsonl";
  const copy = (from, to) => join(broken(ledger, from, to), "decisions.jsonl");
  red("the sentence differs", "luat", "--ledger", copy(`«${SENTENCE}»`, `«${other}»`));
  red("the calls differ", "luat", "--ledger", copy("|forwardMessage)", ")"));
});

test("dau-hieu", () => {
  green("dau-hieu");
  for (const name of ["sendMessage", "sendFriendRequest", "forwardMessage"])
    red("misses a call that sends", "dau-hieu", "--root", broken(RULES, CALLS, CALLS.replace(name, "none")));
  red("flags clean code", "dau-hieu", "--root", broken(RULES, CALLS, CALLS + String.raw`|sendMessage\(`));
  // A copy of main with one planted line: the count of lines flagged is a real reading, not a constant.
  const dir = tmp();
  mkdirSync(join(dir, "src"));
  for (let i = 0; i < 500; i++) writeFileSync(join(dir, "src", `${i}.ts`), "export {};\n");
  green("dau-hieu", "--main", dir);
  writeFileSync(join(dir, "src", "7.ts"), "\nawait api.sendMessage(text, id);\n");
  red("flags 1 lines of main: src/7.ts:2", "dau-hieu", "--main", dir);
});

test("commit", () => {
  const sha = green("commit").match(/commit ([0-9a-f]{8}) changes only/)[1];
  // The same change again, on a clone that stands just before it: once with a second file, once without the words.
  const before = () => {
    const dir = tmp();
    execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", HOME, dir]);
    git(dir, "checkout", "-q", `${sha}^`);
    return dir;
  };
  for (const [message, second, text] of [
    ["also changes README.md", true, git(HOME, "show", "-s", "--format=%B", sha)],
    ["does not quote", false, "docs: change the rule"],
  ]) {
    const dir = before();
    writeFileSync(join(dir, RULES), git(HOME, "show", `${sha}:${RULES}`));
    if (second) writeFileSync(join(dir, "README.md"), "x\n");
    git(dir, "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qam", text);
    red(message, "commit", "--root", dir);
  }
  red("no commit brings the approved", "commit", "--root", before());
});
