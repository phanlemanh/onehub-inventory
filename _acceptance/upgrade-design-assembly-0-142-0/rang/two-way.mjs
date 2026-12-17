// Each measure both ways on the same fixture: green on a copy of HEAD as it is, red with its pinned
// message on a copy where one thing is broken. `node two-way.mjs [--only <measure>]`.
// The copies are clones that share objects; the repository itself is never written.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  BASE, BREAK_CORE_ROW, BREAK_DECISION, GATE, NOTES, OLD_VERSION, PICTURES, RELEASE, ROOT, STAMP, THEME, TOOL_FOLDER, WAITING,
  WAITING_TOOL, git, gateLine, option, run, workClone,
} from "./lib.mjs";

const DO = path.join(path.dirname(new URL(import.meta.url).pathname), "do.mjs");
const ID = ["-c", "user.name=probe", "-c", "user.email=probe@example.invalid"];
const edit = (dir, file, fn) => writeFileSync(path.join(dir, file), fn(readFileSync(path.join(dir, file), "utf8")));
const write = (dir, file, text) => {
  mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  writeFileSync(path.join(dir, file), text);
};
const json = (fn) => (text) => {
  const value = JSON.parse(text);
  fn(value);
  return `${JSON.stringify(value, null, 2)}\n`;
};
const dropCheck = (kind) => json((theme) => {
  for (const [id, list] of Object.entries(theme.checks)) theme.checks[id] = list.filter((c) => c?.kind !== kind);
});
const dropDecisionChecks = (id) => json((theme) => delete theme.checks[id]);
const commit = (dir, why) => git(dir, ...ID, "commit", "-qa", "--no-verify", "-m", why);
// Replace one exact piece of the tool in the copy, or stop: a probe that breaks nothing proves nothing.
const replaceIn = (file, from, to) => (d) =>
  edit(d, file, (t) => {
    if (!t.includes(from)) throw new Error(`probe: ${file} has no «${from}»`);
    return t.replace(from, to);
  });

// Main moves on (a commit on top of origin/main that touches README.md) and the branch merges it.
const mergedMain = (d) => {
  const tip = git(d, "rev-parse", "HEAD").trim();
  git(d, "checkout", "-q", "--detach", "refs/remotes/origin/main");
  edit(d, "README.md", (t) => `${t}\nmain moved\n`);
  git(d, ...ID, "commit", "-qam", "main moved", "--no-verify");
  const moved = git(d, "rev-parse", "HEAD").trim();
  git(d, "update-ref", "refs/remotes/origin/main", moved);
  git(d, "checkout", "-q", tip);
  git(d, ...ID, "merge", "-q", "--no-edit", "--no-verify", moved);
};

