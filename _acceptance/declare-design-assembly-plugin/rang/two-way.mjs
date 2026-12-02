// Each measure both ways on the same fixture: green on a clone of HEAD as it is, red with its pinned
// message on a clone where one thing is broken and committed. `node two-way.mjs [--only <measure>]`.
// The clones share objects; the repository itself is never written.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../..");
const DO = path.join(HERE, "do.mjs");
const BASE = "47a61c123d688b4ff77dccda05cf9cb069b2781c";

const git = (dir, ...args) => {
  const r = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout;
};
const clone = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "declare-da-two-way-"));
  git(ROOT, "clone", "-q", "--shared", ROOT, dir);
  git(dir, "checkout", "-q", git(ROOT, "rev-parse", "HEAD").trim());
  git(dir, "update-ref", "refs/remotes/origin/main", git(ROOT, "rev-parse", "origin/main").trim());
  // The measures link node_modules from the root they read; give the clone the repository's.
  spawnSync("ln", ["-s", path.join(ROOT, "node_modules"), path.join(dir, "node_modules")]);
  writeFileSync(path.join(dir, ".git/info/exclude"), "node_modules\n", { flag: "a" });
  return { dir, remove: () => (rmSync(path.join(dir, "node_modules"), { force: true }), rmSync(dir, { recursive: true, force: true })) };
};
const edit = (dir, file, fn) => writeFileSync(path.join(dir, file), fn(readFileSync(path.join(dir, file), "utf8")));
const json = (fn) => (text) => `${JSON.stringify(fn(JSON.parse(text)), null, 2)}\n`;
const commit = (dir) => {
  git(dir, "add", "-A");
  git(dir, "-c", "user.name=probe", "-c", "user.email=probe@example.invalid", "commit", "-qm", "probe", "--no-verify");
};
const fromBase = (dir, ...files) => git(dir, "checkout", "-q", BASE, "--", ...files);


// Main moves on (a commit on top of origin/main that touches README.md) and the branch merges it.
const mergedMain = (d) => {
  const id = ["-c", "user.name=probe", "-c", "user.email=probe@example.invalid"];
  const tip = git(d, "rev-parse", "HEAD").trim();
  git(d, "checkout", "-q", "--detach", "refs/remotes/origin/main");
  writeFileSync(path.join(d, "README.md"), `${readFileSync(path.join(d, "README.md"), "utf8")}\nmain moved\n`);
  git(d, ...id, "commit", "-qam", "main moved", "--no-verify");
  const moved = git(d, "rev-parse", "HEAD").trim();
  git(d, "update-ref", "refs/remotes/origin/main", moved);
  git(d, "checkout", "-q", tip);
  git(d, ...id, "merge", "-q", "--no-edit", "--no-verify", moved);
};

const CASES = {
  settings: [
    { why: "a hook changed", brk: (d) => edit(d, ".claude/settings.json", json((s) => ((s.hooks = { ...s.hooks, Probe: [] }), s))), says: "settings: hooks changed" },
    { why: "the ref of delivery-loop dropped", brk: (d) => edit(d, ".claude/settings.json", json((s) => (delete s.extraKnownMarketplaces["delivery-loop"].source.ref, s))), says: "settings: extraKnownMarketplaces changed beyond the marketplace" },
    { why: "a marketplace manifest that names another plugin", env: "market", says: "settings: design-assembly@design-assembly is not what the installed manifests name" },
    { why: "a permission added", brk: (d) => edit(d, ".claude/settings.json", json((s) => ((s.permissions.allow = [...(s.permissions.allow ?? []), "Bash(probe:*)"]), s))), says: "settings: permissions changed" },
    { why: "the marketplace pinned to another repo", brk: (d) => edit(d, ".claude/settings.json", json((s) => ((s.extraKnownMarketplaces["design-assembly"].source.repo = "someone/else"), s))), says: "settings: the marketplace design-assembly is not" },
    { why: "the plugin not enabled", brk: (d) => edit(d, ".claude/settings.json", json((s) => (delete s.enabledPlugins["design-assembly@design-assembly"], s))), says: "settings: design-assembly@design-assembly is not enabled" },
  ],
  ledger: [
    { why: "an old row changed", brk: (d) => edit(d, "design/decisions.yaml", (t) => t.replace(/( {2}- id: structure-first\n(?: {4}.*\n)*? {4}note: ")/, "$1probe ")), says: "ledger: design/decisions.yaml changes a line it had at 47a61c12" },
    { why: "a row names another person", brk: (d) => edit(d, "design/decisions.yaml", (t) => t.replace('note: "confirmed by Manh Phan on 2026-12-02"', 'note: "confirmed by [Tên] on 2026-12-02"')), says: "ledger: the row repo-declares is not what the owner's answer gives" },
    { why: "an answered question still waits", brk: (d) => fromBase(d, "design/waiting/plug-reference.json"), says: "ledger: plug-reference still waits" },
  ],
  again: [
    { why: "only the ledger taken back to main", brk: (d) => fromBase(d, "design/decisions.yaml"), says: "again: init run again on HEAD with the same answer writes design/waiting/repo-declares.json" },
    { why: "the declaration taken back to main", brk: (d) => fromBase(d, ".claude/settings.json", "design/decisions.yaml", "design/waiting"), says: "again: init run again on HEAD with the same answer writes .claude/settings.json, design/decisions.yaml, design/waiting/" },
  ],
  changes: [
    { why: "main merged into the branch", brk: (d) => mergedMain(d), green: true, says: "changes: from where it leaves main the branch changes" },
    { why: "a file outside the matrix", brk: (d) => edit(d, "README.md", (t) => `${t}\nprobe\n`), says: "changes: the branch changes README.md, outside the matrix" },
  ],
};

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
let bad = 0;
// A marketplace manifest that names another plugin, for the case that reads the installed manifests.
const otherMarket = (dir) => {
  mkdirSync(path.join(dir, "market/.claude-plugin"), { recursive: true });
  writeFileSync(path.join(dir, "market/.claude-plugin/marketplace.json"), JSON.stringify({ name: "design-assembly", plugins: [{ name: "other-plugin" }] }));
  return { DA_MARKET: path.join(dir, "market") };
};
const runDo = (measure, dir, env = {}) => {
  const r = spawnSync("node", [DO, measure, "--root", dir], { encoding: "utf8", env: { ...process.env, ...env } });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
};
for (const [measure, cases] of Object.entries(CASES)) {
  if (only && only !== measure) continue;
  const green = clone();
  try {
    const r = runDo(measure, green.dir);
    if (r.status !== 0) bad += 1;
    console.log(`${r.status === 0 ? "held" : "NOT HELD"}: ${measure} as it is (${r.status === 0 ? "green" : `red: ${r.out}`})`);
  } finally {
    green.remove();
  }
  for (const c of cases) {
    const copy = clone();
    try {
      c.brk?.(copy.dir);
      if (!c.green && c.brk) commit(copy.dir);
      const env = c.env === "market" ? otherMarket(copy.dir) : {};
      const r = runDo(measure, copy.dir, env);
      const ok = c.green ? r.status === 0 && r.out.includes(c.says) : r.status === 1 && r.out.includes(c.says);
      if (!ok) bad += 1;
      console.log(`${ok ? "held" : "NOT HELD"}: ${measure} with ${c.why} (${c.green ? "green" : "red"}: ${r.out.split("\n")[0]})`);
    } finally {
      copy.remove();
    }
  }
}
if (bad > 0) {
  console.error(`two-way: ${bad} case(s) not held`);
  process.exit(1);
}
