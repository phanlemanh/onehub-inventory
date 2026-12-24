// E1 (AC-1): Review Focus 5 waits for the notice to be gone before it opens the photo menu.
// Usage:
//   node kiem-goi.mjs [--tep <repo path>=<copy>]...  reads the two files (or copies standing in for them):
//     the Review Focus 5 test calls thongBaoTat before photoMenu(page, 1, "Xoá ảnh"), and thongBaoTat in
//     anh-can-the-gioi.ts waits for [data-sonner-toast] toHaveCount(0).
//   node kiem-goi.mjs --json <playwright json> --kho 1440,360  reads a run: every Review Focus 5 result at each size
//     passed and printed «K-RF5 truoc-menu: thông báo 0».
// Exit 0 with one line per check; 1 with the pinned message of the check that failed; 2 when a file cannot be read.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const copies = Object.fromEntries(
  args.flatMap((a, i) => (a === "--tep" ? [args[i + 1].split("=")] : [])),
);
const fail = (msg) => {
  console.error(`kiem-goi: ${msg}`);
  process.exit(1);
};
const read = (f) => {
  try {
    return readFileSync(copies[f] ?? join(root, f), "utf8");
  } catch (e) {
    console.error(`kiem-goi: không đọc được ${f}: ${e.message}`);
    process.exit(2);
  }
};
// Code lines only: a comment that names the call is not the call.
const code = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
    .join("\n");

const RF5_LINE = "K-RF5 truoc-menu: thông báo 0";

if (opt("--json")) {
  const report = JSON.parse(readFileSync(opt("--json"), "utf8"));
  const sizes = (opt("--kho") ?? "1440,360").split(",");
  const seen = Object.fromEntries(sizes.map((s) => [s, { runs: 0, lines: 0 }]));
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) {
      if (!spec.title.startsWith("Review Focus 5")) continue;
      for (const t of spec.tests ?? []) {
        const s = seen[t.projectName];
        if (!s) continue;
        for (const r of t.results ?? []) {
          s.runs += 1;
          const out = (r.stdout ?? []).map((o) => o.text ?? "").join("");
          if (r.status === "passed" && out.includes(RF5_LINE)) s.lines += 1;
        }
      }
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report.suites ?? []) walk(suite);
  for (const size of sizes) {
    const s = seen[size];
    if (s.runs === 0 || s.lines !== s.runs) fail(`thiếu dòng truoc-menu ở ${size}`);
  }
  console.log(
    `kiem-goi: dòng «${RF5_LINE}» có ở mọi lượt xanh: ${sizes.map((s) => `${s} ${seen[s].lines}/${seen[s].runs}`).join(", ")}`,
  );
  process.exit(0);
}

const rf5File = code(read("tests/e2e-db/san-sang-ban.spec.ts"));
const start = rf5File.indexOf('test("Review Focus 5');
if (start < 0) fail("không thấy bài Review Focus 5 trong san-sang-ban.spec.ts");
const next = rf5File.indexOf("\ntest(", start + 1);
const rf5 = rf5File.slice(start, next < 0 ? undefined : next);
const menu = rf5.indexOf('photoMenu(page, 1, "Xoá ảnh")');
if (menu < 0) fail('Review Focus 5 không còn bước photoMenu(page, 1, "Xoá ảnh")');
const wait = rf5.lastIndexOf("await thongBaoTat(page)", menu);
if (wait < 0) fail("Review Focus 5 mở menu ảnh khi chưa chờ thông báo tắt");
// Nothing between the wait and the menu may bring a notice back: no click, no press, no other write.
const between = rf5.slice(wait + "await thongBaoTat(page)".length, menu);
if (/\.(click|press|fill|tap|check)\(|page\.request\./.test(between))
  fail("Review Focus 5 làm thêm một thao tác giữa lúc chờ thông báo tắt và lúc mở menu ảnh");

const world = code(read("tests/e2e-db/anh-can-the-gioi.ts"));
const fn = world.match(/export async function thongBaoTat\(page: Page\)[^{]*\{([\s\S]*?)\n\}/);
if (!fn) fail("không thấy hàm thongBaoTat trong anh-can-the-gioi.ts");
if (!/await expect\(page\.locator\("\[data-sonner-toast\]"\)\)\.toHaveCount\(0\);/.test(fn[1]))
  fail("thongBaoTat không chờ thông báo biến mất");
if (!/page\.mouse\.move\(/.test(fn[1])) fail("thongBaoTat không dời con trỏ khỏi thông báo");

console.log('kiem-goi: Review Focus 5 gọi thongBaoTat trước photoMenu(page, 1, "Xoá ảnh")');
console.log("kiem-goi: thongBaoTat dời con trỏ rồi chờ [data-sonner-toast] toHaveCount(0)");
