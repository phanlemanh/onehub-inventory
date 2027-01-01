// AC-1: .claude/settings.json is the file where the branch leaves main with two edits, the ref of the delivery-loop
// marketplace and a ref for design-assembly, and the plugins of the kit that are on are those the kit at that tag lists.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cli, fetchKit, gitShow, isMain, mergeBase, repoRoot } from "./kit.mjs";
import { DA, MARKETPLACE, NEW_KIT, SETTINGS, SETTINGS_EDITS } from "./matrix.mjs";

export const kitPlugins = (kitDir) =>
  JSON.parse(readFileSync(join(kitDir, ".claude-plugin/marketplace.json"), "utf8"))
    .plugins.map((p) => p.name)
    .sort();

// The base text with the two edits, or null when one of them does not fit exactly once.
export function edited(baseText) {
  let text = baseText;
  for (const { from, to } of SETTINGS_EDITS) {
    if (text.split(from).length !== 2) return null;
    text = text.replace(from, to);
  }
  return text;
}

export function judge({ text, baseText, plugins }) {
  const red = (what) => ({ ok: false, line: `settings: ${what}` });
  const settings = JSON.parse(text);
  for (const [name, { repo, tag }] of [
    [MARKETPLACE, NEW_KIT],
    ["design-assembly", DA],
  ]) {
    const src = settings.extraKnownMarketplaces?.[name]?.source ?? {};
    if (src.source !== "github" || src.repo !== repo || src.ref !== tag) return red(`marketplace ${name} is ${src.repo} at ${src.ref ?? "no ref"}, want ${repo} at ${tag}`);
  }
  const on = Object.keys(settings.enabledPlugins ?? {})
    .filter((k) => settings.enabledPlugins[k] === true && k.endsWith(`@${MARKETPLACE}`))
    .map((k) => k.split("@")[0])
    .sort();
  if (on.join() !== plugins.join()) return red(`plugins on differ from the kit ${NEW_KIT.tag} marketplace (on: ${on.join(", ")})`);
  const want = edited(baseText);
  if (want === null) return red("the two edits do not fit the file of origin/main");
  if (text !== want) return red("differs from origin/main in more than the two refs");
  return {
    ok: true,
    line: `settings: ${MARKETPLACE} at ${NEW_KIT.tag} and design-assembly at ${DA.tag}, the only edits from origin/main; ${on.length} plugins on, equal to the kit ${NEW_KIT.tag} marketplace`,
  };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge({
    text: readFileSync(join(root, SETTINGS), "utf8"),
    baseText: gitShow(root, mergeBase(root), SETTINGS),
    plugins: kitPlugins(fetchKit(NEW_KIT)),
  });
}

if (isMain(import.meta.url)) await cli(measure);
