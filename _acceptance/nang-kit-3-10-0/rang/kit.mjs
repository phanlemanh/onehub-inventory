// Shared helpers: fetch a kit by tag outside the repo, temp worktrees, running the gate.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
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

// Fetch `kit` into `dir` as refs/tags/<tag>. The tags exist on GitHub (v3.9.0 since 2026-12-09, v3.10.0 since
// 2026-12-19 UTC), so there is no path that fetches a bare commit and names it locally.
export function fetchTag(dir, kit) {
  git(dir, "fetch", "-q", "--force", "--depth", "1", kit.url, `refs/tags/${kit.tag}:refs/tags/${kit.tag}`);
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
// remote one, and it peels to the pinned commit. Any other cache (a tag made by hand, a stale fetch) is fetched again.
export function cacheHasRealTag(dir, kit, remote = remoteTagObject(kit)) {
  try {
    return Boolean(remote) && git(dir, "rev-parse", `refs/tags/${kit.tag}`) === remote && git(dir, "rev-parse", `${kit.tag}^{commit}`) === kit.sha;
  } catch {
    return false;
  }
}

export const cacheUsable = (dir, kit) => cacheHasRealTag(dir, kit);

// A cache directory in os.tmpdir() that measures running at the same time share: the S4 round runs every command in
// parallel, and two shallow fetches into one directory corrupt it (round 1, 16/12: E5 and E10 both died with «remote did
// not send all necessary objects»). The cache is never built in place: `build` fills a private directory, which takes the
// cache's name in one rename. A process that loses the race uses the winner's copy; a stale copy is moved aside first.
export function sharedCache(dir, usable, build) {
  const ok = (d) => {
    try {
      return usable(d);
    } catch {
      return false;
    }
  };
  if (ok(dir)) return dir;
  const tmp = mkdtempSync(`${dir}.tmp-`);
  try {
    build(tmp);
  } catch (e) {
    rmSync(tmp, { recursive: true, force: true });
    throw e;
  }
  for (let i = 0; i < 2; i++) {
    try {
      renameSync(tmp, dir);
      return dir;
    } catch {
      // the name is taken: by a winner of the race, or by a stale copy
    }
    if (ok(dir)) {
      rmSync(tmp, { recursive: true, force: true });
      return dir;
    }
    const aside = `${dir}.stale-${process.pid}-${Date.now()}`;
    try {
      renameSync(dir, aside);
      rmSync(aside, { recursive: true, force: true });
    } catch {
      // another process moved it first
    }
  }
  return tmp;
}

// A checkout of `kit` at its tag in a fresh directory `dir`; `what` names the measure in the error.
export function checkoutTag(dir, kit, what = "kit") {
  try {
    git(dir, "init", "-q");
    fetchTag(dir, kit);
    git(dir, "checkout", "-q", `${kit.tag}^{commit}`);
  } catch {
    throw new Error(`${what}: cannot fetch ${kit.url} ${kit.tag}`);
  }
  const head = git(dir, "rev-parse", "HEAD");
  if (head !== kit.sha) throw new Error(`${what}: ${kit.url} ${kit.tag} is ${short(head)}, want ${short(kit.sha)}`);
}

// The kit at its tag, in os.tmpdir(); reused only when the cache holds the real tag at the pinned commit.
export function fetchKit(kit) {
  return sharedCache(
    join(tmpdir(), `nk3100-kit-${kit.tag}`),
    (d) => cacheUsable(d, kit) && git(d, "rev-parse", "HEAD") === kit.sha,
    (d) => checkoutTag(d, kit, "kit"),
  );
}

export function coreRoot(kit, dir) {
  return kit.core ? join(dir, kit.core) : dir;
}

// A detached worktree of `rev` in os.tmpdir(); always remove() it in a finally.
export function worktree(rev, root = repoRoot()) {
  const dir = join(mkdtempSync(join(tmpdir(), "nk3100-wt-")), "tree");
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
  git(dir, "-c", "core.hooksPath=/dev/null", "-c", "user.name=nk3100 measure", "-c", "user.email=nk3100@example.invalid", "commit", "-q", "-m", message);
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

// The measures compare against origin/main, and E9 asks GitHub for the CI run of HEAD: the checkout they run in must
// have origin on the repo's GitHub remote, fetched up to GitHub's main. A grading copy cloned from a local folder, or
// left unfetched, would move the merge-base and every count read on it. Pure check: null when sound, else the line.
export const ORIGIN_RE = /github\.com[/:]phanlemanh\/onehub-inventory(\.git)?$/;
export function originProblem({ url, localMain, remoteMain }) {
  if (!ORIGIN_RE.test(url)) return `kit: origin is ${url}, want the GitHub remote phanlemanh/onehub-inventory`;
  if (localMain !== remoteMain) return `kit: origin/main is ${localMain.slice(0, 8)}, main on GitHub is ${remoteMain.slice(0, 8)} — git fetch origin first`;
  return null;
}
let originChecked = null;
function checkOrigin(root) {
  if (originChecked === root) return;
  const url = git(root, "remote", "get-url", "origin");
  const localMain = git(root, "rev-parse", "origin/main");
  const remoteMain = ORIGIN_RE.test(url) ? git(root, "ls-remote", "origin", "refs/heads/main").split(/\s/)[0] : localMain;
  const problem = originProblem({ url, localMain, remoteMain });
  if (problem) throw new Error(problem);
  originChecked = root;
}

export function mergeBase(root = repoRoot()) {
  checkOrigin(root);
  return git(root, "merge-base", "HEAD", "origin/main");
}

export function saveRun(name, text, root = repoRoot()) {
  const dir = join(root, ".acceptance-runs/nang-kit-3-10-0");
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
