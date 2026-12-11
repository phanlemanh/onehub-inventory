// Shared helpers and the matrix written first for this record. Nothing here writes to the repository.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
// The repository this record lives in, worked out from where this file is.
export const ROOT = path.resolve(HERE, "../../..");
export const SLUG = "upgrade-design-assembly-0-140-2";

// ---- The matrix, written before any measure ran ----
// Where the branch leaves main: the merge of PR 286.
export const BASE = "1c411a0df92d3dda8a89454f21b03f6b77d6dfb5";
export const RELEASE = { version: "0.140.2", tool: "9e5c82443e947b4c35c2157a88489859a3d7613a", files: 77 };
export const OLD_VERSION = "0.112.0";
export const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/${RELEASE.version}`;
export const TOOL_FOLDER = "tools/design-assembly";
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const GATE_STEP = "mk/design-assembly.mk";
export const GATE = { decisions: 28, checks: 47 };
export const gateLine = ({ decisions, checks }) =>
  `design-assembly: ${decisions} decisions held by ${checks} checks, each seen failing on a changed copy`;
export const RATE = "determinism rate: 79/115 (69%)";
// The check 0.140.2 adds: a branch that changes a rule adds an entry on top of the release notes.
export const NOTES = { kind: "release-notes", file: "design/release-notes.md", top: "## 2026-12-11: upgraded to design-assembly 0.140.2", step: "<!-- design-assembly: upgrade 0.112.0 -> 0.140.2 -->", toolFiles: 40 };
export const NOTES_RULE = "table-density";
export const notesRed = (rule) =>
  `release-notes: this branch changes 1 rule(s) (decision:${rule}) and adds no entry on top of ${NOTES.file}: say what changed, why and who answered there`;
export const BREAK_DECISION = "raw-table";
export const CORE = "coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded)";
export const BREAK_CORE_ROW = "error-copy";
// The lengths block 0.140.2 writes into the stylesheet, and where its values come from.
export const CSS = "src/app/globals.css";
export const DEFAULTS = "design/defaults.json";
export const LENGTHS = { "--list-row": "2.75rem", "--focus-ring-width": "3px" };
export const ROW_SELECTOR = '[data-slot="table-body"] [data-slot="table-row"]';
export const LIST_ROW_SOURCE = { source: "owner-verdicts-2026-12-04", on: "2026-12-04" };
// Every file the branch may change against where it leaves main: what the upgrade wrote, the wiki log line, the record.
export const UPGRADE_FILES = [THEME, STAMP, NOTES.file, DEFAULTS, CSS, ".claude/rules/design-assembly.md"];
export const BRANCH_MAY_CHANGE = [
  ...UPGRADE_FILES,
  `${TOOL_FOLDER}/`,
  "wiki/log/2026-12-11-07-n-ng-c-ng-c-design-assembly-trong-kho-t.md",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-11-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-11-${SLUG}.md`,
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
  const dir = mkdtempSync(path.join(tmpdir(), "upgrade-0-140-2-"));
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
      // A case may put a folder of links in place of the link (fakePackage in two-way.mjs): unlink
      // each link in it first, so the removal never walks into the repository's node_modules.
      if (existsSync(modules) && !lstatSync(modules).isSymbolicLink())
        for (const name of readdirSync(modules)) if (lstatSync(path.join(modules, name)).isSymbolicLink()) rmSync(path.join(modules, name));
      rmSync(modules, { recursive: true, force: true });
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
