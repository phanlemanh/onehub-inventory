#!/usr/bin/env node
// What this row promised the other machine (ticket #243) and the screens from 1024: the two height lines the region had
// before the row stay word for word, and the browser test file of PR #249 is not touched. Compared with the merge base of
// HEAD and the main branch, so it holds whether or not #249 lands first.
// Usage: node giu-dong.mjs --root <repo> [--base <ref>]   exit 0 kept · 1 broken (names what) · 2 cannot read
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const root = args.includes("--root") ? args[args.indexOf("--root") + 1] : ".";
const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" });

let base;
try {
  const main = args.includes("--base") ? args[args.indexOf("--base") + 1] : "origin/main";
  base = git("merge-base", "HEAD", main).trim();
} catch (e) {
  console.error(`giu-dong: cannot find the merge base: ${e.message.split("\n")[0]}`);
  process.exit(2);
}

const FILE = "src/components/candidate/data-region.tsx";
const KEPT = ['"--region-height":', '"--region-full-height":'];
const PR249_FILE = "tests/e2e/gui-link.spec.ts";

const lineOf = (text, key) => text.split("\n").find((l) => l.trimStart().startsWith(key));
const before = git("show", `${base}:${FILE}`);
const now = git("show", `HEAD:${FILE}`);
const broken = [];
for (const key of KEPT) {
  const a = lineOf(before, key);
  const b = lineOf(now, key);
  if (!a) broken.push(`${key} missing at the merge base`);
  else if (a !== b) broken.push(`${key} changed: «${(b ?? "(gone)").trim()}»`);
}
const touched = git("diff", "--name-only", `${base}..HEAD`, "--", PR249_FILE).trim();
if (touched) broken.push(`${PR249_FILE} changed by this branch`);

for (const b of broken) console.log(`giu-dong: ${b}`);
console.log(`giu-dong: base ${base.slice(0, 8)} · ${KEPT.length} lines kept · ${broken.length} broken`);
process.exit(broken.length ? 1 : 0);
