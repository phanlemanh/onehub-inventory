// AC-7: every dot package docs/plan/*/dieu-phoi.config.json passes kiemCauHinh of dispatch v3.9.0 AND v3.10.0
// (plugins/dispatch/scripts/hinh-dang.mjs of each tag), and none declares may_phu as a list or a `loai` key — the two
// shapes 3.10.0 adds, which dispatch 3.9.0 refuses: a package that declares them before every machine runs 3.10.0 stops
// the batch dispatcher of a machine still on 3.9.0.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { cli, fetchKit, repoRoot } from "./kit.mjs";
import { DISPATCH_SHAPE, DOT_FILE, DOT_GLOB_DIR, NEW_KIT, OLD_KIT } from "./matrix.mjs";

// The dot packages of the tree: docs/plan/<dot>/dieu-phoi.config.json, sorted.
export function dotFiles(root) {
  const dir = join(root, DOT_GLOB_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(dir, e.name, DOT_FILE)))
    .map((e) => `${DOT_GLOB_DIR}/${e.name}/${DOT_FILE}`)
    .sort();
}

// The 3.10.0 shapes a parsed package declares: may_phu as a list, or a `loai` key on a may_phu machine.
export function declaredNewShapes(pkg) {
  const m = pkg.may_phu;
  if (m === undefined) return [];
  if (Array.isArray(m)) return ["may_phu as a list"];
  return m !== null && typeof m === "object" && "loai" in m ? ["may_phu.loai"] : [];
}

export async function shapeCheck(kit) {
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
// file's text and `checks` the two shape checks (two-way builds broken copies this way).
export async function readDots(root, { texts = {}, checks = null } = {}) {
  const c = checks ?? { old: await shapeCheck(OLD_KIT), new: await shapeCheck(NEW_KIT) };
  return dotFiles(root).map((file) => {
    const pkg = JSON.parse(texts[file] ?? readFileSync(join(root, file), "utf8"));
    return { file, old: c.old(pkg), new: c.new(pkg), declared: declaredNewShapes(pkg) };
  });
}

export function judge(dots) {
  if (!dots.length) return { ok: false, line: `dot-shape: no dot package under ${DOT_GLOB_DIR}, want at least 1` };
  for (const d of dots)
    for (const [side, kit] of [
      ["old", OLD_KIT],
      ["new", NEW_KIT],
    ])
      if (!d[side].ok) return { ok: false, line: `dot-shape: ${d.file} fails the config check of dispatch ${kit.tag}: ${d[side].err}` };
  const decl = dots.find((d) => d.declared.length);
  if (decl) return { ok: false, line: `dot-shape: ${decl.file} declares ${decl.declared.join(", ")}` };
  return {
    ok: true,
    line: `dot-shape: ${dots.length} dot packages (${dots.map((d) => d.file.split("/")[2]).join(", ")}) pass the config check of dispatch ${OLD_KIT.tag} and ${NEW_KIT.tag}; none declares may_phu as a list or loai`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(await readDots(root));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
