#!/usr/bin/env node
// Both ways of every measure in do.mjs: on a fresh clone of HEAD the measure is green, and with one thing broken in
// the clone's working tree it is red with its pinned words.
//
//   node _acceptance/ledger-checks-0412/rang/hai-chieu.mjs [--only <measure or case>] [--base <sha>]
//
// Each case clones this tree into a temporary folder (git clone --shared, the packages linked), copies the drawn
// component manifest in (git-ignored), runs the measure once untouched (must be green), breaks one thing and runs it
// again (must be red with the case's words). Exit 0 when every case behaves; 1 names the case that did not; 2 when a
// clone could not be made.
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const SLUG = "ledger-checks-0412";
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const atBase = process.argv.indexOf("--base");
// The commit the branch left main at; pass it after a merge, when merge-base would be HEAD itself.
const BASE = atBase > 0 ? process.argv[atBase + 1] : git("merge-base", "origin/main", "HEAD");
const HEAD = git("rev-parse", "HEAD");

const edit = (file, from, to) => (dir) => {
  const path = join(dir, file);
  const text = readFileSync(path, "utf8");
  if (!text.includes(from)) throw new Error(`${file} has no ${JSON.stringify(from)}`);
  writeFileSync(path, text.replace(from, to));
};
const add = (file, text) => (dir) => {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), text);
};

const PASTE_HANDLER = `onPaste={(e) => {
                e.preventDefault();
                setCode(digitsOnly(e.clipboardData.getData("text"), codeLength));
              }}`;

// case: measure, the break, the words the red line must hold.
const CASES = [
  ["hang-untag", "hang", edit("tests/ap-0312/nut-gui.test.tsx", "decision:submit-not-disabled", "submit-not-disabled"), "nut-gui.test.tsx does not name decision:submit-not-disabled"],
  ["hang-repoint", "hang", edit("design/decisions.yaml", 'check: "e2e:tests/e2e/thanh-duoi.spec.ts"', 'check: "e2e:tests/e2e/shell.spec.ts"'), "way-back: check is"],
  ["hang-nocheck", "hang", edit("design/decisions.yaml", '    check: "test:tests/ap-0312/tieu-diem-sau-go.test.tsx"\n', ""), "focus-after-action: check is \"\""],
  ["dan-paste", "dan", edit("src/app/login/login-form.tsx", PASTE_HANDLER, ""), "dan-ma: «123 456» pasted into the code field"],
  ["dan-autocomplete", "dan", edit("src/app/login/login-form.tsx", 'autoComplete="one-time-code"', 'autoComplete="off"'), "dan-ma: autocomplete"],
  ["dan-inputmode", "dan", edit("src/app/login/login-form.tsx", 'inputMode="numeric"', 'inputMode="text"'), "dan-ma: inputmode"],
  ["dan-untag", "dan", edit("tests/dan-ma-dang-nhap.test.tsx", "decision:paste-login-code", "paste-login-code"), "does not name decision:paste-login-code"],
  ["ghim-spec", "ghim", edit("tests/e2e-db/login.spec.ts", 'test("mot-san-vao-thang"', '// decision:paste-login-code\ntest("mot-san-vao-thang"'), "tests/e2e-db/login.spec.ts changed since main"],
  ["audit-paste", "audit", edit("design/decisions.yaml", '    check: "test:tests/dan-ma-dang-nhap.test.tsx"\n', ""), "patterns-and-content not reached"],
  ["audit-way-back", "audit", edit("design/decisions.yaml", '    check: "e2e:tests/e2e/thanh-duoi.spec.ts"\n', ""), "way-back is not-held by nothing, not claimed by e2e:tests/e2e/thanh-duoi.spec.ts"],
  ["nguyen-src", "nguyen", add("src/lib/probe-ledger-checks.ts", "export const probe = 1;\n"), "src changed: src/lib/probe-ledger-checks.ts"],
  ["nguyen-assert", "nguyen", edit("tests/ap-0312/thanh-duoi-vai.test.ts", "import { describe, expect, it } from \"vitest\";", "import { describe, expect, it, vi } from \"vitest\";"), "a changed line is not a comment"],
  ["nguyen-answer", "nguyen", edit("design/decisions.yaml", "«theo khuyến nghị» (picture decision sheet, option A); held by tests/dan-ma-dang-nhap.test.tsx", "«đồng ý» (picture decision sheet, option A); held by tests/dan-ma-dang-nhap.test.tsx"), "paste-login-code: the owner's answer in the note changed"],
  ["nguyen-source", "nguyen", edit("design/decisions.yaml", 'source: "WCAG 3.3.8"', 'source: "WCAG 3.3.8, edited"'), "paste-login-code: source changed"],
  ["nguyen-kind", "nguyen", edit("design/decisions.yaml", "  - id: way-back\n    layer: templates\n    kind: closed", "  - id: way-back\n    layer: templates\n    kind: standard"), "way-back: kind judgment -> standard, not the change the owner chose"],
  ["nguyen-other", "nguyen", edit("design/decisions.yaml", 'source: "shadcn variables"', 'source: "shadcn variables, edited"'), "rows other than the eight changed: color-role"],
];

const only = process.argv.indexOf("--only") > 0 ? process.argv[process.argv.indexOf("--only") + 1] : null;
const chosen = CASES.filter(([id, measure]) => !only || id === only || measure === only);
if (!chosen.length) {
  console.error(`no case ${only}`);
  process.exit(2);
}

const measureOn = (dir, measure) =>
  spawnSync("node", [join(dir, "_acceptance", SLUG, "rang", "do.mjs"), measure, "--base", BASE], {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 1 << 26,
  });

let failed = 0;
const greenSeen = new Set();
for (const [id, measure, breakIt, words] of chosen) {
  const dir = mkdtempSync(join(tmpdir(), `${SLUG}-`));
  try {
    try {
      execFileSync("git", ["clone", "-q", "--shared", ROOT, dir], { stdio: "pipe" });
      execFileSync("git", ["checkout", "-q", HEAD], { cwd: dir, stdio: "pipe" });
    } catch (error) {
      console.log(`${id}: could not clone: ${error.message.split("\n")[0]}`);
      process.exit(2);
    }
    symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
    const registry = join(ROOT, "design/component-registry.json");
    if (existsSync(registry)) copyFileSync(registry, join(dir, "design/component-registry.json"));
    if (!greenSeen.has(measure)) {
      const green = measureOn(dir, measure);
      if (green.status !== 0) {
        console.log(`${id}: NOT green on the untouched clone: ${(green.stdout + green.stderr).trim().split("\n").pop()}`);
        failed += 1;
        continue;
      }
      greenSeen.add(measure);
      console.log(`${id}: green untouched — ${green.stdout.trim().split("\n").pop()}`);
    }
    breakIt(dir);
    const broken = measureOn(dir, measure);
    const out = broken.stdout + broken.stderr;
    if (broken.status === 1 && out.includes(words)) {
      console.log(`${id}: red as pinned — ${out.trim().split("\n").pop()}`);
    } else {
      console.log(`${id}: did NOT go red with ${JSON.stringify(words)} (exit ${broken.status}): ${out.trim().split("\n").pop()}`);
      failed += 1;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
console.log(failed ? `hai-chieu: ${failed} case(s) misbehaved` : `hai-chieu: ${chosen.length} case(s) green untouched and red as pinned @${HEAD.slice(0, 8)}`);
process.exit(failed ? 1 : 0);
