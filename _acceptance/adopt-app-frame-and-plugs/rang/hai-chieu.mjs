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

import { BASE, FRAME_PAGE, FRAME_SOURCE, FRAME_USE, OWNER, TIP } from "./matrix.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const scratch = mkdtempSync(path.join(tmpdir(), "adopt-app-frame-and-plugs-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
const { answersMark } = await import(path.join(ROOT, "tools/design-assembly/answers.mjs"));

// Every line a red case printed; the last test asks that each fault kiem.mjs can say is among them.
const said = [];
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
  said.push(...result.out.split("\n"));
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
    FRAME_USE,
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
test("frame: red when the source is not said to be the running code", () => {
  const dir = copyRoot();
  edit(dir, FRAME_PAGE, (t) => t.replace('kind: "running"', 'kind: "plugin"'));
  red("frame: source kind is plugin, not running", "frame", "--root", dir);
});
test("frame: red when the running sample is another file", () => {
  const dir = copyRoot();
  edit(dir, FRAME_PAGE, (t) => t.replace(`tep: ${FRAME_SOURCE}`, "tep: src/components/templates/login-layout.tsx"));
  red(`frame: running sample is src/components/templates/login-layout.tsx, not ${FRAME_SOURCE}`, "frame", "--root", dir);
});
test("frame: red when the source is not in the repository", () => {
  const dir = copyRoot();
  unlinkSync(path.join(dir, FRAME_SOURCE));
  red(`frame: ${FRAME_SOURCE} is not in the repository`, "frame", "--root", dir);
});
test("frame: red when the source no longer exports the component", () => {
  const dir = copyRoot();
  edit(dir, FRAME_SOURCE, (t) => t.replace("export function AppShell(", "export function AppFrame("));
  red(`frame: ${FRAME_SOURCE} exports no AppShell`, "frame", "--root", dir);
});
test("frame: red when the question lost the plugin's mark", () => {
  const dir = copyRoot();
  edit(dir, "design/waiting/pattern-app-frame.json", (t) => t.replace('"hard_to_undo": true', '"hard_to_undo": false'));
  red("frame: design/waiting/pattern-app-frame.json does not carry the plugin's mark", "frame", "--root", dir);
});
test("frame: red when neither the question nor the answer carries a hash", () => {
  const dir = copyRoot();
  laterAnswer(dir, "waiting:pattern-app-frame", { of: undefined });
  red("frame: waiting:pattern-app-frame: the question or the answer carries no hash", "frame", "--root", dir);
});

