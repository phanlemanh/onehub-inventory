// AC-4: no test is deleted or loosened. In the diff from main to HEAD under tests/, every removed line holding expect(
// must be one of the two old scroll-area probes, and no test file is deleted.
// Usage: node diff-guard.mjs [--base <ref>] [--diff <file>]   (--diff reads a unified diff instead of git, for the red case)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const arg = (name) => {
  const at = process.argv.indexOf(name);
  return at > -1 ? process.argv[at + 1] : null;
};
// Pinned to main before this fix, not to a moving main.
const base = arg("--base") ?? "47a61c12";
const diff = arg("--diff")
  ? readFileSync(arg("--diff"), "utf8")
  : execFileSync("git", ["diff", "--unified=0", `${base}...HEAD`, "--", "tests/"], { encoding: "utf8" });

const bad = [];
let file = null;
let removedProbe = 0;
const lines = diff.split("\n");
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.startsWith("diff --git")) file = line.split(" b/")[1];
  if (line.startsWith("deleted file mode")) bad.push(`diff-guard: ${file} is deleted`);
  if (!line.startsWith("-") || line.startsWith("---")) continue;
  const text = line.slice(1);
  // The old probe is one block of removed lines: `await expect(`, the locator on the scroll area, then
  // `).toHaveAttribute("tabindex", "0");`. Only that block may go.
  const next = (lines[i + 1] ?? "").slice(1);
  if (/^\s*await expect\($/.test(text) && /scroll-area-viewport/.test(next)) {
    removedProbe++;
    continue;
  }
  if (/scroll-area-viewport/.test(text) || /^\s*\)\.toHaveAttribute\("tabindex", "0"\);\s*$/.test(text)) {
    removedProbe++;
    continue;
  }
  if (/expect\(/.test(text)) bad.push(`diff-guard: ${file} removes an assertion: ${text.trim()}`);
}
// The old probe is exactly two blocks of three lines (regionHydrated and openSent).
if (!arg("--diff") && removedProbe !== 6) bad.push(`diff-guard: ${removedProbe} lines of the old probe removed, not 6`);
if (bad.length) {
  for (const b of bad) console.log(b);
  process.exit(1);
}
console.log(`diff-guard: no assertion removed under tests/ besides the old scroll-area probe (${removedProbe} lines)`);
