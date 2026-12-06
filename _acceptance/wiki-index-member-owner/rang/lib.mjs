// Shared by the probes of wiki-index-member-owner. The tree root comes from this file's place (three levels up from
// rang/), or from --root <dir> for a broken copy; each probe prints the root it measured so the two-way test can check it.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, realpathSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const HOME = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

export function rootFromArgs(argv) {
  const at = argv.indexOf("--root");
  return at > 0 ? resolve(argv[at + 1]) : HOME;
}

export function printRoot(name, root) {
  console.log(`${name}: root ${root}`);
}

export function fail(name, message) {
  console.log(`${name}: ${message}`);
  process.exit(1);
}

/** Runs one of the repository's python checks with --json on a tree and returns its parsed result. */
export function pythonCheck(tool, root, extra = []) {
  const r = spawnSync("python3", [join(HOME, "tools", tool), "--root", root, "--json", ...extra], { encoding: "utf8" });
  try {
    return JSON.parse(r.stdout);
  } catch {
    throw new Error(`${tool} printed no JSON (exit ${r.status}): ${r.stderr.slice(0, 400)}`);
  }
}

/** A copy of the tree where only the named top folders are real copies; every other entry links back. */
export function copyTree(realFolders) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "wiki-index-member-owner-")));
  for (const name of readdirSync(HOME)) {
    if (name === ".git") continue;
    if (realFolders.includes(name)) cpSync(join(HOME, name), join(dir, name), { recursive: true });
    else symlinkSync(join(HOME, name), join(dir, name));
  }
  return dir;
}
