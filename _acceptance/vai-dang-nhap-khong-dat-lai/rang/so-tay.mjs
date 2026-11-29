// vai-dang-nhap-khong-dat-lai E6 (AC-6): the runbook's kiem-nhanh row says the command read the health again for about
// four minutes, says to wait five minutes before running it again, gives the rotation way out, no longer says both
// sides cannot drift, and links the incident page; the incident page has the four sections ontology/page-types.yaml asks for.
// Two-way: the same check on copies that drop one section and that drop the link must name what is missing.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.argv.includes("--root") ? process.argv[process.argv.indexOf("--root") + 1] : ".";
const RUNBOOK = "docs/van-hanh/dua-ban-len.md";
const INCIDENT = "wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md";
const SECTIONS = ["Symptoms", "Root cause", "Fix", "Lessons"];

function check(runbook, incident) {
  const p = [];
  const row = runbook.split("\n").find((l) => /^\| `kiem-nhanh` +\| `vai nối chưa đạt/.test(l));
  if (!row) p.push("so-tay: không có hàng kiem-nhanh «vai nối chưa đạt»");
  else {
    if (!/đọc lại sức khoẻ khoảng bốn phút/.test(row)) p.push("so-tay: hàng kiem-nhanh không nói đã đọc lại");
    if (!/Đợi ít nhất năm phút rồi mới chạy lại/.test(row)) p.push("so-tay: hàng kiem-nhanh không dặn đợi trước khi chạy lại");
    if (/hai bên không lệch/.test(row)) p.push("so-tay: hàng kiem-nhanh còn nói hai bên không lệch");
    if (!/make dat-khoa ENV=<ENV> XOAY=1/.test(row)) p.push("so-tay: hàng kiem-nhanh không chỉ lối xoay mật khẩu");
    if (!row.includes("2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md"))
      p.push("so-tay: hàng kiem-nhanh không trỏ trang sự cố");
  }
  for (const s of SECTIONS)
    if (!new RegExp(`^## ${s}$`, "m").test(incident)) p.push(`so-tay: trang sự cố thiếu mục ${s}`);
  return p;
}

const runbook = readFileSync(join(root, RUNBOOK), "utf8");
/** A copy of the runbook where `from` becomes `to` inside the kiem-nhanh row only (other rows may carry the same words). */
const inRow = (from, to) =>
  runbook
    .split("\n")
    .map((l) => (/^\| `kiem-nhanh` +\| `vai nối chưa đạt/.test(l) ? l.replace(from, to) : l))
    .join("\n");
const incident = readFileSync(join(root, INCIDENT), "utf8");
const out = check(runbook, incident);
const noRoot = check(runbook, incident.replace(/^## Root cause$/m, "## Nguyên do"));
const noLink = check(inRow(/\(\.\.\/\.\.\/wiki\/incidents\/2026-11-28-[^)]+\)/, "(#)"), incident);
const noWait = check(inRow("Đợi ít nhất năm phút rồi mới chạy lại", "Chạy lại"), incident);
const noRotate = check(inRow("make dat-khoa ENV=<ENV> XOAY=1", "make dat-khoa"), incident);
if (
  !noRoot.includes("so-tay: trang sự cố thiếu mục Root cause") ||
  !noLink.includes("so-tay: hàng kiem-nhanh không trỏ trang sự cố") ||
  !noWait.includes("so-tay: hàng kiem-nhanh không dặn đợi trước khi chạy lại") ||
  !noRotate.includes("so-tay: hàng kiem-nhanh không chỉ lối xoay mật khẩu")
)
  out.push("so-tay: bản sao hỏng mà không đỏ");
if (out.length) {
  console.log(out.join("\n"));
  process.exit(1);
}
console.log("so-tay: hàng kiem-nhanh nói đọc lại, dặn đợi, chỉ lối xoay và trỏ trang sự cố; trang sự cố đủ bốn mục");
