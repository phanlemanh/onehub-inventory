// AC-4: the installed plugin's plugs board says ReUI is a pinned source on rung 2 of intake.
// Usage: node plugs.mjs [--root <repository or a copy of it>] (DA_PLUGIN stands in for the plugin)
import path from "node:path";

import { head, option, ROOT, run } from "./lib.mjs";
import { PINNED_LINE, PLUGIN_DIR, pluginVersion, stampVersion } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const plugin = PLUGIN_DIR(root);
const found = [];
if (pluginVersion(plugin) !== stampVersion(root)) found.push(`the plugin is ${pluginVersion(plugin)}, not the repository's tool ${stampVersion(root)}`);
const board = run("node", [path.join(plugin, "scripts/plugs.mjs"), "--target", root, "--short"], root);
const said = board.out.split("\n").find((line) => line.startsWith("reui is in this repository")) ?? "no line on reui";
if (said !== PINNED_LINE) found.push(`the board said «${said}»`);
for (const line of found) process.stdout.write(`plugs: ${line}\n`);
if (found.length === 0) process.stdout.write(`plugs: ${PINNED_LINE} (at ${head(root).slice(0, 12)})\n`);
process.exitCode = found.length ? 1 : 0;
