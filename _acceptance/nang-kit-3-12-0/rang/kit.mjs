// Shared helpers. Nothing here writes to the repository but saveRun(), into the ignored .acceptance-runs/ folder.
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { DA, SLUG } from "./matrix.mjs";

const PREFIX = "nk3120";

// The measure cannot run here (no network, no tag, no node_modules…): exit 2, which is neither green nor red.
export class Blocked extends Error {
  code = 2;
}

export const repoRoot = () => resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const short = (sha) => sha.slice(0, 8);
export const lines = (r) => [].concat(r.line);

// git output as it is, without the final newline; the text of a file read through it needs `gitShow`.
export const git = (cwd, ...args) => gitRaw(cwd, ...args).trimEnd();
const gitRaw = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 });
export const gitShow = (cwd, rev, file) => gitRaw(cwd, "show", `${rev}:${file}`);
export const gitList = (cwd, ...args) =>
  git(cwd, ...args)
    .split("\n")
    .filter(Boolean);

// Run a command without blocking, so independent runs of one measure go side by side.
export function sh(cmd, args, { cwd, env = {}, timeout = 1_800_000 } = {}) {
  return new Promise((done, fail) => {
    const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"], timeout });
    const out = [];
    const err = [];
    child.stdout.on("data", (b) => out.push(b));
    child.stderr.on("data", (b) => err.push(b));
    child.on("error", fail);
    child.on("close", (status, signal) => {
      const [stdout, stderr] = [Buffer.concat(out).toString("utf8"), Buffer.concat(err).toString("utf8")];
      done({ status: status ?? `signal ${signal}`, stdout, stderr, out: `${stdout}${stderr}` });
    });
  });
}

// ---- Temporary folders: each one is removed by its owner, and the rest when the process ends, red or green -----------
const temps = new Map();
export function tempDir(what = "tmp", before = () => {}) {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), `${PREFIX}-${what}-`));
  temps.set(dir, before);
  return dir;
}
export function dropTemp(dir) {
  const before = temps.get(dir);
  if (!before) return;
  temps.delete(dir);
  before();
  rmSync(dir, { recursive: true, force: true });
}
export const tempsLeft = () => [...temps.keys()];
const dropAll = () => tempsLeft().forEach(dropTemp);
process.on("exit", dropAll);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(130));

// ---- Fetched sources, shared by measures that run at the same time ------------------------------------------------
// A cache is built in a private folder that takes the cache's name in one rename, so two runs never write one folder.
function sharedCache(name, usable, build) {
  const dir = join(realpathSync(tmpdir()), `${PREFIX}-${name}`);
  const ok = (d) => {
    try {
      return existsSync(d) && usable(d);
    } catch {
      return false;
    }
  };
  if (ok(dir)) return dir;
  const made = tempDir(`build-${name}`);
  build(made);
  for (let i = 0; i < 2; i++) {
    try {
      renameSync(made, dir);
      temps.delete(made);
      return dir;
    } catch {
      if (ok(dir)) return dir;
      const aside = tempDir("stale");
      try {
        renameSync(dir, join(aside, "old"));
      } catch {
        // another process moved it first
      }
      dropTemp(aside);
    }
  }
  return made;
}

