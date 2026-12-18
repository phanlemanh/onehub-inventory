// The measures of this record. `node do.mjs <measure> [--root DIR]`: green line and exit 0, or the
// pinned red line and exit 1. --root is where the measure looks (a break copy in two-way.mjs).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  BASE, BRANCH_MAY_CHANGE, CORE, GATE, GATE_STEP, NOTES, OLD_VERSION, PICTURES, PLUGIN_DIR, RATE, RELEASE, ROOT, STAMP,
  STATE_CHANGES, TOOL_FOLDER, UPGRADE_FILES, WAITING, WAITING_TOOL, blobId, gateLine, git, head, option, readJson, run,
  states, treeId, workClone,
} from "./lib.mjs";

const root = path.resolve(option("--root", ROOT));
const fail = (why) => {
  console.error(why);
  process.exit(1);
};
const gateSaid = (out) => out.split("\n").find((l) => l.startsWith("design-assembly: ")) ?? "(no gate line)";

const measures = {
  // AC-2: the gate holds the decisions by the checks it held before, and the determinism rate is the matrix's.
  gate() {
    const clone = workClone(root);
    try {
      const gate = run("node", ["tools/design-assembly/check.mjs"], clone.dir);
      if (gate.status !== 0 || !gate.out.includes(gateLine(GATE)))
        fail(`gate: the gate said «${gateSaid(gate.out)}» (exit ${gate.status}), not «${gateLine(GATE)}»`);
      const rate = run("node", ["tools/design-assembly/check.mjs", "--rate"], clone.dir);
      if (!rate.out.includes(RATE)) fail(`gate: the rate is not ${RATE}`);
    } finally {
      clone.remove();
    }
    return `gate: the gate holds ${GATE.decisions} decisions by ${GATE.checks} checks; ${RATE}`;
  },

  // AC-3: the tool folder is the installed plugin's 0.142.0, the stamp says so, the gate step is the template's.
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

  // AC-4: the release notes open with this upgrade's entry, which names the step, the one tool file and the plugin.
  notes() {
    const file = path.join(root, NOTES.file);
    if (!existsSync(file)) fail(`notes: ${NOTES.file} is not there`);
    const text = readFileSync(file, "utf8");
    const first = text.split("\n").find((l) => l.startsWith("## ")) ?? "(no entry)";
    if (first !== NOTES.top) fail(`notes: the top entry of ${NOTES.file} is «${first}», not «${NOTES.top}»`);
    const entry = text.slice(text.indexOf(NOTES.top)).split("\n## ")[0];
    for (const line of [NOTES.step, `- tool files: ${NOTES.toolFiles}`, `- plugin: design-assembly ${RELEASE.version}`])
      if (!entry.includes(line)) fail(`notes: the top entry of ${NOTES.file} does not say «${line}»`);
    // The notes are written by the tool: HEAD is the notes of BASE with this one entry on top, nothing lost below it.
    const before = git(root, "show", `${BASE}:${NOTES.file}`);
    if (text.replace(`${entry}\n## `, "## ") !== before)
      fail(`notes: ${NOTES.file} is not the notes of ${BASE.slice(0, 8)} with one entry on top`);
    return `notes: ${NOTES.file} opens with «${NOTES.top}», which names the step ${OLD_VERSION} -> ${RELEASE.version}, ${NOTES.toolFiles} tool file and the plugin, on top of the notes of ${BASE.slice(0, 8)} as they were`;
  },

  // AC-5: every decision has the same state at BASE (0.140.2) and at HEAD (0.142.0), but for the changes of the matrix.
  states() {
    const before = workClone(root, BASE);
    const after = workClone(root);
    try {
      const a = states(before.dir);
      const b = states(after.dir);
      const ids = Object.keys(a.found);
      if (ids.length === 0) fail("states: the tool printed no decision state at BASE");
      for (const id of ids) {
        const [was, is] = STATE_CHANGES[id] ?? [a.found[id], a.found[id]];
        if (a.found[id] !== was) fail(`states: ${id} is ${a.found[id]} at BASE, not ${was}`);
        if (b.found[id] !== is) fail(`states: ${id} is ${a.found[id]} at BASE and ${b.found[id] ?? "absent"} at HEAD`);
      }
      const added = Object.keys(b.found).filter((id) => !(id in a.found));
      if (added.length > 0) fail(`states: ${added.join(", ")} is new at HEAD`);
      const moved = Object.entries(STATE_CHANGES).map(([id, [was, is]]) => `${id} ${was} -> ${is}`);
      const but = moved.length === 0 ? "" : `, but ${moved.join(", ")}`;
      return `states: each of the ${ids.length} decisions has the same state at ${BASE.slice(0, 8)} (${OLD_VERSION}) and at HEAD (${RELEASE.version})${but}`;
    } finally {
      before.remove();
      after.remove();
    }
  },

  // AC-6: the waiting list reads as before (every question keeps the mark 0.140.2 gives it, none has a problem), and
  // a question of references may now show pictures, held as spec 0036 says.
  async waiting() {
    const before = workClone(root, BASE);
    try {
      const old = await import(pathToFileURL(path.join(before.dir, WAITING_TOOL)).href);
      const now = await import(pathToFileURL(path.join(root, WAITING_TOOL)).href);
      const files = readdirSync(path.join(root, WAITING)).filter((f) => f.endsWith(".json")).sort();
      if (files.length === 0) fail(`waiting: ${WAITING} holds no question`);
      for (const name of files) {
        const at = `${WAITING}/${name}`;
        const row = readJson(path.join(root, at));
        // A question filed before 0.142.0 shows none of the new keys, and keeps the mark it was filed with; one that
        // shows them is new, and is held by its problems below.
        const shows = ["pictures", "trial", "no_trial"].some((key) => key in row);
        if (!shows && now.filedMark(row) !== old.filedMark(row)) fail(`waiting: the mark of ${at} is not the one ${OLD_VERSION} gives`);
        const found = now.rowProblems(row, at);
        if (found.length > 0) fail(`waiting: ${found.join("; ")}`);
      }
      const shown = {
        id: "probe", question: "?", recommendation: "keep", basis: "the probe",
        pictures: { sources: ["a.png"], keep: ["keep-360.png"], change: ["change-360.png"], recommends: "change" },
        trial: { path: "/proto/x", file: "src/app/x/page.tsx" },
      };
      if (now.picturesProblem(shown) !== null) fail(`waiting: the tool refuses a question of references written right: ${now.picturesProblem(shown)}`);
      // The keys are in the mark of a question that shows them: a picture changed after the answer changes the mark.
      const other = { ...shown, pictures: { ...shown.pictures, change: ["change-1440.png"] } };
      if (now.filedMark(other) === now.filedMark(shown)) fail("waiting: the tool leaves the pictures out of the mark of a question that shows them");
      const cases = [
        [{ ...shown, pictures: { ...shown.pictures, keep: [] } }, PICTURES.noKeep, "a question with no picture of the screen as it stands"],
        [{ ...shown, no_trial: "why" }, PICTURES.both, "a question that shows the change and says why it does not"],
        [{ ...shown, pictures: undefined }, PICTURES.trialAlone, "a trial page with no pictures"],
      ];
      for (const [row, says, what] of cases) if (now.picturesProblem(row) !== says) fail(`waiting: the tool takes ${what}`);
      return `waiting: each of the ${files.length} questions of ${WAITING} keeps the mark ${OLD_VERSION} gives it and has no problem at HEAD; a question of references that shows pictures is taken and its pictures are in its mark, and the tool refuses one with no picture of the screen as it stands, one that shows the change and says why it does not, and a trial page with no pictures`;
    } finally {
      before.remove();
    }
  },

  // AC-8: the installed plugin's audit says the same of the core decisions at BASE and at HEAD.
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

  // AC-7: the branch changes only the files of the matrix; the tool changes as many files as the notes say; the gate step does not change.
  changes() {
    const from = git(root, "merge-base", "HEAD", "origin/main").trim();
    const changed = git(root, "diff", "--name-only", "--no-renames", from, "HEAD").split("\n").filter(Boolean);
    for (const file of changed) {
      const allowed = BRANCH_MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));
      if (!allowed) fail(`changes: the branch changes ${file}, outside the matrix`);
    }
    for (const file of UPGRADE_FILES) if (!changed.includes(file)) fail(`changes: the branch does not change ${file}`);
    const tool = changed.filter((f) => f.startsWith(`${TOOL_FOLDER}/`));
    if (tool.length !== NOTES.toolFiles) fail(`changes: the branch changes ${tool.length} files of the tool, and the notes say ${NOTES.toolFiles}`);
    if (changed.includes(GATE_STEP)) fail(`changes: the branch changes ${GATE_STEP}`);
    return `changes: from where it leaves main the branch changes ${changed.length} files, all in the matrix; ${tool.length} of them is the tool's, as the notes say, and the gate step is unchanged`;
  },
};

const name = process.argv[2];
if (!measures[name]) {
  console.error(`usage: node do.mjs <${Object.keys(measures).join("|")}> [--root DIR]`);
  process.exit(2);
}
console.log(`${await measures[name]()} (at ${head(root)})`);
