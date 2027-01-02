// AC-4: the kit's own install check, taken from the tag and run on a checkout of the tag with an isolated Claude config,
// exits 0 and its last line counts every check as passed.
import { existsSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join } from "node:path";

import { Blocked, cli, fetchKit, isMain, saveRun, sh } from "./kit.mjs";
import { KIEM_BAN_CAI, NEW_KIT } from "./matrix.mjs";

const runs = (file) => {
  try {
    return statSync(file).isFile() && (statSync(file).mode & 0o111) !== 0;
  } catch {
    return false;
  }
};

// The folder of the claude CLI: on PATH, else the newest copy the desktop app keeps.
function claudeDir() {
  const onPath = (process.env.PATH ?? "").split(delimiter).find((d) => d && runs(join(d, "claude")));
  if (onPath) return onPath;
  const app = join(homedir(), "Library/Application Support/Claude/claude-code");
  const versions = existsSync(app) ? readdirSync(app).sort((a, b) => b.localeCompare(a, "en", { numeric: true })) : [];
  const find = (dir, depth) => {
    if (runs(join(dir, "claude"))) return dir;
    if (depth === 0 || !statSync(dir).isDirectory()) return null;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const hit = e.isDirectory() ? find(join(dir, e.name), depth - 1) : null;
      if (hit) return hit;
    }
    return null;
  };
  for (const v of versions) {
    const hit = find(join(app, v), 5);
    if (hit) return hit;
  }
  throw new Blocked("kiem-ban-cai: the claude CLI is missing");
}

export async function run(kitDir, extra = []) {
  const dir = claudeDir();
  return sh(process.execPath, [join(kitDir, KIEM_BAN_CAI.script), "--ref", NEW_KIT.tag, "--root", kitDir, ...extra], {
    cwd: kitDir,
    env: { PATH: [dir, process.env.PATH].join(delimiter) },
    timeout: 420_000,
  });
}

export const lastLine = (out) => (out.trimEnd().split("\n").pop() ?? "").replace(/^\[kiem-ban-cai\] /, "");

export function judge({ status, out }) {
  const red = (what) => ({ ok: false, line: `kiem-ban-cai: ${what}` });
  const last = lastLine(out);
  const said = `kiem-ban-cai.mjs of ${NEW_KIT.tag} --ref ${NEW_KIT.tag} exit ${status}: ${last}`;
  if (status !== 0) return red(said);
  const [, passed, total] = last.match(/^TỔNG KẾT: ĐẠT (\d+)\/(\d+)/)?.map(Number) ?? [];
  if (total === undefined) return red(`no count in the last line: ${last}`);
  if (total === 0) return red("passed 0 checks, want at least 1");
  if (passed !== total) return red(`passed ${passed} of ${total} checks`);
  if (last !== KIEM_BAN_CAI.summary(total)) return red(`the last line is not the pinned one: ${last}`);
  return { ok: true, line: `kiem-ban-cai: ${said}` };
}

export async function measure() {
  const r = await run(fetchKit(NEW_KIT));
  saveRun("kiem-ban-cai.txt", r.out);
  return judge(r);
}

if (isMain(import.meta.url)) await cli(measure);
