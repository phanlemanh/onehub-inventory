// AC-11 (E13): every reader the gate and the grading round use gets the same value under v3.7.0 and v3.9.0, and the
// opt-in surfaces of 3.8.0 and 3.9.0 stay off.
// (1) resolveConfigKey of lib/evidence-core.cjs: the five keys the repo turns on read true under both kits.
// (2) docKhoaDoSan of lib/do-san-tren-nen.cjs, the gate's reader of red_on_base: on with both kits.
// (3) the bash reader of pre-merge-check.sh: so-khoa.cjs --chuan-hoa of v3.9.0 on the config exits 0.
// (4) the four config keys new in 3.8.0 and 3.9.0 and the four opt-in keys of 3.6.0 and 3.5.0 read absent under v3.9.0 —
//     as a scalar (resolveConfigKey null) and as a list (resolveConfigList empty).
// (5) the one reader of suites_from_ci (scripts/doc-ci-trang-thai.cjs of v3.9.0) says the key is off.
// (6) the feature-loop readers go the same way under both kits: khoaBat of truoc-khi-day.mjs (the pre-push hook) reads
//     pre_push_premerge on, docKhoa of lib/lan-khoa.mjs (the re-pin lane) reads repin_scope as diff; under v3.9.0 the
//     same docKhoa reads eval_blank_env as no names.
// (7) tepChuKhoKhai of lib/evidence-core.cjs v3.9.0 (the gate's reader of tep_chu_ho_so) names no file and drops none.
// (8) no evals.yaml of any record at HEAD declares the eval field carry_inputs of 3.5.0 or chay_rieng of 3.9.0.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { cli, coreRoot, fetchKit, git, repoRoot } from "./kit.mjs";
import {
  CI_READER,
  KEPT_OPT_IN_EVAL_FIELDS,
  KEPT_OPT_IN_KEYS,
  LANE_READER,
  NEW_KIT,
  NEW_OPT_IN_KEYS,
  OLD_KIT,
  ON_KEYS,
  PRE_PUSH_READER,
  TEP_CHU_READER,
  VALUE_KEYS,
} from "./matrix.mjs";

