// AC-1: the design gate on a clone of HEAD prints the same line as on a clone of origin/main — the
// source row adds no decision and no check.
// Usage: node gate-line.mjs [--root <repository>] [--theme <file>]
//   (--theme hands the HEAD clone another design/theme.json: the break copy)
import { copyFileSync } from "node:fs";
import path from "node:path";

import { head, option, ROOT, run, workClone } from "./lib.mjs";
import { gateLinePattern, THEME } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const theme = option("--theme");
const lineAt = (rev, swap) => {
  const clone = workClone(root, rev);
  try {
    if (swap) copyFileSync(path.resolve(swap), path.join(clone.dir, THEME));
    const gate = run("node", ["tools/design-assembly/check.mjs"], clone.dir);
    return gate.out.match(gateLinePattern)?.[0] ?? `no gate line (exit ${gate.status})`;
  } finally {
    clone.remove();
  }
};
const main = lineAt("origin/main");
const now = lineAt("HEAD", theme);
if (now !== main) {
  process.stdout.write(`gate: HEAD prints «${now}», origin/main prints «${main}»\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`gate: HEAD and origin/main print the same design-assembly line: ${now} (at ${head(root).slice(0, 12)})\n`);
}
