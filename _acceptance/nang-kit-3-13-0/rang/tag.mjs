// AC-2: the two tags on GitHub, light or annotated, point at the pinned commits; the plugins/ tree of the kit and the
// version of each plugin it lists are the pinned ones, and the repository carries the design-assembly of its tag.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cli, fetchKit, git, isMain, remoteTag, repoRoot, short } from "./kit.mjs";
import { DA, NEW_KIT, PLUGIN_VERSIONS } from "./matrix.mjs";

// The commit in `git ls-remote <tag> <tag>^{}`: the peeled line of an annotated tag, else the only line.
export function commitOf(lsRemote) {
  const rows = lsRemote
    .split("\n")
    .filter(Boolean)
    .map((l) => l.split(/\s+/));
  return (rows.find(([, ref]) => ref.endsWith("^{}")) ?? rows[0])?.[0] ?? null;
}

export function readKit(kitDir) {
  const json = (rel) => JSON.parse(readFileSync(join(kitDir, rel), "utf8"));
  const names = json(".claude-plugin/marketplace.json")
    .plugins.map((p) => p.name)
    .sort();
  return {
    tree: git(kitDir, "rev-parse", "HEAD:plugins"),
    versions: Object.fromEntries(names.map((n) => [n, json(`plugins/${n}/.claude-plugin/plugin.json`).version])),
  };
}

const red = (what, code) => ({ ok: false, line: `tag: ${what}`, ...(code ? { code } : {}) });
function pointsAt(lsRemote, want) {
  const commit = commitOf(lsRemote);
  if (!commit) return red(`${want.tag} not found on GitHub`, 2);
  return commit === want.sha ? null : red(`${want.tag} points at ${commit}, want ${want.sha}`);
}

export function judge({ kitRemote, daRemote, tree, versions, stamp }) {
  const wrong = pointsAt(kitRemote, NEW_KIT) ?? pointsAt(daRemote, DA);
  if (wrong) return wrong;
  if (tree !== NEW_KIT.tree) return red(`plugins tree of ${NEW_KIT.tag} is ${tree}, want ${NEW_KIT.tree}`);
  for (const name of new Set([...Object.keys(PLUGIN_VERSIONS), ...Object.keys(versions)]))
    if (versions[name] !== PLUGIN_VERSIONS[name]) return red(`${name} is ${versions[name] ?? "missing"}, want ${PLUGIN_VERSIONS[name] ?? "no such plugin"}`);
  if (`v${stamp}` !== DA.tag) return red(`the repository carries design-assembly ${stamp}, want ${DA.tag.slice(1)}`);
  return {
    ok: true,
    line: `tag: ${NEW_KIT.tag} on ${NEW_KIT.repo} -> ${short(NEW_KIT.sha)}, plugins tree ${tree.slice(0, 12)}; 5 plugins at 3.13.0, diagram-design at 3.0.0; design-assembly ${DA.tag} -> ${short(DA.sha)}, the version the repository carries`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  const [kitRemote, daRemote] = [remoteTag(NEW_KIT), remoteTag(DA)];
  const wrong = pointsAt(kitRemote, NEW_KIT);
  if (wrong) return wrong;
  return judge({ kitRemote, daRemote, ...readKit(fetchKit(NEW_KIT)), stamp: readStamp(root) });
}
export const readStamp = (root) => JSON.parse(readFileSync(join(root, DA.stamp), "utf8")).version;

if (isMain(import.meta.url)) await cli(measure);
