// Shared helpers: fetch a kit by tag outside the repo, temp worktrees, running the gate.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = () => resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export function git(cwd, ...args) {
  return execFileSync("git", ["-C", cwd, ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
}

export function short(sha) {
  return sha.slice(0, 8);
}

// Fetch `kit` into `dir` as refs/tags/<tag>. Before the tag exists on GitHub (NK340_PRETAG=1 only), fetch the pinned
// commit by its sha and name it with a local tag, so the measures can be written and run ahead of the tag; the graded
// run never sets NK340_PRETAG, so every measure then fetches the real tag.
export function fetchTag(dir, kit) {
  try {
    git(dir, "fetch", "-q", "--force", "--depth", "1", kit.url, `refs/tags/${kit.tag}:refs/tags/${kit.tag}`);
  } catch (e) {
    if (process.env.NK340_PRETAG !== "1") throw e;
    git(dir, "fetch", "-q", "--depth", "1", kit.url, kit.sha);
    git(dir, "tag", "-f", kit.tag, kit.sha);
  }
}

// The tag object GitHub serves for `kit.tag` (an annotated tag's own sha, or the commit for a lightweight one), read
// once per process with git ls-remote.
const remoteTags = new Map();
export function remoteTagObject(kit) {
  if (!remoteTags.has(kit.tag)) {
    const out = execFileSync("git", ["ls-remote", kit.url, `refs/tags/${kit.tag}`], { encoding: "utf8" });
    remoteTags.set(kit.tag, out.split(/\s+/)[0] || null);
  }
  return remoteTags.get(kit.tag);
}

// true when the cached fetch in `dir` holds the tag GitHub serves: the local refs/tags/<tag> is the same object as the
// remote one, and it peels to the pinned commit. A lightweight tag the NK340_PRETAG path made is a different object,
// so a cache built before the tag existed is refetched instead of being measured as if it were the real tag.
export function cacheHasRealTag(dir, kit, remote = remoteTagObject(kit)) {
  try {
    return Boolean(remote) && git(dir, "rev-parse", `refs/tags/${kit.tag}`) === remote && git(dir, "rev-parse", `${kit.tag}^{commit}`) === kit.sha;
  } catch {
    return false;
  }
}

// Reuse a cached fetch only when it holds the real tag; NK340_PRETAG=1 (before the tag exists) keeps the old rule.
export function cacheUsable(dir, kit) {
  if (process.env.NK340_PRETAG === "1") {
    try {
      return git(dir, "rev-parse", `${kit.tag}^{commit}`) === kit.sha;
    } catch {
      return false;
    }
  }
  return cacheHasRealTag(dir, kit);
}

// The kit at its tag, in os.tmpdir(); reused only when the cache holds the real tag at the pinned commit.
export function fetchKit(kit) {
  const dir = join(tmpdir(), `nk340-kit-${kit.tag}`);
  if (cacheUsable(dir, kit) && git(dir, "rev-parse", "HEAD") === kit.sha) return dir;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    git(dir, "init", "-q");
    fetchTag(dir, kit);
    git(dir, "checkout", "-q", `${kit.tag}^{commit}`);
  } catch {
    throw new Error(`kit: cannot fetch ${kit.url} ${kit.tag}`);
  }
  const head = git(dir, "rev-parse", "HEAD");
  if (head !== kit.sha) throw new Error(`kit: ${kit.url} ${kit.tag} is ${short(head)}, want ${short(kit.sha)}`);
  return dir;
}

export function coreRoot(kit, dir) {
  return kit.core ? join(dir, kit.core) : dir;
}

// A detached worktree of `rev` in os.tmpdir(); always remove() it in a finally.
export function worktree(rev, root = repoRoot()) {
  const dir = join(mkdtempSync(join(tmpdir(), "nk340-wt-")), "tree");
  git(root, "worktree", "add", "-q", "--detach", dir, rev);
  return {
    dir,
    remove() {
      try {
        git(root, "worktree", "remove", "--force", dir);
      } catch {
        rmSync(dir, { recursive: true, force: true });
        git(root, "worktree", "prune");
      }
    },
  };
}

export function commitAll(dir, message) {
  git(dir, "add", "-A");
  git(dir, "-c", "core.hooksPath=/dev/null", "-c", "user.name=nk340 measure", "-c", "user.email=nk340@example.invalid", "commit", "-q", "-m", message);
}

export function runGate(core, cwd, args) {
  const r = spawnSync("bash", [join(core, "scripts/pre-merge-check.sh"), ".", ...args], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PLUGIN_ROOT: core },
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

export function mergeBase(root = repoRoot()) {
  return git(root, "merge-base", "HEAD", "origin/main");
}

export function saveRun(name, text, root = repoRoot()) {
  const dir = join(root, ".acceptance-runs/nang-kit-3-4-0");
  mkdirSync(dir, { recursive: true });
  const path = join(dir, name);
  writeFileSync(path, text);
  return path;
}

// CLI wrapper: print every line, exit 0 only when the measure is ok.
export async function cli(measure, opts = {}) {
  try {
    const r = await measure(opts);
    for (const l of [].concat(r.line)) process.stdout.write(`${l}\n`);
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    process.stdout.write(`${e.message}\n`);
    process.exit(1);
  }
}

export { existsSync };
