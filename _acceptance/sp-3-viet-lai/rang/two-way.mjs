// E9 (AC-9): every probe of this record is green on the tree under grading and red, with its pinned message, on a
// broken copy (a temporary folder holding only the files the probe reads, or a shared clone for the git probes). Every
// probe names the tree it measured.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

import { APPROVED, OLD } from "./lib.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TREE = execFileSync("git", ["-C", HERE, "rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const BASE = execFileSync("git", ["-C", TREE, "merge-base", "HEAD", "origin/main"], { encoding: "utf8" }).trim();

function run(probe, ...args) {
  const r = spawnSync(process.execPath, [join(HERE, probe), ...args], { encoding: "utf8", timeout: 120_000 });
  return { code: r.status, out: r.stdout + r.stderr };
}

function rootOf(name, out) {
  const line = out.split("\n").find((l) => l.startsWith(`${name}: root `));
  assert.ok(line, `${name}: no root line in output`);
  return line.slice(`${name}: root `.length);
}

function green(probe, name, ...args) {
  const r = run(probe, ...args);
  assert.equal(r.code, 0, r.out);
  assert.equal(rootOf(name, r.out), TREE);
}

function ledgerCopy(edit) {
  const dir = tmp();
  const text = readFileSync(join(HERE, "..", "decisions.jsonl"), "utf8");
  writeFileSync(join(dir, "decisions.jsonl"), edit(text));
  return dir;
}

function red(probe, name, dir, message, ...args) {
  const r = run(probe, "--root", dir, ...args);
  assert.equal(r.code, 1, r.out);
  assert.equal(rootOf(name, r.out), dir);
  assert.ok(r.out.includes(message), `expected «${message}» in:\n${r.out}`);
}

function tmp() {
  return realpathSync(mkdtempSync(join(tmpdir(), "sp-3-viet-lai-")));
}

/** A folder holding a copy of the named files, each changed by edit(text) when given. */
function copyWith(files) {
  const dir = tmp();
  for (const [rel, edit] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    const text = readFileSync(join(TREE, rel), "utf8");
    writeFileSync(join(dir, rel), edit ? edit(text) : text);
  }
  return dir;
}

function swap(from, to) {
  return (t) => {
    assert.ok(t.includes(from), `no longer holds ${from}`);
    return t.replace(from, to);
  };
}

/** A shared clone of the tree at HEAD with its index filled and no files checked out, for commits made in it. */
function clone() {
  const dir = tmp();
  execFileSync("git", ["clone", "--quiet", "--shared", "--no-checkout", TREE, dir]);
  execFileSync("git", ["-C", dir, "read-tree", "HEAD"]);
  return dir;
}

function commit(dir, files, message) {
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
    execFileSync("git", ["-C", dir, "add", rel]);
  }
  execFileSync("git", ["-C", dir, "-c", "user.name=[Tên]", "-c", "user.email=ten@example.invalid", "commit", "--quiet", "--no-verify", "-m", message]);
}

const RULES = "PRODUCT-INVARIANTS.md";
const rulesNow = () => readFileSync(join(TREE, RULES), "utf8");

test("E1 luat: green on the tree, red on three broken copies", (t) => {
  green("luat.mjs", "luat");
  const cases = [
    [swap("- Phạm vi: `src/**`\n- Vì sao: Tin", "- Phạm vi: `src/**`, `db/**`\n- Vì sao: Tin"), "changed outside SP-3 «Vì sao»"],
    [swap(APPROVED.why, OLD.why), "SP-3 «Vì sao» is not the approved text"],
    [(x) => x.slice(0, x.indexOf("## SP-4 ")), "expected 3 rules SP-1, SP-3, SP-4, found SP-1, SP-3"],
  ];
  for (const [edit, message] of cases) {
    const dir = copyWith({ [RULES]: edit });
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    red("luat.mjs", "luat", dir, message);
  }
  const lg = ledgerCopy((x) => x.replaceAll("Tin ra ngoài luôn do một người bấm gửi.", "Tin ra ngoài thường do một người bấm gửi."));
  t.after(() => rmSync(lg, { recursive: true, force: true }));
  red("luat.mjs", "luat", TREE, "APPROVED differs from the signed Hỏi-1 text", "--ledger", join(lg, "decisions.jsonl"));
});

