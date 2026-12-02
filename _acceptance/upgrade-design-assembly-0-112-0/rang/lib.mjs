// Shared helpers and the matrix written first for this record. Nothing here writes to the repository.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
// The repository this record lives in, worked out from where this file is.
export const ROOT = path.resolve(HERE, "../../..");
export const SLUG = "upgrade-design-assembly-0-112-0";

// ---- The matrix, written before any measure ran ----
// Where the branch left main: the merge of PR 161.
export const BASE = "47a61c123d688b4ff77dccda05cf9cb069b2781c";
export const RELEASE = { version: "0.112.0", tool: "6baeb3b8182f53ae6f558f0d6803cd6e69f46a43", files: 64 };
export const OLD_VERSION = "0.109.0";
export const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/${RELEASE.version}`;
export const TOOL_FOLDER = "tools/design-assembly";
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const GATE_STEP = "mk/design-assembly.mk";
export const GATE = { decisions: 27, checks: 45 };
export const gateLine = ({ decisions, checks }) =>
  `design-assembly: ${decisions} decisions held by ${checks} checks, each seen failing on a changed copy`;
export const RATE = "determinism rate: 65/84 (77%)";
export const PIN = { kind: "icon-set-pin", row: "design/sources/lucide-react.json", pkg: "lucide-react", version: "1.70.0" };
export const BREAK_VERSION = "1.69.0";
export const pinRed = `ledger-shapes: ${PIN.row} pins ${PIN.pkg} at ${PIN.version}, and package-lock.json pins ${BREAK_VERSION}`;
export const BREAK_DECISION = "raw-table";
export const CORE = "coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded)";
export const BREAK_CORE_ROW = "error-copy";
// Every file the branch may change against where it leaves main: the files the two upgrades wrote, the wiki log line, the record.
export const TOOL_CHANGED = ["tools/design-assembly/waiting.mjs"];
export const UPGRADE_FILES = [THEME, STAMP, ...TOOL_CHANGED];
export const BRANCH_MAY_CHANGE = [
  ...UPGRADE_FILES,
  "wiki/log/2026-12-02-04-n-ng-tem-design-assembly-0-109-0-0-112-0.md",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-02-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-02-${SLUG}.md`,
];

// ---- Helpers ----
export function option(name, fallback = null) {
  const at = process.argv.indexOf(name);
  return at === -1 ? fallback : process.argv[at + 1];
}

export function git(dir, ...args) {
  const r = spawnSync("git", ["-C", dir, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${(r.stderr || "").trim()}`);
  return r.stdout;
}

export function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, ...env } });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

const object = (kind, body) => createHash("sha1").update(`${kind} ${body.length}\0`).update(body).digest();
export const blobId = (file) => object("blob", readFileSync(file)).toString("hex");

// The id git gives a folder from the files on disk, and how many files it holds.
export function treeId(dir) {
  let files = 0;
  const walk = (at) => {
    const entries = readdirSync(at).map((name) => {
      const full = path.join(at, name);
      const isFolder = statSync(full).isDirectory();
      if (!isFolder) files += 1;
      return {
        name,
        key: isFolder ? `${name}/` : name,
        mode: isFolder ? "40000" : "100644",
        id: isFolder ? walk(full) : object("blob", readFileSync(full)),
      };
    });
    entries.sort((a, b) => Buffer.compare(Buffer.from(a.key), Buffer.from(b.key)));
    return object("tree", Buffer.concat(entries.flatMap((e) => [Buffer.from(`${e.mode} ${e.name}\0`), e.id])));
  };
  return { id: walk(dir).toString("hex"), files };
}

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

// A clone sharing this repository's objects, checked out at `rev`, node_modules linked in and the
// derived design files drawn, so the tool runs there as make check runs it. Removing it unlinks
// node_modules first, so nothing the link points at is touched.
export function workClone(root, rev = "HEAD") {
  const dir = mkdtempSync(path.join(tmpdir(), "upgrade-0-111-0-"));
  git(root, "clone", "-q", "--shared", "--no-checkout", root, dir);
  git(dir, "checkout", "-q", git(root, "rev-parse", rev).trim());
  const modules = path.join(dir, "node_modules");
  symlinkSync(path.join(root, "node_modules"), modules);
  appendFileSync(path.join(dir, ".git/info/exclude"), "\nnode_modules\n");
  const main = spawnSync("git", ["-C", root, "rev-parse", "origin/main"], { encoding: "utf8" });
  if (main.status === 0) git(dir, "update-ref", "refs/remotes/origin/main", main.stdout.trim());
  const drawn = run("node", ["tools/design-assembly/derived.mjs", "--quiet"], dir);
  if (drawn.status !== 0) throw new Error(`derived files in the clone: ${drawn.out.trim()}`);
  return {
    dir,
    remove() {
      rmSync(modules, { force: true });
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export const head = (root) => git(root, "rev-parse", "HEAD").trim().slice(0, 12);

// The state of every decision the tool prints with --rate, as { id: state }.
export function states(root) {
  const r = run("node", ["tools/design-assembly/check.mjs", "--rate"], root);
  const found = {};
  for (const line of r.out.split("\n")) {
    const m = line.match(/^\s{2}(held|claimed|recorded|not held|FAILING|BYPASSED)\s+(?:standard|closed|judgment|formula)\s+(\S+)/);
    if (m) found[m[2]] = m[1];
  }
  return { out: r.out, status: r.status, found };
}
