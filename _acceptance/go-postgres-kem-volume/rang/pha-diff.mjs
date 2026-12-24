// The red sides of E6: each breaks one thing with a real commit in a scratch clone, and kiem-diff must name it.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = process.cwd();
const RUNS = join(ROOT, ".acceptance-runs/go-postgres-kem-volume");
mkdirSync(RUNS, { recursive: true });
const dir = mkdtempSync(join(RUNS, "diff-"));
process.once("uncaughtException", (e) => { console.error(`pha-diff: không đo được: ${e.message}`); process.exit(2); });
process.once("exit", () => rmSync(dir, { recursive: true, force: true }));
for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143]]) process.once(signal, () => process.exit(code));
const stop = (text, code = 1) => { console.error(`pha-diff: ${text}`); process.exit(code); };

const K = join(dir, "k");
const DS = join(dir, "commit-ma.txt"); // beside the clone: inside it, the tracked list would block a change of branch
const LIST = "_acceptance/go-postgres-kem-volume/rang/commit-ma.txt";
const text = readFileSync(join(ROOT, LIST), "utf8");
const listed = text.split("\n").filter((l) => /^[0-9a-f]{40}$/.test(l));
const base = /^goc ([0-9a-f]{40})$/m.exec(text)?.[1] ?? stop("commit-ma.txt thiếu dòng «goc <sha main>»", 2);
const last = listed.at(-1) ?? stop("commit-ma.txt không có commit nào");
const ID = ["-c", "user.name=pha-diff", "-c", "user.email=pha-diff@localhost", "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false"];
const git = (...a) => execFileSync("git", [...ID, ...a], { cwd: K, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", ROOT, K], { stdio: "ignore" });
const FILES = ["mk", "db/scripts", "tools/deploy", "tests/db/rieng-cum.ts", "tests/ci-db-chia-phan.test.ts", "tests/support"];
git("sparse-checkout", "set", "--no-cone", ...FILES);

const kiem = () => {
  const r = spawnSync("node", [join(HERE, "kiem-diff.mjs"), "--root", K, "--ds", DS], { encoding: "utf8" });
  return { code: r.status, text: `${r.stdout}${r.stderr}` };
};
const setList = (shas) => writeFileSync(DS, `${shas.join("\n")}\n`);
const reset = () => {
  git("checkout", "-q", "-f", "-B", "do", last);
  git("update-ref", "refs/remotes/origin/main", base);
  setList(listed);
};
const edit = (file, from, to) => {
  const before = readFileSync(join(K, file), "utf8");
  const after = before.replace(from, to);
  if (after === before) stop(`không phá được ${file}`, 2);
  writeFileSync(join(K, file), after);
  git("add", "--sparse", "--", file);
};
const commit = () => { git("commit", "-q", "-m", "pha"); return git("rev-parse", "HEAD"); };

reset();
const green = kiem();
if (green.code !== 0) stop(`đối chứng (bản sao y nguyên) không xanh:\n${green.text}`);
console.log("pha-diff: đối chứng bản sao y nguyên xanh");

const listedCommit = (file, from, to) => () => { edit(file, from, to); setList([...listed, commit()]); };
const REMOVE = "docker rm -f -v";
const cases = [
  ["7 cặp dòng, cần đúng 6", listedCommit("db/scripts/ci-thu.sh", "trap don EXIT", "trap don EXIT -v")],
  ["dòng đổi nhiều hơn -v", listedCommit("db/scripts/ci-thu.sh", `${REMOVE} "$ten"`, `${REMOVE} "$ten" "$khac"`)],
  ["số expect( giảm", listedCommit("tests/ci-db-chia-phan.test.ts", /^ +expect\(broken\)\.not\.toBe\(source\(\)\);\n/m, "")],
  ["dòng cũ mất hoặc đổi nhiều hơn -v", listedCommit("tests/ci-db-chia-phan.test.ts", ".toBe(`rm -f -v ${PG2}`)", '.toContain("rm")')],
  ["thêm lệnh xoá ổ", listedCommit("tools/deploy/thu-ban-dung.sh", "trap cleanup EXIT", "docker volume prune -f\ntrap cleanup EXIT")],
  ["tệp ngoài danh sách", listedCommit("db/scripts/ci-db.sh", /$/, "\n# x\n")],
  ["commit không khai", () => { edit("mk/db.mk", "Never holds real data.", "Never holds real data. x"); commit(); }],
  ["có phần sửa tay", () => {
    git("checkout", "-q", "-b", "canh", base);
    git("commit", "-q", "--allow-empty", "-m", "canh");
    git("checkout", "-q", "do");
    git("merge", "-q", "--no-ff", "--no-commit", "canh");
    edit("mk/db.mk", "Never holds real data.", "Never holds real data. x");
    git("commit", "-q", "-m", "gop");
    git("branch", "-q", "-D", "canh");
  }],
  ["commit-ma.txt không có commit nào", () => setList([])],
];
for (const [pinned, breakIt] of cases) {
  reset();
  breakIt();
  const r = kiem();
  if (r.code !== 1 || !r.text.includes(pinned)) stop(`chiều đỏ không đỏ: thoát ${r.code}, cần 1 với «${pinned}»\n${r.text}`);
  console.log(`pha-diff: đỏ đúng: ${pinned}`);
}
console.log(`pha-diff: ${cases.length} chiều đỏ đều đỏ đúng`);
