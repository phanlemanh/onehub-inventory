// The measures of this record. `node do.mjs <measure> [--root DIR]`: green line and exit 0, or the
// pinned red line and exit 1. --root is where the measure looks (a break copy in two-way.mjs).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  BASE, BRANCH_MAY_CHANGE, CORE, CSS, DEFAULTS, GATE, GATE_STEP, LENGTHS, LIST_ROW_SOURCE, NOTES, OLD_VERSION, PLUGIN_DIR,
  RATE, RELEASE, ROOT, ROW_SELECTOR, STAMP, THEME, TOOL_FOLDER, UPGRADE_FILES, blobId, gateLine, git, head, option, readJson,
  run, states, treeId, workClone,
} from "./lib.mjs";

const root = path.resolve(option("--root", ROOT));
const fail = (why) => {
  console.error(why);
  process.exit(1);
};
const gateSaid = (out) => out.split("\n").find((l) => l.startsWith("design-assembly: ")) ?? "(no gate line)";

const measures = {
  // AC-2: the gate holds 28 decisions by 47 checks, and the determinism rate is 79/115.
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

  // AC-3: the tool folder is the installed plugin's 0.140.2, the stamp says so, the gate step is the template's.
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

  // AC-4: the theme lays the release-notes check once, and the notes open with this upgrade's entry.
  notes() {
    const theme = readJson(path.join(root, THEME));
    const found = Object.values(theme.checks ?? {}).flat().filter((c) => c?.kind === NOTES.kind);
    if (found.length !== 1) fail(`notes: ${THEME} holds ${found.length} ${NOTES.kind} checks, not 1`);
    const file = path.join(root, NOTES.file);
    if (!existsSync(file)) fail(`notes: ${NOTES.file} is not there`);
    const text = readFileSync(file, "utf8");
    const first = text.split("\n").find((l) => l.startsWith("## ")) ?? "(no entry)";
    if (first !== NOTES.top) fail(`notes: the top entry of ${NOTES.file} is «${first}», not «${NOTES.top}»`);
    const entry = text.slice(text.indexOf(NOTES.top)).split("\n## ")[0];
    for (const line of [NOTES.step, `- tool files: ${NOTES.toolFiles}`, `- plugin: design-assembly ${RELEASE.version}`])
      if (!entry.includes(line)) fail(`notes: the top entry of ${NOTES.file} does not say «${line}»`);
    return `notes: ${THEME} lays ${NOTES.kind} once; ${NOTES.file} opens with «${NOTES.top}», which names the step ${OLD_VERSION} -> ${RELEASE.version}, ${NOTES.toolFiles} tool files and the plugin`;
  },

  // AC-5: every decision has the same state at BASE (stamp 0.112.0) and at HEAD (stamp 0.140.2).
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

  // AC-6: the branch changes only the files of the matrix; the tool changes as many files as the notes say; the gate step does not change.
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
    return `changes: from where it leaves main the branch changes ${changed.length} files, all in the matrix; ${tool.length} of them are the tool's, as the notes say, and the gate step is unchanged`;
  },

  // AC-8: the lengths block declares the two lengths, the list row's comes from the owner's words, and no
  // element of src/ carries the slot the block's row rule selects, so the block changes nothing seen.
  lengths() {
    const css = readFileSync(path.join(root, CSS), "utf8");
    const block = css.match(/\/\* design-assembly:lengths[\s\S]*?\/\* end design-assembly:lengths \*\//)?.[0];
    if (!block) fail(`lengths: ${CSS} has no design-assembly:lengths block`);
    for (const [token, value] of Object.entries(LENGTHS)) {
      const said = block.match(new RegExp(`${token}:\\s*([^;]+);`))?.[1]?.trim();
      if (said !== value) fail(`lengths: the block sets ${token} to ${said ?? "nothing"}, not ${value}`);
    }
    if (!block.includes(ROW_SELECTOR)) fail(`lengths: the block's row rule does not select ${ROW_SELECTOR}`);
    const row = (readJson(path.join(root, DEFAULTS)).defaults ?? []).find((d) => d.token === "--list-row");
    if (row?.value !== LENGTHS["--list-row"] || row?.source !== LIST_ROW_SOURCE.source || row?.on !== LIST_ROW_SOURCE.on)
      fail(`lengths: ${DEFAULTS} gives --list-row ${row?.value} from ${row?.source} on ${row?.on}, not ${LENGTHS["--list-row"]} from ${LIST_ROW_SOURCE.source} on ${LIST_ROW_SOURCE.on}`);
    // The slot reaches an element however it is written: an attribute, an object key, a variable, a
    // spread. So in src/ any string literal "table-row" counts, whatever quote it takes; in a package
    // the slot's name next to "table-row" counts. A length counts wherever it is read.
    const slotInSrc = /["'`]table-row["'`]/;
    const slotInPackage = /data-slot[^\n]{0,40}table-row|table-row[^\n]{0,40}data-slot/;
    const consumer = /var\(\s*--(list-row|focus-ring-width)\s*[,)]|\(--list-row\)|length:--focus-ring-width/;
    const walk = (dir, pattern, into) => {
      for (const name of readdirSync(dir)) {
        if (name === ".git") continue;
        const full = path.join(dir, name);
        const kind = statSync(full);
        if (kind.isDirectory()) walk(full, pattern, into);
        else if (pattern.test(name)) into.push(full);
      }
      return into;
    };
    const src = walk(path.join(root, "src"), /\.(tsx?|jsx?|mjs|cjs|css)$/, []);
    for (const full of src) {
      const rel = path.relative(root, full);
      const text = readFileSync(full, "utf8");
      // The block itself names the slot and the lengths; only what lies outside it can draw them.
      const outside = rel === CSS ? text.replace(block, "") : text;
      if (slotInSrc.test(outside)) fail(`lengths: ${rel} carries data-slot="table-row", so the block's row rule sets a height there`);
      if (consumer.test(outside)) fail(`lengths: ${rel} uses a length of the block, so the block changes what it draws`);
    }
    // The packages a page can draw from: the dependencies, and the packages the stylesheet imports.
    const pkg = readJson(path.join(root, "package.json"));
    const imported = [...css.matchAll(/@import\s+["']([^"'.][^"']*)["']/g)].map((m) => m[1].split("/").slice(0, m[1].startsWith("@") ? 2 : 1).join("/"));
    const packages = [...new Set([...Object.keys(pkg.dependencies ?? {}), ...imported])].sort();
    const modules = path.join(root, "node_modules");
    let scanned = 0;
    for (const name of packages) {
      const dir = path.join(modules, name);
      if (!existsSync(dir)) fail(`lengths: cannot read the package ${name} in node_modules`);
      for (const full of walk(dir, /\.(m?js|cjs|css)$/, [])) {
        scanned += 1;
        const text = readFileSync(full, "utf8");
        const rel = path.relative(root, full);
        if (slotInPackage.test(text)) fail(`lengths: ${rel} carries data-slot="table-row", so the block's row rule sets a height there`);
        if (full.endsWith(".css") && consumer.test(text)) fail(`lengths: ${rel} uses a length of the block, so the block changes what it draws`);
      }
    }
    return `lengths: ${CSS} sets --list-row ${LENGTHS["--list-row"]} (${DEFAULTS}: ${LIST_ROW_SOURCE.source}) and --focus-ring-width ${LENGTHS["--focus-ring-width"]}; none of ${src.length} files of src/ and ${scanned} files of ${packages.length} packages carries data-slot="table-row" or uses either length, so the block changes nothing seen`;
  },
};

const name = process.argv[2];
if (!measures[name]) {
  console.error(`usage: node do.mjs <${Object.keys(measures).join("|")}> [--root DIR]`);
  process.exit(2);
}
console.log(`${measures[name]()} (at ${head(root)})`);
