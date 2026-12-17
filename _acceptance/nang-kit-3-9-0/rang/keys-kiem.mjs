// AC-11 (E12): the read-only key check (so-khoa.cjs --kiem --root .) of v3.7.0 and of v3.9.0 on this repo. Both exit 0
// with no red line and no yellow flag; the five keys the repo turns on read «bật» and repin_scope reads «diff» under both
// kits; the opt-in keys of 3.6.0 (suites_from_ci, suites_from_ci_workflow) and of 3.5.0 (duong_nen_doc_lai, suite_paths)
// still read «vắng — hành vi cũ» under both; the v3.9.0 ledger is the v3.7.0 ledger plus exactly the four config.yaml
// keys new in 3.8.0 and 3.9.0 (dev_server.login, eval_blank_env, suite_long_running, tep_chu_ho_so), each «vắng — hành vi
// cũ» (the repo does not turn them on); every row the two ledgers share reads the same; and _acceptance/config.yaml is
// unchanged by either run. The dot-package rows of 3.8.0 (gop_tha_o_do_san, luoi_gop_nhanh) belong to
// dieu-phoi.config.json, which --kiem does not list: E14 (dot-and-scope.mjs) checks them on the dot packages themselves.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, coreRoot, fetchKit, repoRoot, saveRun } from "./kit.mjs";
import { ABSENT_STATE, KEPT_OPT_IN_KEYS, NEW_KIT, NEW_OPT_IN_KEYS, OLD_KIT, ON_KEYS, VALUE_KEYS } from "./matrix.mjs";

const CONFIG = "_acceptance/config.yaml";
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const names = (keys) => keys.map((k) => k.replace(/^feature_loop\./, "")).join(", ");

export function runKiem(core, root, json = true) {
  const r = spawnSync(process.execPath, [join(core, "scripts/so-khoa.cjs"), "--kiem", "--root", root, ...(json ? ["--json"] : [])], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  return { status: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
}

function parse(tag, run) {
  try {
    return { d: JSON.parse(run.out) };
  } catch {
    return { red: `keys-kiem: so-khoa.cjs --kiem --json of ${tag} printed no JSON (exit ${run.status})` };
  }
}

// The red line of one kit's ledger, or null: no red, exit 0, no yellow, ON_KEYS «bật», VALUE_KEYS at their value,
// KEPT_OPT_IN_KEYS «vắng».
function judgeSide(tag, run, d) {
  if ((d.do ?? []).length) return `keys-kiem: ${tag}: ${d.do.length} red line: ${d.do[0]}`;
  if (run.status !== 0) return `keys-kiem: so-khoa.cjs --kiem of ${tag} exit ${run.status}`;
  if ((d.vang ?? []).length) return `keys-kiem: ${tag}: ${d.vang.length} yellow flags, want 0: ${d.vang[0]}`;
  for (const [k, want] of Object.entries(VALUE_KEYS)) {
    const row = (d.khoa ?? []).find((x) => x.khoa === k);
    if (!row) return `keys-kiem: ${tag}: no ledger row ${k}`;
    if (row.trang_thai !== want) return `keys-kiem: ${tag}: ${k} reads as «${row.trang_thai}», want «${want}»`;
  }
  for (const k of [...ON_KEYS, ...KEPT_OPT_IN_KEYS]) {
    const row = (d.khoa ?? []).find((x) => x.khoa === k);
    if (!row) return `keys-kiem: ${tag}: no ledger row ${k}`;
    if (ON_KEYS.includes(k) && row.trang_thai !== "bật") return `keys-kiem: ${tag}: ${k} reads as «${row.trang_thai}», want «bật»`;
    if (KEPT_OPT_IN_KEYS.includes(k) && !String(row.trang_thai).startsWith(ABSENT_STATE))
      return `keys-kiem: ${tag}: ${k} reads as «${row.trang_thai}», want «${ABSENT_STATE}»`;
  }
  return null;
}

// runs: {old: {status, out}, new: {status, out}} of --kiem --json; before/after: sha256 of the config around both runs.
export function judge({ runs, before, after }) {
  const led = {};
  for (const [side, tag] of [
    ["old", OLD_KIT.tag],
    ["new", NEW_KIT.tag],
  ]) {
    const p = parse(tag, runs[side]);
    if (p.red) return { ok: false, line: p.red };
    const red = judgeSide(tag, runs[side], p.d);
    if (red) return { ok: false, line: red };
    led[side] = new Map((p.d.khoa ?? []).map((x) => [x.khoa, x.trang_thai]));
  }
  if (before !== after) return { ok: false, line: `keys-kiem: so-khoa.cjs --kiem changed ${CONFIG}` };
  const added = [...led.new.keys()].filter((k) => !led.old.has(k)).sort();
  const gone = [...led.old.keys()].filter((k) => !led.new.has(k));
  if (gone.length) return { ok: false, line: `keys-kiem: ${NEW_KIT.tag} drops ledger rows: ${gone.join(", ")}` };
  if (added.join(",") !== [...NEW_OPT_IN_KEYS].sort().join(","))
    return { ok: false, line: `keys-kiem: ${NEW_KIT.tag} adds rows ${added.join(", ") || "none"}, want ${[...NEW_OPT_IN_KEYS].sort().join(", ")}` };
  for (const k of NEW_OPT_IN_KEYS)
    if (!String(led.new.get(k)).startsWith(ABSENT_STATE))
      return { ok: false, line: `keys-kiem: ${k} reads as «${led.new.get(k)}», want «${ABSENT_STATE}»` };
  const moved = [...led.old.keys()].find((k) => led.old.get(k) !== led.new.get(k));
  if (moved) return { ok: false, line: `keys-kiem: ${moved} reads «${led.old.get(moved)}» under ${OLD_KIT.tag}, «${led.new.get(moved)}» under ${NEW_KIT.tag}` };
  return {
    ok: true,
    line: `keys-kiem: so-khoa.cjs --kiem of ${OLD_KIT.tag} (${led.old.size} keys) and ${NEW_KIT.tag} (${led.new.size}): 0 red, 0 yellow, ${names(ON_KEYS)} «bật» and ${Object.entries(VALUE_KEYS).map(([k, v]) => `${names([k])} «${v}»`).join(", ")} in both; ${NEW_KIT.tag} adds only ${names(NEW_OPT_IN_KEYS)}, each «${ABSENT_STATE}»; the ${KEPT_OPT_IN_KEYS.length} opt-in keys of 3.6.0 and 3.5.0 (${names(KEPT_OPT_IN_KEYS)}) still «${ABSENT_STATE}» in both; shared rows read the same; ${CONFIG} unchanged`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const before = sha(join(root, CONFIG));
  const runs = { old: runKiem(oldCore, root), new: runKiem(newCore, root) };
  const after = sha(join(root, CONFIG));
  saveRun("so-khoa-kiem.txt", runKiem(newCore, root, false).out);
  return judge({ runs, before, after });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
