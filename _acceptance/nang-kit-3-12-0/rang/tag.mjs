// AC-2: the tag on GitHub, light or annotated, points at the pinned commit; its plugins/ tree and the version of each
// plugin its marketplace lists are the pinned ones.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cli, fetchKit, git, isMain, remoteTag, short } from "./kit.mjs";
import { NEW_KIT, PLUGIN_VERSIONS } from "./matrix.mjs";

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

export function judge({ lsRemote, tree, versions }, want = NEW_KIT) {
  const red = (what) => ({ ok: false, line: `tag: ${what}` });
  const commit = commitOf(lsRemote);
  if (!commit) return { ...red(`${want.tag} not found on GitHub`), code: 2 };
  if (commit !== want.sha) return red(`${want.tag} points at ${commit}, want ${want.sha}`);
  if (tree !== want.tree) return red(`plugins tree of ${want.tag} is ${tree}, want ${want.tree}`);
  for (const name of new Set([...Object.keys(PLUGIN_VERSIONS), ...Object.keys(versions)]))
    if (versions[name] !== PLUGIN_VERSIONS[name]) return red(`${name} is ${versions[name] ?? "missing"}, want ${PLUGIN_VERSIONS[name] ?? "no such plugin"}`);
  const at = want.tag.slice(1);
  const moved = Object.values(versions).filter((v) => v === at).length;
  return {
    ok: true,
    line: `tag: ${want.tag} on ${want.repo} -> ${short(commit)}, plugins tree ${tree.slice(0, 12)}; ${moved} plugins at ${at}, diagram-design at ${versions["diagram-design"]}`,
  };
}

export async function measure() {
  const lsRemote = remoteTag(NEW_KIT);
  if (commitOf(lsRemote) !== NEW_KIT.sha) return judge({ lsRemote });
  return judge({ lsRemote, ...readKit(fetchKit(NEW_KIT)) });
}

if (isMain(import.meta.url)) await cli(measure);
