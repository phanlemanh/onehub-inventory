// Shared helpers: fetch a kit by tag outside the repo, temp worktrees, running the gate.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

// The kit at its tag, in os.tmpdir(); reused when its HEAD is the pinned commit.
export function fetchKit(kit) {
  const dir = join(tmpdir(), `nk311-kit-${kit.tag}`);
  try {
    if (git(dir, "rev-parse", "HEAD") === kit.sha) return dir;
  } catch {
    // not fetched yet
  }
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    git(dir, "init", "-q");
    git(dir, "fetch", "-q", "--depth", "1", kit.url, `refs/tags/${kit.tag}`);
    git(dir, "checkout", "-q", "FETCH_HEAD");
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
  const dir = join(mkdtempSync(join(tmpdir(), "nk311-wt-")), "tree");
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
  git(dir, "-c", "core.hooksPath=/dev/null", "-c", "user.name=nk311 measure", "-c", "user.email=nk311@example.invalid", "commit", "-q", "-m", message);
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

// Fixed range of PR #118 (luat-cham-va-bai-do-hong, class C1): the base and the head of this record's own PR, read
// from rang/khoang.txt (exactly «goc <40-hex>» then «dinh <40-hex>»). Never origin/main, a merge-base or HEAD: a
// missing or malformed file, a commit this clone lacks, or a base that is not an ancestor of the head is red.
export function khoang(root = repoRoot()) {
  const p = join(dirname(fileURLToPath(import.meta.url)), "khoang.txt");
  if (!existsSync(p)) throw new Error(`khoang: ${p} is missing; it holds the fixed range of PR #118 («goc <sha>», «dinh <sha>»)`);
  const rows = readFileSync(p, "utf8").replace(/\n$/, "").split("\n");
  const goc = rows.length === 2 ? /^goc ([0-9a-f]{40})$/.exec(rows[0])?.[1] : null;
  const dinh = rows.length === 2 ? /^dinh ([0-9a-f]{40})$/.exec(rows[1])?.[1] : null;
  if (!goc || !dinh) throw new Error(`khoang: ${p} is malformed; want exactly two lines «goc <40-hex>» and «dinh <40-hex>»`);
  for (const sha of [goc, dinh])
    try {
      git(root, "cat-file", "-e", `${sha}^{commit}`);
    } catch {
      throw new Error(`khoang: commit ${sha} of rang/khoang.txt is not in this clone`);
    }
  // goc is an ancestor of dinh exactly when no commit of goc is missing from dinh: rev-list dinh..goc is empty.
  if (git(root, "rev-list", "--count", `${dinh}..${goc}`) !== "0") throw new Error(`khoang: goc ${short(goc)} is not an ancestor of dinh ${short(dinh)}`);
  return { goc, dinh };
}

// A file as committed at `rev`, byte for byte (no trim).
export function show(rev, path, root = repoRoot()) {
  return execFileSync("git", ["-C", root, "show", `${rev}:${path}`], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });
}

// fn(dir, range) in a detached worktree at the PR head, removed after. The gate there diffs goc...HEAD, which is
// exactly the PR's own change, whatever main or this branch has become since.
export function atHead(fn, root = repoRoot()) {
  const range = khoang(root);
  const wt = worktree(range.dinh, root);
  try {
    return fn(wt.dir, range);
  } finally {
    wt.remove();
  }
}

export function saveRun(name, text, root = repoRoot()) {
  const dir = join(root, ".acceptance-runs/nang-kit-3-1-1");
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
