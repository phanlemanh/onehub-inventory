// Chỗ C5 của bảng lớp, nhận theo tệp và CHỮ của dòng, không theo số dòng (luat-cham-va-bai-do-hong, AC-3).
// Bảng ghi «tệp:dòng» trên commit nó quét (đầu bảng: «trên <sha>»). Main thêm dòng phía trên thì số dòng trôi; một chỗ cũ
// trôi xuống vẫn là chỗ của bảng, còn một chỗ MỚI trong cùng tệp thì không. Trừ theo cả tệp (bản lượt 3 sau lối 1) giấu
// mất chỗ mới ấy — người đọc sạch bắt được ở playwright.db.config.ts, db/scripts/ci-db.sh, tools/deploy/thu-ban-dung.sh.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The same line text quet.mjs records in «chu»: a comment line is no code, a trailing « // …» is cut. */
export const chuDong = (l) => (/^\s*(\/\/|#|\*|\/\*)/.test(l) ? "" : l.replace(/\s\/\/\s.*$/, "")).trim().slice(0, 160);

/** Map «<tệp>:<dòng>» of each C5 row of the table → «<tệp>\t<chữ>», the line read at the commit the table names. */
export function c5ChuDong(root, slug = "luat-cham-va-bai-do-hong") {
  const txt = readFileSync(join(root, "_acceptance", slug, "bang-lop.tsv"), "utf8");
  const tren = (/trên ([0-9a-f]{8,40})\b/.exec(txt) || [])[1];
  if (!tren) throw new Error("bảng không ghi commit mà lệnh quét chạy («trên <sha>»)");
  const out = new Map();
  const cache = new Map();
  for (const l of txt.split("\n")) {
    if (!l || l.startsWith("#") || l.startsWith("lop\t")) continue;
    const [lop, , , cho] = l.split("\t");
    if (lop !== "C5") continue;
    const m = /^(.*):(\d+)$/.exec(cho);
    if (!m) throw new Error(`dòng C5 của bảng không có «tệp:dòng»: ${cho}`);
    if (!cache.has(m[1])) cache.set(m[1], execFileSync("git", ["show", `${tren}:${m[1]}`], { cwd: root, encoding: "utf8", maxBuffer: 1 << 30 }).split("\n"));
    out.set(cho, `${m[1]}\t${chuDong(cache.get(m[1])[Number(m[2]) - 1] ?? "")}`);
  }
  return out;
}

/** Count of table rows per «<tệp>\t<chữ>»: two equal lines in one file are two spots, so a copy main adds is still new. */
export function c5ChuDem(root, slug) {
  const dem = new Map();
  for (const k of c5ChuDong(root, slug).values()) dem.set(k, (dem.get(k) || 0) + 1);
  return dem;
}
