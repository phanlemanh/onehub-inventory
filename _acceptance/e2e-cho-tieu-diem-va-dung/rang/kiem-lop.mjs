#!/usr/bin/env node
// Class sweep of e2e-cho-tieu-diem-va-dung (E2, E4): the three counting rules of design.md, run on the four files at the
// merge-base and at HEAD, against the ten-row table written before the fix.
//
//   node kiem-lop.mjs            the sweep: merge-base counts, then HEAD places, their waits and the wait bodies
//   node kiem-lop.mjs --lop A    class A only, on sua-tren-o.spec.ts (E2)
//   node kiem-lop.mjs --thu      red direction: each break below, made on a copy in memory, must be named
//
// Class A: a key pressed after Escape with only expect statements or waits between. Class B: the status list opened
// by a key. Class C: an axe scan. Exit 0 = every count and wait as the table says; 1 = a named difference; 2 = a rule
// found no place at all in a file the table gives places for (an error, not a pass).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { body, statements } from "./cau.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SUA = "tests/e2e/sua-tren-o.spec.ts";
const BANG = "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts";
const BUOC = "tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts";
const XOA = "tests/e2e-db/dong-hop-xoa.spec.ts";

// The table of design.md, in file order. `key` is the key pressed after the place; `wait` the statement that must stand
// right before that key at HEAD; `exempt` a row the table excuses, with its reason.
const TABLE = {
  A: [
    { row: 1, file: SUA, key: " ", wait: /^await gridHasKeys\(page\);$/ },
    { row: 2, file: SUA, key: "ArrowDown", wait: /^await gridHasKeys\(page\);$/ },
    { row: 3, file: SUA, key: "Escape", exempt: "second Escape only closes again; the next step is a click" },
  ],
  B: [
    { row: 4, file: BANG, key: "Enter" },
    { row: 5, file: BANG, key: "Space" },
  ],
  C: [
    { row: 6, file: SUA, what: "giá" },
    { row: 7, file: SUA, what: "hỏi lại" },
    { row: 8, file: SUA, what: "trạng thái" },
    { row: 9, file: SUA, what: "đã bán" },
    { row: 10, file: XOA, what: "toast" },
  ],
};
// Each wait body holds these statements whole: the signal applied to its target, not the two as separate words.
const BODIES = [
  {
    name: "gridHasKeys",
    file: SUA,
    must: [`await expect(page.locator('[data-slot="data-region-scroll-content"] [tabindex="0"]').first()).toBeFocused();`],
    signal: "focus",
  },
  {
    name: "openStatusListByKey",
    file: BUOC,
    must: ["await expect(statusLines(page).first()).toBeFocused();"],
    signal: "focus",
  },
  {
    name: "toastSettled",
    file: XOA,
    must: [
      `await expect(toast).toHaveAttribute("data-mounted", "true");`,
      `await expect(toast).toHaveCSS("opacity", "1");`,
    ],
    signal: "final-state",
  },
];
/** One spelling for a statement however Prettier breaks it: no white space, no comma before a closing bracket. */
const bare = (t) => t.replace(/\s+/g, "").replace(/,(?=[)\]])/g, "");
const SLEEP = /waitForTimeout\(|setTimeout\(/;
const BETWEEN = /^(await )?expect[.(]|^await (gridHasKeys|shown|dungYen|toastSettled)\(|\.waitFor\(/;
const KEY = /(?:keyboard|\))\.press\("([^"]*)"\)/;

function blockAfter(st, i) {
  const out = [];
  for (let j = i + 1; j < st.length && st[j].block === st[i].block; j++) out.push(st[j]);
  return out;
}

/** Class A places of one file: Escape, then the first key in its block with only expects or waits between. */
export function classA(src) {
  const st = statements(src);
  const places = [];
  st.forEach((s, i) => {
    if (!/keyboard\.press\("Escape"\);$/.test(s.text)) return;
    const rest = blockAfter(st, i);
    for (let k = 0; k < rest.length; k++) {
      const m = KEY.exec(rest[k].text);
      if (m) {
        places.push({ line: s.line, keyLine: rest[k].line, key: m[1], before: k > 0 ? rest[k - 1].text : s.text });
        return;
      }
      if (!BETWEEN.test(rest[k].text)) return;
    }
  });
  return places;
}

/** Class B places: the status list opened by a key, in any of its four shapes. */
export function classB(src) {
  const st = statements(src);
  const places = [];
  st.forEach((s, i) => {
    const prev = st[i - 1];
    const next = st[i + 1];
    const same = (o) => o && o.block === s.block;
    const literal = /keyboard\.press\("(Enter|Space| )"\);$/.exec(s.text);
    const helper = /^await openStatusListByKey\(page, "(Enter|Space)"\);$/.exec(s.text);
    const onButton = /statusButton\(page\)\.press\("(Enter|Space| )"\)/.exec(s.text);
    if (helper) places.push({ line: s.line, key: helper[1], shape: "helper" });
    else if (onButton) places.push({ line: s.line, key: onButton[1], shape: "button-press" });
    else if (literal && same(next) && /^await statusLines\(page\)\.first\(\)\.waitFor\(\);$/.test(next.text))
      places.push({ line: s.line, key: literal[1], shape: "old-pair" });
    else if (literal && same(prev) && /^await statusButton\(page\)\.focus\(\);$/.test(prev.text))
      places.push({ line: s.line, key: literal[1], shape: "after-focus" });
  });
  return places;
}

/** Class C places: each axe scan, or each call of the local function that holds it, with what stands before it. */
export function classC(src) {
  const st = statements(src);
  const places = [];
  st.forEach((s) => {
    if (!s.text.includes("new AxeBuilder(")) return;
    const first = st.findIndex((o) => o.block === s.block);
    const opener = /^const (\w+) = async \(/.exec(st[first - 1]?.text ?? "");
    if (opener) {
      // The scan sits inside `const <name> = async (...) => { ... }`: each call of it is a place.
      st.forEach((c, k) => {
        const m = new RegExp(`^await ${opener[1]}\\("([^"]*)"\\);$`).exec(c.text);
        if (m) places.push({ line: c.line, what: m[1], before: st[k - 1]?.text ?? "" });
      });
      return;
    }
    const blockSt = st.filter((o) => o.block === s.block && o.line < s.line);
    places.push({ line: s.line, what: "toast", blockSt });
  });
  return places;
}

function waitsC(place) {
  if (place.what !== "toast") return /^await shown\(/.test(place.before) ? null : "no shown( before the scan";
  const st = place.blockSt;
  const i = st.findIndex((o) => /await toastSettled\(toast\);$/.test(o.text));
  if (i < 0) return "no final-state wait before the scan";
  if (!/^await dungYen\(page\);$/.test(st[i + 1]?.text ?? "")) return "no dungYen(page) right after the final-state wait";
  const spill = st.findIndex((o) => /^const spill = /.test(o.text));
  if (spill < i) return "the spill check comes before the final-state wait";
  return null;
}

function show(base, sha) {
  return execFileSync("git", ["show", `${sha}:${base}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
}

/** Runs the sweep on a { file: source } map for HEAD (and base sources for the pinned counts). */
export function sweep(head, baseSrc, only) {
  const red = [];
  const lines = [];
  const files = { A: [SUA, BANG, BUOC, XOA], B: [SUA, BANG, BUOC, XOA], C: [SUA, BANG, BUOC, XOA] };
  const rules = { A: classA, B: classB, C: classC };
  for (const lop of only ? [only] : ["A", "B", "C"]) {
    const want = TABLE[lop];
    const scope = only === "A" ? [SUA] : files[lop];
    // Merge-base: the pinned counts of design.md.
    if (baseSrc) {
      const n = scope.reduce((a, f) => a + rules[lop](baseSrc[f]).length, 0);
      lines.push(`merge-base class ${lop}: ${n} places (table ${want.length})`);
      if (n !== want.length) red.push(`merge-base class ${lop}: ${n} places, the table says ${want.length}`);
    }
    for (const f of new Set(want.map((w) => w.file))) {
      if (!head[f]) continue;
      if (rules[lop](head[f]).length === 0) {
        red.push(`ERROR: class ${lop} finds no place at all in ${f}`);
      }
    }
    const got = scope.flatMap((f) => rules[lop](head[f] ?? "").map((p) => ({ ...p, file: f })));
    lines.push(`HEAD class ${lop}: ${got.length} places (table ${want.length})`);
    for (const p of got.slice(want.length)) red.push(`a place the table does not list: ${short(p.file)}:${p.line}`);
    want.forEach((w, k) => {
      const p = got[k];
      if (!p) return red.push(`table row ${w.row} has no place at HEAD: ${short(w.file)}`);
      if (p.file !== w.file) return red.push(`table row ${w.row} is in ${short(w.file)}, found ${short(p.file)}:${p.line}`);
      if (lop === "A") {
        if (p.key !== w.key) return red.push(`table row ${w.row}: key «${p.key}», the table says «${w.key}»: ${short(p.file)}:${p.line}`);
        if (!w.exempt && !w.wait.test(p.before)) red.push(`no focus wait before the key: ${short(p.file)}:${p.keyLine}`);
      }
      if (lop === "B") {
        if (p.key !== w.key) return red.push(`table row ${w.row}: key «${p.key}», the table says «${w.key}»: ${short(p.file)}:${p.line}`);
        if (p.shape !== "helper") red.push(`list opened by key without openStatusListByKey (${p.shape}): ${short(p.file)}:${p.line}`);
      }
      if (lop === "C") {
        if (p.what !== w.what) return red.push(`table row ${w.row}: scan «${p.what}», the table says «${w.what}»`);
        const miss = waitsC(p);
        if (miss) red.push(`${miss}: ${short(p.file)}:${p.line}`);
      }
    });
  }
  for (const b of BODIES) {
    if (only === "A" && b.file !== SUA) continue;
    const text = body(head[b.file] ?? "", b.name);
    if (text === null) {
      red.push(`wait function not found: ${b.name}`);
      continue;
    }
    const whole = new Set(statements(text).map((s) => bare(s.text)));
    if (b.must.some((m) => !whole.has(bare(m))) || SLEEP.test(text))
      red.push(`wait body has no ${b.signal} signal: ${b.name}`);
  }
  return { red, lines };
}

function short(f) {
  return f.split("/").pop();
}

function load() {
  const sha = execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: ROOT, encoding: "utf8" }).trim();
  const head = {};
  const base = {};
  for (const f of [SUA, BANG, BUOC, XOA]) {
    head[f] = readFileSync(join(ROOT, f), "utf8");
    base[f] = show(f, sha);
  }
  return { head, base, sha };
}

// The breaks of --thu: each changes one HEAD file in memory and names the message that must come out.
const BREAKS = [
  { name: "row 1 wait removed", file: SUA, edit: (s) => nth(s, "    await gridHasKeys(page);\n", 1, ""), want: "no focus wait before the key: sua-tren-o.spec.ts:" },
  { name: "row 2 wait removed", file: SUA, edit: (s) => nth(s, "    await gridHasKeys(page);\n", 2, ""), want: "no focus wait before the key: sua-tren-o.spec.ts:" },
  { name: "gridHasKeys sleeps", file: SUA, edit: (s) => swapBody(s, "gridHasKeys", "\n  await page.waitForTimeout(400);\n"), want: "wait body has no focus signal: gridHasKeys" },
  { name: "one more Escape-then-key place", file: SUA, edit: (s) => nth(s, `    await page.keyboard.press(" ");\n`, 1, `    await page.keyboard.press(" ");\n    await page.keyboard.press("Escape");\n    await page.keyboard.press("ArrowUp");\n`), want: "a place the table does not list: sua-tren-o.spec.ts:" },
  { name: "row 4 back to the old pair", file: BANG, edit: (s) => nth(s, `    await openStatusListByKey(page, "Enter");\n`, 1, `    await page.keyboard.press("Enter");\n    await statusLines(page).first().waitFor();\n`), want: "list opened by key without openStatusListByKey (old-pair)" },
  { name: "row 4 pressed on the button", file: BANG, edit: (s) => nth(s, `    await openStatusListByKey(page, "Enter");\n`, 1, `    await statusButton(page).press("Enter");\n`), want: "list opened by key without openStatusListByKey (button-press)" },
  { name: "row 5 wait removed", file: BANG, edit: (s) => nth(s, `    await openStatusListByKey(page, "Space");\n`, 1, `    await page.keyboard.press("Space");\n    await statusLines(page).first().waitFor();\n`), want: "list opened by key without openStatusListByKey (old-pair)" },
  { name: "openStatusListByKey sleeps", file: BUOC, edit: (s) => swapBody(s, "openStatusListByKey", "\n  await page.keyboard.press(key);\n  await page.waitForTimeout(400);\n"), want: "wait body has no focus signal: openStatusListByKey" },
  { name: "gridHasKeys waits for focus on the wrong element", file: SUA, edit: (s) => swapBody(s, "gridHasKeys", `\n  await page.locator('[data-slot="data-region-scroll-content"] [tabindex="0"]').first().waitFor();\n  await expect(page.locator("body")).toBeFocused();\n`), want: "wait body has no focus signal: gridHasKeys" },
  { name: "openStatusListByKey waits for focus on the button", file: BUOC, edit: (s) => nth(s, "await expect(statusLines(page).first()).toBeFocused();", 1, "await expect(statusButton(page)).toBeFocused();"), want: "wait body has no focus signal: openStatusListByKey" },
  { name: "toastSettled reads the wrong element", file: XOA, edit: (s) => swapBody(s, "toastSettled", `\n  const other = toast.page().locator("body");\n  await expect(other).toHaveAttribute("data-mounted", "true");\n  await expect(other).toHaveCSS("opacity", "1");\n`), want: "wait body has no final-state signal: toastSettled" },
  { name: "row 6 shown removed", file: SUA, edit: (s) => nth(s, `      await shown(editor(page), "khung giá");\n`, 1, ""), want: "no shown( before the scan: sua-tren-o.spec.ts:" },
  { name: "row 7 shown removed", file: SUA, edit: (s) => nth(s, `      await shown(page.locator('[data-slot="price-ask"]'), "hỏi lại");\n`, 1, ""), want: "no shown( before the scan: sua-tren-o.spec.ts:" },
  { name: "row 8 shown removed", file: SUA, edit: (s) => nth(s, `      await shown(editor(page).getByRole("listbox"), "khung trạng thái");\n`, 1, ""), want: "no shown( before the scan: sua-tren-o.spec.ts:" },
  { name: "row 9 shown removed", file: SUA, edit: (s) => nth(s, `      await shown(page.locator('[data-slot="status-dialog"]'), "hộp đã bán");\n`, 1, ""), want: "no shown( before the scan: sua-tren-o.spec.ts:" },
  { name: "row 10 final-state wait removed", file: XOA, edit: (s) => nth(s, `        if (s.state !== "hop-chua-ro") await toastSettled(toast);\n`, 1, ""), want: "no final-state wait before the scan: dong-hop-xoa.spec.ts:" },
  { name: "row 10 dungYen removed", file: XOA, edit: (s) => nth(s, `        if (s.state !== "hop-chua-ro") await toastSettled(toast);\n        await dungYen(page);\n`, 1, `        if (s.state !== "hop-chua-ro") await toastSettled(toast);\n`), want: "no dungYen(page) right after the final-state wait" },
  { name: "toastSettled sleeps", file: XOA, edit: (s) => swapBody(s, "toastSettled", "\n  await toast.page().waitForTimeout(8_500);\n"), want: "wait body has no final-state signal: toastSettled" },
  { name: "a file where class A finds nothing", file: SUA, edit: () => "// empty\n", want: "ERROR: class A finds no place at all in tests/e2e/sua-tren-o.spec.ts" },
];

function nth(s, needle, n, replacement) {
  let at = -1;
  for (let k = 0; k < n; k++) {
    at = s.indexOf(needle, at + 1);
    if (at < 0) throw new Error(`break needle not found (${n}): ${needle.trim()}`);
  }
  return s.slice(0, at) + replacement + s.slice(at + needle.length);
}

function swapBody(s, name, replacement) {
  const text = body(s, name);
  if (text === null) throw new Error(`no body for ${name}`);
  return s.replace(text, replacement);
}

const argv = process.argv.slice(2);
const { head, base, sha } = load();
if (argv.includes("--thu")) {
  let bad = 0;
  const clean = sweep(head, null);
  if (clean.red.length) {
    console.log(`HEAD is not clean, --thu needs a clean HEAD:\n  ${clean.red.join("\n  ")}`);
    process.exit(1);
  }
  for (const b of BREAKS) {
    const copy = { ...head, [b.file]: b.edit(head[b.file]) };
    const { red } = sweep(copy, null);
    const hit = red.find((r) => r.includes(b.want));
    console.log(`${hit ? "named" : "MISSED"} · ${b.name} · ${hit ?? `wanted «${b.want}», got: ${red.join(" | ") || "nothing"}`}`);
    if (!hit) bad++;
  }
  console.log(bad ? `--thu: ${bad} of ${BREAKS.length} breaks not named` : `--thu: all ${BREAKS.length} breaks named`);
  process.exit(bad ? 1 : 0);
}
const lop = argv.includes("--lop") ? argv[argv.indexOf("--lop") + 1] : null;
const { red, lines } = sweep(head, base, lop);
console.log(`merge-base ${sha.slice(0, 9)}`);
for (const l of lines) console.log(l);
const missing = classA(base[SUA])
  .filter((p, k) => !TABLE.A[k]?.exempt)
  .map((p) => p.keyLine);
console.log(`merge-base class A places without a focus wait (the defect): ${missing.join(", ") || "none"}`);
if (red.some((r) => r.startsWith("ERROR:"))) {
  for (const r of red) console.log(r);
  process.exit(2);
}
if (red.length) {
  for (const r of red) console.log(r);
  process.exit(1);
}
console.log(lop ? `class ${lop}: every place as the table says` : "every place of the ten-row table has its wait; wait bodies hold their signal");
