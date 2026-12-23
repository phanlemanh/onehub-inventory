// E6 (AC-5): the branch changes exactly 12 test files, adds 13 budgets of 90 s, and drops or loosens nothing.
// Usage: node kiem-diff.mjs [--root <checkout>]
// Everything the branch changes outside _acceptance/ and wiki/ is read with git against the merge-base with origin/main,
// untracked files included. Exit 0 in bounds; 1 with one «ngoài phép: …» line per fault; an empty diff is a fault.
import { execFileSync } from "node:child_process";

const i = process.argv.indexOf("--root");
const cwd = i > 0 ? process.argv[i + 1] : process.cwd();
// Colours, an external diff tool or rename detection set on the machine must not change what is read.
const git = (...a) => execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { cwd, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });

const CONG = ["tests/chay-lai-ci.test.ts", "tests/cong-chay.test.ts", "tests/thu-muc-ket-qua.test.ts"];
const E2E = ["bang-hang-keo-gian-cot", "can-cu-tra-gia", "chuan-hoa-mau", "cot-thu-hai-chi-noi-chon", "ghi-cuoc-goi", "ho-so-can", "khung-luoi-3", "lien-he", "sua-thong-tin-can"].map((f) => `tests/e2e/${f}.spec.ts`);
const HAN = /^\s+test\.setTimeout\(90_000\);$/;
const CONG_THEM = [/^\/\/ /, /^process\.env\["(E2E_PORT|E2E_DB_PORT)"\] = "\d+";$/, /^process\.env\["TMPDIR"\] = tempDir\("cong-chay-"\);$/];
const CAM = /retries|\.skip\(|\.fixme\(|\.only\(|test\.slow|describe\.configure|testTimeout/;

const main = git("rev-parse", "refs/remotes/origin/main").trim();
console.log(`kiem-diff: so với origin/main ${main}`);
const errors = [];
const base = git("merge-base", "HEAD", main).trim();
if (base !== main) errors.push(`origin/main ${main.slice(0, 9)} không phải tổ tiên của HEAD — gộp main vào nhánh rồi đo lại`);

const outside = (f) => f && !f.startsWith("_acceptance/") && !f.startsWith("wiki/");
const changed = git("diff", "--no-ext-diff", "--no-renames", "--name-status", base, "--")
  .split("\n")
  .filter(Boolean)
  .map((l) => l.split("\t"))
  .filter(([, f]) => outside(f));
for (const f of git("ls-files", "--others", "--exclude-standard").split("\n")) if (outside(f)) changed.push(["A", f]);
let han = 0;
for (const [kieu, f] of changed) {
  const cong = CONG.includes(f);
  if (!cong && !E2E.includes(f)) {
    errors.push(`${f}: tệp ngoài danh sách`);
    continue;
  }
  if (kieu !== "M") {
    errors.push(`${f}: tệp bị dời hay xoá (${kieu})`);
    continue;
  }
  let trongKhoi = false;
  for (const l of git("diff", "--no-ext-diff", "--no-renames", "-U0", base, "--", f).split("\n")) {
    if (l.startsWith("@@")) trongKhoi = true;
    else if (!trongKhoi || l === "") continue;
    else if (l.startsWith("-")) errors.push(`${f}: bỏ «${l.slice(1).trim()}»`);
    else if (l.startsWith("+")) {
      const t = l.slice(1);
      const cam = CAM.exec(t.replace(/^\/\/.*/, ""));
      if (cam) errors.push(`${f}: thêm từ cấm «${cam[0]}»`);
      else if (cong ? !CONG_THEM.some((r) => r.test(t)) : !HAN.test(t)) errors.push(`${f}: thêm «${t.trim()}»`);
      else if (!cong) han += 1;
    }
  }
}
if (changed.length !== 12) errors.push(`${changed.length} tệp đổi, cần đúng 12`);
if (han !== 13) errors.push(`${han} hạn riêng, cần đúng 13`);
if (errors.length) {
  for (const e of errors) console.error(`kiem-diff: ngoài phép: ${e}`);
  process.exit(1);
}
console.log("kiem-diff: 12 tệp, 13 hạn riêng, đều trong phép");
