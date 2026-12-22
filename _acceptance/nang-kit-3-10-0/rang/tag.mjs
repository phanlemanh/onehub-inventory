// AC-2: tag v3.10.0 of the kit repo peels to the pinned commit, its marketplace lists the six plugins, and each of them
// at that commit has the version of the matrix (five at 3.10.0, diagram-design unchanged at 3.0.0).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, fetchKit, short } from "./kit.mjs";
import { NEW_KIT, PLUGIN_VERSIONS, PLUGINS } from "./matrix.mjs";

export function remotePeeled(kit) {
  const out = execFileSync("git", ["ls-remote", kit.url, `refs/tags/${kit.tag}^{}`], { encoding: "utf8" });
  return out.split(/\s+/)[0] || null;
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));

export function judge({ peeled, kitDir, kit = NEW_KIT }) {
  if (peeled !== kit.sha)
    return { ok: false, line: `tag: ${kit.tag} on ${kit.repo} is ${peeled ? short(peeled) : "missing"}, want ${short(kit.sha)}` };
  const listed = readJson(join(kitDir, ".claude-plugin/marketplace.json")).plugins.map((p) => p.name);
  const lacking = [...PLUGINS].sort().find((p) => !listed.includes(p));
  if (lacking) return { ok: false, line: `tag: marketplace of ${kit.tag} lacks ${lacking}` };
  for (const p of [...PLUGINS].sort()) {
    const v = readJson(join(kitDir, "plugins", p, ".claude-plugin/plugin.json")).version;
    if (v !== PLUGIN_VERSIONS[p]) return { ok: false, line: `tag: ${p} is ${v}, want ${PLUGIN_VERSIONS[p]}` };
  }
  const at = kit.tag.slice(1);
  return {
    ok: true,
    line: `tag: ${kit.tag} on ${kit.repo} peels to ${short(kit.sha)}; ${PLUGINS.length} plugin versions as in the matrix (${Object.values(PLUGIN_VERSIONS).filter((v) => v === at).length} at ${at})`,
  };
}

export async function measure() {
  return judge({ peeled: remotePeeled(NEW_KIT), kitDir: fetchKit(NEW_KIT) });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
