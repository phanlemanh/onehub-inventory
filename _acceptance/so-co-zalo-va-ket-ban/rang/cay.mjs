// What pha.mjs and hinh.mjs share: a copy of a tree in the system's temporary folder, so the working tree is never touched.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}
export function must(cmd, args, opts) {
  const r = sh(cmd, args, opts);
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")}\n${r.out}`);
  return r.out;
}

/** Puts the files of the working tree under `paths` (all of them when none is named) in `dir`: tracked and new ones. */
export function overlay(dir, ...paths) {
  const names = must("git", [
    ...["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard", "--"],
    ...paths,
  ]);
  for (const rel of names.split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel))) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
}

/** The tree as it stands, or as it was at `commit`, with the packages cloned in (copy on write, no space taken). */
export function copyOf(commit) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "ket-ban-")));
  if (commit) {
    const tar = join(dir, "tree.tar");
    must("git", ["-C", ROOT, "archive", "--format=tar", "-o", tar, commit]);
    must("tar", ["-xf", tar, "-C", dir]);
    rmSync(tar);
  } else overlay(dir);
  must("cp", ["-cR", join(ROOT, "node_modules"), join(dir, "node_modules")]);
  rmSync(join(dir, "node_modules", ".cache"), { recursive: true, force: true });
  // The browser suite asks git which records a run changed (tests/e2e-db/canh-ho-so.ts).
  must("git", ["init", "-q", dir]);
  return dir;
}
export const drop = (dir) => rmSync(dir, { recursive: true, force: true });

/** The text with one place of it changed; a break that fits none, or several, is not the break it says it is. */
export function changed(whole, from, to, where) {
  const times = whole.split(from).length - 1;
  if (times !== 1) throw new Error(`the break fits ${times} places of ${where}: ${from.slice(0, 70)}`);
  return whole.replace(from, () => to);
}
export function edit(dir, rel, from, to) {
  const path = join(dir, rel);
  writeFileSync(path, changed(readFileSync(path, "utf8"), from, to, rel));
}
