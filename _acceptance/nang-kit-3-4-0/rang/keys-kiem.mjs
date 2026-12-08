// AC-11: the read-only key check of v3.4.0 (so-khoa.cjs --kiem --root .) on this repo. The repo writes three keys
// under their old names; the check must read each as its new name, on, with one yellow flag naming the old name, print
// no red line (no key written under both names), and leave _acceptance/config.yaml as it was.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, coreRoot, fetchKit, repoRoot, saveRun } from "./kit.mjs";
import { NEW_KIT, OLD_NAME_KEYS } from "./matrix.mjs";

const CONFIG = "_acceptance/config.yaml";
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");

export function runKiem(core, root, json = true) {
  const r = spawnSync(process.execPath, [join(core, "scripts/so-khoa.cjs"), "--kiem", "--root", root, ...(json ? ["--json"] : [])], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  return { status: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
}

// run: {status, out} of --kiem --json; before/after: sha256 of the config file around the run.
export function judge({ run, before, after }) {
  // Red lines first: the check exits non-zero when it has one, and the line says which key.
  let d;
  try {
    d = JSON.parse(run.out);
  } catch {
    return { ok: false, line: `keys-kiem: so-khoa.cjs --kiem --json printed no JSON (exit ${run.status})` };
  }
  if ((d.do ?? []).length) return { ok: false, line: `keys-kiem: ${d.do.length} red line: ${d.do[0]}` };
  if (run.status !== 0) return { ok: false, line: `keys-kiem: so-khoa.cjs --kiem exit ${run.status}` };
  if (before !== after) return { ok: false, line: `keys-kiem: so-khoa.cjs --kiem changed ${CONFIG}` };
  for (const k of OLD_NAME_KEYS) {
    const row = (d.khoa ?? []).find((x) => x.khoa === k.new);
    if (!row || !(row.ten_cu ?? []).includes(k.old)) return { ok: false, line: `keys-kiem: no ledger row ${k.new} with old name ${k.old}` };
    if (row.trang_thai !== "bật") return { ok: false, line: `keys-kiem: ${k.new} reads as «${row.trang_thai}», want «bật»` };
    const flags = (d.vang ?? []).filter((v) => v.startsWith(`${k.old} là tên cũ của ${k.new}`));
    if (flags.length !== 1) return { ok: false, line: `keys-kiem: ${flags.length} yellow flags for ${k.old}, want 1` };
  }
  const vang = d.vang ?? [];
  if (vang.length !== OLD_NAME_KEYS.length)
    return { ok: false, line: `keys-kiem: ${vang.length} yellow flags in all, want ${OLD_NAME_KEYS.length} (one per old name)` };
  return {
    ok: true,
    line: `keys-kiem: so-khoa.cjs --kiem of ${NEW_KIT.tag} reads ${OLD_NAME_KEYS.map((k) => `${k.old.split(".")[1]} as ${k.new.split(".")[1]}`).join(", ")} — all «bật», one yellow flag each, 0 red, ${CONFIG} unchanged`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const before = sha(join(root, CONFIG));
  const run = runKiem(core, root);
  const after = sha(join(root, CONFIG));
  saveRun("so-khoa-kiem.txt", runKiem(core, root, false).out);
  return judge({ run, before, after });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
