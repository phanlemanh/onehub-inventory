// AC-4: two clones — BASE with the 0.76.0 tool and its own design files, HEAD with the 0.109.0 tool
// and its own — each rate its own ledger. Each of the 76 decisions of BASE has the same state on both;
// the one decision only HEAD has is structure-first, held. Each tool writes its own component
// manifest first, as make check does (the manifest is kept out of git, so a fresh clone has none).
// Usage: node decision-states.mjs [--root <repository>] [--old-theme <file>] [--new-ledger <file>]
//   (--old-theme hands the BASE clone another design/theme.json, --new-ledger hands the HEAD clone
//   another design/decisions.yaml: the break copies)
import { copyFileSync } from "node:fs";
import path from "node:path";

import { head, option, ROOT, run, workClone } from "./lib.mjs";
import {
  BASE,
  LEDGER,
  NEW_DECISION,
  OLD_RATE,
  OLD_VERSION,
  RATE,
  RELEASE,
  THEME,
  TOOL_FOLDER,
} from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const oldTheme = option("--old-theme");
const newLedger = option("--new-ledger");

// The state of each decision, as the rate lists it: "  <state> <kind> <id>  (by)".
function states(out) {
  const map = new Map();
  for (const line of out.split("\n")) {
    if (!line.startsWith("  ") || line.includes("note:") || /held and re-run here/.test(line)) continue;
    const state = line.slice(2, 10).trim();
    const [, id] = line.slice(11).trim().split(/\s+/);
    if (state && id) map.set(id, state);
  }
  return map;
}

const found = [];
// The rate of a clone at `rev`, with `swap` copying a file over one of its own first.
function rateAt(rev, label, swap) {
  const clone = workClone(root, rev);
  try {
    if (swap) copyFileSync(path.resolve(swap.from), path.join(clone.dir, swap.to));
    const manifest = run("node", [`${TOOL_FOLDER}/components.mjs`, "--write"], clone.dir);
    if (manifest.status !== 0) found.push(`the ${label} tool could not write the component manifest (exit ${manifest.status})`);
    const rate = run("node", [`${TOOL_FOLDER}/check.mjs`, "--rate"], clone.dir);
    if (rate.status !== 0 && !swap) found.push(`the ${label} tool exit ${rate.status}`);
    return states(rate.out);
  } finally {
    clone.remove();
  }
}
const then = rateAt(BASE, OLD_VERSION, oldTheme ? { from: oldTheme, to: THEME } : null);
const now = rateAt("HEAD", RELEASE.version, newLedger ? { from: newLedger, to: LEDGER } : null);

const automatic = (map) => [...map.values()].filter((s) => s === "held" || s === "claimed").length;
if (then.size !== OLD_RATE.all) found.push(`aebe4210 (${OLD_VERSION}) listed ${then.size} decisions, not ${OLD_RATE.all}`);
if (now.size !== RATE.all && !newLedger) found.push(`HEAD (${RELEASE.version}) listed ${now.size} decisions, not ${RATE.all}`);
for (const [id, state] of then) {
  const later = now.get(id);
  if (later !== state) found.push(`${id} is ${later ?? "absent"} at HEAD, not at aebe4210 (${state} there)`);
}
for (const id of now.keys()) {
  if (then.has(id)) continue;
  if (id !== NEW_DECISION) found.push(`a decision other than ${NEW_DECISION} is new: ${id}`);
  else if (now.get(id) !== "held") found.push(`${NEW_DECISION} is ${now.get(id)} at HEAD, not held`);
}
if (!now.has(NEW_DECISION)) found.push(`${NEW_DECISION} is not listed at HEAD`);
if (automatic(then) !== OLD_RATE.automatic && !oldTheme) found.push(`aebe4210 says ${automatic(then)}/${then.size}, not ${OLD_RATE.automatic}/${OLD_RATE.all}`);
if (automatic(now) !== RATE.automatic && !newLedger) found.push(`HEAD says ${automatic(now)}/${now.size}, not ${RATE.automatic}/${RATE.all}`);
for (const line of found) process.stdout.write(`states: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    `states: aebe4210 (${OLD_VERSION}) says ${automatic(then)}/${then.size} and HEAD (${RELEASE.version}) says ${automatic(now)}/${now.size}; each of the ${then.size} decisions of aebe4210 has the same state on both; the one new decision, ${NEW_DECISION}, is held (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
