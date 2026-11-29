#!/usr/bin/env node
// Phép đo của chính lát ve-sinh-bai-do-va-luat-cham ngoài phần vùng tệp.
//   --phep-nang --khoang   AC-1: chuyển cho kiem-vung.mjs (đọc sổ, khoảng commit và evals.yaml ở một chỗ)
//   --tu-kiem-neo          AC-10: phép của lát đọc khoảng commit cố định, không đọc nhánh chính hay điểm rẽ; trên bản
//                          chép có thêm một commit SAU đỉnh chạm vùng của chúng, E1, E3, E5 vẫn xanh
// Thoát 0 xanh · 1 đỏ («DO <ca>: …») · 2 không chạy được.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const SLUG = "ve-sinh-bai-do-va-luat-cham";
const argv = process.argv.slice(2);
const KV = join(HERE, "kiem-vung.mjs");
const git = (args, cwd = ROOT) => spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 30 });

if (argv.includes("--phep-nang")) {
  const r = spawnSync("node", [KV, ...argv], { cwd: ROOT, stdio: "inherit" });
  process.exit(r.status ?? 2);
}
if (!argv.includes("--tu-kiem-neo")) {
  console.log("kiem: không chạy được — cần --phep-nang hay --tu-kiem-neo");
  process.exit(2);
}

let red = 0;
const DO = (m) => (console.log(`DO tu-kiem-neo: ${m}`), red++);
// The files the round's evals run. A ref to the moving branch or to a branch point in their code (not in comments) is
// the shape the sister slice repairs; the words are put together here so this file does not match itself.
const TEP = ["kiem.mjs", "kiem-vung.mjs", "doc-ci.mjs", "va.mjs"];
const CAM = ["origin" + "/main", "merge" + "-base", "@" + "{u}"];
let n = 0;
for (const f of TEP) {
  readFileSync(join(HERE, f), "utf8")
    .split("\n")
    .forEach((l, i) => {
      const code = l.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/\s.*$/, "");
      for (const c of CAM) if (code.includes(c)) DO(`${f}:${i + 1} đọc ${c}`);
    });
  n++;
}

// A copy of HEAD, the range pinned to HEAD, then one later commit that touches the measured areas (an evals.yaml of a
// record on the debt list, a file in the paths of bo-kiem-chung-khi-dang-nhap). The pinned range must hide it.
const head = git(["rev-parse", "HEAD"]).stdout.trim();
const d = join(mkdtempSync(join(tmpdir(), "kiem-neo-")), "cay");
if (git(["worktree", "add", "-q", "--detach", d, head]).status !== 0) {
  console.log("kiem: không chạy được — không dựng được bản chép");
  process.exit(2);
}
const done = () => git(["worktree", "remove", "--force", d]);
process.on("exit", done);
const commit = (msg) => {
  git(["add", "-A"], d);
  git(["-c", "core.hooksPath=/dev/null", "-c", "user.name=kiem-neo", "-c", "user.email=kiem-neo@localhost", "commit", "-q", "--no-verify", "-m", msg], d);
};
const kp = join(d, "_acceptance", SLUG, "rang", "khoang.txt");
const goc = readFileSync(kp, "utf8").match(/^goc\s+(\S+)/m)[1];
writeFileSync(kp, `goc ${goc}\ndinh ${head}\n`);
commit("neo dinh");
const no = readFileSync(join(d, "_acceptance", SLUG, "no.tsv"), "utf8").split("\n").find((l) => /\tvùng đã trôi/.test(l)).split("\t")[0];
appendFileSync(join(d, "_acceptance", no, "evals.yaml"), "# một commit sau đỉnh (kiem.mjs --tu-kiem-neo)\n");
appendFileSync(join(d, "tools", "e2e_templates", "settle.ts"), "\n// một commit sau đỉnh (kiem.mjs --tu-kiem-neo)\n");
commit("sau dinh");
const CA = [
  ["E1", ["--phep-nang", "--khoang"]],
  ["E3", ["--mien-phi", "--khoang"]],
  ["E5", ["--chi-paths", "--khoang"]],
];
let xanh = 0;
for (const [e, a] of CA) {
  const r = spawnSync("node", [join(d, "_acceptance", SLUG, "rang", "kiem-vung.mjs"), ...a], { cwd: d, encoding: "utf8", maxBuffer: 1 << 30 });
  const cuoi = r.stdout.trim().split("\n").pop();
  if (r.status === 0) xanh++;
  else DO(`${e} đỏ trên bản chép sau đỉnh: ${cuoi}`);
  console.log(`${r.status === 0 ? "ok" : "DO"} ${e} — ${cuoi}`);
}
if (!red) console.log(`tu-kiem-neo: ${CA.length} phép so khoảng · 0 phép đọc ${CAM[0]} hay điểm rẽ (${n} tệp đo) · bản chép có commit sau đỉnh chạm vùng → ${xanh}/${CA.length} vẫn xanh`);
process.exitCode = red ? 1 : 0;
