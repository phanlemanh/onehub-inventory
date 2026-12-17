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
export const SLUG = "upgrade-design-assembly-0-142-0";

// ---- The matrix, written before any measure ran ----
// Where the branch leaves main, whose tool is 0.140.2: set again at each merge of main into the branch.
export const BASE = "3b016c4a11dc6aa474f6fe7ce9ec6eff36d85524";
export const RELEASE = { version: "0.142.0", tool: "acc559253bd36d89c8a4ee6e247fa04cdc100b16", files: 77 };
export const OLD_VERSION = "0.140.2";
export const PLUGIN_DIR = () =>
  process.env.DA_PLUGIN ?? `${process.env.HOME}/.claude/plugins/cache/design-assembly/design-assembly/${RELEASE.version}`;
export const TOOL_FOLDER = "tools/design-assembly";
export const WAITING_TOOL = `${TOOL_FOLDER}/waiting.mjs`;
export const WAITING = "design/waiting";
export const STAMP = "design/tool-stamp.json";
export const THEME = "design/theme.json";
export const GATE_STEP = "mk/design-assembly.mk";
export const GATE = { decisions: 28, checks: 47 };
export const gateLine = ({ decisions, checks }) =>
  `design-assembly: ${decisions} decisions held by ${checks} checks, each seen failing on a changed copy`;
export const RATE = "determinism rate: 80/119 (67%)";
// The one tool file 0.142.0 changes, and the entry it adds on top of the release notes.
export const NOTES = {
  file: "design/release-notes.md",
  top: "## 2026-12-12: upgraded to design-assembly 0.142.0",
  step: "<!-- design-assembly: upgrade 0.140.2 -> 0.142.0 -->",
  toolFiles: 1,
};
// The decisions whose state the upgrade changes: none. (The preview, run in a worktree whose derived files were
// not drawn, said component-manifest FAILING -> held; on clones with the files drawn, as make check runs, it is held on both.)
export const STATE_CHANGES = {};
export const BREAK_DECISION = "raw-table";
export const CORE = "coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded)";
export const BREAK_CORE_ROW = "error-copy";
// The keys a question of references shows with (spec 0036), and the messages the tool gives a wrong one.
export const PICTURES = {
  noKeep: "pictures name the pictures of the sources, and of the screen as it stands",
  both: "a question shows the change, or says why it does not (no_trial); one of the two",
  trialAlone: "a trial page with no pictures",
};
// Every file the branch may change against where it leaves main: what the upgrade wrote, the wiki log line, the record.
export const UPGRADE_FILES = [WAITING_TOOL, STAMP, NOTES.file];
export const BRANCH_MAY_CHANGE = [
  ...UPGRADE_FILES,
  "wiki/log/2026-12-12-01-n-ng-c-ng-c-design-assembly-c-a-repo-t-0.md",
  `_acceptance/${SLUG}/`,
  `docs/superpowers/specs/2026-12-12-${SLUG}-design.md`,
  `docs/superpowers/plans/2026-12-12-${SLUG}.md`,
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
  const dir = mkdtempSync(path.join(tmpdir(), "upgrade-0-142-0-"));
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
