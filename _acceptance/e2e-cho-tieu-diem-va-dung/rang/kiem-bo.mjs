#!/usr/bin/env node
// No check dropped or loosened (E6 of e2e-cho-tieu-diem-va-dung): the four test files at the merge-base with origin/main
// against the files on disk.
//
//   node kiem-bo.mjs        the check
//   node kiem-bo.mjs --thu  red direction: each break below, made on a copy in memory, must be named
//
// 1. Every expect statement of the old file — from `expect` (with its `await`) to its `;`, across lines, comments left
//    out — is in the new file word for word (whitespace folded), as many times as before.
// 2. Every `new AxeBuilder(` chain up to `.analyze()` is the same text as before, in the same order.
// 3. A removed line is on the list written before: the two key-then-waitFor pairs of AC-9, or an import from
//    @playwright/test that the new file widens (every old name still imported).
// 4. No added line holds test.skip, test.fixme, retries, waitForTimeout(, setTimeout(, exclude(, disableRules(, or a
//    `timeout:` larger than the largest the file had at the merge-base.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const FILES = [
  "tests/e2e/sua-tren-o.spec.ts",
  "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts",
  "tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts",
  "tests/e2e-db/dong-hop-xoa.spec.ts",
];
// The removed lines the design allows, by file: the two pairs that openStatusListByKey replaces.
const ALLOWED_REMOVED = {
  "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts": [
    'await page.keyboard.press("Enter");',
    "await statusLines(page).first().waitFor();",
    'await page.keyboard.press("Space");',
    "await statusLines(page).first().waitFor();",
  ],
};
const LOOSER = [
  ["test.skip", /\btest\.skip\b/],
  ["test.fixme", /\btest\.fixme\b/],
  ["retries", /\bretries\b/],
  ["waitForTimeout", /waitForTimeout\(/],
  ["setTimeout", /\bsetTimeout\(/],
  ["exclude(", /\.exclude\(/],
  ["disableRules(", /disableRules\(/],
];

/** Source with comments blanked out (strings kept), so a check moved into a comment is gone. */
function code(src) {
  let out = "";
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      out += "\n";
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < src.length && src[j] !== ch) j += src[j] === "\\" ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j;
      continue;
    }
    out += ch;
  }
  return out;
}

/** The text from `start` to the `;` that closes its statement (brackets of every kind counted). */
function toSemicolon(src, start) {
  let d = 0;
  for (let j = start; j < src.length; j++) {
    const ch = src[j];
    if (ch === '"' || ch === "'" || ch === "`") {
      let k = j + 1;
      while (k < src.length && src[k] !== ch) k += src[k] === "\\" ? 2 : 1;
      j = k;
      continue;
    }
    if ("([{".includes(ch)) d++;
    if (")]}".includes(ch)) {
      d--;
      if (d < 0) return src.slice(start, j);
    }
    if (ch === ";" && d === 0) return src.slice(start, j + 1);
  }
  return src.slice(start);
}

const fold = (s) => s.replace(/\s+/g, " ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/,\s*\)/g, ")").trim();

export function expectStatements(src) {
  const c = code(src);
  const out = [];
  for (const m of c.matchAll(/(?:await\s+)?\bexpect\b(?=[.(])/g)) {
    // An expect inside a larger expect (expect.poll(() => ...)) is part of that statement already.
    const before = c.slice(Math.max(0, m.index - 6), m.index);
    if (/await\s*$/.test(before) && !m[0].startsWith("await")) continue;
    out.push(fold(toSemicolon(c, m.index)));
  }
  return out;
}

export function axeChains(src) {
  const c = code(src);
  return [...c.matchAll(/new AxeBuilder\(/g)].map((m) => {
    const end = c.indexOf(".analyze()", m.index);
    return fold(c.slice(m.index, end < 0 ? c.length : end + ".analyze()".length));
  });
}

function playwrightNames(src) {
  const m = /import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"@playwright\/test";/.exec(src);
  return m ? m[1].split(",").map((n) => n.replace(/\btype\b/, "").trim()).filter(Boolean) : [];
}

function maxTimeout(src) {
  return Math.max(0, ...[...code(src).matchAll(/timeout:\s*([\d_]+)/g)].map((m) => Number(m[1].replace(/_/g, ""))));
}

/** Line diff by longest common subsequence: removed and added lines, trimmed. */
function diff(a, b) {
  const x = a.split("\n");
  const y = b.split("\n");
  const n = x.length;
  const m = y.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const removed = [];
  const added = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) (i++, j++);
    else if (L[i + 1][j] >= L[i][j + 1]) removed.push(x[i++].trim());
    else added.push(y[j++].trim());
  }
  while (i < n) removed.push(x[i++].trim());
  while (j < m) added.push(y[j++].trim());
  return { removed: removed.filter(Boolean), added: added.filter(Boolean) };
}

export function check(oldMap, newMap) {
  const red = [];
  for (const f of FILES) {
    const short = f.split("/").pop();
    const before = oldMap[f];
    const after = newMap[f];
    const left = [...expectStatements(after)];
    for (const e of expectStatements(before)) {
      const k = left.indexOf(e);
      if (k < 0) red.push(`an expect of the old test is gone: ${short}: ${e.slice(0, 120)}`);
      else left.splice(k, 1);
    }
    const a = axeChains(before);
    const b = axeChains(after);
    if (a.length !== b.length || a.some((t, k) => t !== b[k]))
      b.forEach((t, k) => {
        if (t !== a[k]) red.push(`axe filter changed: ${short}:${after.slice(0, after.indexOf("new AxeBuilder(")).split("\n").length}`);
      });
    const { removed, added } = diff(before, after);
    const allowed = [...(ALLOWED_REMOVED[f] ?? [])];
    for (const r of removed) {
      const k = allowed.indexOf(r);
      if (k >= 0) {
        allowed.splice(k, 1);
        continue;
      }
      if (/from "@playwright\/test";$/.test(r) && playwrightNames(before).every((n) => playwrightNames(after).includes(n)))
        continue;
      red.push(`a line removed that the list does not allow: ${short}: ${r}`);
    }
    const limit = maxTimeout(before);
    for (const line of added) {
      if (/^\/\/|^\*|^\/\*\*/.test(line)) continue;
      for (const [name, re] of LOOSER) if (re.test(line)) red.push(`a looser test: ${name}: ${short}: ${line}`);
      const t = /timeout:\s*([\d_]+)/.exec(line);
      if (t && Number(t[1].replace(/_/g, "")) > limit) red.push(`a looser test: timeout ${t[1]} > ${limit}: ${short}`);
    }
  }
  return red;
}

function nth(s, needle, n, rep) {
  let at = -1;
  for (let k = 0; k < n; k++) {
    at = s.indexOf(needle, at + 1);
    if (at < 0) throw new Error(`break needle not found: ${needle.trim()}`);
  }
  return s.slice(0, at) + rep + s.slice(at + needle.length);
}

const SUA = FILES[0];
const BANG = FILES[1];
const XOA = FILES[3];
const BREAKS = [
  { name: "an expect dropped", file: BANG, edit: (s) => nth(s, "    await expect(page).toHaveURL(/status=Active/);\n", 1, ""), want: "an expect of the old test is gone" },
  { name: "the matcher under await expect( changed", file: SUA, edit: (s) => nth(s, `      "data-cell-focused",\n`, 1, `      "data-cell-x",\n`), want: "an expect of the old test is gone" },
  { name: "an expect moved into a comment", file: BANG, edit: (s) => nth(s, "    await expect(page).toHaveURL(/status=Active/);\n", 1, "    // await expect(page).toHaveURL(/status=Active/);\n"), want: "an expect of the old test is gone" },
  { name: ".exclude( added to an AxeBuilder", file: XOA, edit: (s) => nth(s, `          .exclude("nextjs-portal")\n`, 1, `          .exclude("nextjs-portal")\n          .exclude("[data-sonner-toast]")\n`), want: "axe filter changed: dong-hop-xoa.spec.ts:" },
  { name: "disableRules added", file: SUA, edit: (s) => nth(s, "          .analyze();\n", 1, `          .disableRules(["color-contrast"])\n          .analyze();\n`), want: "axe filter changed: sua-tren-o.spec.ts:" },
  { name: "test.skip added", file: SUA, edit: (s) => nth(s, `  test("phim-giu-nguyen", async ({ page, context }) => {\n`, 1, `  test("phim-giu-nguyen", async ({ page, context }) => {\n    test.skip(true, "flaky");\n`), want: "a looser test: test.skip" },
  { name: "waitForTimeout added", file: SUA, edit: (s) => nth(s, "    await gridHasKeys(page);\n", 1, "    await page.waitForTimeout(400);\n    await gridHasKeys(page);\n"), want: "a looser test: waitForTimeout" },
  { name: "a longer timeout", file: SUA, edit: (s) => nth(s, `.waitFor({ state: "attached", timeout: 1_000 })`, 1, `.waitFor({ state: "attached", timeout: 9_000 })`), want: "a looser test: timeout 9_000 > 1000" },
  { name: "a line removed that is not on the list", file: SUA, edit: (s) => nth(s, `    await expect(editor(page)).toHaveCount(0);\n    await gridHasKeys(page);\n`, 1, "    await gridHasKeys(page);\n"), want: "a line removed that the list does not allow" },
];

const sha = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: ROOT, encoding: "utf8" }).trim();
const oldMap = {};
const newMap = {};
for (const f of FILES) {
  oldMap[f] = execFileSync("git", ["show", `${sha}:${f}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
  newMap[f] = readFileSync(join(ROOT, f), "utf8");
}
if (process.argv.includes("--thu")) {
  const clean = check(oldMap, newMap);
  if (clean.length) {
    console.log(`the files on disk are not clean, --thu needs them clean:\n  ${clean.join("\n  ")}`);
    process.exit(1);
  }
  let bad = 0;
  for (const b of BREAKS) {
    const red = check(oldMap, { ...newMap, [b.file]: b.edit(newMap[b.file]) });
    const hit = red.find((r) => r.includes(b.want));
    console.log(`${hit ? "named" : "MISSED"} · ${b.name} · ${hit ?? `wanted «${b.want}», got: ${red.join(" | ") || "nothing"}`}`);
    if (!hit) bad++;
  }
  console.log(bad ? `--thu: ${bad} of ${BREAKS.length} breaks not named` : `--thu: all ${BREAKS.length} breaks named`);
  process.exit(bad ? 1 : 0);
}
const red = check(oldMap, newMap);
const counts = FILES.map((f) => `${f.split("/").pop()} ${expectStatements(oldMap[f]).length} expects, ${axeChains(oldMap[f]).length} axe`);
console.log(`merge-base ${sha.slice(0, 9)} · ${counts.join(" · ")}`);
if (red.length) {
  for (const r of red) console.log(r);
  process.exit(1);
}
console.log("every old expect statement and axe chain is kept word for word; removed lines are on the list; nothing looser added");
