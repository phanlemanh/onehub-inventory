// The timed runs in so-do/: the ledger so-luot.jsonl (one line per series, one when a run opens, one when it ends) and,
// per run, a slip (luot-<n>.json) beside its whole log (luot-<n>.log.gz), both named by hash in the ledger. Written by
// bam-gio.mjs; read by E3, E4 and E5.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const STUDIO = "Mac-Studio-cua-Phan";
export const LEDGER = "so-luot.jsonl";
export const hashFile = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

/** The runs that count are those of the last series, oldest first; the runs of every earlier series come beside them. */
export function readRuns(dir) {
  const problems = [];
  const file = join(dir, LEDGER);
  if (!existsSync(file)) return { runs: [], earlier: [], problems: [`thiếu lượt: không có ${LEDGER}`] };
  const lines = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const series = lines.filter((l) => l.k === "loat");
  const last = series.at(-1)?.loat;
  const runs = [];
  const earlier = [];
  for (const o of lines.filter((l) => l.k === "mo")) {
    const end = lines.filter((l) => l.k === "ket" && l.stt === o.stt);
    if (end.length !== 1) problems.push(`thiếu lượt: lượt ${o.stt} có ${end.length} dòng kết quả, cần 1`);
    const ket = end[0];
    if (o.loat !== last) earlier.push({ ...o, ...ket, vi_sao: series.find((s) => s.loat === o.loat + 1)?.vi_sao });
    if (!ket || ket.giay === null) {
      if (o.loat === last) problems.push(`thiếu lượt: lượt ${o.stt} dở dang`);
      continue;
    }
    const slip = join(dir, `luot-${o.stt}.json`);
    const log = join(dir, `luot-${o.stt}.log.gz`);
    if (!existsSync(slip) || !existsSync(log)) {
      problems.push(`thiếu lượt: lượt ${o.stt} không có phiếu hay nhật ký`);
      continue;
    }
    if (hashFile(slip) !== ket.phieu || hashFile(log) !== ket.nhat_ky) problems.push(`lượt ${o.stt}: phiếu hay nhật ký không khớp băm trong sổ`);
    const s = JSON.parse(readFileSync(slip, "utf8"));
    for (const k of ["stt", "ban", "may", "commit"]) if (s[k] !== o[k]) problems.push(`lượt ${o.stt}: phiếu và sổ lệch nhau ở ${k}`);
    for (const k of ["ma", "giay"]) if (s[k] !== ket[k]) problems.push(`lượt ${o.stt}: phiếu và sổ lệch nhau ở ${k}`);
    if (o.loat === last) runs.push({ ...s, log });
  }
  const order = runs.map((r) => r.ban).join(" ");
  if (order !== "cu moi moi moi") problems.push(`thiếu lượt: cần một lượt cũ rồi ba lượt mới, loạt cuối có «${order}»`);
  return { runs, earlier, problems };
}
