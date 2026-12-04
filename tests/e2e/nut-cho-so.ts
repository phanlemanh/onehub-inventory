// Row VP12 (may-giu-nut), AC-8: the lists the button keeper reads from the repository — the exceptions of the screen
// register (through tools/coverage_matrix/nut_ngoai_le.py, the row 1d reader), the list of known drifts
// (tests/e2e/may-giu-nut.lech.json) and whether a roadmap row is done (its loop's contract is closed, read by the same
// reader) — and the place
// file folder the role × screen × button table reads (AC-10).
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { Lech, NgoaiLe, TrangThaiHang } from "./nut-cho-luat";

export const ROOT = join(import.meta.dirname, "../..");
export const TEP_LECH = "tests/e2e/may-giu-nut.lech.json";
export const TEP_MAU = "tests/e2e/may-giu-nut.mau.json";
/** Out of git: one file per lane, width, screen and role, so lanes running side by side never write the same file. */
export const THU_MUC_CHO = "design/role-screen-buttons.cho";
interface DocSo {
  errors: string[];
  ngoai_le: NgoaiLe[];
  hang: Record<string, "xong" | "chua">;
}

function docSo(root: string): DocSo {
  const out = execFileSync(
    "python3",
    [join(root, "tools/coverage_matrix/nut_ngoai_le.py"), "--root", root],
    {
      encoding: "utf8",
      timeout: 30_000,
    },
  );
  const data = JSON.parse(out) as DocSo;
  if (data.errors.length > 0) throw new Error(`so man sai:\n${data.errors.join("\n")}`);
  return data;
}

export function docNgoaiLe(root = ROOT): NgoaiLe[] {
  return docSo(root).ngoai_le;
}

export function docLech(root = ROOT, tep = TEP_LECH): Lech[] {
  return (JSON.parse(readFileSync(join(root, tep), "utf8")) as { lech: Lech[] }).lech;
}

/** Whether a roadmap row is done, from the register reader (tools/coverage_matrix/nut_ngoai_le.py). */
export function trangThaiHang(root = ROOT): TrangThaiHang {
  const rows = docSo(root).hang;
  return (ma) => rows[ma] ?? null;
}

/** Write a file under the repository, making its folder. */
export function ghiTep(rel: string, text: string, root = ROOT): void {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}
