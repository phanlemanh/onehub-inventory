#!/usr/bin/env node
// A sample measurement folder for rang/so-tung-bai.mjs, so its checks can be run both ways before the real
// measurement exists (rang/hai-chieu.sh E7 E8 with DO=<folder>). Built from real reports, never hand-written ones:
//   tests/fixtures/ci-db/co-phien.json, khong-phien.json   a stored make ci-db run of the Playwright suites
//   rang/mau/bai-db.json                                    a small real Vitest JSON report
// The tail run gets them as they are, with one test red; the split run gets the signed-in report cut into the eight
// parts the way ci-db.sh selects them (projects of one size, odd or even files; the sign-in set-up in every part), and
// the red test green; chay-rieng.txt says that test was run alone. The first lines name HEAD and a clean tree.
//
//   node _acceptance/ci-db-chia-phan-tren-may/rang/mau/dung.mjs <empty folder>
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..", "..");
const out = process.argv[2];
if (!out) {
  console.error("cách dùng: node rang/mau/dung.mjs <thư mục trống>");
  process.exit(2);
}
mkdirSync(out, { recursive: true });
if (readdirSync(out).length) {
  console.error(`dung.mjs: ${out} không trống`);
  process.exit(2);
}

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const coPhien = read(join(ROOT, "tests/fixtures/ci-db/co-phien.json"));
const khongPhien = read(join(ROOT, "tests/fixtures/ci-db/khong-phien.json"));
const baiDb = read(join(HERE, "bai-db.json"));
const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();

/** A copy of a Playwright report with only the tests `keep(test, topFile)` accepts; empty suites dropped. */
function only(report, keep) {
  const cut = (suite, top) => {
    const specs = (suite.specs ?? [])
      .map((s) => ({ ...s, tests: s.tests.filter((t) => keep(t, top)) }))
      .filter((s) => s.tests.length);
    const suites = (suite.suites ?? []).map((c) => cut(c, top)).filter(Boolean);
    return specs.length || suites.length ? { ...suite, specs, suites } : null;
  };
  return { ...report, suites: report.suites.map((t) => cut(t, t.file ?? t.title)).filter(Boolean) };
}

// One test red in the tail run only: the first one that passed.
const red = (() => {
  const copy = structuredClone(coPhien);
  // The title path as so-tung-bai.mjs builds it: the describe titles under the file, then the test's.
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests)
        if (t.status === "expected") {
          t.status = "unexpected";
          return { t, title: [...titles, spec.title].join(" › ") };
        }
    for (const c of suite.suites ?? []) {
      const hit = walk(c, [...titles, c.title]);
      if (hit) return hit;
    }
    return null;
  };
  for (const top of copy.suites) {
    const hit = walk(top, []);
    if (hit) return { copy, key: `co-phien · ${top.file ?? top.title} · ${hit.t.projectName} · ${hit.title}` };
  }
  throw new Error("no passed test in the stored report");
})();

const write = (p, text) => {
  mkdirSync(dirname(join(out, p)), { recursive: true });
  writeFileSync(join(out, p), text);
};
const T = 1_765_000_000;
const dau = (cungLuc, phut) =>
  `commit ${sha}\ncay sach\n${cungLuc ? `cung_luc ${cungLuc}\n` : ""}out ${out}\nbat_dau ${T}\nket_thuc ${T + phut * 60}\n`;

write("noi-duoi/co-phien.json", JSON.stringify(red.copy));
write("noi-duoi/khong-phien.json", JSON.stringify(khongPhien));
write("noi-duoi/bai-db.json", JSON.stringify(baiDb));
write("noi-duoi/nhat-ky/dau.txt", dau(null, 71));
write(
  "noi-duoi/man-hinh.log",
  ["chuan-bi 20", "cach-ly 95", "bai-db 610", "co-phien 2900", "khong-phien 620", "dem 5"]
    .map((s) => s.split(" "))
    .map(([b, g]) => `ci-db: ${b} ${b === "co-phien" ? "HỎNG (mã 1" : "đạt (mã 0"}, ${g} giây)`)
    .join("\n") + "\nci-db: 5/6 bước đạt — HỎNG: co-phien\n",
);

// The split run: the parts as ci-db.sh --lua-chon selects them.
const files = [...new Set(coPhien.suites.map((t) => t.file ?? t.title))].sort();
const lines = [];
for (const kho of ["360", "414", "1024", "1440"])
  for (const nua of [1, 2]) {
    const part = only(coPhien, (t, top) => {
      const size = /(\d+)$/.exec(t.projectName)?.[1];
      return size === undefined || (size === kho && files.indexOf(top) % 2 === nua - 1);
    });
    write(`chia-phan/co-phien-${kho}-${nua}.json`, JSON.stringify(part));
    lines.push(`co-phien-${kho}-${nua} ${600 + Number(kho) / 10}`);
  }
write("chia-phan/khong-phien.json", JSON.stringify(khongPhien));
write("chia-phan/bai-db.json", JSON.stringify(baiDb));
// The sample's split run is at the command's default level, as the real record's last split run must be.
const level = /CHIA_PHAN_CUNG_LUC:-(\d)/.exec(readFileSync(join(ROOT, "db/scripts/ci-db-chia-phan.sh"), "utf8"))[1];
write("chia-phan/nhat-ky/dau.txt", dau(level, 42));
write("chia-phan/nhat-ky/cach-ly-bai-db.log", "ci-db: chuan-bi đạt (mã 0, 9 giây)\nci-db: cach-ly đạt (mã 0, 97 giây)\n");
write(
  "chia-phan/man-hinh.log",
  [`ci-db-chia-phan: commit ${sha} · cây sạch · cùng lúc 3 · báo cáo ở ${out}`]
    .concat(["chuan-bi 20", "cach-ly-bai-db 720", "khong-phien 640", ...lines, "dem 5"].map((l) => {
      const [b, g] = l.split(" ");
      return `ci-db-chia-phan: ${b} đạt (mã 0, ${Math.round(Number(g))} giây)`;
    }))
    .concat(["ci-db-chia-phan: 12/12 bước đạt (2520 giây)"])
    .join("\n") + "\n",
);
write("chay-rieng.txt", `${red.key}\tdat\tmake bai-do RUN=do/noi-duoi\n`);
console.log(`dung.mjs: ${out} — một bài chỉ đỏ ở lượt nối đuôi: ${red.key}`);
