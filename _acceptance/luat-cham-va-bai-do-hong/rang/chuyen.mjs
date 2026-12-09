#!/usr/bin/env node
// Danh sách chuyển của hồ sơ luat-cham-va-bai-do-hong (AC-3 sau lối 1 của lượt 3): mọi chỗ lệnh quét thấy trên cây mà bảng
// lớp chưa có — tức main thêm sau ngày bảng được quét (29/11, d14549be) và hàng này không sửa. Hàng
// quet-lai-lop-bai-do-tren-main nhận nguyên danh sách. Máy sinh, không sửa tay:
//   node …/chuyen.mjs [--root <kho>] [--write]
// Trừ theo cùng luật bảng ghi: C5 theo tệp và chữ của dòng (rang/c5-bang.mjs — số dòng trôi thì vẫn nhận, chỗ mới trong
// cùng tệp thì không), C1 và C2 theo hồ sơ và phép. Đầu tệp ghi gốc
// khoảng commit (rang/khoang.txt), vì E3 đòi mọi dòng của danh sách có cả trên main ở gốc ấy (PR không thêm dáng mới).
// In TSV ra stdout; --write ghi _acceptance/luat-cham-va-bai-do-hong/chuyen-hang-moi.tsv.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { c5ChuDem } from "./c5-bang.mjs";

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

const bang = readFileSync(rec("bang-lop.tsv"), "utf8")
  .split("\n")
  .filter((l) => l && !l.startsWith("#") && !l.startsWith("lop\t"))
  .map((l) => l.split("\t"));
const c5 = c5ChuDem(ROOT, SLUG);
const phep = new Set(bang.filter((r) => r[0] !== "C5").map((r) => `${r[0]} ${r[1]}:${r[2]}`));

const q = spawnSync("node", [join(HERE, "quet.mjs"), "--root", ROOT], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 30 });
if (q.status !== 0) {
  console.log(`chuyen: không chạy được — quet.mjs exit ${q.status}`);
  process.exit(2);
}
const seen = new Set();
const rows = [];
for (const h of JSON.parse(q.stdout)) {
  if (h.lop === "C5") {
    const k = `${h.tep}\t${h.chu}`;
    if (c5.get(k) > 0) {
      c5.set(k, c5.get(k) - 1);
      continue;
    }
  } else if (phep.has(`${h.lop} ${h.ho_so}:${h.phep}`)) continue;
  const row = [h.lop, h.ho_so, h.phep, h.tep, String(h.dong)].join("\t");
  if (!seen.has(row)) seen.add(row), rows.push(row);
}
const out = [
  "# Chỗ chuyển sang hàng quet-lai-lop-bai-do-tren-main (lối 1 sau lượt 3). Máy sinh, không sửa tay: rang/chuyen.mjs --write.",
  `# Lệnh quét trên cây của nhánh, gốc ${goc} (rang/khoang.txt), trừ mọi chỗ bang-lop.tsv đã có`,
  "# (C5 theo tệp và chữ của dòng; C1, C2 theo hồ sơ và phép). Mỗi dòng một chỗ quét thấy; mọi dòng có cả trên main ở gốc ấy (E3).",
  "lop\tho_so\tphep\ttep\tdong",
  ...rows,
  "",
].join("\n");
if (argv.includes("--write")) writeFileSync(rec("chuyen-hang-moi.tsv"), out);
else process.stdout.write(out);
