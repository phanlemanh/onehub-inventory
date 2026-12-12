// Each measure of this record, both ways: green on the repository as it is, red with its pinned message on a copy
// broken from the repository's own files. A measure never seen red proves nothing.
// Run: node --test _acceptance/adopt-app-frame-and-plugs/rang/hai-chieu.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execPath } from "node:process";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { BASE, FRAME_SOURCE, OWNER, TIP } from "./matrix.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const scratch = mkdtempSync(path.join(tmpdir(), "adopt-app-frame-and-plugs-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
const { answersMark } = await import(path.join(ROOT, "tools/design-assembly/answers.mjs"));

const run = (...args) => {
  const result = spawnSync(execPath, [path.join(HERE, "kiem.mjs"), ...args], { encoding: "utf8" });
  return { code: result.status, out: `${result.stdout}${result.stderr}` };
};
const green = (...args) => {
  const result = run(...args);
  assert.equal(result.code, 0, result.out);
};
const red = (expected, ...args) => {
  const result = run(...args);
  assert.equal(result.code, 1, result.out);
  assert.ok(result.out.includes(expected), `expected "${expected}" in:\n${result.out}`);
};
const edit = (dir, file, change) => {
  const full = path.join(dir, file);
  writeFileSync(full, change(readFileSync(full, "utf8")));
};

// A copy holding only what the frame, plugs and rules measures read, from the repository's own files.
let copies = 0;
function copyRoot() {
  const dir = path.join(scratch, `root-${(copies += 1)}`);
  for (const file of [
    "tools/design-assembly",
    "design/answers",
    "design/decisions.yaml",
    "design/patterns/app-frame.md",
    "design/waiting/pattern-app-frame.json",
    FRAME_SOURCE,
    ".claude/rules/design-assembly.md",
  ]) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    cpSync(path.join(ROOT, file), path.join(dir, file), { recursive: true });
  }
  return dir;
}
// The whole committed tree, for the plugin's audit.
function treeCopy() {
  const dir = path.join(scratch, `tree-${(copies += 1)}`);
  mkdirSync(dir);
  execFileSync("bash", ["-c", `git -C "${ROOT}" archive HEAD | tar -x -C "${dir}"`]);
  return dir;
}
// A later answers file, written with its mark by the tool's own answersMark, that answers `where`. By default it
// repeats the confirming entry of file 4 (or file 2 for the frame) and changes only what `change` names.
function laterAnswer(dir, where, change = {}) {
  const source = where.startsWith("waiting:") ? "2026-12-12-2.json" : "2026-12-12-4.json";
  const entry = JSON.parse(readFileSync(path.join(dir, "design/answers", source), "utf8")).entries.find(
    (e) => e.where === where,
  );
  const { by = OWNER, on = "2026-12-12", ...rest } = change;
  const data = { n: 5, by, on, entries: [{ ...entry, ...rest }] };
  writeFileSync(path.join(dir, `design/answers/${on}-5.json`), JSON.stringify({ ...data, mark: answersMark(data) }));
}
const file = (name, text) => {
  const full = path.join(scratch, name);
  writeFileSync(full, text);
  return full;
};

test("frame: green on the repository and on a copy of it", () => {
  green("frame");
  green("frame", "--root", copyRoot());
});
test("frame: red when the page names another source", () => {
  const dir = copyRoot();
  edit(dir, "design/patterns/app-frame.md", (t) => t.replace(`file: "${FRAME_SOURCE}"`, 'file: "src/components/templates/other.tsx"'));
  red(`frame: source names src/components/templates/other.tsx, not ${FRAME_SOURCE}`, "frame", "--root", dir);
});
test("frame: red when the page is gone", () => {
  const dir = copyRoot();
  unlinkSync(path.join(dir, "design/patterns/app-frame.md"));
  red("frame: design/patterns/app-frame.md missing", "frame", "--root", dir);
});
test("frame: red when the answer was changed by hand", () => {
  const dir = copyRoot();
  edit(dir, "design/answers/2026-12-12-2.json", (t) => t.replace('"answer": "keep"', '"answer": "refuse"'));
  red("frame: waiting:pattern-app-frame: 2026-12-12-2.json does not carry its mark", "frame", "--root", dir);
});
test("frame: red when the question was answered refuse", () => {
  const dir = copyRoot();
  edit(dir, "design/waiting/pattern-app-frame.json", (t) => t.replace('"answer": "keep"', '"answer": "refuse"'));
  red(`frame: design/waiting/pattern-app-frame.json says refuse by ${OWNER}, not keep by ${OWNER}`, "frame", "--root", dir);
});

test("frame: red when the newest answer is about another question", () => {
  const dir = copyRoot();
  laterAnswer(dir, "waiting:pattern-app-frame", { of: "0000000000000000" });
  red("frame: waiting:pattern-app-frame: answer is about 0000000000000000, the question is e6311ca2bafbb351", "frame", "--root", dir);
});
test("frame: red when the newest answer is by another person", () => {
  const dir = copyRoot();
  laterAnswer(dir, "waiting:pattern-app-frame", { by: "[Tên]" });
  red(`frame: waiting:pattern-app-frame: answered by [Tên], not ${OWNER}`, "frame", "--root", dir);
});

