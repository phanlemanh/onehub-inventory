#!/usr/bin/env node
// Danh sách chuyển của hồ sơ luat-cham-va-bai-do-hong (AC-3 sau lối 1 của lượt 3): mọi chỗ lệnh quét thấy trên cây mà bảng
// lớp chưa có — tức main thêm sau ngày bảng được quét (29/11, d14549be) và hàng này không sửa. Hàng
// quet-lai-lop-bai-do-tren-main nhận nguyên danh sách. Máy sinh, không sửa tay:
//   node …/chuyen.mjs [--root <kho>] [--write]
// Trừ theo một luật cho cả ba lớp: lớp, hồ sơ, phép, tệp và chữ của dòng, đếm từng bản, so với lệnh quét trên commit bảng
// ghi — số dòng trôi thì vẫn nhận, chỗ mới trong một phép hay một tệp bảng đã có thì không. Đầu tệp ghi gốc
// khoảng commit (rang/khoang.txt), vì E3 đòi mọi dòng của danh sách có cả trên main ở gốc ấy (PR không thêm dáng mới).
// In TSV ra stdout; --write ghi _acceptance/luat-cham-va-bai-do-hong/chuyen-hang-moi.tsv.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SLUG = "luat-cham-va-bai-do-hong";
const argv = process.argv.slice(2);
const ROOT = argv.includes("--root") ? argv[argv.indexOf("--root") + 1] : join(HERE, "..", "..", "..");
const rec = (f) => join(ROOT, "_acceptance", SLUG, f);

const kv = Object.fromEntries(
  readFileSync(rec("rang/khoang.txt"), "utf8")
    .split("\n")
    .filter((l) => /^\w+(\s|$)/.test(l))
    .map((l) => l.trim().split(/\s+/)),
);
const goc = execFileSync("git", ["rev-parse", kv.goc], { cwd: ROOT, encoding: "utf8" }).trim();

// The table's spots are the scan of the commit the table names (step 1 of kiem.mjs --lop holds table = that scan). A spot of
// the tree is the table's when that scan has the same class, record, check, file and line text — counted, so a spot that
// only moved down its file is still the table's, while a new spot inside a check or a file the table has is not.
const tren = (/trên ([0-9a-f]{8,40})\b/.exec(readFileSync(rec("bang-lop.tsv"), "utf8")) || [])[1];
if (!tren) {
  console.log("chuyen: không chạy được — bảng không ghi commit mà lệnh quét chạy («trên <sha>»)");
  process.exit(2);
}
const quet = (root) => {
  const q = spawnSync("node", [join(HERE, "quet.mjs"), "--root", root], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30 });
  if (q.status !== 0) {
    console.log(`chuyen: không chạy được — quet.mjs exit ${q.status} trên ${root}`);
    process.exit(2);
  }
  const seen = new Set();
  return JSON.parse(q.stdout).filter((h) => {
    const k = [h.lop, h.ho_so, h.phep, h.tep, h.dong].join("\t");
    return !seen.has(k) && seen.add(k);
  });
};
const cho = (h) => [h.lop, h.ho_so, h.phep, h.tep, h.chu].join("\t");
const banChep = join(mkdtempSync(join(tmpdir(), "chuyen-")), "cay");
execFileSync("git", ["worktree", "add", "-q", "--detach", banChep, tren], { cwd: ROOT });
const dem = new Map();
try {
  for (const h of quet(banChep)) dem.set(cho(h), (dem.get(cho(h)) || 0) + 1);
} finally {
  execFileSync("git", ["worktree", "remove", "--force", banChep], { cwd: ROOT });
}
const rows = [];
for (const h of quet(ROOT)) {
  const k = cho(h);
  if (dem.get(k) > 0) {
    dem.set(k, dem.get(k) - 1);
    continue;
  }
  rows.push([h.lop, h.ho_so, h.phep, h.tep, String(h.dong)].join("\t"));
}
const out = [
  "# Chỗ chuyển sang hàng quet-lai-lop-bai-do-tren-main (lối 1 sau lượt 3). Máy sinh, không sửa tay: rang/chuyen.mjs --write.",
  `# Lệnh quét trên cây của nhánh, gốc ${goc} (rang/khoang.txt), trừ mọi chỗ bang-lop.tsv đã có`,
  "# (mỗi lớp theo hồ sơ, phép, tệp và chữ của dòng, đếm từng bản). Mỗi dòng một chỗ quét thấy; mọi dòng có cả trên main ở gốc ấy (E3).",
  "lop\tho_so\tphep\ttep\tdong",
  ...rows,
  "",
].join("\n");
if (argv.includes("--write")) writeFileSync(rec("chuyen-hang-moi.tsv"), out);
else process.stdout.write(out);
