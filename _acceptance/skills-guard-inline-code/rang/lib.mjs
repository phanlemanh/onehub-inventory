// Shared helpers of the measures of skills-guard-inline-code. The repository root is derived from this file's place
// (three levels up), or given with --root <dir> (a broken copy in two-way.mjs).

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const HERE = dirname(fileURLToPath(import.meta.url));

export function root(argv = process.argv.slice(2)) {
  const i = argv.indexOf("--root");
  return i >= 0 ? resolve(argv[i + 1]) : resolve(HERE, "../../..");
}

/** The value after a flag, or `fallback`. */
export function flag(name, fallback, argv = process.argv.slice(2)) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : fallback;
}

/** Run a command without a shell (`shell` is forced off after the caller's options); never throws. */
export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts, shell: false });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
}

export function git(dir, ...args) {
  const r = run("git", ["-C", dir, ...args]);
  if (r.code !== 0) throw new Error(`git ${args.join(" ")}: ${r.err.trim()}`);
  return r.out;
}

/** A file at a commit, or null when the commit does not have it. */
export function show(dir, ref, path) {
  const r = run("git", ["-C", dir, "show", `${ref}:${path}`]);
  return r.code === 0 ? r.out : null;
}

/** A measure's verdict: one line, `<name>: <text>`, exit 0 or 1. */
export function verdict(name, problems, okLine) {
  if (problems.length > 0) {
    for (const p of problems) console.log(`${name}: ${p}`);
    process.exit(1);
  }
  console.log(`${name}: ${okLine}`);
  process.exit(0);
}

/** A throwaway git tree: `tracked` files are committed to the index, then `untracked` ones are laid beside them. */
export function gitTree(tracked, untracked = {}) {
  const at = join(mkdtempSync(join(tmpdir(), "sgi-tree-")), "t");
  const put = (rel, text) => {
    mkdirSync(dirname(join(at, rel)), { recursive: true });
    writeFileSync(join(at, rel), text);
  };
  mkdirSync(at, { recursive: true });
  git(at, "init", "-q");
  for (const [rel, text] of Object.entries(tracked)) put(rel, text);
  git(at, "add", "-A");
  for (const [rel, text] of Object.entries(untracked)) put(rel, text);
  return { at, done: () => rmSync(dirname(at), { recursive: true, force: true }) };
}

/** A detached worktree of `ref` in a temp dir with the repository's node_modules linked in; `remove()` takes it away. */
export function worktree(dir, ref) {
  const at = join(mkdtempSync(join(tmpdir(), "sgi-wt-")), "w");
  git(dir, "worktree", "add", "-q", "--detach", at, ref);
  symlinkSync(join(dir, "node_modules"), join(at, "node_modules"));
  return {
    dir: at,
    remove() {
      run("git", ["-C", dir, "worktree", "remove", "--force", at]);
      rmSync(dirname(at), { recursive: true, force: true });
    },
  };
}

/** The guard test of the checkout `cwd`, run on the tree `guardRoot`; returns its exit code and output. */
export function guardOn(cwd, guardRoot, guard) {
  const r = run("npx", ["vitest", "run", guard, "--coverage.enabled=false"], {
    cwd,
    env: { ...process.env, GUARD_ROOT: guardRoot, CI: "1" },
  });
  return { code: r.code, text: r.out + r.err };
}