const OPT_IN_KEYS = [...NEW_OPT_IN_KEYS, ...KEPT_OPT_IN_KEYS];
const CI_KEY = "suites_from_ci";
const short = (p) => p.replace(/^plugins\/feature-loop\//, "");
const REPIN_WANT = VALUE_KEYS["feature_loop.repin_scope"];

function load(core) {
  const req = createRequire(join(core, "lib", "x.cjs"));
  return { core: req(join(core, "lib/evidence-core.cjs")), doSan: req(join(core, "lib/do-san-tren-nen.cjs")) };
}

export function chuanHoaRun(newCore, root) {
  const ch = spawnSync(process.execPath, [join(newCore, "scripts/so-khoa.cjs"), "--chuan-hoa", join(root, "_acceptance/config.yaml")], {
    encoding: "utf8",
  });
  return { status: ch.status, err: (ch.stderr ?? "").trim() };
}

// Records at HEAD whose evals.yaml declares the field as a YAML key (`carry_inputs:`), read from git.
export function evalsDeclaring(root, field) {
  const files = git(root, "ls-files", "--", "_acceptance/*/evals.yaml").split("\n").filter(Boolean);
  const re = new RegExp(`^\\s*(?:-\\s+)?${field}\\s*:`, "m");
  return files.filter((f) => re.test(readFileSync(join(root, f), "utf8"))).map((f) => f.split("/")[1]);
}

async function featureLoopReads(core, text, root) {
  const kitDir = join(core, "..", "..");
  const prePush = await import(pathToFileURL(join(kitDir, PRE_PUSH_READER)).href);
  const lanKhoa = await import(pathToFileURL(join(kitDir, LANE_READER)).href);
  const k = lanKhoa.docKhoa(text, load(core).core);
  return { prePushOn: prePush.khoaBat(root), repinScope: k.repin_scope, evalBlank: k.eval_blank_env };
}

export async function readAll({ oldCore, newCore, root }) {
  const text = readFileSync(join(root, "_acceptance/config.yaml"), "utf8");
  const o = load(oldCore);
  const n = load(newCore);
  const ciReader = createRequire(join(newCore, "lib", "x.cjs"))(join(newCore, CI_READER));
  return {
    on: ON_KEYS.map((k) => ({ key: k, old: o.core.resolveConfigKey(text, k), new: n.core.resolveConfigKey(text, k) })),
    optIn: OPT_IN_KEYS.map((k) => ({ key: k, new: n.core.resolveConfigKey(text, k), list: n.core.resolveConfigList(text, k) ?? [] })),
    doSanOld: o.doSan.docKhoaDoSan(root),
    doSanNew: n.doSan.docKhoaDoSan(root),
    chuanHoa: chuanHoaRun(newCore, root),
    ciOn: ciReader.docKhaiCi(text, n.core).bat,
    fl: { old: await featureLoopReads(oldCore, text, root), new: await featureLoopReads(newCore, text, root) },
    tepChu: n.core[TEP_CHU_READER](text),
    evalFields: KEPT_OPT_IN_EVAL_FIELDS.map((f) => ({ field: f, records: evalsDeclaring(root, f) })),
  };
}

// What the v3.9.0 readers got for an opt-in key, or null when both the scalar and the list reader got nothing.
function optInValue(v) {
  if (v.new !== null && v.new !== undefined) return String(v.new);
  return v.list.length ? JSON.stringify(v.list) : null;
}

export function judge(r) {
  for (const v of r.on)
    for (const [tag, got] of [
      [OLD_KIT.tag, v.old],
      [NEW_KIT.tag, v.new],
    ])
      if (String(got) !== "true") return { ok: false, line: `key-reads: ${tag} reads ${v.key} as ${got}, want true` };
  if (r.doSanOld !== true) return { ok: false, line: `key-reads: do-san reader of ${OLD_KIT.tag} reads ${r.doSanOld}, want true` };
  if (r.doSanNew !== true) return { ok: false, line: `key-reads: do-san reader of ${NEW_KIT.tag} reads ${r.doSanNew}, want true` };
  if (r.chuanHoa.status !== 0)
    return { ok: false, line: `key-reads: so-khoa.cjs --chuan-hoa exit ${r.chuanHoa.status}: ${r.chuanHoa.err.split("\n")[0]}` };
  for (const v of r.optIn) {
    const got = optInValue(v);
    if (got !== null) return { ok: false, line: `key-reads: ${NEW_KIT.tag} reads ${v.key} as ${got}, want absent` };
  }
  if (r.ciOn !== false) return { ok: false, line: `key-reads: ${CI_READER} of ${NEW_KIT.tag} reads ${CI_KEY} as on, want off` };
  for (const [tag, fl] of [
    [OLD_KIT.tag, r.fl.old],
    [NEW_KIT.tag, r.fl.new],
  ]) {
    if (fl.prePushOn !== true)
      return { ok: false, line: `key-reads: ${short(PRE_PUSH_READER)} of ${tag} reads pre_push_premerge as off, want on` };
    if (fl.repinScope !== REPIN_WANT)
      return { ok: false, line: `key-reads: ${short(LANE_READER)} of ${tag} reads repin_scope as ${fl.repinScope}, want ${REPIN_WANT}` };
  }
  const blank = r.fl.new.evalBlank ?? [];
  if (blank.length)
    return { ok: false, line: `key-reads: ${short(LANE_READER)} of ${NEW_KIT.tag} reads eval_blank_env as ${JSON.stringify(blank)}, want no names` };
  const tc = r.tepChu ?? { ten: [], bo: [] };
  if (tc.ten.length || tc.bo.length)
    return { ok: false, line: `key-reads: ${TEP_CHU_READER} of ${NEW_KIT.tag} reads tep_chu_ho_so as ${JSON.stringify(tc)}, want no files` };
  for (const f of r.evalFields)
    if (f.records.length) return { ok: false, line: `key-reads: ${f.records.length} record(s) declare ${f.field}: ${f.records.join(", ")}` };
  return {
    ok: true,
    line: [
      `key-reads: ${ON_KEYS.length} keys on read true by ${OLD_KIT.tag} and ${NEW_KIT.tag}; the gate's red_on_base reader is on with both; so-khoa.cjs --chuan-hoa exit 0`,
      `key-reads: the ${NEW_OPT_IN_KEYS.length} config keys of 3.8.0 and 3.9.0 and the ${KEPT_OPT_IN_KEYS.length} of 3.6.0 and 3.5.0 read absent; ${CI_READER} reads ${CI_KEY} as off; ${short(PRE_PUSH_READER)} reads pre_push_premerge as on and ${short(LANE_READER)} reads repin_scope as ${REPIN_WANT} under both kits; eval_blank_env reads no names and ${TEP_CHU_READER} no files under ${NEW_KIT.tag}; no evals.yaml declares ${KEPT_OPT_IN_EVAL_FIELDS.join(" or ")}`,
    ],
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  return judge(await readAll({ oldCore, newCore, root }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
