#!/usr/bin/env node
// AC-1 (.gitignore is an input of e2e-db): Tailwind 4's scanner, the one @tailwindcss/postcss runs for src/app/globals.css,
// skips files .gitignore names. In a temporary git repository with two files that each hold one class name, the
// scanner finds both; after .gitignore names one of them, it finds one. So changing .gitignore changes the CSS the
// browser tests draw. --pha runs the same without a .gitignore change: the tool must go red with its pinned message.
//
//   node _acceptance/e2e-db-release-pr/rang/gitignore.mjs [--pha]
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const { Scanner } = require("@tailwindcss/oxide");
const pha = process.argv.includes("--pha");
const dir = mkdtempSync(join(tmpdir(), "gitignore-tw-"));
try {
  execFileSync("git", ["init", "-q"], { cwd: dir });
  writeFileSync(join(dir, "a.tsx"), '<div className="tw-mot-dau-vao" />\n');
  writeFileSync(join(dir, "b.tsx"), '<div className="tw-hai-dau-vao" />\n');
  const found = () =>
    new Scanner({ sources: [{ base: dir, pattern: "**/*", negated: false }] })
      .scan()
      .filter((c) => c.startsWith("tw-") && c.endsWith("-dau-vao"))
      .sort();
  const before = found();
  if (!pha) writeFileSync(join(dir, ".gitignore"), "b.tsx\n");
  const after = found();
  console.log(`gitignore: before ${before.join(",")} · after ${after.join(",") || "(none)"}`);
  if (before.length !== 2) {
    console.log("AC-1 HONG: the scanner did not find both class names before .gitignore changed");
    process.exit(1);
  }
  if (after.length === before.length) {
    console.log("AC-1 HONG: .gitignore did not change what Tailwind reads");
    process.exit(1);
  }
  console.log("AC-1 ok: .gitignore changes what Tailwind reads, so it stays an input of e2e-db");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
