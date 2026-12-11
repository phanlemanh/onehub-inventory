// Each measure both ways on the same fixture: green on a copy of HEAD as it is, red with its pinned
// message on a copy where one thing is broken. `node two-way.mjs [--only <measure>]`.
// The copies are clones that share objects; the repository itself is never written.
import { lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  BREAK_CORE_ROW, BREAK_DECISION, CSS, DEFAULTS, GATE, NOTES, NOTES_RULE, OLD_VERSION, RELEASE, ROOT, STAMP, THEME, TOOL_FOLDER,
  git, gateLine, notesRed, option, run, workClone,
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

// The release-notes fixture: main is HEAD as it is (it has release notes), and a branch on top of it
// changes one rule of the decision ledger, with or without an entry on top of the notes. The clone's
// remote is the clone itself, so the gate reads its main from here whether or not it fetches.
const notesBranch = (withEntry) => (d) => {
  const tip = git(d, "rev-parse", "HEAD").trim();
  git(d, "remote", "set-url", "origin", d);
  git(d, "branch", "-f", "main", tip);
  git(d, "update-ref", "refs/remotes/origin/main", tip);
  git(d, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
  git(d, "checkout", "-q", "-b", "probe-branch");
  edit(d, "design/decisions.yaml", (t) => {
    const at = t.indexOf(`  - id: ${NOTES_RULE}\n`);
    if (at === -1) throw new Error(`no row ${NOTES_RULE} in the ledger`);
    return `${t.slice(0, at)}${t.slice(at).replace(/(\n {4}source: ")([^"]*)"/, '$1$2, probe"')}`;
  });
  if (withEntry)
    edit(d, NOTES.file, (t) => t.replace(/\n## /, `\n## 2026-12-12: probe\n\n- changed: ${NOTES_RULE}\n- why: the two-way probe\n\n## `));
  commit(d, "probe");
};

// A package of the clone's own: node_modules becomes a folder of links to the repository's packages,
// plus one real package written here. Nothing the links point at is written.
const fakePackage = (d, name, files) => {
  const modules = path.join(d, "node_modules");
  if (lstatSync(modules).isSymbolicLink()) {
    rmSync(modules);
    mkdirSync(modules);
    for (const entry of readdirSync(path.join(ROOT, "node_modules"))) symlinkSync(path.join(ROOT, "node_modules", entry), path.join(modules, entry));
  }
  for (const [file, text] of Object.entries({ "package.json": `{"name":"${name}","version":"1.0.0"}\n`, ...files }))
    write(d, path.join("node_modules", name, file), text);
};
const dependOn = (name) => (d) => edit(d, "package.json", json((pkg) => { pkg.dependencies = { ...pkg.dependencies, [name]: "1.0.0" }; }));

// CI checks out one commit with no branch: the clone keeps HEAD only, its remote cannot be reached,
// and git marks it shallow. The gate cannot read main there and must say so, not pass.
const shallowNoMain = (d) => {
  const tip = git(d, "rev-parse", "HEAD").trim();
  for (const ref of git(d, "for-each-ref", "--format=%(refname)", "refs/remotes", "refs/heads").split("\n").filter(Boolean)) git(d, "update-ref", "-d", ref);
  git(d, "remote", "set-url", "origin", path.join(d, "no-such-remote"));
  writeFileSync(path.join(d, ".git/shallow"), `${tip}\n`);
};

// measure → cases: what is broken in the copy, and the message the measure must print.
const CASES = {
  gate: [
    { why: "theme without the release-notes check", brk: (d) => (edit(d, THEME, dropCheck(NOTES.kind)), commit(d, "probe")), says: `gate: the gate said «${gateLine({ ...GATE, checks: GATE.checks - 1 })}»` },
  ],
  tool: [
    { why: `stamp says ${OLD_VERSION}`, brk: (d) => edit(d, STAMP, (t) => t.replace(RELEASE.version, OLD_VERSION)), says: `tool: the stamp says version ${OLD_VERSION}, not ${RELEASE.version}` },
    { why: "one tool file changed", brk: (d) => edit(d, `${TOOL_FOLDER}/yaml.mjs`, (t) => `${t}\n// probe\n`), says: `tool: ${TOOL_FOLDER} differs from the plugin's version ${RELEASE.version}` },
    { why: "a stamp that names another tree", brk: (d) => edit(d, STAMP, json((v) => { v.tree = "0".repeat(40); })), says: `tool: the stamp names tree ${"0".repeat(40)}, not ${RELEASE.tool}` },
    { why: "a gate step with one line added", brk: (d) => edit(d, "mk/design-assembly.mk", (t) => `${t}\n# probe\n`), says: "tool: mk/design-assembly.mk is not the plugin's gate step" },
    { why: "no plugin folder", env: { DA_PLUGIN: "/nonexistent/design-assembly" }, says: "tool: cannot read the installed plugin" },
  ],
  notes: [
    { why: "theme without the release-notes check", brk: (d) => edit(d, THEME, dropCheck(NOTES.kind)), says: `notes: ${THEME} holds 0 ${NOTES.kind} checks, not 1` },
    { why: "notes whose top entry is another", brk: (d) => edit(d, NOTES.file, (t) => t.replace(NOTES.top, "## 2026-12-10: another")), says: `notes: the top entry of ${NOTES.file} is «## 2026-12-10: another»` },
  ],
  states: [
    { why: `HEAD loses the checks of ${BREAK_DECISION}`, brk: (d) => (edit(d, THEME, dropDecisionChecks(BREAK_DECISION)), commit(d, "probe")), says: `states: ${BREAK_DECISION} is held at BASE and` },
  ],
  audit: [
    { why: `the ledger without ${BREAK_CORE_ROW}`, brk: (d) => (edit(d, "design/decisions.yaml", (t) => t.replace(new RegExp(`  - id: ${BREAK_CORE_ROW}\n(    .*\n)+`), "")), commit(d, "probe")), says: "audit: HEAD says coverage: 69 of 71" },
  ],
  changes: [
    { why: "main merged into the branch", brk: (d) => mergedMain(d), green: true, says: "changes: from where it leaves main the branch changes" },
    { why: "branch changes a file outside the matrix", brk: (d) => (edit(d, "README.md", (t) => `${t}\nprobe\n`), commit(d, "probe")), says: "changes: the branch changes README.md, outside the matrix" },
  ],
  lengths: [
    { why: "a component carries the table-row slot", brk: (d) => write(d, "src/components/ui/probe-row.tsx", 'export const ProbeRow = () => <tr data-slot="table-row" />;\n'), says: 'lengths: src/components/ui/probe-row.tsx carries data-slot="table-row"' },
    { why: "a screen writes the list row's height", brk: (d) => write(d, "src/app/probe/page.tsx", 'export default function Page() { return <div className="h-(--list-row)" />; }\n'), says: "lengths: src/app/probe/page.tsx uses a length of the block" },
    { why: "the defaults give the list row another value", brk: (d) => edit(d, DEFAULTS, json((v) => { v.defaults.find((x) => x.token === "--list-row").value = "2.5rem"; })), says: `lengths: ${DEFAULTS} gives --list-row 2.5rem` },
    { why: "a component gives the slot as an object key", brk: (d) => write(d, "src/components/ui/probe-key.tsx", 'export const rowProps = { "data-slot": "table-row" };\n'), says: 'lengths: src/components/ui/probe-key.tsx carries data-slot="table-row"' },
    { why: "a component gives the slot in single quotes", brk: (d) => write(d, "src/components/ui/probe-quote.tsx", "export const ProbeRow = () => <tr data-slot='table-row' />;\n"), says: 'lengths: src/components/ui/probe-quote.tsx carries data-slot="table-row"' },
    { why: "a component gives the slot through a variable", brk: (d) => write(d, "src/components/ui/probe-var.tsx", 'const ROW = "table-row";\nexport const ProbeRow = () => <tr data-slot={ROW} />;\n'), says: 'lengths: src/components/ui/probe-var.tsx carries data-slot="table-row"' },
    { why: "a dependency draws a row with the slot", brk: (d) => (fakePackage(d, "probe-grid", { "index.js": 'export const Row = (p) => ({ ...p, "data-slot": "table-row" });\n' }), dependOn("probe-grid")(d)), says: 'lengths: node_modules/probe-grid/index.js carries data-slot="table-row"' },
    { why: "a stylesheet the page imports reads the list row's height", brk: (d) => (fakePackage(d, "probe-sheet", { "rows.css": ".row { height: var(--list-row); }\n" }), edit(d, CSS, (t) => t.replace(/(@import [^\n]*\n)/, '$1@import "probe-sheet/rows.css";\n'))), says: "lengths: node_modules/probe-sheet/rows.css uses a length of the block" },
  ],
};

// The gate's own two ways for the check 0.140.2 adds, on one fixture: a branch that changes a rule
// is red without an entry on top of the release notes, and green with one.
const GATE_NOTES = [
  { why: `a branch changes ${NOTES_RULE} and adds no entry`, brk: notesBranch(false), red: true, says: notesRed(NOTES_RULE) },
  { why: `a branch changes ${NOTES_RULE} and adds an entry on top`, brk: notesBranch(true), red: false, says: gateLine(GATE) },
  { why: "a shallow checkout that cannot reach main", brk: shallowNoMain, red: true, says: "release-notes: a shallow checkout, and git could not fetch its branches from origin" },
];

// The design floor of evals.yaml (config:executors.design.floor), both ways: green on HEAD, red with
// the file and line named when a committed change writes a raw hex colour on a file of
// design.surface_globs (src/app, candidate, templates, module ui; vendor src/components/ui is not one).
// The command resolves the
// kit from the plugin registry by project path, which a temporary clone does not have: the root is
// resolved here and handed over, as CLAUDE_PLUGIN_ROOT, exactly as the command lets it be.
const FLOOR_CMD = 'R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .';
const FLOOR = [
  { why: "HEAD as it is", red: false, says: "" },
  { why: "a raw hex in the stylesheet", brk: (d) => (edit(d, CSS, (t) => `${t}\n.probe { color: #ff0000; }\n`), git(d, "add", "-A"), commit(d, "probe")), red: true, says: `hex thô ${CSS}:` },
  { why: "a raw hex in a component", brk: (d) => (write(d, "src/app/probe-hex.tsx", 'export const P = () => <div style={{ color: "#ff0000" }} />;\n'), git(d, "add", "-A"), commit(d, "probe")), red: true, says: "hex thô src/app/probe-hex.tsx:1 #ff0000" },
];

const only = option("--only");
let bad = 0;
const report = (ok, line) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "held" : "NOT HELD"}: ${line}`);
};
const first = (out) => out.trim().split("\n")[0];

for (const [measure, cases] of Object.entries(CASES)) {
  if (only && only !== measure && !(only === "gate-notes" && measure === "notes")) continue;
  if (only !== "gate-notes") {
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
  if (measure === "notes" && (!only || only === "notes" || only === "gate-notes")) {
    for (const c of GATE_NOTES) {
      const copy = workClone(ROOT);
      try {
        c.brk(copy.dir);
        const r = run("node", ["tools/design-assembly/check.mjs"], copy.dir);
        const ok = c.red ? r.status !== 0 && r.out.includes(c.says) : r.status === 0 && r.out.includes(c.says);
        const said = r.out.split("\n").find((l) => l.includes("release-notes:")) ?? r.out.trim().split("\n").slice(-1)[0];
        report(ok, `the gate with ${c.why} (${c.red ? "red" : "green"}: ${said.trim()})`);
      } finally {
        copy.remove();
      }
    }
  }
}
if (!only || only === "floor") {
  const kit = (process.env.CLAUDE_PLUGIN_ROOT || run("node", ["tools/kit-root.mjs"], ROOT).out).trim();
  if (!kit) report(false, "floor: tools/kit-root.mjs names no acceptance-gate install for this repository");
  else
    for (const c of FLOOR) {
      const copy = workClone(ROOT);
      try {
        c.brk?.(copy.dir);
        const r = run("bash", ["-c", FLOOR_CMD], copy.dir, { CLAUDE_PLUGIN_ROOT: kit });
        const ok = c.red ? r.status !== 0 && r.out.includes(c.says) : r.status === 0;
        report(ok, `floor with ${c.why} (${c.red ? "red" : "green"}: exit ${r.status}${r.out.trim() ? `, ${first(r.out)}` : ""})`);
      } finally {
        copy.remove();
      }
    }
}
if (bad > 0) {
  console.error(`two-way: ${bad} case(s) not held`);
  process.exit(1);
}
