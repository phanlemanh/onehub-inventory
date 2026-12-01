// AC-2: with the plugin at the repository's tool version, for a need the starter kit and ReUI both
// answer, the block search gives a ReUI block first and the intake preview offers it first; its
// install line takes the registry components.json declares.
// Usage: node find.mjs [--root <repository>] (DA_PLUGIN stands in for the installed plugin)
import { readFileSync } from "node:fs";
import path from "node:path";

import { head, option, ROOT, run, workClone } from "./lib.mjs";
import { COMPONENTS, NEED, NEED_KEY, PLUGIN_DIR, pluginVersion, REGISTRY, REUI_FIRST, stampVersion } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const found = [];
const plugin = PLUGIN_DIR(root);
let version = "unreadable";
try {
  version = pluginVersion(plugin);
} catch {
  found.push(`cannot read the installed plugin in ${plugin}`);
}
const stamp = stampVersion(root);
if (version !== stamp) found.push(`the plugin is ${version}, not the repository's tool ${stamp}`);

const registries = JSON.parse(readFileSync(path.join(root, COMPONENTS), "utf8")).registries ?? {};
if (!(REGISTRY in registries)) found.push(`${COMPONENTS} has no registry ${REGISTRY}`);

// The block search: the first match and the store it comes from ("  <name> (<kind>, <store>)").
const search = run("node", [path.join(plugin, "scripts/find.mjs"), NEED, "--limit", "3", "--target", root], root);
const first = search.out.match(/^ {2}(\S+) \((?:block|component|screen-kind|behaviour), ([^)]+)\)$/m);
if (!first || first[2] !== "sources/reui" || !REUI_FIRST.test(first[1])) {
  found.push(`the first answer to «${NEED}» is not from sources/reui (${first ? `${first[1]} from ${first[2]}` : "no answer"})`);
}
// The intake preview, on a clone, so nothing it would write can reach the repository.
const clone = workClone(root);
let install = null;
try {
  const intake = run("node", [path.join(plugin, "scripts/intake.mjs"), "--need", NEED_KEY, NEED, "--dry-run", "--target", clone.dir], clone.dir);
  const candidate = intake.out.match(/^ {2}1\. (\S+) \(([^)]*)\)/m);
  if (!candidate || !/outside source reui/.test(candidate[2])) found.push("no candidate comes from sources/reui");
  else if (!REUI_FIRST.test(candidate[1])) found.push(`the first intake candidate is ${candidate[1]}, not an app shell of ReUI`);
  install = (intake.out.match(/npx shadcn@latest add (@\w+)\//) ?? search.out.match(/npx shadcn@latest add (@\w+)\//))?.[1] ?? null;
} finally {
  clone.remove();
}
let row = {};
try {
  row = JSON.parse(readFileSync(path.join(root, "design/sources/reui.json"), "utf8"));
} catch {
  // No source row: the install line, if any, comes from the search.
}
const prefix = String(row.install ?? "").match(/add (@\w+)\//)?.[1] ?? install;
if (prefix !== null && prefix !== REGISTRY) found.push(`the install line takes ${prefix}, not ${REGISTRY}`);
for (const line of found) process.stdout.write(`find: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    `find: the plugin is ${version}, as the repository's tool stamp; for «${NEED}», which the starter kit (AppFrame) and ReUI both answer, find gives ${first[1]} from sources/reui first and intake --dry-run offers it first; its install line takes ${REGISTRY}, a registry of ${COMPONENTS} (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
