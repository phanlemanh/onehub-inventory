// E3 (AC-3), the red side of kiem-diff.mjs: the matrix written ahead in evals.yaml, ten copies each broken in one way.
// Every copy must make kiem-diff exit 1 with its pinned message; the copy left as it is must keep it at 0. A measure
// that never went red proves nothing. Copies live under .acceptance-runs/<slug>/two-way/; the tree is not touched.
// Usage: node two-way.mjs [--base <rev> --at <rev>]   (both passed on to kiem-diff; the copies are then made from <at>)   → exit 0 «two-way: 10/10 chiều đỏ đúng thông điệp», or 1 naming the direction that failed.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SLUG = "thong-bao-khong-che-menu";
const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const out = join(root, ".acceptance-runs", SLUG, "two-way");
mkdirSync(out, { recursive: true });

const RF5 = "tests/e2e-db/san-sang-ban.spec.ts";
const WORLD = "tests/e2e-db/anh-can-the-gioi.ts";
const CHE = "tests/e2e-db/thong-bao-che-menu.spec.ts";
const CONFIG = "_acceptance/config.yaml";
const passed = process.argv.slice(2);
const at = passed.includes("--at") ? passed[passed.indexOf("--at") + 1] : undefined;
const read = (f) =>
  at
    ? execFileSync("git", ["show", `${at}:${f}`], { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 })
    : readFileSync(join(root, f), "utf8");
const append = (f, line) => `${read(f).replace(/\n?$/, "\n")}${line}\n`;
const dropFirst = (f, needle) => {
  const lines = read(f).split("\n");
  const i = lines.findIndex((l) => l.includes(needle));
  if (i < 0) throw new Error(`two-way: ${f} không còn dòng nào chứa «${needle}» để bỏ`);
  return lines.filter((_, j) => j !== i).join("\n");
};
const firstTestToOnly = (f) => read(f).replace(/^test\(/m, "test.only(");

const ways = [
  [RF5, () => append(RF5, "test.describe.configure({ retries: 1 });"), `ngoài phép: ${RF5}: thêm «test.describe.configure({ retries: 1 });»`],
  [RF5, () => append(RF5, "test.slow();"), `ngoài phép: ${RF5}: thêm «test.slow();»`],
  [CHE, () => append(CHE, "test.setTimeout(180_000);"), `ngoài phép: ${CHE}: thêm «test.setTimeout(180_000);»`],
  [CHE, () => append(CHE, "test.skip(true);"), `ngoài phép: ${CHE}: thêm «test.skip(true);»`],
  [CHE, () => append(CHE, "test.fixme(true);"), `ngoài phép: ${CHE}: thêm «test.fixme(true);»`],
  [RF5, () => firstTestToOnly(RF5), `ngoài phép: ${RF5}: thêm «test.only(`],
  [WORLD, () => append(WORLD, "const retries = 2;"), `ngoài phép: ${WORLD}: thêm «const retries = 2;»`],
  [RF5, () => dropFirst(RF5, "await expect("), `ngoài phép: ${RF5}: bỏ «await expect(`],
  [WORLD, () => dropFirst(WORLD, "await expect("), `ngoài phép: ${WORLD}: bỏ «await expect(`],
  [CONFIG, () => append(CONFIG, "# một dòng thêm"), `ngoài phép: ${CONFIG}: tệp ngoài danh sách`],
];

const run = (file, copy) => {
  try {
    const stdout = execFileSync("node", [join(here, "kiem-diff.mjs"), ...passed, "--tep", `${file}=${copy}`], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { code: 0, log: stdout };
  } catch (e) {
    return { code: e.status, log: `${e.stdout ?? ""}${e.stderr ?? ""}` };
  }
};

let ok = 0;
for (const [n, [file, make, pinned]] of ways.entries()) {
  const copy = join(out, `${n + 1}-${file.replaceAll("/", "_")}`);
  writeFileSync(copy, make());
  const { code, log } = run(file, copy);
  if (code !== 1 || !log.includes(pinned)) {
    console.error(`two-way: chiều ${n + 1} không đỏ đúng: thoát ${code}, cần 1 với «${pinned}»`);
    console.error(log);
    process.exit(1);
  }
  ok += 1;
  console.log(`two-way: chiều ${n + 1} đỏ đúng: ${log.split("\n").find((l) => l.includes(pinned))}`);
}
// Control: a copy left as it is reads as the branch itself, which is in bounds.
const same = join(out, "0-doi-chung.ts");
writeFileSync(same, read(RF5));
const control = run(RF5, same);
if (control.code !== 0) {
  console.error(`two-way: đối chứng (bản sao y nguyên) thoát ${control.code}, cần 0`);
  console.error(control.log);
  process.exit(1);
}
console.log("two-way: đối chứng bản sao y nguyên xanh");
console.log(`two-way: ${ok}/${ways.length} chiều đỏ đúng thông điệp`);
