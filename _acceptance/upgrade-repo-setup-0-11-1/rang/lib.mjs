// Shared helpers of the measures of upgrade-repo-setup-0-11-1. The repository root is derived from
// this file's place (three levels up), or given with --root <dir> (a broken copy in two-way.mjs).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BASE, PLUGIN_COMMIT, PLUGIN_REPO, PLUGIN_TAG } from "./matrix.mjs";

export const HERE = dirname(fileURLToPath(import.meta.url));

export function root(argv = process.argv.slice(2)) {
  const i = argv.indexOf("--root");
  return i >= 0 ? resolve(argv[i + 1]) : resolve(HERE, "../../..");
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

/** The base of the pull request: where HEAD left origin/main; BASE when origin/main cannot be read. */
export function prBase(dir) {
  const r = run("git", ["-C", dir, "merge-base", "HEAD", "origin/main"]);
  return r.code === 0 && r.out.trim() ? r.out.trim() : BASE;
}

/** YAML to an object, through PyYAML (the repository has no YAML parser for node). */
export function yaml(text) {
  const r = run("python3", ["-c", "import json,sys,yaml;print(json.dumps(yaml.safe_load(sys.stdin.read())))"], {
    input: text,
  });
  if (r.code !== 0) throw new Error(`cannot read YAML: ${r.err.trim()}`);
  return JSON.parse(r.out);
}

/** The commit the tag points at, peeled through the annotated tag object. */
export function tagCommit() {
  const ref = run("gh", ["api", `repos/${PLUGIN_REPO}/git/ref/tags/${PLUGIN_TAG}`, "--jq", ".object.type + \" \" + .object.sha"]);
  if (ref.code !== 0) throw new Error(`cannot read the tag ${PLUGIN_TAG}`);
  let [type, sha] = ref.out.trim().split(" ");
  while (type === "tag") {
    const t = run("gh", ["api", `repos/${PLUGIN_REPO}/git/tags/${sha}`, "--jq", ".object.type + \" \" + .object.sha"]);
    if (t.code !== 0) throw new Error(`cannot read the tag object ${sha}`);
    [type, sha] = t.out.trim().split(" ");
  }
  return sha;
}

/**
 * The tree of repo-setup at PLUGIN_COMMIT, fetched once by that sha into a temp dir (apply.py runs
 * from it). The tag must still point at PLUGIN_COMMIT; a cached tree counts only with its marker.
 */
export function pluginTree() {
  const at = tagCommit();
  if (at !== PLUGIN_COMMIT) throw new Error(`the tag ${PLUGIN_TAG} points at ${at}, not ${PLUGIN_COMMIT}`);
  const dir = join(tmpdir(), `rs0111-repo-setup-${PLUGIN_COMMIT}`);
  const marker = join(dir, ".fetched-commit");
  if (existsSync(marker) && readFileSync(marker, "utf8") === PLUGIN_COMMIT) return dir;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const got = run("gh", ["api", `repos/${PLUGIN_REPO}/tarball/${PLUGIN_COMMIT}`], { encoding: "buffer" });
  if (got.code !== 0) throw new Error(`cannot read ${PLUGIN_REPO}@${PLUGIN_COMMIT}`);
  const tar = join(dir, "tree.tar.gz");
  writeFileSync(tar, got.out);
  const x = run("tar", ["-xzf", tar, "-C", dir, "--strip-components=1"]);
  if (x.code !== 0 || !existsSync(join(dir, "plugins/repo-setup"))) {
    throw new Error(`cannot read ${PLUGIN_REPO}@${PLUGIN_COMMIT}: ${x.err.trim()}`);
  }
  writeFileSync(marker, PLUGIN_COMMIT);
  return dir;
}

/** A detached worktree of `ref` in a temp dir; `remove()` takes it away. */
export function worktree(dir, ref) {
  const at = join(mkdtempSync(join(tmpdir(), "rs0111-wt-")), "w");
  git(dir, "worktree", "add", "-q", "--detach", at, ref);
  return {
    dir: at,
    remove() {
      run("git", ["-C", dir, "worktree", "remove", "--force", at]);
      rmSync(dirname(at), { recursive: true, force: true });
    },
  };
}

/** A commit message of this repository (the upgrade commit). */
export function messageOf(dir, sha) {
  return git(dir, "log", "-1", "--format=%B", sha);
}

/** apply.py of the pinned tree on `at`, real run; returns its JSON report. */
export function applyTag(at, ...opts) {
  const script = join(pluginTree(), "plugins/repo-setup/scripts/apply.py");
  const r = run("python3", ["-I", script, ...opts, "--json", "--target", at], { cwd: at });
  try {
    return { code: r.code, report: JSON.parse(r.out) };
  } catch {
    throw new Error(`apply.py ${opts.join(" ")} printed no JSON in ${at}: ${r.err.trim().split("\n").pop()}`);
  }
}

/**
 * The marked blocks apply.py leaves in `text`: [{ours, baseSide, theirs, start, end}].
 */
export function markedBlocks(text) {
  const re = /^<<<<<<< this repository\n([\s\S]*?)^\|\|\|\|\|\|\| repo-setup [^\n]*\n([\s\S]*?)^=======\n([\s\S]*?)^>>>>>>> repo-setup [^\n]*\n/gm;
  return [...text.matchAll(re)].map((m) => ({ ours: m[1], baseSide: m[2], theirs: m[3], start: m.index, end: m.index + m[0].length }));
}

/** The tag applied to a throwaway worktree of `ref` (a real run unless `opts` says --dry-run); `look(dir, report)` reads it before it goes. */
export function appliedCopy(dir, ref, look, ...opts) {
  const wt = worktree(dir, ref);
  try {
    const r = applyTag(wt.dir, ...opts);
    return look(wt.dir, r);
  } finally {
    wt.remove();
  }
}

/** `text` with every marked block replaced by its repo-setup side (what "take the template side" writes). */
export function theirsSide(text) {
  let out = "";
  let at = 0;
  for (const b of markedBlocks(text)) {
    out += text.slice(at, b.start) + b.theirs;
    at = b.end;
  }
  return out + text.slice(at);
}

/**
 * The acceptance kit at the tag CI pins (KIT_TAG of .github/workflows/ci.yml), fetched once by tag
 * into a temp dir, as the `gate` job fetches it. Returns the plugin root of acceptance-gate.
 */
export function kitRoot(dir) {
  const ci = readFileSync(join(dir, ".github/workflows/ci.yml"), "utf8");
  const tag = ci.match(/^\s*KIT_TAG:\s*(\S+)/m)?.[1];
  if (!tag) throw new Error("no KIT_TAG in .github/workflows/ci.yml");
  const kit = join(tmpdir(), `rs0111-kit-${tag}`);
  const plugin = join(kit, "plugins/acceptance-gate");
  if (existsSync(join(plugin, "scripts/pre-merge-check.sh"))) return { tag, plugin };
  rmSync(kit, { recursive: true, force: true });
  for (const args of [["init", "-q", kit], ["-C", kit, "fetch", "-q", "--depth", "1", "https://github.com/phanlemanh/delivery-loop", `refs/tags/${tag}`], ["-C", kit, "checkout", "-q", "FETCH_HEAD"]]) {
    const r = run("git", args);
    if (r.code !== 0) throw new Error(`cannot fetch the kit ${tag}: ${r.err.trim()}`);
  }
  return { tag, plugin };
}
