#!/usr/bin/env node
// E2's sweep (plan Task 2): outside tests/e2e/photo-tab.ts no test clicks a photo tab itself — not by the tabs-trigger
// selector with data-tab, not by getByRole("tab") with a photo tab's name, not through a variable holding either — and
// every place that only reads such a tab reads its locked mark.
//   node quet-ngan.mjs            sweep the working tree
//   node quet-ngan.mjs --tu-thu   the red direction: a copy brings back one direct click per way of writing it
// Exit: 0 when the sweep is clean, 1 otherwise (each click named with its file and line).
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const DOOR = "tests/e2e/photo-tab.ts";
const BY_SELECTOR = /tabs-trigger"\]\[data-tab/;
// The two tab words come from ontology/labels.yaml (PhotoPublic, PhotoPrivate) through PHOTO_COPY.tab.
const BY_ROLE = /getByRole\(\s*["']tab["'][^)]*(Gửi được|Nội bộ|PhotoPublic|PhotoPrivate|PHOTO_COPY)/;

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** The clicks and the read-only places of one tree. */
export function sweep(root) {
  const clicks = [];
  const reads = [];
  for (const path of [...files(join(root, "tests/e2e")), ...files(join(root, "tests/e2e-db"))]) {
    const file = relative(root, path);
    if (file === DOOR) continue;
    const lines = readFileSync(path, "utf8").split("\n");
    lines.forEach((text, i) => {
      if (!BY_SELECTOR.test(text) && !BY_ROLE.test(text)) return;
      const at = `${file}:${i + 1}`;
      if (/\.click\(/.test(text)) return clicks.push(`${at}: ${text.trim()}`);
      const name = /const\s+(\w+)\s*=/.exec(text)?.[1];
      const used = name ? lines.flatMap((l, j) => (new RegExp(`\\b${name}\\.click\\(`).test(l) ? [j] : [])) : [];
      const locked = name ? lines.some((l) => l.includes(name) && l.includes("data-locked")) : text.includes("data-locked");
      // A press on a tab the test has just shown to be locked opens nothing: it is the locked tab's own check.
      const provenLocked =
        name !== undefined &&
        lines.some((l) => l.includes(`expect(${name}).toHaveAttribute("data-locked"`));
      if (used.length && !provenLocked) return used.forEach((j) => clicks.push(`${file}:${j + 1}: ${lines[j].trim()} (${at})`));
      reads.push({ at, text: text.trim(), locked, pressed: used.length > 0 });
    });
  }
  return { clicks, reads };
}

function report({ clicks, reads }) {
  let fail = 0;
  for (const c of clicks) {
    console.log(`KHÔNG đạt: bấm ngăn ảnh ngoài photo-tab.ts — ${c}`);
    fail = 1;
  }
  console.log(`cú bấm ngăn ảnh ngoài photo-tab.ts: ${clicks.length}`);
  for (const r of reads) {
    console.log(`chỉ đọc: ${r.at}${r.locked ? ` (ngăn khoá${r.pressed ? ", bấm để thấy nó không mở" : ""})` : ""} · ${r.text}`);
    if (!r.locked) {
      console.log(`KHÔNG đạt: ${r.at} đọc ngăn ảnh mà không phải ngăn khoá`);
      fail = 1;
    }
  }
  if (!reads.some((r) => r.at.startsWith("tests/e2e/anh-can.spec.ts:") && r.locked)) {
    console.log("KHÔNG đạt: không thấy chỗ đọc ngăn khoá ở tests/e2e/anh-can.spec.ts");
    fail = 1;
  }
  if (!fail) console.log("đạt: không bài nào bấm ngăn ảnh ngoài openTab");
  return fail;
}

/** One direct click per way of writing it: [name, file, old text, new text]. */
const BREAKS = [
  [
    "bộ chọn tabs-trigger có data-tab",
    "tests/e2e-db/anh-can.spec.ts",
    'await openTab(part(page), "Private");',
    "await part(page).locator('[data-slot=\"tabs-trigger\"][data-tab=\"Private\"]').click();",
  ],
  ["biến giữ bộ chọn rồi bấm", "tests/e2e-db/anh-can-quyen.spec.ts", 'await openTab(part(page), "Private");', "await internal.click();"],
  [
    "getByRole tab với tên ngăn",
    "tests/e2e/anh-can.spec.ts",
    'await openTab(part(page), "Private");',
    'await page.getByRole("tab", { name: /Nội bộ/ }).click();',
  ],
  [
    "getByRole tab với PHOTO_COPY",
    "tests/e2e-db/anh-can.spec.ts",
    'await openTab(part(page), "Public");',
    'await page.getByRole("tab", { name: PHOTO_COPY.tab("Public") }).click();',
  ],
];

const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" });

function tuThu() {
  const home = join(ROOT, ".acceptance-runs", "siet-bai-kiem-hai-phan-tu");
  mkdirSync(home, { recursive: true });
  const copy = join(home, `quet-ngan-${process.pid}`);
  git(ROOT, "worktree", "add", "--detach", copy, "HEAD");
  let fail = 0;
  try {
    for (const [name, file, old, neu] of BREAKS) {
      git(copy, "checkout", "--", ".");
      const path = join(copy, file);
      const text = readFileSync(path, "utf8");
      if (!text.includes(old)) {
        console.log(`KHÔNG đạt: ca «${name}» không đặt được — không thấy chỗ sửa trong ${file}`);
        fail = 1;
        continue;
      }
      const line = text.slice(0, text.indexOf(old)).split("\n").length;
      writeFileSync(path, text.replace(old, neu));
      const hit = sweep(copy).clicks.find((c) => c.startsWith(`${file}:${line}:`));
      if (hit) console.log(`đạt: ca «${name}» đỏ — ${hit}`);
      else {
        console.log(`KHÔNG đạt: ca «${name}» không bị nêu ở ${file}:${line}`);
        fail = 1;
      }
    }
  } finally {
    git(ROOT, "worktree", "remove", "--force", copy);
  }
  return fail;
}

process.exitCode = process.argv.includes("--tu-thu") ? tuThu() : report(sweep(ROOT));