// measure → cases: what is broken in the copy, and the message the measure must print.
const CASES = {
  gate: [
    { why: "theme without the release-notes check", brk: (d) => (edit(d, THEME, dropCheck("release-notes")), commit(d, "probe")), says: `gate: the gate said «${gateLine({ ...GATE, checks: GATE.checks - 1 })}»` },
  ],
  tool: [
    { why: `stamp says ${OLD_VERSION}`, brk: (d) => edit(d, STAMP, (t) => t.replace(RELEASE.version, OLD_VERSION)), says: `tool: the stamp says version ${OLD_VERSION}, not ${RELEASE.version}` },
    { why: "one tool file changed", brk: (d) => edit(d, `${TOOL_FOLDER}/yaml.mjs`, (t) => `${t}\n// probe\n`), says: `tool: ${TOOL_FOLDER} differs from the plugin's version ${RELEASE.version}` },
    { why: "a stamp that names another tree", brk: (d) => edit(d, STAMP, json((v) => { v.tree = "0".repeat(40); })), says: `tool: the stamp names tree ${"0".repeat(40)}, not ${RELEASE.tool}` },
    { why: "a gate step with one line added", brk: (d) => edit(d, "mk/design-assembly.mk", (t) => `${t}\n# probe\n`), says: "tool: mk/design-assembly.mk is not the plugin's gate step" },
    { why: "no plugin folder", env: { DA_PLUGIN: "/nonexistent/design-assembly" }, says: "tool: cannot read the installed plugin" },
  ],
  notes: [
    { why: "notes whose top entry is another", brk: (d) => edit(d, NOTES.file, (t) => t.replace(NOTES.top, "## 2026-12-10: another")), says: `notes: the top entry of ${NOTES.file} is «## 2026-12-10: another»` },
    { why: "notes that lose an older entry", brk: (d) => edit(d, NOTES.file, (t) => {
      const at = t.indexOf("\n## 2026-12-11: upgraded to design-assembly 0.140.2\n");
      if (at === -1) throw new Error("probe: the notes have no 0.140.2 entry");
      return `${t.slice(0, at)}\n`;
    }), says: `notes: ${NOTES.file} is not the notes of ${BASE.slice(0, 8)} with one entry on top` },
    { why: "notes that count 2 tool files", brk: (d) => edit(d, NOTES.file, (t) => t.replace(`- tool files: ${NOTES.toolFiles}`, "- tool files: 2")), says: `notes: the top entry of ${NOTES.file} does not say «- tool files: ${NOTES.toolFiles}»` },
  ],
  states: [
    { why: `HEAD loses the checks of ${BREAK_DECISION}`, brk: (d) => (edit(d, THEME, dropDecisionChecks(BREAK_DECISION)), commit(d, "probe")), says: `states: ${BREAK_DECISION} is held at BASE and` },
  ],
  waiting: [
    { why: "a tool that marks the new keys on every question", brk: replaceIn(WAITING_TOOL, "!(SHOWN.includes(key) && row?.[key] === undefined)", "true"), says: `waiting: the mark of ${WAITING}/` },
    { why: "a question with a trial page and no pictures", brk: (d) => write(d, `${WAITING}/zz-probe.json`, `${JSON.stringify({ id: "zz-probe", question: "?", recommendation: "keep", basis: "the probe", trial: { path: "/proto/x", file: "src/app/x/page.tsx" } }, null, 2)}\n`), says: `waiting: ${WAITING}/zz-probe.json: ${PICTURES.trialAlone}` },
    { why: "a tool that takes a question with no picture of the screen as it stands", brk: replaceIn(WAITING_TOOL, " || pictures.keep.length === 0", ""), says: "waiting: the tool takes a question with no picture of the screen as it stands" },
    { why: "a tool that takes a trial page with no pictures", brk: replaceIn(WAITING_TOOL, 'return trial === undefined ? null : "a trial page with no pictures";', "return null;"), says: "waiting: the tool takes a trial page with no pictures" },
    { why: "a tool that leaves the new keys out of every mark", brk: replaceIn(WAITING_TOOL, "!(SHOWN.includes(key) && row?.[key] === undefined)", "!SHOWN.includes(key)"), says: "waiting: the tool leaves the pictures out of the mark of a question that shows them" },
    { why: "a tool that takes a question showing the change and saying why it does not", brk: replaceIn(WAITING_TOOL, "if ((pictures.change === undefined) === (row.no_trial === undefined)) {", "if (false) {"), says: "waiting: the tool takes a question that shows the change and says why it does not" },
  ],
  audit: [
    { why: `the ledger without ${BREAK_CORE_ROW}`, brk: (d) => (edit(d, "design/decisions.yaml", (t) => t.replace(new RegExp(`  - id: ${BREAK_CORE_ROW}\n(    .*\n)+`), "")), commit(d, "probe")), says: "audit: HEAD says coverage: 69 of 71" },
  ],
  changes: [
    { why: "main merged into the branch", brk: (d) => mergedMain(d), green: true, says: "changes: from where it leaves main the branch changes" },
    { why: "branch changes a file outside the matrix", brk: (d) => (edit(d, "README.md", (t) => `${t}\nprobe\n`), commit(d, "probe")), says: "changes: the branch changes README.md, outside the matrix" },
  ],
};

const only = option("--only");
let bad = 0;
const report = (ok, line) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "held" : "NOT HELD"}: ${line}`);
};
const first = (out) => out.trim().split("\n")[0];

for (const [measure, cases] of Object.entries(CASES)) {
  if (only && only !== measure) continue;
  const green = workClone(ROOT);
  try {
    const r = run("node", [DO, measure, "--root", green.dir], ROOT);
    report(r.status === 0, `${measure} as it is (${r.status === 0 ? "green" : `red: ${r.out.trim()}`})`);
  } finally {
    green.remove();
  }
  for (const c of cases) {
    const copy = workClone(ROOT);
    try {
      c.brk?.(copy.dir);
      const r = run("node", [DO, measure, "--root", copy.dir], ROOT, c.env ?? {});
      const ok = c.green ? r.status === 0 && r.out.includes(c.says) : r.status === 1 && r.out.includes(c.says);
      report(ok, `${measure} with ${c.why} (${c.green ? "green" : "red"}: ${first(r.out)})`);
    } finally {
      copy.remove();
    }
  }
}
if (bad > 0) {
  console.error(`two-way: ${bad} case(s) not held`);
  process.exit(1);
}
