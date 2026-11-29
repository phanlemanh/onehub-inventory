// The signed-in suite never writes into _acceptance/ unless a capture flag asks (G-2911-82; table
// docs/plan/dot-nen/bang-lop-anh-vao-ho-so.tsv). Two halves: the run-time guard of tests/e2e-db/canh-ho-so.ts on a
// scratch git repository, and a scan of every browser test file for a path into _acceptance/ not behind a flag.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { chupHoSo, coChup, loiHoSo } from "./e2e-db/canh-ho-so";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function repo(): string {
  const d = tempDir("canh-ho-so-");
  const git = (...a: string[]) => execFileSync("git", a, { cwd: d, stdio: "pipe" });
  git("init", "-q");
  mkdirSync(join(d, "_acceptance", "mau", "evidence"), { recursive: true });
  writeFileSync(join(d, "_acceptance", "mau", "evidence", "E1.png"), "signed");
  writeFileSync(join(d, "_acceptance", "mau", "dang-sua.md"), "draft");
  git("add", "-A");
  git("-c", "user.name=t", "-c", "user.email=t@localhost", "commit", "-qm", "base");
  writeFileSync(
    join(d, "_acceptance", "mau", "dang-sua.md"),
    "draft, edited by hand before the run",
  );
  return d;
}

describe("the run-time guard", () => {
  it("is silent when the run leaves _acceptance/ as it found it, edits made before the run included", () => {
    const d = repo();
    const truoc = chupHoSo(d);
    expect(loiHoSo(truoc, chupHoSo(d), {})).toBeNull();
  });

  it("names a signed picture the run overwrote", () => {
    const d = repo();
    const truoc = chupHoSo(d);
    writeFileSync(join(d, "_acceptance", "mau", "evidence", "E1.png"), "overwritten");
    expect(loiHoSo(truoc, chupHoSo(d), {})).toMatch(
      /wrote into _acceptance\/ \(1 files\): _acceptance\/mau\/evidence\/E1\.png/,
    );
  });

  it("names a file already changed before the run when the run changes it again", () => {
    const d = repo();
    const truoc = chupHoSo(d);
    writeFileSync(join(d, "_acceptance", "mau", "dang-sua.md"), "changed again by the run");
    expect(loiHoSo(truoc, chupHoSo(d), {})).toMatch(/_acceptance\/mau\/dang-sua\.md/);
  });

  it("names a new file the run added", () => {
    const d = repo();
    const truoc = chupHoSo(d);
    writeFileSync(join(d, "_acceptance", "mau", "evidence", "E2.png"), "new");
    expect(loiHoSo(truoc, chupHoSo(d), {})).toMatch(/_acceptance\/mau\/evidence\/E2\.png/);
  });

  it("lets a grading round write behind its capture flag", () => {
    const d = repo();
    const truoc = chupHoSo(d);
    writeFileSync(join(d, "_acceptance", "mau", "evidence", "E1.png"), "captured on purpose");
    expect(coChup({ TIN_RAO_ANH: "1" })).toEqual(["TIN_RAO_ANH"]);
    expect(loiHoSo(truoc, chupHoSo(d), { TIN_RAO_ANH: "1" })).toBeNull();
    expect(loiHoSo(truoc, chupHoSo(d), { TIN_RAO_ANH: "" })).not.toBeNull();
  });
});

/** Code lines (comments left out) of a browser test file that name _acceptance. */
function choGhi(f: string): { dong: number; chu: string }[] {
  return readFileSync(f, "utf8")
    .split("\n")
    .map((chu, i) => ({ dong: i + 1, chu }))
    .filter(({ chu }) => /_acceptance/.test(chu) && !/^\s*(\/\/|\*|\/\*)/.test(chu));
}
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
  });
}

describe("every browser test writes into a record only behind its capture flag", () => {
  it("each line that names _acceptance/ reads a *_ANH or *_CHUP flag in the same file, guarding that path", () => {
    const loi: string[] = [];
    for (const f of [
      ...files(join(ROOT, "tests", "e2e")),
      ...files(join(ROOT, "tests", "e2e-db")),
    ]) {
      if (f.endsWith("canh-ho-so.ts")) continue;
      const txt = readFileSync(f, "utf8");
      const rel = f.slice(ROOT.length + 1);
      for (const { dong, chu } of choGhi(f)) {
        // The flag is read on the line itself (a path picked by the flag), or the test is skipped without it.
        const FLAG = String.raw`process\.env(?:\[["']|\.)\w+_(?:ANH|CHUP)`;
        const coTrenDong = new RegExp(FLAG).test(chu);
        // From the nearest enclosing test( … or function head above, down to this line: a skip or an early return on the flag.
        const all = txt.split("\n");
        let dau = dong - 1;
        while (dau > 0 && !/^\s*(test\(|async function |function )/.test(all[dau - 1]!)) dau--;
        const khoi = all.slice(Math.max(0, dau - 1), dong - 1).join("\n");
        const boQua = new RegExp(
          String.raw`test\.skip\([^\n]*${FLAG}|if \(${FLAG}[^\n]*\) return`,
        ).test(khoi);
        if (!coTrenDong && !boQua) loi.push(`${rel}:${dong} ${chu.trim().slice(0, 100)}`);
      }
    }
    expect(loi).toEqual([]);
  });
});
