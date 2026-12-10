// AC-4: the install check of the tag itself (kiem-ban-cai.mjs --ref v3.7.0, the step «Kho tiêu thụ làm gì khi nhận» of
// the release notes) run against a fetch of the kit that carries the tag: exit 0 and the pinned last line.
// kiem-ban-cai.mjs spawns `claude` from PATH with a temp CLAUDE_CONFIG_DIR (the real config is never touched). When the
// CLI is not on PATH, this measure looks for the copy the desktop app keeps under
// ~/Library/Application Support/Claude/claude-code/<version>/…, newest version first, and puts its folder first on the
// child's PATH.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { cacheUsable, cli, fetchTag, git, short } from "./kit.mjs";
import { KIEM_BAN_CAI, NEW_KIT } from "./matrix.mjs";

const APP_CLI_ROOT = () => join(homedir(), "Library", "Application Support", "Claude", "claude-code");

// Compare dotted version names numerically ("2.1.335" > "2.1.99").
function byVersionDesc(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

// Executable files named `claude` under `dir`, searched a few levels deep (the app keeps <hash>/claude.app/Contents/MacOS).
function findExecutable(dir, depth = 5) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return null;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.name === "claude" && e.isFile()) {
      try {
        if (statSync(p).mode & 0o111) return p;
      } catch {
        // unreadable: skip
      }
    }
  }
  if (depth === 0) return null;
  for (const e of entries) if (e.isDirectory()) {
    const hit = findExecutable(join(dir, e.name), depth - 1);
    if (hit) return hit;
  }
  return null;
}

// The folder that holds the claude CLI: the first PATH entry that has it, else the newest app copy; null when none.
export function claudeDir(env = process.env) {
  for (const d of (env.PATH ?? "").split(delimiter).filter(Boolean)) {
    const p = join(d, "claude");
    try {
      if (statSync(p).isFile() && statSync(p).mode & 0o111) return d;
    } catch {
      // not here
    }
  }
  const root = APP_CLI_ROOT();
  if (!existsSync(root)) return null;
  const versions = readdirSync(root).filter((v) => /^\d+(\.\d+)*$/.test(v)).sort(byVersionDesc);
  for (const v of versions) {
    const hit = findExecutable(join(root, v));
    if (hit) return dirname(hit);
  }
  return null;
}

// The environment for kiem-ban-cai.mjs: PATH starts with the folder of the claude CLI when one was found.
export function childEnv(env = process.env) {
  const d = claudeDir(env);
  if (!d) return { ...env };
  const rest = (env.PATH ?? "").split(delimiter).filter((x) => x && x !== d);
  return { ...env, PATH: [d, ...rest].join(delimiter) };
}

// The kit at its tag with the tag ref itself (kiem-ban-cai resolves --ref through git), in os.tmpdir().
export function fetchKitWithTag(kit) {
  const dir = join(tmpdir(), `nk370-kitref-${kit.tag}`);
  try {
    if (cacheUsable(dir, kit) && git(dir, "rev-parse", "HEAD") === kit.sha) return dir;
  } catch {
    // not fetched yet
  }
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  try {
    git(dir, "init", "-q");
    fetchTag(dir, kit);
    git(dir, "checkout", "-q", `${kit.tag}^{commit}`);
  } catch {
    throw new Error(`kiem-ban-cai: cannot fetch ${kit.url} ${kit.tag}`);
  }
  const head = git(dir, "rev-parse", "HEAD");
  if (head !== kit.sha) throw new Error(`kiem-ban-cai: ${kit.url} ${kit.tag} is ${short(head)}, want ${short(kit.sha)}`);
  return dir;
}

export function run(kitDir, extra = []) {
  const r = spawnSync(process.execPath, [join(kitDir, KIEM_BAN_CAI.script), "--ref", NEW_KIT.tag, "--root", kitDir, ...extra], {
    cwd: kitDir,
    encoding: "utf8",
    env: childEnv(),
    maxBuffer: 64 * 1024 * 1024,
    timeout: 300_000,
  });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

// Exit code first, then the count on the summary line (no check run is never green), then the exact pinned line.
export function judge({ status, out }) {
  const last = out.trimEnd().split("\n").pop() ?? "";
  const shown = last.replace(/^\[kiem-ban-cai\] /, "");
  const head = `kiem-ban-cai: kiem-ban-cai.mjs of ${NEW_KIT.tag} --ref ${NEW_KIT.tag} exit ${status}`;
  if (status !== 0) return { ok: false, line: `${head}: ${shown}` };
  const count = shown.match(/TỔNG KẾT:\D*(\d+)\/(\d+)/);
  if (!count) return { ok: false, line: `kiem-ban-cai: no summary count in the last line: ${shown}` };
  const [passed, total] = [Number(count[1]), Number(count[2])];
  if (total === 0) return { ok: false, line: "kiem-ban-cai: passed 0 checks, want at least 1" };
  if (passed !== total || total !== KIEM_BAN_CAI.checks)
    return { ok: false, line: `kiem-ban-cai: passed ${passed} of ${total} checks, want ${KIEM_BAN_CAI.checks} of ${KIEM_BAN_CAI.checks}` };
  if (last !== KIEM_BAN_CAI.lastLine) return { ok: false, line: `kiem-ban-cai: last line differs from the matrix: ${shown}` };
  return { ok: true, line: `${head}: ${shown}` };
}

export async function measure() {
  return judge(run(fetchKitWithTag(NEW_KIT)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
