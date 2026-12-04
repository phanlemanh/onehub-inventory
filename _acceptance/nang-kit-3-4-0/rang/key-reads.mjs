// AC-12: with the three keys this repo writes under their old names, every reader of v3.4.0 gets the value v3.3.0 got.
// (1) resolveConfigKey of lib/evidence-core.cjs: v3.3.0 asked by the old name, v3.4.0 asked by the new name and by the
// old name — the same value for each key. (2) docKhoaDoSan of lib/do-san-tren-nen.cjs, the gate's reader of
// red_on_base: on with both kits. (3) the bash reader of pre-merge-check.sh: so-khoa.cjs --chuan-hoa of v3.4.0 on the
// config exits 0 (no «DO» line). (4) the guard the release notes warn about: the same do-san reader of v3.4.0 with
// scripts/so-khoa.cjs missing beside it (a partial CI copy) reads the key as off — the repo is clear of it only because
// CI fetches the whole kit (AC-5).
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, coreRoot, fetchKit, repoRoot } from "./kit.mjs";
import { NEW_KIT, OLD_KIT, OLD_NAME_KEYS } from "./matrix.mjs";

const RED_ON_BASE = OLD_NAME_KEYS.find((k) => k.new === "feature_loop.red_on_base");

function load(core) {
  const req = createRequire(join(core, "lib", "x.cjs"));
  return { core: req(join(core, "lib/evidence-core.cjs")), doSan: req(join(core, "lib/do-san-tren-nen.cjs")) };
}

// A copy of the core's lib/ alone (no scripts/so-khoa.cjs), as a partial CI copy would have it.
export function libOnly(core) {
  const dir = mkdtempSync(join(tmpdir(), "nk340-libonly-"));
  cpSync(join(core, "lib"), join(dir, "lib"), { recursive: true });
  return dir;
}

export function chuanHoaRun(newCore, root) {
  const ch = spawnSync(process.execPath, [join(newCore, "scripts/so-khoa.cjs"), "--chuan-hoa", join(root, "_acceptance/config.yaml")], {
    encoding: "utf8",
  });
  return { status: ch.status, err: (ch.stderr ?? "").trim() };
}

export function readAll({ oldCore, newCore, partialCore, root }) {
  const text = readFileSync(join(root, "_acceptance/config.yaml"), "utf8");
  const o = load(oldCore);
  const n = load(newCore);
  const p = load(partialCore);
  const values = OLD_NAME_KEYS.map((k) => ({
    key: k,
    oldByOld: o.core.resolveConfigKey(text, k.old),
    newByNew: n.core.resolveConfigKey(text, k.new),
    newByOld: n.core.resolveConfigKey(text, k.old),
  }));
  return {
    values,
    doSanOld: o.doSan.docKhoaDoSan(root),
    doSanNew: n.doSan.docKhoaDoSan(root),
    doSanPartial: p.doSan.docKhoaDoSan(root),
    chuanHoa: chuanHoaRun(newCore, root),
  };
}

export function judge(r) {
  for (const v of r.values) {
    const want = v.key.value;
    for (const [who, got] of [
      [`${OLD_KIT.tag} by ${v.key.old}`, v.oldByOld],
      [`${NEW_KIT.tag} by ${v.key.new}`, v.newByNew],
      [`${NEW_KIT.tag} by ${v.key.old}`, v.newByOld],
    ])
      if (String(got) !== want) return { ok: false, line: `key-reads: ${who} reads ${got}, want ${want}` };
  }
  if (r.doSanOld !== true) return { ok: false, line: `key-reads: do-san reader of ${OLD_KIT.tag} reads ${r.doSanOld}, want true` };
  if (r.doSanNew !== true) return { ok: false, line: `key-reads: do-san reader of ${NEW_KIT.tag} reads ${r.doSanNew}, want true` };
  if (r.chuanHoa.status !== 0)
    return { ok: false, line: `key-reads: so-khoa.cjs --chuan-hoa exit ${r.chuanHoa.status}: ${r.chuanHoa.err.split("\n")[0]}` };
  if (r.doSanPartial !== false)
    return { ok: false, line: `key-reads: do-san reader without so-khoa.cjs reads ${r.doSanPartial}, want false (the guard the notes warn about)` };
  return {
    ok: true,
    line: [
      `key-reads: ${OLD_NAME_KEYS.length} old-name keys read ${OLD_NAME_KEYS.map((k) => k.value).join("/")} by ${OLD_KIT.tag} (old name) and by ${NEW_KIT.tag} (new and old name)`,
      `key-reads: the gate's red_on_base reader is on with ${OLD_KIT.tag} and ${NEW_KIT.tag}; so-khoa.cjs --chuan-hoa exit 0; without so-khoa.cjs beside lib/ it reads off, as the notes warn`,
    ],
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const oldCore = coreRoot(OLD_KIT, fetchKit(OLD_KIT));
  const newCore = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  return judge(readAll({ oldCore, newCore, partialCore: libOnly(newCore), root }));
}

export { RED_ON_BASE };

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
