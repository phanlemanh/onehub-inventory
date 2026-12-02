// The measures of this record. `node do.mjs <measure> [--root DIR]`: green line and exit 0, or the
// pinned red line and exit 1. --root is where the measure looks (a break copy in two-way.mjs).
import { existsSync } from "node:fs";
import path from "node:path";
import {
  BASE, BRANCH_MAY_CHANGE, GATE, GATE_STEP, OLD_VERSION, PIN, PLUGIN_DIR, RATE, RELEASE, ROOT, STAMP, THEME,
  TOOL_FOLDER, TOOL_CHANGED, UPGRADE_FILES, CORE, blobId, gateLine, git, head, option, readJson, run, states, treeId, workClone,
} from "./lib.mjs";

const root = path.resolve(option("--root", ROOT));
const fail = (why) => {
  console.error(why);
  process.exit(1);
};

const measures = {
  // AC-2: the gate holds 27 decisions by 45 checks, and the determinism rate is 65/84.
  gate() {
    const clone = workClone(root);
    try {
      const gate = run("node", ["tools/design-assembly/check.mjs"], clone.dir);
      if (gate.status !== 0 || !gate.out.includes(gateLine(GATE)))
        fail(`gate: the gate did not say: ${gateLine(GATE)}\n${gate.out.trim().split("\n").slice(-3).join("\n")}`);
      const rate = run("node", ["tools/design-assembly/check.mjs", "--rate"], clone.dir);
      if (!rate.out.includes(RATE)) fail(`gate: the rate is not ${RATE}`);
    } finally {
      clone.remove();
    }
    return `gate: the gate holds ${GATE.decisions} decisions by ${GATE.checks} checks; ${RATE}`;
  },

  // AC-3: the tool folder is the installed plugin's 0.112.0, the stamp says so, the gate step is the template's.
  tool() {
    const plugin = PLUGIN_DIR();
    if (!existsSync(path.join(plugin, ".claude-plugin/plugin.json"))) fail(`tool: cannot read the installed plugin at ${plugin}`);
    const manifest = readJson(path.join(plugin, ".claude-plugin/plugin.json"));
    if (manifest.version !== RELEASE.version) fail(`tool: the installed plugin is version ${manifest.version}, not ${RELEASE.version}`);
    const ledger = readJson(path.join(plugin, "references/releases.json"));
    const entry = (Array.isArray(ledger) ? ledger : ledger.releases ?? []).find((r) => r.version === RELEASE.version);
    if (!entry) fail(`tool: the installed plugin's release ledger has no version ${RELEASE.version}`);
    if (entry.tool !== RELEASE.tool) fail(`tool: the release ledger names tree ${entry.tool} for ${RELEASE.version}`);
    const template = treeId(path.join(plugin, "templates/tools/design-assembly"));
    if (template.id !== RELEASE.tool) fail(`tool: the plugin's tool template is tree ${template.id}`);
    const here = treeId(path.join(root, TOOL_FOLDER));
    if (here.id !== RELEASE.tool || here.files !== RELEASE.files)
      fail(`tool: ${TOOL_FOLDER} differs from the plugin's version ${RELEASE.version} (tree ${here.id}, ${here.files} files)`);
    const stamp = readJson(path.join(root, STAMP));
    if (stamp.version !== RELEASE.version) fail(`tool: the stamp says version ${stamp.version}, not ${RELEASE.version}`);
    if (stamp.tree !== RELEASE.tool) fail(`tool: the stamp names tree ${stamp.tree}, not ${RELEASE.tool}`);
    if (blobId(path.join(root, GATE_STEP)) !== blobId(path.join(plugin, "templates/mk/design-assembly.mk")))
      fail(`tool: ${GATE_STEP} is not the plugin's gate step`);
    return `tool: ${TOOL_FOLDER} is the plugin's version ${RELEASE.version}, ${RELEASE.files} files, tree ${RELEASE.tool.slice(0, 12)}; the stamp says the same; ${GATE_STEP} is the template's; the installed plugin is ${RELEASE.version} and names that tree in its release ledger`;
  },

  // AC-4: the theme lays the icon-set-pin check once, the lockfile pins the version the row pins, the gate is green with it.
  pin() {
    const theme = readJson(path.join(root, THEME));
    const found = Object.values(theme.checks ?? {}).flat().filter((c) => c?.kind === PIN.kind);
    if (found.length !== 1) fail(`pin: ${THEME} holds ${found.length} ${PIN.kind} checks, not 1`);
    const row = readJson(path.join(root, PIN.row));
    const lock = readJson(path.join(root, "package-lock.json"));
    const locked = lock.packages?.[`node_modules/${PIN.pkg}`]?.version;
    const pinned = row.pin?.version;
    if (pinned !== PIN.version || locked !== PIN.version)
      fail(`pin: the row pins ${pinned} and the lockfile ${locked}, not both ${PIN.version}`);
    return `pin: ${THEME} lays ${PIN.kind} once; ${PIN.row} and package-lock.json both pin ${PIN.pkg} ${PIN.version}`;
  },

  // AC-5: every decision has the same state at BASE (stamp 0.109.0) and at HEAD (stamp 0.112.0).
  states() {
    const before = workClone(root, BASE);
    const after = workClone(root);
    try {
      const a = states(before.dir);
      const b = states(after.dir);
      const ids = Object.keys(a.found);
      if (ids.length === 0) fail("states: the tool printed no decision state at BASE");
      for (const id of ids) {
        if (b.found[id] !== a.found[id]) fail(`states: ${id} is ${a.found[id]} at BASE and ${b.found[id] ?? "absent"} at HEAD`);
      }
      const added = Object.keys(b.found).filter((id) => !(id in a.found));
      if (added.length > 0) fail(`states: ${added.join(", ")} is new at HEAD`);
      return `states: each of the ${ids.length} decisions has the same state at ${BASE.slice(0, 8)} (${OLD_VERSION}) and at HEAD (${RELEASE.version})`;
    } finally {
      before.remove();
      after.remove();
    }
  },

  // AC-7: the installed plugin's audit says the same of the core decisions at BASE and at HEAD.
  audit() {
    const script = path.join(PLUGIN_DIR(), "scripts/audit.mjs");
    if (!existsSync(script)) fail(`audit: cannot read the installed plugin's audit at ${script}`);
    const before = workClone(root, BASE);
    const after = workClone(root);
    try {
      const line = (dir) => run("node", [script, "--target", dir], dir).out.split("\n").find((l) => l.startsWith("coverage: ")) ?? "(no coverage line)";
      const a = line(before.dir);
      const b = line(after.dir);
      if (b !== CORE) fail(`audit: HEAD says ${b}, not ${CORE}`);
      if (a !== CORE) fail(`audit: BASE says ${a}, not ${CORE}`);
    } finally {
      before.remove();
      after.remove();
    }
    return `audit: the installed plugin's audit says ${CORE} at ${BASE.slice(0, 8)} and at HEAD`;
  },

  // AC-6: the branch changes only the files of the matrix; the tool changes only the one file 0.112.0 changes.
  changes() {
    const from = git(root, "merge-base", "HEAD", "origin/main").trim();
    const changed = git(root, "diff", "--name-only", "--no-renames", from, "HEAD").split("\n").filter(Boolean);
    for (const file of changed) {
      const allowed = BRANCH_MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));
      if (!allowed) fail(`changes: the branch changes ${file}, outside the matrix`);
    }
    for (const file of UPGRADE_FILES) if (!changed.includes(file)) fail(`changes: the branch does not change ${file}`);
    const tool = git(root, "diff", "--name-only", from, "HEAD", "--", TOOL_FOLDER, GATE_STEP).split("\n").filter(Boolean);
    if (tool.join(",") !== TOOL_CHANGED.join(","))
      fail(`changes: the branch changes ${tool.join(", ") || "no file"} of the tool or the gate step, not ${TOOL_CHANGED.join(", ")}`);
    return `changes: from where it leaves main the branch changes ${changed.length} files, all in the matrix; of the tool only ${TOOL_CHANGED.join(", ")} changes and the gate step is unchanged`;
  },
};

const name = process.argv[2];
if (!measures[name]) {
  console.error(`usage: node do.mjs <${Object.keys(measures).join("|")}> [--root DIR]`);
  process.exit(2);
}
console.log(`${measures[name]()} (at ${head(root)})`);
