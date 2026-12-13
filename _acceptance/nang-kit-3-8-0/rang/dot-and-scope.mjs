// AC-11 (E14): the opt-in surface of 3.8.0 that lives outside config.yaml, and the whole-repo paths rule.
// (a) Dot packages: every docs/plan/*/dieu-phoi.config.json passes kiemCauHinh of dispatch v3.7.0 AND v3.8.0
// (plugins/dispatch/scripts/hinh-dang.mjs), and declares neither dot key new in 3.8.0 (gop_tha_o_do_san,
// luoi_gop_nhanh): dispatch v3.7.0 refuses both as «khoá lạ», so a package that declared them before every batch on the
// machine runs 3.8.0 would not open, and the dispatcher of either kit reads the same package.
// (b) The whole-repo paths rule: scripts/vung-phu-kho.cjs of v3.8.0 --root . --base <merge-base> exits 0 on HEAD, over
// every record with an evals.yaml in the tree (this record included while it is not yet committed), and the rule is on
// in this repo (risk_tiers.stale_scope: paths or feature_loop.repin_scope: diff; this repo sets both), so the check is
// not empty.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { cli, coreRoot, fetchKit, mergeBase, repoRoot, saveRun, short } from "./kit.mjs";
import { DISPATCH_SHAPE, DOT_FILE, DOT_GLOB_DIR, NEW_DOT_KEYS, NEW_KIT, OLD_KIT, SCOPE_CHECK } from "./matrix.mjs";

// The dot packages of the tree: docs/plan/<dot>/dieu-phoi.config.json, sorted.
export function dotFiles(root) {
  const dir = join(root, DOT_GLOB_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(dir, e.name, DOT_FILE)))
    .map((e) => `${DOT_GLOB_DIR}/${e.name}/${DOT_FILE}`)
    .sort();
}

// The dotted keys of NEW_DOT_KEYS a parsed package declares.
export function declaredNewKeys(pkg) {
  return NEW_DOT_KEYS.filter((k) => {
    const [a, b] = k.split(".");
    if (!(a in pkg)) return false;
    return b === undefined || (pkg[a] !== null && typeof pkg[a] === "object" && b in pkg[a]);
  });
}

async function shapeCheck(kit) {
  const m = await import(pathToFileURL(join(fetchKit(kit), DISPATCH_SHAPE)).href);
  return (pkg) => {
    try {
      m.kiemCauHinh(pkg);
      return { ok: true };
    } catch (e) {
      return { ok: false, err: e.message };
    }
  };
}

// [{file, old: {ok, err}, new: {ok, err}, declared: [...]}] for the dot packages under `root`; `texts` overrides a
// file's text (two-way builds broken copies this way).
export async function readDots(root, texts = {}) {
  const checks = { old: await shapeCheck(OLD_KIT), new: await shapeCheck(NEW_KIT) };
  return dotFiles(root).map((file) => {
    const pkg = JSON.parse(texts[file] ?? readFileSync(join(root, file), "utf8"));
    return { file, old: checks.old(pkg), new: checks.new(pkg), declared: declaredNewKeys(pkg) };
  });
}

// Every slug with an evals.yaml in the working tree, tracked or not (the CLI alone lists only tracked ones).
export function slugsWithEvals(root) {
  const dir = join(root, "_acceptance");
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(dir, e.name, "evals.yaml")))
    .map((e) => e.name)
    .sort();
}

export function runScope(core, root, { base = null, slugs = null } = {}) {
  const args = [join(core, SCOPE_CHECK), "--root", root];
  if (base) args.push("--base", base);
  for (const s of slugs ?? []) args.push("--slug", s);
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

// true when the rule of vung-phu-kho.cjs bites on this config (risk_tiers.stale_scope: paths or repin_scope: diff).
export function ruleOn(core, configText) {
  return createRequire(join(core, "lib", "x.cjs"))(join(core, SCOPE_CHECK)).batLuat(configText);
}

const SUMMARY = /^vung-phu-kho: (\d+) hồ sơ .*$/m;

// input: {dots, scope: {status, out}, ruleOn, base, want}; `want` = records with an evals.yaml in the tree, which the
// summary line of a green scan must equal (a scan that skips records, or prints no summary, is not a measure).
export function judge({ dots, scope, ruleOn: on, base = "?", want }) {
  if (!dots.length) return { ok: false, line: `dot-and-scope: no dot package under ${DOT_GLOB_DIR}, want at least 1` };
  for (const d of dots)
    for (const [side, tag] of [
      ["old", OLD_KIT.tag],
      ["new", NEW_KIT.tag],
    ])
      if (!d[side].ok) return { ok: false, line: `dot-and-scope: ${d.file} fails the config check of dispatch ${tag}: ${d[side].err}` };
  const decl = dots.find((d) => d.declared.length);
  if (decl) return { ok: false, line: `dot-and-scope: ${decl.file} declares ${decl.declared.join(", ")}` };
  if (!on) return { ok: false, line: "dot-and-scope: the vung-phu-kho rule is off for _acceptance/config.yaml (neither risk_tiers.stale_scope: paths nor feature_loop.repin_scope: diff)" };
  const m = scope.out.match(SUMMARY);
  const summary = m?.[0] ?? "no summary line";
  if (scope.status !== 0) {
    const first = scope.out.split("\n").find((l) => l.startsWith("VUNG-PHU-KHO ")) ?? summary;
    return { ok: false, line: `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} exit ${scope.status}: ${first}` };
  }
  if (!m) return { ok: false, line: `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} exit 0 with no summary line` };
  if (!Number.isInteger(want) || want < 1) return { ok: false, line: `dot-and-scope: ${want} records with an evals.yaml in the tree, want at least 1` };
  if (Number(m[1]) !== want)
    return { ok: false, line: `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} scanned ${m[1]} records, want ${want} (records with an evals.yaml in the tree)` };
  return {
    ok: true,
    line: [
      `dot-and-scope: ${dots.length} dot packages (${dots.map((d) => d.file.split("/")[2]).join(", ")}) pass the config check of dispatch ${OLD_KIT.tag} and ${NEW_KIT.tag}; none declares ${NEW_DOT_KEYS.join(", ")}`,
      `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} --base ${short(base)} (merge-base) exit 0 with the rule on (risk_tiers.stale_scope: paths): ${summary.replace(base, short(base))}`,
    ],
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const base = mergeBase(root);
  const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const dots = await readDots(root);
  const slugs = slugsWithEvals(root);
  const scope = runScope(core, root, { base, slugs });
  saveRun("vung-phu-kho.txt", scope.out);
  const on = ruleOn(core, readFileSync(join(root, "_acceptance/config.yaml"), "utf8"));
  return judge({ dots, scope, ruleOn: on, base, want: slugs.length });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
