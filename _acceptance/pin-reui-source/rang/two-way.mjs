// Each measure of this record, seen green on the thing as it is and red, with its pinned message, on
// a copy broken on purpose. Usage: node two-way.mjs [--only <name>] — names: gate-line, find,
// source-row, plugs, change-list. Exit 0 only when every case held.
import { appendFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { git, HERE, linkedCopy, option, ROOT, run, scratch, workClone } from "./lib.mjs";
import { COMPONENTS, PIN, PLUGIN_DIR, SNAPSHOT, SOURCE_ROW, THEME } from "./matrix.mjs";

const only = option("--only");
let failed = 0;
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
// A working clone of HEAD with `change` made to it and committed, so every reader sees it.
function changedClone(change) {
  const clone = workClone(ROOT);
  change(clone.dir);
  git(clone.dir, "add", "-A");
  git(clone.dir, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "break");
  return clone;
}
const cases = {};

cases["gate-line"] = () => {
  const dir = scratch("theme");
  const theme = JSON.parse(text(THEME));
  const [id] = Object.entries(theme.checks).find(([, list]) => list.length > 1);
  theme.checks[id] = theme.checks[id].slice(1);
  const file = path.join(dir, "theme.json");
  writeFileSync(file, JSON.stringify(theme, null, 2));
  try {
    green("gate-line as it is", "gate: HEAD and origin/main print the same design-assembly line", "gate-line.mjs");
    red(`gate-line without one check of ${id}`, "gate: HEAD prints", "gate-line.mjs", ["--theme", file]);
    const broken = path.join(dir, "broken.json");
    writeFileSync(broken, "{ not json");
    red("gate-line when the gate prints no line at HEAD", "gate: no design-assembly line at HEAD", "gate-line.mjs", ["--theme", broken]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

cases.find = () => {
  const row = JSON.parse(text(SOURCE_ROW));
  const after = changedClone((dir) => writeFileSync(path.join(dir, SOURCE_ROW), JSON.stringify({ ...row, ladder_place: "after-family" }, null, 2)));
  const none = changedClone((dir) => rmSync(path.join(dir, SOURCE_ROW)));
  const other = changedClone((dir) => writeFileSync(path.join(dir, SOURCE_ROW), JSON.stringify({ ...row, install: "npx shadcn@latest add @other/{name}" }, null, 2)));
  const bare = changedClone((dir) => {
    const { install: _drop, ...rest } = row;
    writeFileSync(path.join(dir, SOURCE_ROW), JSON.stringify(rest, null, 2));
  });
  const comp = JSON.parse(text(COMPONENTS));
  comp.registries = { "@other": comp.registries["@reui"] };
  const renamed = changedClone((dir) => writeFileSync(path.join(dir, COMPONENTS), JSON.stringify(comp, null, 2)));
  const plugin = PLUGIN_DIR(ROOT);
  const manifest = JSON.parse(readFileSync(path.join(plugin, ".claude-plugin/plugin.json"), "utf8"));
  const older = linkedCopy(plugin, { replace: { ".claude-plugin/plugin.json": JSON.stringify({ ...manifest, version: "0.76.0" }) } });
  try {
    green("find as it is", "find gives app-shell-", "find.mjs");
    red("find with ReUI after the family", "find: the first answer to «application frame» is not from sources/reui", "find.mjs", ["--root", after.dir]);
    red("find without the source row", "find: no candidate comes from sources/reui", "find.mjs", ["--root", none.dir]);
    red("find when the plugin prints another prefix", "find: the install line takes @other, not @reui", "find.mjs", ["--root", other.dir]);
    red("find when the plugin prints no install line", "find: the plugin printed no install line with a registry prefix", "find.mjs", ["--root", bare.dir]);
    red("find with the registry renamed", "find: components.json has no registry @reui", "find.mjs", ["--root", renamed.dir]);
    red("find with the plugin at another version", "find: the plugin is 0.76.0", "find.mjs", [], { DA_PLUGIN: older.dir });
  } finally {
    for (const c of [after, none, other, bare, renamed, older]) c.remove();
  }
};

cases["source-row"] = () => {
  // A real checkout: the source reader refuses a path a link leads out of the repository through.
  const file = `${SNAPSHOT}/llms.txt`;
  const copy = workClone(ROOT);
  appendFileSync(path.join(copy.dir, file), " ");
  try {
    green("source-row as it is", "source: reui reads, 1969 items", "source-row.mjs");
    red("source-row with one byte of the snapshot changed", "is not the file it was pinned with", "source-row.mjs", ["--root", copy.dir]);
  } finally {
    copy.remove();
  }
};

cases.plugs = () => {
  const copy = linkedCopy(ROOT, { omit: [SOURCE_ROW] });
  try {
    green("plugs as it is", "plugs: reui is in this repository and pinned as the source reui", "plugs.mjs");
    red("plugs without the source row", "reui is in this repository and is no pinned source", "plugs.mjs", ["--root", copy.dir]);
  } finally {
    copy.remove();
  }
};

cases["change-list"] = () => {
  const clone = workClone(ROOT);
  const at = (...args) => git(clone.dir, ...args);
  const head = at("rev-parse", "HEAD").trim();
  const edit = (rel, more) => appendFileSync(path.join(clone.dir, rel), more);
  try {
    const root = ["--root", clone.dir];
    green("change-list as it is", "changes: the pin commit changes its 7 files; the branch changes nothing beyond them and this record", "change-list.mjs", root);
    at("checkout", "-q", PIN);
    edit("design/decisions.yaml", "\n");
    at("add", "-A");
    at("reset", "-q", "--soft", `${PIN}~1`);
    at("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "break");
    const extra = at("rev-parse", "HEAD").trim();
    red("change-list with an extra pin file", "changes: pin commit changed outside the list: design/decisions.yaml", "change-list.mjs", [...root, "--pin", extra]);
    at("checkout", "-q", head);
    edit("Makefile", "\n");
    at("add", "-A");
    at("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "break");
    red("change-list with Makefile on the branch", "changes: branch changed beyond the pin and this record: Makefile", "change-list.mjs", root);
    at("checkout", "-q", head);
    at("update-ref", "refs/remotes/origin/main", head);
    green("change-list once merged", "the branch is in origin/main already, so only the commit was compared", "change-list.mjs", root);
  } finally {
    clone.remove();
  }
};

for (const [name, body] of Object.entries(cases)) if (!only || only === name) body();
process.exitCode = failed ? 1 : 0;
