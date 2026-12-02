// The measures of this record. `node do.mjs <measure> [--root DIR]`: green line and exit 0, or the
// pinned red line and exit 1. --root is where the measure looks (a break copy in two-way.mjs).
// Nothing here writes to the repository: init runs only in a throwaway clone.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../../..");
export const SLUG = "declare-design-assembly-plugin";

// ---- The matrix, written before any measure ran ----
export const BASE = "47a61c123d688b4ff77dccda05cf9cb069b2781c";
export const SETTINGS = ".claude/settings.json";
export const MCP = ".mcp.json";
export const LEDGER = "design/decisions.yaml";
export const PLUGIN = "design-assembly@design-assembly";
export const MARKET = { name: "design-assembly", source: { source: "github", repo: "phanlemanh/design-assembly" } };
// The four questions of the waiting list the owner answered, and the row init writes for each.
export const ANSWERED = [
  { id: "repo-declares", source: "declares:design-assembly" },
  { id: "plug-reference", source: "plug:none" },
  { id: "plug-screen-build", source: "plug:rules-page" },
  { id: "plug-design-review", source: "plug:review" },
];
export const ANSWER = { answer: "keep", by: "Manh Phan", on: "2026-12-02" };
export const NOTE = `confirmed by ${ANSWER.by} on ${ANSWER.on}`;
export const GATE_LINE = "design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy";
export const BRANCH_MAY_CHANGE = [
  SETTINGS,
  LEDGER,
  ...ANSWERED.map((q) => `design/waiting/${q.id}.json`),
  "wiki/log/2026-12-02-04-khai-plugin-design-assembly-cho-c-i-qua.md",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-02-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-02-${SLUG}.md`,
];
const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/0.111.0`;

// ---- Helpers ----
const option = (name, fallback = null) => {
  const at = process.argv.indexOf(name);
  return at === -1 ? fallback : process.argv[at + 1];
};
function git(dir, ...args) {
  const r = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout;
}
const run = (cmd, args, cwd, env = {}) => {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...env } });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};
const show = (root, rev, file) => {
  const r = spawnSync("git", ["-C", root, "show", `${rev}:${file}`], { encoding: "utf8" });
  return r.status === 0 ? r.stdout : null;
};
const fail = (why) => {
  console.error(why);
  process.exit(1);
};
// A clone sharing objects, checked out at HEAD of `root`, node_modules linked in.
function workClone(root) {
  const dir = mkdtempSync(path.join(tmpdir(), "declare-da-"));
  git(root, "clone", "-q", "--shared", "--no-checkout", root, dir);
  git(dir, "checkout", "-q", git(root, "rev-parse", "HEAD").trim());
  git(dir, "update-ref", "refs/remotes/origin/main", git(root, "rev-parse", "origin/main").trim());
  const modules = path.join(dir, "node_modules");
  symlinkSync(path.join(root, "node_modules"), modules);
  appendFileSync(path.join(dir, ".git/info/exclude"), "\nnode_modules\n");
  return {
    dir,
    remove() {
      rmSync(modules, { force: true });
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
const root = path.resolve(option("--root", ROOT));

// The marketplace as this machine installed it: its manifest names the marketplace and its plugins.
const MARKET_DIR = () => process.env.DA_MARKET ?? `${process.env.HOME}/.claude/plugins/marketplaces/design-assembly`;

const measures = {
  // AC-2: settings gain exactly the marketplace and the enabled plugin; nothing else in settings or .mcp.json moves.
  settings() {
    const before = JSON.parse(show(root, BASE, SETTINGS));
    const after = JSON.parse(readFileSync(path.join(root, SETTINGS), "utf8"));
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (key === "enabledPlugins" || key === "extraKnownMarketplaces") continue;
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) fail(`settings: ${key} changed`);
    }
    const plugins = { ...after.enabledPlugins };
    if (plugins[PLUGIN] !== true) fail(`settings: ${PLUGIN} is not enabled`);
    delete plugins[PLUGIN];
    if (JSON.stringify(plugins) !== JSON.stringify(before.enabledPlugins)) fail("settings: enabledPlugins changed beyond the plugin");
    const markets = { ...after.extraKnownMarketplaces };
    if (JSON.stringify(markets[MARKET.name]) !== JSON.stringify({ source: MARKET.source }))
      fail(`settings: the marketplace ${MARKET.name} is not ${JSON.stringify(MARKET.source)}`);
    delete markets[MARKET.name];
    if (JSON.stringify(markets) !== JSON.stringify(before.extraKnownMarketplaces)) fail("settings: extraKnownMarketplaces changed beyond the marketplace");
    const mcpBefore = show(root, BASE, MCP);
    const mcpAfter = existsSync(path.join(root, MCP)) ? readFileSync(path.join(root, MCP), "utf8") : null;
    if (mcpBefore !== mcpAfter) fail(`settings: ${MCP} changed`);
    // The name Claude Code resolves: plugin@marketplace, as the installed manifests name them.
    const marketFile = path.join(MARKET_DIR(), ".claude-plugin/marketplace.json");
    if (!existsSync(marketFile)) fail(`settings: cannot read the installed marketplace manifest at ${marketFile}`);
    const market = JSON.parse(readFileSync(marketFile, "utf8"));
    const pluginName = JSON.parse(readFileSync(path.join(PLUGIN_DIR(), ".claude-plugin/plugin.json"), "utf8")).name;
    const [wantPlugin, wantMarket] = PLUGIN.split("@");
    if (market.name !== wantMarket || !market.plugins?.some((p) => p.name === wantPlugin) || pluginName !== wantPlugin)
      fail(`settings: ${PLUGIN} is not what the installed manifests name (marketplace ${market.name}, plugin ${pluginName})`);
    return `settings: ${SETTINGS} gains ${PLUGIN} and the marketplace ${MARKET.source.repo}, nothing else; permissions, hooks and ${MCP} are as at ${BASE.slice(0, 8)}; the installed manifests name ${PLUGIN}`;
  },

  // AC-3: the ledger gains the four rows with the owner's answer as it stood at BASE, and those questions leave the waiting list.
  ledger() {
    const before = show(root, BASE, LEDGER);
    const after = readFileSync(path.join(root, LEDGER), "utf8");
    if (!after.startsWith(before)) fail(`ledger: ${LEDGER} changes a line it had at ${BASE.slice(0, 8)}`);
    const added = after.slice(before.length);
    const rows = added.split(/\n(?= {2}- id: )/).map((t) => t.trim()).filter(Boolean);
    if (rows.length !== ANSWERED.length) fail(`ledger: ${rows.length} rows added, not ${ANSWERED.length}`);
    ANSWERED.forEach((q, i) => {
      const want = `- id: ${q.id}\n    layer: governance\n    kind: judgment\n    source: "${q.source}"\n    note: "${NOTE}"`;
      if (rows[i] !== want) fail(`ledger: the row ${q.id} is not what the owner's answer gives:\n${rows[i]}`);
      const asked = JSON.parse(show(root, BASE, `design/waiting/${q.id}.json`) ?? "null");
      if (!asked || asked.answer !== ANSWER.answer || asked.by !== ANSWER.by || asked.on !== ANSWER.on)
        fail(`ledger: ${q.id} had no answer ${ANSWER.answer} by ${ANSWER.by} on ${ANSWER.on} at ${BASE.slice(0, 8)}`);
      if (existsSync(path.join(root, `design/waiting/${q.id}.json`))) fail(`ledger: ${q.id} still waits`);
    });
    return `ledger: ${LEDGER} gains ${ANSWERED.length} rows (${ANSWERED.map((q) => q.id).join(", ")}), each the owner's answer keep by ${ANSWER.by} on ${ANSWER.on} as the waiting list held it; those questions left the waiting list`;
  },

  // AC-4: init run again on HEAD with the same answer writes no byte.
  again() {
    const init = path.join(PLUGIN_DIR(), "scripts/init.mjs");
    if (!existsSync(init)) fail(`again: cannot read the installed plugin's init at ${init}`);
    const clone = workClone(root);
    try {
      const r = run("node", [init, "--target", clone.dir, "--session"], clone.dir);
      if (![0, 1].includes(r.status)) fail(`again: init ended ${r.status}: ${r.out.trim().split("\n").slice(-2).join(" ")}`);
      const moved = git(clone.dir, "status", "--porcelain").trimEnd();
      if (moved) fail(`again: init run again on HEAD with the same answer writes ${moved.split("\n").map((l) => l.slice(3)).join(", ")}`);
    } finally {
      clone.remove();
    }
    return "again: init run again on HEAD with the same answer writes no byte";
  },

  // AC-5: the branch changes only the files of the matrix.
  changes() {
    const from = git(root, "merge-base", "HEAD", "origin/main").trim();
    const changed = git(root, "diff", "--name-only", "--no-renames", from, "HEAD").split("\n").filter(Boolean);
    for (const file of changed) {
      const allowed = BRANCH_MAY_CHANGE.some((p) => (p.endsWith("/") ? file.startsWith(p) : file === p));
      if (!allowed) fail(`changes: the branch changes ${file}, outside the matrix`);
    }
    for (const file of [SETTINGS, LEDGER]) if (!changed.includes(file)) fail(`changes: the branch does not change ${file}`);
    return `changes: from where it leaves main the branch changes ${changed.length} files, all in the matrix`;
  },
};

const name = process.argv[2];
if (!measures[name]) {
  console.error(`usage: node do.mjs <${Object.keys(measures).join("|")}> [--root DIR]`);
  process.exit(2);
}
console.log(`${measures[name]()} (at ${git(root, "rev-parse", "HEAD").trim().slice(0, 12)})`);
