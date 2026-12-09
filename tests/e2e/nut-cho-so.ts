// Row VP12 (may-giu-nut), AC-8: the lists the button keeper reads from the repository — the exceptions of the screen
// register (through tools/coverage_matrix/nut_ngoai_le.py, the row 1d reader), the list of known drifts
// (tests/e2e/may-giu-nut.lech.json) and whether a roadmap row is done (its loop's contract is closed, read by the same
// reader) — and the place
// file folder the role × screen × button table reads (AC-10).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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

/** A roadmap row that is not done yet, for cases that need a drift on an open row; null when every row is done. */
export function hangConMo(root = ROOT): string | null {
  const rows = docSo(root).hang;
  return Object.keys(rows).find((ma) => rows[ma] === "chua") ?? null;
}

/** Write a file under the repository, making its folder. */
export function ghiTep(rel: string, text: string, root = ROOT): void {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

/**
 * This browser run: the main process that started the workers, by its pid and its start time (a pid comes back, and
 * E2E_RUN may be set by hand to a run id used before).
 */
export function lanNay(): string {
  const ppid = String(process.ppid);
  const start = execFileSync("ps", ["-o", "lstart=", "-p", ppid], { encoding: "utf8" }).trim();
  return `${ppid} ${start}`;
}

const DAU_LAN = ".lan";

/**
 * Make `rel` the walk-marker folder of the run `lan`: a folder another run left is emptied first, so a self-check reads
 * only what this run walked (AC-2). Returns whether it emptied the folder.
 */
export function batDauLan(rel: string, lan: string, root = ROOT): boolean {
  const dau = join(root, rel, DAU_LAN);
  if (existsSync(dau) && readFileSync(dau, "utf8") === lan) return false;
  const cu = existsSync(join(root, rel));
  rmSync(join(root, rel), { recursive: true, force: true });
  ghiTep(`${rel}/${DAU_LAN}`, lan, root);
  return cu;
}

/** The screens this run marked as walked in `rel` (marker files `<screen>.<role>`). */
export function manDaDi(rel: string, root = ROOT): Set<string> {
  const dir = join(root, rel);
  if (!existsSync(dir)) return new Set();
  return new Set(
    readdirSync(dir)
      .filter((f) => !f.startsWith("."))
      .map((f) => f.slice(0, f.indexOf("."))),
  );
}
