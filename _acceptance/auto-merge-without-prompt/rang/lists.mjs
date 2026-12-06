// AC-4 of auto-merge-without-prompt: the three permission lists of .claude/settings.json against the
// last commit before PR #195 (52dd741a). `deny` and `allow` are identical line for line; `ask` is the
// old `ask` with exactly one line taken out, `Bash(gh pr merge *--auto*)`, order kept.
// Usage: node lists.mjs [--settings <file>]   (two-way.mjs hands broken copies over)
// Prints one line per problem and exits 1, or prints one green line and exits 0.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const BEFORE_PR = "52dd741a";
const REMOVED = "Bash(gh pr merge *--auto*)";

const i = process.argv.indexOf("--settings");
const file = i >= 0 ? resolve(process.argv[i + 1]) : resolve(ROOT, ".claude/settings.json");

const shown = spawnSync("git", ["-C", ROOT, "show", `${BEFORE_PR}:.claude/settings.json`], {
  encoding: "utf8",
});
if (shown.status !== 0) {
  console.log(`lists: cannot read .claude/settings.json at ${BEFORE_PR}: ${shown.stderr.trim()}`);
  process.exit(1);
}
const before = JSON.parse(shown.stdout).permissions;
const now = JSON.parse(readFileSync(file, "utf8")).permissions;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const problems = [];
if (!same(now.deny, before.deny)) problems.push("deny list changed");
if (!same(now.allow, before.allow)) problems.push("allow list changed");
const expectedAsk = before.ask.filter((rule) => rule !== REMOVED);
if (expectedAsk.length !== before.ask.length - 1)
  problems.push(`ask at ${BEFORE_PR} does not hold ${REMOVED} exactly once`);
if (!same(now.ask, expectedAsk)) {
  const gone = expectedAsk.filter((rule) => !now.ask.includes(rule));
  const added = now.ask.filter((rule) => !expectedAsk.includes(rule));
  const detail = [
    ...gone.map((rule) => `missing ${rule}`),
    ...added.map((rule) => `added ${rule}`),
  ].join("; ");
  problems.push(`ask list is not the old list minus ${REMOVED}${detail ? `: ${detail}` : " (order)"}`);
}

if (problems.length > 0) {
  for (const p of problems) console.log(`lists: ${p}`);
  process.exit(1);
}
console.log(
  `lists: deny and allow identical to ${BEFORE_PR}; ask is the ${before.ask.length} old lines minus ${REMOVED}`,
);