test("E2 commit-rieng: green on the tree, red on three broken clones", (t) => {
  green("commit-rieng.mjs", "commit-rieng");
  const extra = clone();
  t.after(() => rmSync(extra, { recursive: true, force: true }));
  commit(extra, { [RULES]: rulesNow() + "\n" }, `docs: ${APPROVED.ownerWords}`);
  red("commit-rieng.mjs", "commit-rieng", extra, "2 commits change PRODUCT-INVARIANTS.md after b455ce3d, expected 1");

  const sha = execFileSync("git", ["-C", TREE, "log", "--no-merges", "--format=%H", "b455ce3d..HEAD", "--", RULES], { encoding: "utf8" }).trim();
  for (const [files, message, expected] of [
    [{ [RULES]: rulesNow(), "README.md": "x\n" }, `docs: ${APPROVED.ownerWords}`, "also changes README.md"],
    [{ [RULES]: rulesNow() }, "docs: rewrite SP-3", `does not quote «${APPROVED.ownerWords}»`],
  ]) {
    const dir = clone();
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    execFileSync("git", ["-C", dir, "reset", "--quiet", `${sha}^`]);
    commit(dir, files, message);
    red("commit-rieng.mjs", "commit-rieng", dir, expected);
  }
});

test("E3 agents: green on the tree, red on three broken copies", (t) => {
  green("agents.mjs", "agents");
  const cases = [
    [swap(APPROVED.agents2, OLD.agents2), "invariant 2 is not the approved text"],
    [swap("3. **Internal data never reaches the customer page.**", "3. **Internal data rarely reaches the customer page.**"), "invariants block changed outside invariant 2"],
    [(x) => x + "\nNo sending through personal Zalo.\n", "'No sending through personal Zalo' still in AGENTS.md"],
  ];
  for (const [edit, message] of cases) {
    const dir = copyWith({ "AGENTS.md": edit });
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    red("agents.mjs", "agents", dir, message);
  }
  const lg = ledgerCopy((x) => x.replaceAll("A member may connect their own Zalo account", "A member may connect any Zalo account"));
  t.after(() => rmSync(lg, { recursive: true, force: true }));
  red("agents.mjs", "agents", TREE, "APPROVED differs from the signed Hỏi-1 text", "--ledger", join(lg, "decisions.jsonl"));
});

test("E4 trang-0066: green on the tree, red on three broken copies", (t) => {
  green("trang-0066.mjs", "trang-0066");
  const PAGE = "wiki/decisions/0066-viet-lai-sp-3.md";
  const withWiki = (pageEdit, dropLog) => {
    const dir = tmp();
    cpSync(join(TREE, "wiki"), join(dir, "wiki"), { recursive: true });
    if (pageEdit) writeFileSync(join(dir, PAGE), pageEdit(readFileSync(join(dir, PAGE), "utf8")));
    if (dropLog) {
      execFileSync("bash", ["-c", 'grep -l 0066 "$0"/wiki/log/* | xargs rm -f', dir]);
    }
    return dir;
  };
  for (const [dir, message] of [
    [withWiki(swap("## Consequences", "## Hệ quả")), "missing section Consequences"],
    [withWiki((x) => x.replaceAll(`«${APPROVED.ownerWords}»`, "«viết lại»")), `page does not quote «${APPROVED.ownerWords}»`],
    [withWiki(null, true), "no wiki/log file names 0066"],
  ]) {
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    red("trang-0066.mjs", "trang-0066", dir, message);
  }
});

test("E6 pham-vi: green on the tree, red on a clone that changes a file in src/", (t) => {
  green("pham-vi.mjs", "pham-vi", "--base", BASE);
  const dir = clone();
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  commit(dir, { "src/lib/sp-3-viet-lai-probe.ts": "export {};\n" }, "test: break pham-vi");
  red("pham-vi.mjs", "pham-vi", dir, "outside the allowed list: src/lib/sp-3-viet-lai-probe.ts", "--base", BASE);
});
