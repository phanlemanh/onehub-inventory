// AC-6: the ledger row structure-first is closed, layer templates, held by the tool's check; the
// theme has exactly one structure-first check on the screen ledger and the model; and on a clone
// without that check the gate is red and names the row it no longer holds.
// Usage: node structure-row.mjs [--root <repository>] [--ledger <file>] [--theme <file>]
//   (--ledger and --theme read another design/decisions.yaml or design/theme.json: the break copies)
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { head, option, ROOT, run, workClone } from "./lib.mjs";
import { LEDGER, ORPHAN_ROW, STRUCTURE_CHECK, STRUCTURE_ROW, THEME } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const ledgerText = readFileSync(path.resolve(option("--ledger", path.join(root, LEDGER))), "utf8");
const theme = JSON.parse(readFileSync(path.resolve(option("--theme", path.join(root, THEME))), "utf8"));
const id = STRUCTURE_ROW.id;
const found = [];

// The row's own lines: from its "  - id:" line to the next row.
const lines = ledgerText.split("\n");
const from = lines.indexOf(`  - id: ${id}`);
const row = {};
if (from === -1) found.push(`the ledger has no row ${id}`);
else {
  for (let at = from + 1; at < lines.length && !lines[at].startsWith("  - id: "); at += 1) {
    const field = lines[at].match(/^ {4}(\w+): (.*)$/);
    if (field) row[field[1]] = field[2].replace(/^"(.*)"$/, "$1");
  }
  if (!row.check) found.push(`the row ${id} names no check`);
  else if (row.check !== STRUCTURE_ROW.check) found.push(`the row ${id} names ${row.check}, not ${STRUCTURE_ROW.check}`);
  if (row.kind !== STRUCTURE_ROW.kind) found.push(`the row ${id} is ${row.kind}, not ${STRUCTURE_ROW.kind}`);
  if (row.layer !== STRUCTURE_ROW.layer) found.push(`the row ${id} is in layer ${row.layer}, not ${STRUCTURE_ROW.layer}`);
}
const checks = theme.checks?.[id] ?? [];
if (checks.length !== 1) found.push(`${THEME} has ${checks.length} ${id} checks, not 1`);
for (const check of checks) {
  for (const [key, value] of Object.entries(STRUCTURE_CHECK)) {
    if (check[key] !== value) found.push(`the ${id} check reads ${key} ${check[key]}, not ${value}`);
  }
}
// Without the check, the gate counts one decision and one check fewer.
if (found.length === 0) {
  const clone = workClone(root);
  try {
    const without = structuredClone(theme);
    delete without.checks[id];
    writeFileSync(path.join(clone.dir, THEME), `${JSON.stringify(without, null, 2)}\n`);
    const gate = run("node", ["tools/design-assembly/check.mjs"], clone.dir);
    if (gate.status === 0 || !gate.out.includes(ORPHAN_ROW)) {
      found.push(`without its check the gate did not say: ${ORPHAN_ROW}`);
    }
  } finally {
    clone.remove();
  }
}
for (const line of found) process.stdout.write(`structure: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    `structure: the ledger row ${id} is ${STRUCTURE_ROW.kind}, layer ${STRUCTURE_ROW.layer}, held by ${STRUCTURE_ROW.check}; ${THEME} has one ${id} check on ${STRUCTURE_CHECK.file} and ${STRUCTURE_CHECK.model}; without it the gate is red: ${ORPHAN_ROW} (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
