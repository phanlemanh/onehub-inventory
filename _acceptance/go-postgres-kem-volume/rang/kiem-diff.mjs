// E6 (AC-5): the code commits of this record only add -v at six places, and weaken nothing.
// Usage: node kiem-diff.mjs [--root <checkout>] [--ds <list>]. The commits are listed in rang/commit-ma.txt, and each is read
// against its own parent, so a later row that edits the same files never turns this red. Exit 1 with one line per fault,
// 2 when git itself fails, which says nothing about the code.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { KNOWN_SITES } from "../../../tests/support/lenh-go-container.ts";

process.once("uncaughtException", (e) => { console.error(`diff: không đo được: ${e.message}`); process.exit(2); });
const option = (name) => { const at = process.argv.indexOf(name); return at > 0 ? process.argv[at + 1] : undefined; };
const cwd = option("--root") ?? process.cwd();
const git = (...a) => execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { cwd, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });
const isIn = (sha, tip) => spawnSync("git", ["merge-base", "--is-ancestor", sha, tip], { cwd }).status === 0;
const lines = (text) => text.split("\n").filter(Boolean);

const CODE = KNOWN_SITES.map((s) => s.file);
const OLD_TEST = "tests/ci-db-chia-phan.test.ts";
const OTHERS = ["tests/go-postgres-kem-volume.test.ts", "tests/support/lenh-go-container.ts", "docs/superpowers/plans/2026-12-24-go-postgres-kem-volume.md"];
const outside = (f) => !f.startsWith("_acceptance/") && !f.startsWith("wiki/");
const BANNED = /\bdocker\s+(volume\s+(rm|remove|prune)|(system|container)\s+prune)|["']volume["'],\s*["'](rm|remove|prune)["']/;

const errors = [];
const list = option("--ds") ?? join(cwd, "_acceptance/go-postgres-kem-volume/rang/commit-ma.txt");
const listed = (existsSync(list) ? lines(readFileSync(list, "utf8")) : []).filter((l) => /^[0-9a-f]{40}$/.test(l));
if (!listed.length) errors.push("commit-ma.txt không có commit nào");

let pairs = 0;
for (const sha of listed) {
  const s = sha.slice(0, 9);
  if (!isIn(sha, "HEAD")) { errors.push(`${s}: không phải tổ tiên của HEAD`); continue; }
  for (const f of lines(git("diff", "--no-renames", "--name-only", `${sha}^`, sha)).filter(outside)) {
    if (![...CODE, OLD_TEST, ...OTHERS].includes(f)) errors.push(`${s} ${f}: tệp ngoài danh sách`);
    const body = lines(git("diff", "--no-ext-diff", "--no-renames", "-U0", `${sha}^`, sha, "--", f)).filter((l) => !/^(---|\+\+\+) /.test(l));
    const added = body.filter((l) => l.startsWith("+")).map((l) => l.slice(1));
    const removed = body.filter((l) => l.startsWith("-")).map((l) => l.slice(1));
    for (const l of added) if (BANNED.test(l)) errors.push(`${s} ${f}: thêm lệnh xoá ổ «${l.trim()}»`);
    if (CODE.includes(f)) {
      if (added.length !== removed.length) errors.push(`${s} ${f}: thêm ${added.length} dòng, bớt ${removed.length} dòng`);
      added.forEach((l, i) => {
        pairs += 1;
        if (l === removed[i] || l.replace(/ -v\b|"-v", /, "") !== removed[i]) errors.push(`${s} ${f}: dòng đổi nhiều hơn -v «${l.trim()}»`);
      });
    }
    if (f === OLD_TEST) {
      // A line of the old test may only gain the flag: each one taken out comes back the same but for -v.
      const back = added.map((l) => l.replace(/ -v\b/, ""));
      for (const l of removed) {
        const i = back.indexOf(l);
        if (i === -1) errors.push(`${s} ${f}: dòng cũ mất hoặc đổi nhiều hơn -v «${l.trim()}»`);
        else back.splice(i, 1);
      }
      const count = (rev, re) => (git("show", `${rev}:${f}`).match(re) ?? []).length;
      for (const [name, re] of [["it(", /\bit(\.each)?\(/g], ["expect(", /\bexpect\(/g]]) {
        const [before, after] = [count(`${sha}^`, re), count(sha, re)];
        if (after < before) errors.push(`${s} ${f}: số ${name} giảm từ ${before} còn ${after}`);
      }
    }
  }
}
if (pairs !== 6) errors.push(`${pairs} cặp dòng, cần đúng 6`);

// Until the record is in main, the branch may hold no code commit the list does not name, and no hand edit inside a merge.
const main = "refs/remotes/origin/main";
if (listed.length && !listed.every((sha) => isIn(sha, main))) {
  for (const sha of lines(git("rev-list", "--no-merges", `${main}..HEAD`)))
    if (!listed.includes(sha) && lines(git("diff-tree", "--no-commit-id", "--name-only", "-r", sha)).some(outside)) errors.push(`commit không khai ${sha}`);
  for (const sha of lines(git("rev-list", "--merges", `${main}..HEAD`)))
    if (git("show", "--remerge-diff", "--format=", sha, "--", ...CODE, OLD_TEST).trim()) errors.push(`commit gộp ${sha} có phần sửa tay`);
}
if (errors.length) {
  for (const e of errors) console.error(`diff: HONG: ${e}`);
  process.exit(1);
}
console.log(`diff: ${pairs} cặp dòng, chỉ thêm -v (${listed.length} commit khai)`);
