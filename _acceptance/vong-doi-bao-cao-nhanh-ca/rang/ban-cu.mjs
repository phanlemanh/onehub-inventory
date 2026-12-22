// Shared helper of the measures of vong-doi-bao-cao-nhanh-ca: the repository root, the base this branch last met
// main at, and a throw-away copy of the base's tools/ folder, so a measure can run the tool as main ships it next to
// the tool of this branch, on the same tree, on the same machine, in the same minute.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();

export const git = (...a) =>
  execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });

// The base is where this branch last met main, so main moving on never shows up as this branch's change. `--base`
// names another revision. Once the branch is in main there is no older tool to set beside it: exit 2.
export function baseRev(args, name) {
  const i = args.indexOf("--base");
  if (i >= 0) return args[i + 1];
  const head = git("rev-parse", "HEAD").trim();
  const base = git("merge-base", "HEAD", "origin/main").trim();
  if (base === head) {
    console.error(`${name}: không còn thay đổi riêng để so (nhánh đã nằm trong origin/main)`);
    process.exit(2);
  }
  return base;
}

// The tools/ folder of `rev`, written to a new temporary folder. The caller removes it with `drop`.
export function toolsAt(rev) {
  const dir = mkdtempSync(join(tmpdir(), "vong-doi-nhanh-"));
  // Two steps, not a shell pipe: a pipe reports only tar's exit code, and tar is content with an empty input.
  const archive = spawnSync("git", ["archive", rev, "tools"], { cwd: root, maxBuffer: 256 << 20 });
  const tar = archive.status === 0 ? spawnSync("tar", ["-x", "-C", dir], { input: archive.stdout }) : archive;
  if (tar.status !== 0) {
    rmSync(dir, { recursive: true, force: true });
    throw new Error(`không lấy được tools/ của ${rev}: ${String(tar.stderr)}`);
  }
  return dir;
}

export const drop = (dir) => rmSync(dir, { recursive: true, force: true });

// The coverage tools read two files that `make derived` draws and git ignores. In a fresh worktree they are missing,
// both tools then scan almost nothing, and a measure would pass on an empty tree (seen on M6-01, 22/12: 0.18 s against
// 0.19 s). Stop instead: exit 2, a run that never measured, not a pass.
export const DERIVED = ["design/screens.yaml", "design/component-registry.json"];

export function needDerived(name) {
  const missing = DERIVED.filter((f) => !existsSync(join(root, f)));
  if (missing.length) {
    console.error(`${name}: thiếu tệp dẫn xuất ${missing.join(", ")} — chạy make derived rồi đo lại`);
    process.exit(2);
  }
}

// One run of a tool script with --root at the repository; stdout, stderr and exit code, byte for byte.
export function runTool(toolsDir, script, args) {
  const r = spawnSync("python3", [join(toolsDir, "coverage_matrix", script), "--root", root, ...args], {
    cwd: root,
    maxBuffer: 64 << 20,
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  return { out: r.stdout, err: r.stderr, code: r.status };
}