test("plugs: green on the repository and on a copy of it", () => {
  green("plugs");
  green("plugs", "--root", copyRoot());
});
test("plugs: red when a row names another plug", () => {
  const dir = copyRoot();
  edit(dir, "design/decisions.yaml", (t) => t.replace('source: "plug:axe"', 'source: "plug:other"'));
  red("plugs: plug-accessibility-report names plug:other, not plug:axe", "plugs", "--root", dir);
});
test("plugs: red when the confirming answers are gone", () => {
  const dir = copyRoot();
  unlinkSync(path.join(dir, "design/answers/2026-12-12-4.json"));
  red("plugs: decision:plug-content: no answer in design/answers/", "plugs", "--root", dir);
});
test("plugs: red when a later marked answer refuses a row", () => {
  const dir = copyRoot();
  laterAnswer(dir, "decision:plug-foundations", { answer: "refuse" });
  red("plugs: decision:plug-foundations: answer is refuse, not keep", "plugs", "--root", dir);
});

test("plugs: red when a row changed after it was confirmed", () => {
  const dir = copyRoot();
  edit(dir, "design/decisions.yaml", (t) =>
    t.replace(/(id: plug-content\n {4}layer: governance\n {4}kind: )judgment/, "$1closed"),
  );
  red("plugs: decision:plug-content: answer is about d5bfe5568a8e1d4f, the question is ", "plugs", "--root", dir);
});
test("plugs: red when the newest answer is from another day", () => {
  const dir = copyRoot();
  laterAnswer(dir, "decision:plug-accessibility-report", { on: "2026-12-13" });
  red("plugs: decision:plug-accessibility-report: answered on 2026-12-13, not 2026-12-12", "plugs", "--root", dir);
});

test("rules: green on the repository and on a copy of it", () => {
  green("rules");
  green("rules", "--root", copyRoot());
});
test("rules: red when the content bullet names another skill", () => {
  const dir = copyRoot();
  edit(dir, ".claude/rules/design-assembly.md", (t) => t.replaceAll("`design:ux-copy`", "`design:copy`"));
  red("rules: the bullet of decision:plug-content names no design:ux-copy", "rules", "--root", dir);
});
test("rules: red when the accessibility bullet is gone", () => {
  const dir = copyRoot();
  edit(dir, ".claude/rules/design-assembly.md", (t) =>
    t.split("\n").filter((l) => !l.includes("`decision:plug-accessibility-report`")).join("\n"),
  );
  red("rules: no bullet cites decision:plug-accessibility-report", "rules", "--root", dir);
});
test("rules: red when the section is gone", () => {
  const dir = copyRoot();
  edit(dir, ".claude/rules/design-assembly.md", (t) => t.replace("## Plugs the owner chose", "## Plugs"));
  red("rules: section «Plugs the owner chose» missing", "rules", "--root", dir);
});

test("audit: green on the repository and on its committed tree", () => {
  green("audit");
  green("audit", "--root", treeCopy());
});
test("audit: red on the committed tree without the frame page", () => {
  const dir = treeCopy();
  unlinkSync(path.join(dir, "design/patterns/app-frame.md"));
  red(`audit: P3 still names ${FRAME_SOURCE}`, "audit", "--root", dir);
});
test("audit: red when the plugin's audit is not there", () => {
  red("audit: design-assembly 0.140.2 is not installed", "audit", "--audit", path.join(scratch, "none.mjs"));
});

const atTip = execFileSync("git", ["show", `${TIP}:design/decisions.yaml`], { cwd: ROOT, encoding: "utf8" });
const atBase = execFileSync("git", ["show", `${BASE}:design/decisions.yaml`], { cwd: ROOT, encoding: "utf8" });
const tipFiles = execFileSync("git", ["diff", "--name-only", BASE, TIP], { cwd: ROOT, encoding: "utf8" }).trim().split("\n");

test("shape: green on the repository", () => {
  green("shape");
});
test("shape: red when a file under src/ changed", () => {
  red("shape: src/app/layout.tsx is under src/", "shape", "--files", [...tipFiles, "src/app/layout.tsx"].join(","));
});
test("shape: red when another file changed", () => {
  red("shape: file changed outside the matrix: docs/other.md", "shape", "--files", [...tipFiles, "docs/other.md"].join(","));
});
test("shape: red when an old row changed", () => {
  const head = file("head-changed.yaml", atTip.replace("check: \"e2e:tests/e2e/thanh-duoi.spec.ts\"", "check: \"e2e:tests/e2e/other.spec.ts\""));
  red("shape: row ", "shape", "--head-file", head);
  const out = run("shape", "--head-file", head).out;
  assert.match(out, /shape: row \S+ changed/);
});
test("shape: red when a plug row was not added", () => {
  const head = file("head-missing.yaml", atBase);
  red("shape: row plug-content not added", "shape", "--head-file", head);
});
test("shape: red when a file of the matrix did not change", () => {
  red(
    "shape: design/release-notes.md did not change",
    "shape",
    "--files",
    tipFiles.filter((f) => f !== "design/release-notes.md").join(","),
  );
});
test("shape: red when an old row was lost", () => {
  const head = file("head-lost.yaml", atTip.replace(/\n {2}- id: plug-foundations\n/, "\n  - id: plug-foundations-x\n"));
  red("shape: row plug-foundations not added", "shape", "--head-file", head);
  const base = file("base-extra.yaml", `${atBase.trimEnd()}\n  - id: gone-row\n    layer: governance\n    kind: judgment\n    source: "x"\n`);
  red("shape: row gone-row lost", "shape", "--base-file", base);
});
test("shape: red when a row outside the matrix was added", () => {
  const head = file("head-extra.yaml", `${atTip.trimEnd()}\n  - id: stray-row\n    layer: governance\n    kind: judgment\n    source: "x"\n`);
  red("shape: row stray-row added outside the matrix", "shape", "--head-file", head);
});
