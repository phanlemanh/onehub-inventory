// The signed-in browser suite must not write into _acceptance/ (G-2911-82; table docs/plan/dot-nen/bang-lop-anh-vao-ho-so.tsv).
// globalSetup takes a picture of the tree's state under _acceptance/; globalTeardown takes it again and fails the run,
// naming the files, when something there changed. A grading round that captures evidence on purpose sets the spec's
// own flag (THUE_PHI_ANH, LOP_RIENG_ANH, GOC_NHIN_ANH, SUA_CAN_CHUP, TIN_RAO_ANH…): any `*_ANH` or `*_CHUP` variable that
// is set turns the check off for that run.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Every path under _acceptance/ that git sees as changed, with a hash of its bytes (or «gone»). */
export function chupHoSo(root: string): Record<string, string> {
  const out = execFileSync(
    "git",
    ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--", "_acceptance"],
    {
      cwd: root,
      encoding: "utf8",
    },
  );
  const map: Record<string, string> = {};
  const parts = out.split("\0").filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    const entry = parts[i]!;
    const code = entry.slice(0, 2);
    const path = entry.slice(3);
    if (code.startsWith("R") || code.startsWith("C")) i++; // a rename carries its old path in the next field
    const abs = join(root, path);
    map[path] = existsSync(abs)
      ? createHash("sha1").update(readFileSync(abs)).digest("hex")
      : "gone";
  }
  return map;
}

/** Paths whose state differs between two pictures. */
export function doiTrongHoSo(truoc: Record<string, string>, sau: Record<string, string>): string[] {
  const keys = new Set([...Object.keys(truoc), ...Object.keys(sau)]);
  return [...keys].filter((k) => truoc[k] !== sau[k]).sort();
}

/** The capture flags a grading round sets on purpose: then the suite may write into the record. */
export function coChup(env: Record<string, string | undefined>): string[] {
  return Object.keys(env).filter((k) => /_(ANH|CHUP)$/.test(k) && Boolean(env[k]));
}

/** The red line, or null when the run left _acceptance/ as it found it. */
export function loiHoSo(
  truoc: Record<string, string>,
  sau: Record<string, string>,
  env: Record<string, string | undefined>,
): string | null {
  if (coChup(env).length) return null;
  const doi = doiTrongHoSo(truoc, sau);
  if (!doi.length) return null;
  return `the signed-in suite wrote into _acceptance/ (${doi.length} files): ${doi.slice(0, 10).join(", ")}${doi.length > 10 ? ", …" : ""} — write run artefacts under .acceptance-runs/ or test-results/, and into a record only behind its capture flag`;
}

/** Where this run keeps its first picture: outside the tree, one file per run (the run id the config sets). */
const hinh = () =>
  join(tmpdir(), `onehub-e2e-db-ho-so-${process.env["E2E_DB_RUN"] ?? process.pid}.json`);

/** globalSetup: the first picture. */
export function batDauCanh(root = process.cwd()): void {
  writeFileSync(hinh(), JSON.stringify(chupHoSo(root)));
}

/** globalTeardown: the second picture; throws the red line when the suite wrote into a record. */
export function ketThucCanh(root = process.cwd()): void {
  if (!existsSync(hinh())) return;
  const truoc = JSON.parse(readFileSync(hinh(), "utf8")) as Record<string, string>;
  rmSync(hinh(), { force: true });
  const loi = loiHoSo(truoc, chupHoSo(root), process.env);
  if (loi) throw new Error(loi);
}
