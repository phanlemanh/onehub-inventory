// Reads the table «Đỏ thì làm gì» of docs/van-hanh/dua-ban-len.md, so a test can match each red line that make deploy
// prints to exactly one row of the runbook (row loi-dua-ban-noi-dung-loi-goc, AC-1, AC-2, AC-5). Plain Node, no
// dependency: the measures under _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/ load it too.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SO_TAY = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../docs/van-hanh/dua-ban-len.md",
);

/** The placeholder of a row that holds every reason no other row of its step names. */
const KHAC = "<lý do khác>";

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** One backticked pattern of column 2 as an anchored expression: `…` and `<x>` stand for any text. */
function toRegExp(pattern) {
  const parts = pattern.split(/(…|<[^>]+>)/);
  return new RegExp(`^${parts.map((p, i) => (i % 2 === 1 ? ".*" : escape(p))).join("")}$`, "s");
}

/**
 * The rows of the table: `{ buoc, mau: RegExp[], khac: boolean, viec }`. Column 2 holds one or more backticked patterns
 * separated by ` · `; a row whose pattern holds `<lý do khác>` matches only when no other row of its step matches.
 */
export function hangSoTay(md = readFileSync(SO_TAY, "utf8")) {
  const start = md.indexOf("## Đỏ thì làm gì");
  if (start < 0) throw new Error("sổ tay không có mục «Đỏ thì làm gì»");
  const rest = md.slice(start);
  const end = rest.indexOf("\n## ", 3);
  const section = end < 0 ? rest : rest.slice(0, end);
  const rows = [];
  for (const line of section.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line
      .split(/(?<!\\)\|/)
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length !== 3) continue;
    const buoc = cells[0].match(/^`([^`]+)`$/)?.[1];
    if (!buoc) continue;
    const patterns = [...cells[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    rows.push({
      buoc,
      mau: patterns.map(toRegExp),
      khac: patterns.some((p) => p.includes(KHAC)),
      viec: cells[2],
    });
  }
  return rows;
}

/** The step and reason of a red line `deploy <ENV>: <bước> ĐỎ — <lý do>`; null for any other line. */
export function docDongDo(line) {
  const m = String(line).match(/^deploy \S+: (\S+) ĐỎ — (.*)$/s);
  return m ? { buoc: m[1], lyDo: m[2] } : null;
}

/** The rows a red line matches: the rows of its step whose pattern matches, a `<lý do khác>` row only alone. */
export function hangKhop(line, rows = hangSoTay()) {
  const red = docDongDo(line);
  if (!red) return [];
  const ofStep = rows.filter((r) => r.buoc === red.buoc && r.mau.some((re) => re.test(red.lyDo)));
  const named = ofStep.filter((r) => !r.khac);
  return named.length ? named : ofStep;
}

const DONG_TU = ["đợi", "chạy lại", "xoay"];

/**
 * The clauses of a cell that tell the operator to wait, run again or rotate: split into clauses on `.`, `;`, `,`, `:`,
 * `—`, and keep those that start (case ignored, after markdown marks) with «đợi», «chạy lại» or «xoay». A clause that
 * starts with «không» or «đừng» is not one: «không đợi» is not an order to wait.
 */
export function cauDan(viec) {
  return String(viec)
    .split(/[.;,:—]/)
    .map((c) =>
      c
        .replace(/[*_`[\]()]/g, " ")
        .trim()
        .toLowerCase(),
    )
    .filter((c) => DONG_TU.some((d) => c.startsWith(d)));
}
