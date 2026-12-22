// AC-5: each probe of do.mjs is green on the tree under grading and red, with its pinned message, on a copy broken in
// one place. Copies live in the system's temporary folder and are removed at the end.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { SCOPE, TWO, WHY } from "./do.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME = join(HERE, "..", "..", "..");
const LEDGER = join(HERE, "..", "decisions.jsonl");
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
function red(message, ...args) {
  const { code, out } = run(...args);
  assert.equal(code, 1, out);
  assert.ok(out.includes(message), `expected «${message}» in:\n${out}`);
}
/** A folder with one file of the tree, `from` replaced by `to`; the replacement must find its text. */
function broken(file, from, to, source = join(HOME, file)) {
  const text = readFileSync(source, "utf8");
  assert.ok(text.includes(from), `nothing to break: ${from}`);
  const dir = tmp();
  writeFileSync(join(dir, file), text.replace(from, () => to));
  return dir;
}
/** A copy of the ledger with the last occurrence of `from` replaced: earlier lines of the ledger hold older texts. */
function lastLine(from, to) {
  const text = readFileSync(LEDGER, "utf8");
  const at = text.lastIndexOf(from);
  assert.ok(at >= 0, `nothing to break: ${from}`);
  const file = join(tmp(), "decisions.jsonl");
  writeFileSync(file, text.slice(0, at) + to + text.slice(at + from.length));
  return file;
}
const git = (dir, ...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" });

test("luat", () => {
  const ok = run("luat");
  assert.equal(ok.code, 0, ok.out);
  const no = "is not the approved file";
  red(no, "luat", "--root", broken(RULES, WHY[1], WHY[0]));
  red(no, "luat", "--root", broken(RULES, SCOPE[1], SCOPE[0]));
  red(no, "luat", "--root", broken(RULES, "## SP-4", "## SP-5"));
  const ledger = lastLine("cùng nhắn và trả lời", "nhắn");
  red("the text differs from Hỏi-1", "luat", "--ledger", ledger);
  red("the owner's answer does not name", "luat", "--ledger", lastLine("trả lời dòng ", "trả lời dòng khác "));
});

test("agents", () => {
  const ok = run("agents");
  assert.equal(ok.code, 0, ok.out);
  const no = "the invariants are not the approved text";
  red(no, "agents", "--root", broken("AGENTS.md", TWO[1], TWO[0]));
  red(no, "agents", "--root", broken("AGENTS.md", "3. **Internal data never", "3. **Internal data rarely"));
});

test("commit", () => {
  const ok = run("commit");
  assert.equal(ok.code, 0, ok.out);
  const sha = ok.out.match(/commit ([0-9a-f]{8}) changes only/)[1];
  // The same change again, on a clone that stands just before it: once with a second file, once without the words.
  const cases = [
    ["also changes README.md", true, git(HOME, "show", "-s", "--format=%B", sha)],
    ["does not quote", false, "docs: change the rule"],
  ];
  for (const [message, second, text] of cases) {
    const dir = tmp();
    execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", HOME, dir]);
    git(dir, "checkout", "-q", `${sha}^`);
    writeFileSync(join(dir, RULES), git(HOME, "show", `${sha}:${RULES}`));
    if (second) writeFileSync(join(dir, "README.md"), "x\n");
    git(dir, "-c", "user.name=test", "-c", "user.email=test@example.invalid", "commit", "-qam", text);
    red(message, "commit", "--root", dir);
  }
  const before = tmp();
  execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", HOME, before]);
  git(before, "checkout", "-q", `${sha}^`);
  red("no commit brings the approved", "commit", "--root", before);
});
