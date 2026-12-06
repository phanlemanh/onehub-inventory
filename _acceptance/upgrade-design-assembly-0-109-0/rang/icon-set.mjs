// AC-7: the icon set row pins lucide-react at the version the lockfile pins, under the licence the
// installed package states; the owner's answer to its question is recorded with name and day; and the
// gate's owner-calls check is green on a clone of the tree.
// Usage: node icon-set.mjs [--root <repository>] [--row <file>] [--waiting <file>]
//   (--row and --waiting hand the clone another row or another answer file: the break copies)
import { copyFileSync, readFileSync } from "node:fs";
import path from "node:path";

import { git, head, option, ROOT, run, workClone } from "./lib.mjs";
import { ICON, LOCKFILE } from "./matrix.mjs";

const root = path.resolve(option("--root", ROOT));
const rowFile = path.resolve(option("--row", path.join(root, ICON.row)));
const waitingFile = path.resolve(option("--waiting", path.join(root, ICON.waiting)));
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const found = [];

const row = json(rowFile);
const locked = json(path.join(root, LOCKFILE)).packages?.[`node_modules/${ICON.package}`]?.version;
const installed = json(path.join(root, "node_modules", ICON.package, "package.json"));
if (row.pin?.package !== ICON.package) found.push(`the row pins ${row.pin?.package}, not ${ICON.package}`);
if (locked !== ICON.version) found.push(`the lockfile pins ${ICON.package} ${locked}, not ${ICON.version}`);
if (row.pin?.version !== locked) found.push(`the row pins ${ICON.package} ${row.pin?.version}, the lockfile ${locked}`);
if (installed.version !== locked) found.push(`the installed ${ICON.package} is ${installed.version}, the lockfile ${locked}`);
if (row.licence !== installed.license) found.push(`the row says licence ${row.licence}, the installed package ${installed.license}`);
if (installed.license !== ICON.licence) found.push(`the installed package says licence ${installed.license}, not ${ICON.licence}`);
const waiting = json(waitingFile);
for (const [key, value] of Object.entries(ICON.answer)) {
  if (waiting[key] !== value) found.push(`the question ${ICON.question} has ${key} ${waiting[key] ?? "missing"}, not ${value}`);
}
// The gate on a clone holding these two files: its owner-calls check names nothing.
const clone = workClone(root);
try {
  copyFileSync(rowFile, path.join(clone.dir, ICON.row));
  copyFileSync(waitingFile, path.join(clone.dir, ICON.waiting));
  // The gate reads the owner's answers from what is committed: commit the two files when they differ.
  git(clone.dir, "add", ICON.row, ICON.waiting);
  if (run("git", ["diff", "--cached", "--quiet"], clone.dir).status !== 0) {
    git(clone.dir, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "probe");
  }
  const gate = run("node", ["tools/design-assembly/check.mjs"], clone.dir);
  const said = gate.out.split("\n").filter((line) => /^\s+owner-calls:/.test(line));
  for (const line of said) found.push(`the gate: ${line.trim()}`);
  if (gate.status !== 0 && said.length === 0) found.push(`the gate exit ${gate.status}`);
} finally {
  clone.remove();
}
for (const line of found) process.stdout.write(`icons: ${line}\n`);
if (found.length === 0) {
  process.stdout.write(
    `icons: ${ICON.row} pins ${ICON.package} ${ICON.version} as the lockfile does, licence ${ICON.licence} as the installed package says; the owner kept it (${ICON.answer.by}, ${ICON.answer.on}); the gate's owner-calls check is green (at ${head(root).slice(0, 12)})\n`,
  );
}
process.exitCode = found.length ? 1 : 0;
