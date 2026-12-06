// AC-11 (E13): every reader the gate and the grading round use gets the same value under v3.5.0 and v3.6.0, and the
// opt-in surfaces stay off. (1) resolveConfigKey of lib/evidence-core.cjs: the three keys the repo turns on read true
// under both kits. (2) docKhoaDoSan of lib/do-san-tren-nen.cjs, the gate's reader of red_on_base: on with both kits.
// (3) the bash reader of pre-merge-check.sh: so-khoa.cjs --chuan-hoa of v3.6.0 on the config exits 0. (4) the two
// opt-in keys new in 3.6.0 and the three of 3.5.0 read absent under v3.6.0 — as a scalar (resolveConfigKey null) and
// as a list (resolveConfigList empty): suites_from_ci is a list, and a block list reads null as a scalar. (5) the one
// reader of suites_from_ci that the S4 args, doc-ci.mjs, the gate card and the machine-clearing step share
// (scripts/doc-ci-trang-thai.cjs of v3.6.0) says the key is off, so each of the four goes the way of v3.5.0. (6) no
// evals.yaml of any record at HEAD declares the eval field carry_inputs of 3.5.0.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, coreRoot, fetchKit, git, repoRoot } from "./kit.mjs";
import { CI_READER, KEPT_OPT_IN_EVAL_FIELD, KEPT_OPT_IN_KEYS, NEW_KIT, NEW_OPT_IN_KEYS, OLD_KIT, ON_KEYS } from "./matrix.mjs";

const OPT_IN_KEYS = [...NEW_OPT_IN_KEYS, ...KEPT_OPT_IN_KEYS];
const CI_KEY = NEW_OPT_IN_KEYS[0].split(".")[1];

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
export function evalsDeclaring(root, field = KEPT_OPT_IN_EVAL_FIELD) {
  const files = git(root, "ls-files", "--", "_acceptance/*/evals.yaml").split("\n").filter(Boolean);
  const re = new RegExp(`^\\s*(?:-\\s+)?${field}\\s*:`, "m");
  return files.filter((f) => re.test(readFileSync(join(root, f), "utf8"))).map((f) => f.split("/")[1]);
}

export function readAll({ oldCore, newCore, root }) {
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
    carryInputs: evalsDeclaring(root),
  };
}

// What the v3.6.0 readers got for an opt-in key, or null when both the scalar and the list reader got nothing.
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
  if (r.carryInputs.length)
    return { ok: false, line: `key-reads: ${r.carryInputs.length} record(s) declare ${KEPT_OPT_IN_EVAL_FIELD}: ${r.carryInputs.join(", ")}` };
  return {
    ok: true,
    line: [
      `key-reads: ${ON_KEYS.length} keys on read true by ${OLD_KIT.tag} and ${NEW_KIT.tag}; the gate's red_on_base reader is on with both; so-khoa.cjs --chuan-hoa exit 0`,
      `key-reads: the ${NEW_OPT_IN_KEYS.length} opt-in keys of ${NEW_KIT.tag} and the ${KEPT_OPT_IN_KEYS.length} of ${OLD_KIT.tag} read absent; ${CI_READER} of ${NEW_KIT.tag} reads ${CI_KEY} as off; no evals.yaml declares ${KEPT_OPT_IN_EVAL_FIELD}`,
    ],
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  return judge(readAll({ oldCore, newCore, root }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