// The slots, each broken on the page or where the frame is drawn. The page as adopt wrote it was green in the kit's
// own check only because that check found no component of that name to read.
const page = (from, to) => {
  const dir = copyRoot();
  edit(dir, FRAME_PAGE, (t) => {
    assert.ok(t.includes(from), `${FRAME_PAGE} has no ${from}`);
    return t.replace(from, to);
  });
  return dir;
};
test("slots: red when the page requires a slot the frame does not have", () => {
  red(`frame: ${FRAME_USE}: AppShell thiếu khe screens`, "frame", "--root", page("khe_bat_buoc: [nav]", "khe_bat_buoc: [screens]"));
});
test("slots: red when the frame is drawn without the slot", () => {
  const dir = copyRoot();
  edit(dir, FRAME_USE, (t) => t.replace("          nav={nav}\n", ""));
  red(`frame: ${FRAME_USE}: AppShell thiếu khe nav`, "frame", "--root", dir);
});
test("slots: red when the page names a component by its file", () => {
  const dir = page("ten: AppShell", "ten: app-shell");
  red("frame: the page names the component app-shell, not AppShell", "frame", "--root", dir);
  red(`frame: ${FRAME_USE} draws no app-shell`, "frame", "--root", dir);
});
test("slots: red when the page requires none", () => {
  red("frame: the page requires no slot, so its check reads nothing", "frame", "--root", page("khe_bat_buoc: [nav]", "khe_bat_buoc: []"));
});
test("slots: red when the page does not recognise the file that draws the frame", () => {
  red(`frame: the page does not recognise ${FRAME_USE}, where the frame is drawn`, "frame", "--root", page(`  - "${FRAME_USE}"\n`, ""));
});
test("slots: red when the frame is drawn in a way the kit cannot read", () => {
  const dir = copyRoot();
  edit(dir, FRAME_USE, (t) => t.replace("          nav={nav}\n", "          {...frame}\n"));
  red(`frame: ${FRAME_USE} cannot be checked: thẻ mang spread`, "frame", "--root", dir);
});
test("slots: red when the kit cannot read the page, or is not there", () => {
  red("frame: the kit cannot read the page: ", "frame", "--root", page("nhom: app-frame\n", ""));
  red("frame: the acceptance kit's reader of pattern pages is not installed", "frame", "--kit", scratch);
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

test("plugs: red when a row is gone", () => {
  const dir = copyRoot();
  edit(dir, "design/decisions.yaml", (t) => t.replace("- id: plug-content\n", "- id: plug-content-x\n"));
  red("plugs: plug-content has no row", "plugs", "--root", dir);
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
for (const [skill, row, wrong] of [
  ["design:ux-copy", "plug-content", "never use the skill"],
  ["axe-core", "plug-accessibility-report", "do not use the skill"],
  ["axe-core", "plug-accessibility-report", "read about the skill"],
])
  test(`rules: red when the bullet says «${wrong}» ${skill}`, () => {
    const dir = copyRoot();
    edit(dir, ".claude/rules/design-assembly.md", (t) => t.replace(`use the skill \`${skill}\``, `${wrong} \`${skill}\``));
    red(`rules: the bullet of decision:${row} does not tell a builder to use ${skill}`, "rules", "--root", dir);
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
test("audit: red when the page the audit read names a file that is not the frame", () => {
  const dir = treeCopy();
  edit(dir, FRAME_PAGE, (t) => t.replaceAll("app-shell.tsx", "app-shelf.tsx"));
  red(`audit: the frame's page the audit read does not name ${FRAME_SOURCE}`, "audit", "--root", dir);
});
// The other states of P3, printed by a stand-in: the repository is in one state only.
const auditSaying = (name, line) => file(`${name}.mjs`, `console.log(${JSON.stringify(line)});\n`);
test("audit: green when P3 is reached by the running frame, though its line names the file", () => {
  const line = `P3 tới — the frame from the repository's running code (${FRAME_SOURCE}) (${FRAME_PAGE}), 12 screen(s)`;
  green("audit", "--audit", auditSaying("reached", line));
});
test("audit: red when P3 names no source of the frame, or lists its page as one that names none", () => {
  const none = "P3 chưa tới — no frame the plugin can read: no src/app-frame.tsx, and no page under design/patterns names the frame's source";
  red("audit: P3 does not show the frame's page as read: P3 chưa tới — no frame the plugin can read", "audit", "--audit", auditSaying("none-read", none));
  const listed = `P3 chưa tới — a page that names no source: design/patterns/luoi.md, ${FRAME_PAGE}`;
  red("audit: P3 does not show the frame's page as read: P3 chưa tới — a page that names no source", "audit", "--audit", auditSaying("listed", listed));
});
test("audit: red when the audit has no P3 line", () => {
  red("audit: no P3 line in audit --parts", "audit", "--audit", auditSaying("silent", "P1 tới — x"));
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
const thanhDuoi = 'check: "e2e:tests/e2e/thanh-duoi.spec.ts"';
test("shape: red when an old row changed, by the name of that row", () => {
  const head = file("head-changed.yaml", atTip.replace(thanhDuoi, 'check: "e2e:tests/e2e/other.spec.ts"'));
  red("shape: row way-back changed", "shape", "--head-file", head);
  assert.equal(run("shape", "--head-file", head).out, "shape: row way-back changed\n");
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

// The commit under test. `--now-…` gives a broken one, and has it measured even after the change is on main.
const nowFiles = ["design/decisions.yaml", "_acceptance/adopt-app-frame-and-plugs/evals.yaml"];
const now = (...args) => ["shape", "--now-files", nowFiles.join(","), "--now-base-file", file("now-base.yaml", atBase), "--now-head-file", file("now-head.yaml", atTip), ...args];
test("shape now: green on a commit that changes only its own files and rows", () => {
  green(...now());
});
test("shape now: red when the commit under test changes a file under src/ or outside the matrix", () => {
  red("shape now: src/app/layout.tsx is under src/", "shape", "--now-files", [...nowFiles, "src/app/layout.tsx"].join(","));
  red("shape now: file changed outside the matrix: docs/other.md", "shape", "--now-files", [...nowFiles, "docs/other.md"].join(","));
});
test("shape now: red when the ledger of the commit under test lost a plug row or changed an old one", () => {
  red("shape now: row plug-content not added", "shape", "--now-files", nowFiles.join(","), "--now-base-file", file("now-a.yaml", atBase), "--now-head-file", file("now-b.yaml", atBase));
  const changed = file("now-c.yaml", atTip.replace(thanhDuoi, 'check: "e2e:tests/e2e/other.spec.ts"'));
  red("shape now: row way-back changed", "shape", "--now-files", nowFiles.join(","), "--now-base-file", file("now-d.yaml", atBase), "--now-head-file", changed);
});
test("shape now: once the change is on main, only its own range is measured", () => {
  const result = run("shape", "--main", TIP);
  assert.equal(result.code, 0, result.out);
  assert.ok(result.out.includes(`shape now: the change is on ${TIP}, so only its own range is measured`), result.out);
});
test("shape now: red when the clone has no main to compare with", () => {
  red("shape: this clone has no origin/none to compare with", "shape", "--main", "origin/none");
});

// The text of the string that opens at `at`, each `${…}` read as «anything».
function literalAt(text, at) {
  const quote = text[at];
  let pattern = "";
  for (let i = at + 1; i < text.length; i += 1) {
    if (text[i] === quote) return pattern;
    if (quote === "`" && text.startsWith("${", i)) {
      let depth = 0;
      do {
        if (text[i] === "{") depth += 1;
        if (text[i] === "}") depth -= 1;
        i += 1;
      } while (depth > 0 || text[i - 1] === "$");
      i -= 1;
      pattern += ".*";
    } else pattern += text[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  throw new Error(`no end of the string at ${at}`);
}
test("every fault kiem.mjs can say was seen in a red case", () => {
  const text = readFileSync(path.join(HERE, "kiem.mjs"), "utf8");
  const faults = [...text.matchAll(/(?<!finish\()["`](?:frame|plugs|rules|audit|shape|\$\{label\}): /g)].map((m) => literalAt(text, m.index));
  assert.ok(faults.length >= 35, `only ${faults.length} faults read from kiem.mjs`);
  const unseen = faults.filter((pattern) => !said.some((line) => new RegExp(`^${pattern}$`).test(line)));
  assert.deepEqual(unseen, [], "faults no red case has shown");
});
