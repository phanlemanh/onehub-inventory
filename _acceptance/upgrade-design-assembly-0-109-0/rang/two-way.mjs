// Each measure of this record, seen green on the thing as it is and red, with its pinned message, on
// a copy broken on purpose. Usage: node two-way.mjs [--only <name>] — names: gate-lines, tool-tree,
// decision-states, audit, structure-row, icon-set, shallow, change-list. Prints one line per case;
// exit 0 only when every case held.
import { appendFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { git, HERE, linkedCopy, option, ROOT, run, scratch, workClone } from "./lib.mjs";
import {
  ADOPT,
  BASE,
  BREAK_CORE_ROW,
  BREAK_DECISION,
  FALLS_BACK_KEY,
  GATE_STEP,
  HISTORY_CALL,
  ICON,
  KEEP,
  LEDGER,
  OLD_VERSION,
  PLUGIN_DIR,
  PLUGIN_FILES,
  RELEASE,
  SHALLOW_TEST,
  STAMP,
  STRUCTURE_ROW,
  THEME,
  TOOL_FOLDER,
} from "./matrix.mjs";

const only = option("--only");
let failed = 0;

// Runs a measure of this folder; `want` is a line it must print, `exit` the code it must end with.
function expect(label, want, exit, script, args = [], env = {}) {
  const r = run("node", [path.join(HERE, script), ...args], ROOT, env);
  const ok = r.status === exit && r.out.includes(want);
  if (!ok) failed += 1;
  process.stdout.write(`${ok ? "held" : "FAILED"}: ${label}\n`);
  if (!ok) process.stdout.write(`  wanted exit ${exit} and «${want}»; got exit ${r.status}:\n${r.out}\n`);
}
const green = (label, want, script, args, env) => expect(`${label} (green)`, want, 0, script, args, env);
const red = (label, want, script, args, env) => expect(`${label} (red)`, want, 1, script, args, env);
const text = (rel) => readFileSync(path.join(ROOT, rel), "utf8");
// A scratch file holding `body`, under `dir`.
const file = (dir, name, body) => {
  const at = path.join(dir, name);
  writeFileSync(at, body);
  return at;
};
// The ledger without the row `id`: from its "  - id:" line to the next.
function withoutRow(ledger, id) {
  const lines = ledger.split("\n");
  const from = lines.indexOf(`  - id: ${id}`);
  if (from === -1) throw new Error(`the ledger has no row ${id} to drop`);
  let to = from + 1;
  while (to < lines.length && !lines[to].startsWith("  - id: ")) to += 1;
  return [...lines.slice(0, from), ...lines.slice(to)].join("\n");
}
// The ledger with the row `id` changed line by line by `edit`.
function rowEdited(ledger, id, edit) {
  const lines = ledger.split("\n");
  const from = lines.indexOf(`  - id: ${id}`);
  if (from === -1) throw new Error(`the ledger has no row ${id} to edit`);
  let to = from + 1;
  while (to < lines.length && !lines[to].startsWith("  - id: ")) to += 1;
  return [...lines.slice(0, from), ...edit(lines.slice(from, to)), ...lines.slice(to)].join("\n");
}
const cases = {};

cases["gate-lines"] = () => {
  // Real checkouts: the gate reads git, and a copy made of links shows git every file as changed.
  const plain = workClone(ROOT);
  const broken = workClone(ROOT);
  const theme = JSON.parse(text(THEME));
  const [id] = Object.entries(theme.checks).find(([, list]) => list.length > 1);
  theme.checks[id] = theme.checks[id].slice(1);
  writeFileSync(path.join(broken.dir, THEME), `${JSON.stringify(theme, null, 2)}\n`);
  try {
    green("gate-lines on a clone", "gate: the gate holds 27 decisions by 42 checks", "gate-lines.mjs", ["--root", plain.dir]);
    red(
      `gate-lines without one check of ${id}`,
      "gate: the gate did not say: design-assembly: 27 decisions held by 42 checks, each seen failing on a changed copy",
      "gate-lines.mjs",
      ["--root", broken.dir],
    );
  } finally {
    plain.remove();
    broken.remove();
  }
};

cases["tool-tree"] = () => {
  const stamp = JSON.parse(text(STAMP));
  const copies = {
    tool: linkedCopy(ROOT, { replace: { [`${TOOL_FOLDER}/probes.mjs`]: `${text(`${TOOL_FOLDER}/probes.mjs`)}// changed\n` } }),
    stamp: linkedCopy(ROOT, { replace: { [STAMP]: `${JSON.stringify({ ...stamp, version: OLD_VERSION }, null, 2)}\n` } }),
    step: linkedCopy(ROOT, { replace: { [GATE_STEP.file]: `${text(GATE_STEP.file)}# changed\n` } }),
  };
  // Copies of the installed plugin made of links: one whose manifest says 0.76.0, one whose release
  // ledger lacks 0.109.0.
  const plugin = PLUGIN_DIR();
  const pluginText = (rel) => readFileSync(path.join(plugin, rel), "utf8");
  const manifest = JSON.parse(pluginText(PLUGIN_FILES.manifest));
  const ledger = JSON.parse(pluginText(PLUGIN_FILES.ledger));
  const drop = (list) => list.filter((r) => r.version !== RELEASE.version);
  const plugins = {
    older: linkedCopy(plugin, { replace: { [PLUGIN_FILES.manifest]: JSON.stringify({ ...manifest, version: OLD_VERSION }) } }),
    noEntry: linkedCopy(plugin, {
      replace: { [PLUGIN_FILES.ledger]: JSON.stringify(Array.isArray(ledger) ? drop(ledger) : { ...ledger, releases: drop(ledger.releases) }) },
    }),
  };
  const empty = scratch("empty");
  try {
    green("tool-tree as it is", `tool: ${TOOL_FOLDER} is the plugin's version ${RELEASE.version}, ${RELEASE.files} files`, "tool-tree.mjs");
    red("tool-tree with a tool file changed", `differs from the plugin's version ${RELEASE.version}`, "tool-tree.mjs", ["--root", copies.tool.dir]);
    red("tool-tree with the stamp at 0.76.0", `the stamp says version ${OLD_VERSION}, not ${RELEASE.version}`, "tool-tree.mjs", ["--root", copies.stamp.dir]);
    red("tool-tree with another gate step", "is not the plugin's gate step", "tool-tree.mjs", ["--root", copies.step.dir]);
    red("tool-tree with the plugin at 0.76.0", `the installed plugin is version ${OLD_VERSION}, not ${RELEASE.version}`, "tool-tree.mjs", [], { DA_PLUGIN: plugins.older.dir });
    red("tool-tree when the ledger lacks the version", `the installed plugin's release ledger has no version ${RELEASE.version}`, "tool-tree.mjs", [], { DA_PLUGIN: plugins.noEntry.dir });
    red("tool-tree without the plugin folder", "cannot read the installed plugin", "tool-tree.mjs", [], { DA_PLUGIN: empty });
  } finally {
    for (const copy of [...Object.values(copies), ...Object.values(plugins)]) copy.remove();
    rmSync(empty, { recursive: true, force: true });
  }
};

cases["decision-states"] = () => {
  const dir = scratch("states");
  // The BASE clone's own theme, without the check of raw-table.
  const baseTheme = JSON.parse(git(ROOT, "show", `${BASE}:${THEME}`));
  delete baseTheme.checks[BREAK_DECISION];
  const oldTheme = file(dir, "theme.json", JSON.stringify(baseTheme, null, 2));
  // HEAD's ledger with a second new decision.
  const extra = file(dir, "decisions.yaml", `${text(LEDGER).trimEnd()}\n  - id: probe-new\n    layer: core\n    kind: judgment\n    source: "a probe of this record"\n`);
  try {
    green("decision-states as it is", "each of the 76 decisions of aebe4210 has the same state on both; the one new decision, structure-first, is held", "decision-states.mjs");
    red(`decision-states with ${BREAK_DECISION} unchecked at aebe4210`, `states: ${BREAK_DECISION} is held at HEAD, not at aebe4210`, "decision-states.mjs", ["--old-theme", oldTheme]);
    red("decision-states with a second new decision", "states: a decision other than structure-first is new", "decision-states.mjs", ["--new-ledger", extra]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

cases.audit = () => {
  const dir = scratch("ledger");
  const ledger = file(dir, "decisions.yaml", withoutRow(text(LEDGER), BREAK_CORE_ROW));
  try {
    green("audit as it is", "audit: coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded)", "audit.mjs");
    red(`audit without the row ${BREAK_CORE_ROW}`, "audit: the audit said «coverage: 52 of 71 core decisions answered", "audit.mjs", ["--ledger", ledger]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

cases["structure-row"] = () => {
  const dir = scratch("structure");
  const id = STRUCTURE_ROW.id;
  const noCheck = file(dir, "no-check.yaml", rowEdited(text(LEDGER), id, (rows) => rows.filter((line) => !line.startsWith("    check: "))));
  const judgment = file(dir, "judgment.yaml", rowEdited(text(LEDGER), id, (rows) => rows.map((line) => (line.startsWith("    kind: ") ? "    kind: judgment" : line))));
  const theme = JSON.parse(text(THEME));
  theme.checks[id] = [...theme.checks[id], ...theme.checks[id]];
  const twice = file(dir, "theme.json", JSON.stringify(theme, null, 2));
  try {
    green("structure-row as it is", "without it the gate is red: structure-first: the ledger points at this tool, which holds no check for it", "structure-row.mjs");
    red("structure-row without its check line", `structure: the row ${id} names no check`, "structure-row.mjs", ["--ledger", noCheck]);
    red("structure-row as a judgment", `structure: the row ${id} is judgment, not closed`, "structure-row.mjs", ["--ledger", judgment]);
    red("structure-row with two checks", `structure: design/theme.json has 2 ${id} checks, not 1`, "structure-row.mjs", ["--theme", twice]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

cases["icon-set"] = () => {
  const dir = scratch("icons");
  const row = JSON.parse(text(ICON.row));
  const older = file(dir, "older.json", JSON.stringify({ ...row, pin: { ...row.pin, version: "1.69.0" } }, null, 2));
  const mit = file(dir, "mit.json", JSON.stringify({ ...row, licence: "MIT" }, null, 2));
  const waiting = JSON.parse(text(ICON.waiting));
  for (const key of ["answer", "by", "on"]) delete waiting[key];
  const unanswered = file(dir, "waiting.json", JSON.stringify(waiting, null, 2));
  try {
    green("icon-set as it is", "the owner kept it (Manh Phan, 2026-12-01); the gate's owner-calls check is green", "icon-set.mjs");
    red("icon-set pinned at 1.69.0", "icons: the row pins lucide-react 1.69.0, the lockfile 1.70.0", "icon-set.mjs", ["--row", older]);
    red("icon-set under MIT", "icons: the row says licence MIT, the installed package ISC", "icon-set.mjs", ["--row", mit]);
    red("icon-set with the answer gone", "icon-set-lucide-react waits on the owner's answer", "icon-set.mjs", ["--waiting", unanswered]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

cases.shallow = () => {
  // A clone whose test file has lost the FALLS_BACK line of structure-first (two lines: key and reason).
  const broken = workClone(ROOT);
  const lines = text(SHALLOW_TEST).split("\n");
  const at = lines.findIndex((line) => line.includes(FALLS_BACK_KEY));
  if (at === -1) throw new Error(`${SHALLOW_TEST} has no FALLS_BACK line to drop`);
  writeFileSync(path.join(broken.dir, SHALLOW_TEST), [...lines.slice(0, at), ...lines.slice(at + 2)].join("\n"));
  try {
    green("shallow as it is", "turns the gate red on structure-first", "shallow.mjs");
    red("shallow without the FALLS_BACK line", HISTORY_CALL, "shallow.mjs", ["--root", broken.dir]);
    red("shallow on a clone with the whole history", "shallow: the clone is not shallow", "shallow.mjs", ["--depth", "full"]);
    red("shallow with a change that adds no action", "shallow: the gate did not name structure-first for the new action", "shallow.mjs", ["--probe", "none"]);
  } finally {
    broken.remove();
  }
};

cases["change-list"] = () => {
  const clone = workClone(ROOT);
  const at = (...args) => git(clone.dir, ...args);
  const head = at("rev-parse", "HEAD").trim();
  const edit = (rel, more) => appendFileSync(path.join(clone.dir, rel), more);
  // A commit with the changes of `rev`, edited by `change`, on `rev`'s parent.
  const remade = (rev, change) => {
    at("checkout", "-q", rev);
    change();
    at("add", "-A");
    at("reset", "-q", "--soft", `${rev}~1`);
    at("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "break");
    return at("rev-parse", "HEAD").trim();
  };
  // A branch: HEAD with one more commit made by `change`.
  const branch = (change) => {
    at("checkout", "-q", head);
    change();
    at("add", "-A");
    at("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "break");
  };
  try {
    const root = ["--root", clone.dir];
    green("change-list as it is", "changes: the adopt commit changes its 41 files and the keep commit its 2; the branch changes nothing beyond them and this record", "change-list.mjs", root);
    const extra = remade(ADOPT, () => edit("design/book-words.json", "\n"));
    red("change-list with an extra adopt file", "changes: adopt commit changed outside the list: design/book-words.json", "change-list.mjs", [...root, "--adopt", extra]);
    const lost = remade(ADOPT, () => at("checkout", `${ADOPT}~1`, "--", LEDGER));
    red("change-list with a lost adopt file", `changes: adopt commit did not change: ${LEDGER}`, "change-list.mjs", [...root, "--adopt", lost]);
    const keepExtra = remade(KEEP, () => edit(LEDGER, "\n"));
    red("change-list with an extra keep file", `changes: keep commit changed outside the list: ${LEDGER}`, "change-list.mjs", [...root, "--keep", keepExtra]);
    branch(() => edit("Makefile", "\n"));
    red("change-list with Makefile on the branch", "changes: branch changed beyond the adopt and this record: Makefile", "change-list.mjs", root);
    branch(() => edit("_acceptance/upgrade-design-assembly-0-76-0/contract.md", "\n"));
    red(
      "change-list with the 0.76.0 record changed",
      "changes: branch changed beyond the adopt and this record: _acceptance/upgrade-design-assembly-0-76-0/contract.md",
      "change-list.mjs",
      root,
    );
    at("checkout", "-q", head);
    at("update-ref", "refs/remotes/origin/main", head);
    green("change-list once merged", "the branch is in origin/main already, so only the commits were compared", "change-list.mjs", root);
  } finally {
    clone.remove();
  }
};

// BASE is where the 0.76.0 tool comes from in decision-states; named here so a stale pin shows.
if (!git(ROOT, "cat-file", "-t", BASE).trim()) throw new Error(`no commit ${BASE}`);
for (const [name, body] of Object.entries(cases)) if (!only || only === name) body();
process.exitCode = failed ? 1 : 0;
