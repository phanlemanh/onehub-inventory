// The four timed runs in so-do/: the ledger so-luot.jsonl (one line when a run opens, one when it ends) and one slip per
// run (luot-<n>.json) beside its whole log (luot-<n>.log.gz). Written by bam-gio.mjs; read by E3, E4 and E5.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const STUDIO = "Mac-Studio-cua-Phan";
export const LEDGER = "so-luot.jsonl";

/** The runs that count: the first four opened on the Studio for this suite file, oldest first. */
export function readRuns(dir, suiteBlob) {
  const problems = [];
  const file = join(dir, LEDGER);
  if (!existsSync(file)) return { runs: [], problems: [`thiếu lượt: không có ${LEDGER}`] };
  const lines = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const opened = lines.filter((l) => l.k === "mo");
  for (const o of opened) if (!lines.some((l) => l.k === "ket" && l.stt === o.stt)) problems.push(`thiếu lượt: lượt ${o.stt} mở mà không có kết quả`);
  const mine = opened.filter((o) => o.may === STUDIO && o.suite_moi === suiteBlob).slice(0, 4);
  const runs = [];
  for (const o of mine) {
    const slip = join(dir, `luot-${o.stt}.json`);
    const log = join(dir, `luot-${o.stt}.log.gz`);
    if (!existsSync(slip) || !existsSync(log)) problems.push(`thiếu lượt: lượt ${o.stt} không có phiếu hay nhật ký`);
    else runs.push({ ...JSON.parse(readFileSync(slip, "utf8")), log });
  }
  const order = mine.map((o) => o.ban).join(" ");
  if (order !== "cu moi moi moi") problems.push(`thiếu lượt: cần một lượt cũ rồi ba lượt mới, sổ có «${order}»`);
  return { runs, problems };
}