// `git ls-remote` of a tag, with the peeled line of an annotated one; asked once per process.
const asked = new Map();
export function remoteTag(kit) {
  if (!asked.has(kit.tag)) {
    try {
      asked.set(
        kit.tag,
        execFileSync("git", ["ls-remote", kit.url, `refs/tags/${kit.tag}`, `refs/tags/${kit.tag}^{}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }),
      );
    } catch {
      throw new Blocked(`kit: cannot reach ${kit.url}`);
    }
  }
  return asked.get(kit.tag);
}

// The kit at its tag. The cache is reused only when it holds the very tag object GitHub serves, at the pinned commit.
export function fetchKit(kit) {
  const served = remoteTag(kit).split(/\s/)[0];
  if (!served) throw new Blocked(`kit: ${kit.tag} not found on GitHub`);
  const ref = `refs/tags/${kit.tag}`;
  return sharedCache(
    `kit-${kit.tag}`,
    (d) => git(d, "rev-parse", ref) === served && git(d, "rev-parse", "HEAD") === kit.sha,
    (d) => {
      git(d, "init", "-q");
      git(d, "fetch", "-q", "--depth", "1", kit.url, `${ref}:${ref}`);
      git(d, "checkout", "-q", `${ref}^{commit}`);
      const head = git(d, "rev-parse", "HEAD");
      if (head !== kit.sha) throw new Error(`kit: ${kit.tag} is ${short(head)}, want ${short(kit.sha)}`);
    },
  );
}
export const coreOf = (kit) => join(fetchKit(kit), kit.core);

// The design-assembly repository at the pinned commit; the release has no tag.
export function fetchDa() {
  return sharedCache(
    `da-${short(DA.sha)}`,
    (d) => git(d, "rev-parse", "HEAD") === DA.sha,
    (d) => {
      git(d, "init", "-q");
      try {
        git(d, "fetch", "-q", "--depth", "1", DA.url, DA.sha);
      } catch {
        throw new Blocked(`kit: cannot fetch ${DA.url} ${short(DA.sha)}`);
      }
      git(d, "checkout", "-q", "FETCH_HEAD");
    },
  );
}

// ---- The branch against main -----------------------------------------------------------------------------------------
// A copy cloned from a local folder, or left unfetched, would move the merge-base and every count read on it.
const ORIGIN = /github\.com[/:]phanlemanh\/onehub-inventory(\.git)?$/;
let checked = null;
export function mergeBase(root = repoRoot()) {
  if (checked !== root) {
    const url = git(root, "remote", "get-url", "origin");
    if (!ORIGIN.test(url)) throw new Blocked("kit: origin is not the GitHub remote phanlemanh/onehub-inventory");
    const [here, there] = [git(root, "rev-parse", "origin/main"), git(root, "ls-remote", "origin", "refs/heads/main").split(/\s/)[0]];
    if (here !== there) throw new Blocked(`kit: origin/main is ${short(here)}, main on GitHub is ${short(there)}; git fetch origin first`);
    checked = root;
  }
  return git(root, "merge-base", "HEAD", "origin/main");
}

// A clone sharing this repository's objects, at `rev`; its main and origin/main are at `main`. `tool` links
// node_modules in and draws the derived files, so design-assembly runs there as make check runs it.
export async function workClone(rev = "HEAD", { root = repoRoot(), main = "origin/main", tool = false } = {}) {
  const linked = (d) => join(d, "node_modules");
  const dir = tempDir("clone", () => existsSync(linked(dir)) && unlinkSync(linked(dir)));
  const sha = git(root, "rev-parse", `${rev}^{commit}`);
  git(root, "clone", "-q", "--shared", "--no-checkout", root, dir);
  git(dir, "checkout", "-q", "-B", "nk3120-work", sha);
  for (const ref of ["refs/remotes/origin/main", "refs/heads/main"]) git(dir, "update-ref", ref, git(root, "rev-parse", main));
  git(dir, "remote", "set-url", "origin", git(root, "remote", "get-url", "origin"));
  if (tool) {
    const modules = join(repoRoot(), "node_modules");
    if (!existsSync(modules)) throw new Blocked("kit: node_modules is missing; run make setup first");
    symlinkSync(realpathSync(modules), linked(dir));
    appendFileSync(join(dir, ".git/info/exclude"), "\nnode_modules\n");
    await draw(dir);
  }
  return dir;
}
export async function draw(dir) {
  const r = await sh(process.execPath, ["tools/design-assembly/derived.mjs", "--quiet"], { cwd: dir });
  if (r.status !== 0) throw new Error(`kit: the derived files of the clone: ${r.out.trim().slice(0, 300)}`);
}

export function commitAll(dir, message) {
  git(dir, "add", "-A");
  git(dir, "-c", "core.hooksPath=/dev/null", "-c", "user.name=nk3120 measure", "-c", "user.email=nk3120@example.invalid", "commit", "-q", "-m", message);
}

export async function runGate(core, cwd, args) {
  return (await sh("bash", [join(core, "scripts/pre-merge-check.sh"), ".", ...args], { cwd, env: { CLAUDE_PLUGIN_ROOT: core } })).out;
}
export const rulesRan = (out) => Number(out.match(/^pre-merge-check: rules ran=(\d+)/m)?.[1] ?? 0);

export function saveRun(name, text) {
  const dir = join(repoRoot(), ".acceptance-runs", SLUG);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, name), text);
  return join(dir, name);
}

// The lines of two texts that differ, as [before, after] pairs; null when the two have another number of lines.
export function changedLines(before, after) {
  const [a, b] = [before.split("\n"), after.split("\n")];
  return a.length === b.length ? a.map((l, i) => [l.trim(), b[i].trim()]).filter(([x, y]) => x !== y) : null;
}

export const isMain = (url) => Boolean(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(url);
// Print every line; exit 0 when green, 1 when red, 2 when the measure could not run.
export async function cli(measure, opts = {}) {
  let r;
  try {
    r = await measure(opts);
  } catch (e) {
    r = { ok: false, code: e.code === 2 ? 2 : 1, line: e.message };
  }
  for (const l of lines(r)) console.log(l);
  process.exit(r.ok ? 0 : (r.code ?? 1));
}
