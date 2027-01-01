// AC-1: .claude/settings.json differs from where the branch leaves main in one line, the ref of the delivery-loop
// marketplace, and the plugins of the kit that are on are exactly those the marketplace of that tag lists.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { changedLines, cli, fetchKit, gitShow, isMain, mergeBase, repoRoot } from "./kit.mjs";
import { KEPT_PLUGIN, MARKETPLACE, NEW_KIT, SETTINGS, SETTINGS_CHANGED } from "./matrix.mjs";

export function kitMarketplace(kitDir) {
  const m = JSON.parse(readFileSync(join(kitDir, ".claude-plugin/marketplace.json"), "utf8"));
  return { name: m.name, plugins: m.plugins.map((p) => p.name).sort() };
}

export function judge({ text, baseText, market }) {
  const red = (what) => ({ ok: false, line: `settings: ${what}` });
  const settings = JSON.parse(text);
  const src = settings.extraKnownMarketplaces?.[MARKETPLACE]?.source ?? {};
  if (market.name !== MARKETPLACE) return red(`kit marketplace is ${market.name}, want ${MARKETPLACE}`);
  if (src.source !== "github" || src.repo !== NEW_KIT.repo) return red(`marketplace source is ${src.source}:${src.repo}, want github:${NEW_KIT.repo}`);
  if (src.ref !== NEW_KIT.tag) return red(`marketplace not pinned to ${NEW_KIT.tag}`);
  const on = Object.keys(settings.enabledPlugins ?? {}).filter((k) => settings.enabledPlugins[k] === true);
  const fromKit = on
    .filter((k) => k.endsWith(`@${MARKETPLACE}`))
    .map((k) => k.split("@")[0])
    .sort();
  if (fromKit.join() !== market.plugins.join()) return red(`plugins on differ from the kit ${NEW_KIT.tag} marketplace (on: ${fromKit.join(", ")})`);
  if (!on.includes(KEPT_PLUGIN)) return red(`${KEPT_PLUGIN} is not on`);
  const diff = changedLines(baseText, text);
  if (diff?.length !== 1 || diff[0][0] !== SETTINGS_CHANGED.from || diff[0][1] !== SETTINGS_CHANGED.to)
    return red(`differs from origin/main in ${diff?.length ?? "a different number of"} lines, want only ${SETTINGS_CHANGED.from} -> ${SETTINGS_CHANGED.to}`);
  return {
    ok: true,
    line: `settings: marketplace ${MARKETPLACE} (${src.repo}) at ref ${src.ref}; the only line changed from origin/main; ${fromKit.length} plugins on, equal to the kit ${NEW_KIT.tag} marketplace`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge({
    text: readFileSync(join(root, SETTINGS), "utf8"),
    baseText: gitShow(root, mergeBase(root), SETTINGS),
    market: kitMarketplace(fetchKit(NEW_KIT)),
  });
}

if (isMain(import.meta.url)) await cli(measure);
