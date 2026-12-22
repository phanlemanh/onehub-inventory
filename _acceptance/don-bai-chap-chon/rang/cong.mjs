// E1 (AC-1): the port test stays green while every port of the run is held, and the two tests that only read a
// configuration hold none, still load both real configurations, and still go red on a broken one.
// Each side runs in a copy of the sources under .acceptance-runs/, so nothing is written into the tree lint reads.
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const BASE = "2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6";
const ROOT = resolve(".");
const RANG = join(ROOT, "_acceptance/don-bai-chap-chon/rang");
const PARTS = ["tests", "tools", "src", "playwright.config.ts", "playwright.db.config.ts", "vitest.config.ts", "package.json", "tsconfig.json"];
mkdirSync(join(ROOT, ".acceptance-runs/don-bai-chap-chon"), { recursive: true });
const OUT = mkdtempSync(join(ROOT, ".acceptance-runs/don-bai-chap-chon/cong-"));
process.once("exit", () => rmSync(OUT, { recursive: true, force: true }));
const errors = [];
const need = (ok, m) => (ok ? console.log(`cong: ${m}`) : errors.push(m));

/** A copy of the working tree's sources, or of a revision's. */
function tree(name, rev) {
  const dir = join(OUT, name);
  mkdirSync(dir);
  if (rev) {
    const tar = execFileSync("git", ["archive", rev, ...PARTS], { maxBuffer: 1 << 30 });
    execFileSync("tar", ["-x", "-C", dir], { input: tar });
  } else {
    for (const f of execFileSync("git", ["ls-files", "-z", ...PARTS], { encoding: "utf8", maxBuffer: 64 << 20 }).split("\0"))
      if (f && existsSync(f)) {
        mkdirSync(dirname(join(dir, f)), { recursive: true });
        cpSync(f, join(dir, f));
      }
  }
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  return dir;
}
const edit = (dir, f, from, to) => {
  const t = readFileSync(join(dir, f), "utf8");
  if (!t.includes(from)) throw new Error(`cong: ${f} không còn «${from}» để phá`);
  writeFileSync(join(dir, f), t.replace(from, to));
};

let k = 0;
/** One vitest run of one file: {tests, passed, failures: [{name, text}], ports, held}. */
async function run(dir, file, { hold = false } = {}) {
  const id = join(OUT, `luot-${(k += 1)}`);
  const env = { ...process.env, NODE_OPTIONS: `--import ${pathToFileURL(join(RANG, "giu-cong.mjs"))}`, NO_COLOR: "1", CM6_VET: `${id}.vet` };
  for (const v of ["E2E_PORT", "E2E_DB_PORT", "E2E_RUN", "E2E_DB_RUN", "CI", "VITEST"]) delete env[v];
  if (hold) env.CM6_GIU = `${id}.giu`;
  const child = spawn(process.execPath, [join(ROOT, "node_modules/vitest/vitest.mjs"), "run", "--coverage.enabled=false", "--reporter=json", `--outputFile=${id}.json`, file], { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  await new Promise((r) => child.on("close", r));
  if (!existsSync(`${id}.json`)) throw new Error(`cong: vitest không ghi báo cáo cho ${file}\n${log.slice(-2000)}`);
  const j = JSON.parse(readFileSync(`${id}.json`, "utf8"));
  const lines = (f) => (existsSync(f) ? readFileSync(f, "utf8").split("\n").filter(Boolean) : []);
  return {
    tests: j.numTotalTests,
    passed: j.numPassedTests,
    failures: j.testResults.flatMap((t) => t.assertionResults).filter((a) => a.status === "failed").map((a) => ({ name: a.title, text: a.failureMessages.join("\n") })),
    // The holder's own claims pass through the same door before the tests start; they are not the test's.
    ports: new Set(lines(`${id}.vet`)).size,
    held: Number(lines(`${id}.giu`)[0] ?? 0),
  };
}

const CONG = "tests/cong-chay.test.ts";
const HELD = "every port of 3500-3899 is held by a live run";
const moi = tree("moi");
const cu = tree("cu", BASE);
const [a, aCu, aThuong] = await Promise.all([run(moi, CONG, { hold: true }), run(cu, CONG, { hold: true }), run(cu, CONG)]);
need(a.held === 1300 && a.tests === 16 && a.passed === 16, `bị giữ hết, ${a.passed}/16 ca xanh (${a.held} cổng có chủ còn sống)`);
need(aThuong.tests === 16 && aThuong.passed === 16, `đối chứng: bản ở main, không ai giữ cổng, ${aThuong.passed}/16 ca xanh`);
need(aCu.held === 1300 && aCu.failures.length > 0 && aCu.failures.some((f) => f.text.includes(HELD)), `chiều đỏ: bản ở main, bị giữ hết, đỏ ${aCu.failures.length} ca với «${HELD}»`);

// (b) Both real configurations write a line when they are loaded.
const CONFIGS = ["playwright.config.ts", "playwright.db.config.ts"];
const nap = (dir) => {
  const log = join(OUT, `nap-${(k += 1)}`);
  writeFileSync(log, "");
  for (const c of CONFIGS) appendFileSync(join(dir, c), `\nimport { appendFileSync as ghiNap } from "node:fs";\nghiNap(${JSON.stringify(log)}, ${JSON.stringify(`${c}\n`)});\n`);
  return log;
};
const HAI = [["tests/chay-lai-ci.test.ts", 2, 2], ["tests/thu-muc-ket-qua.test.ts", 3, 8]];
for (const [file, cuGiu, soCa] of HAI) {
  const ten = file.slice(6);
  const m = tree(`moi-${ten}`);
  const c = tree(`cu-${ten}`, BASE);
  const log = nap(m);
  const [rm, rc] = await Promise.all([run(m, file), run(c, file)]);
  const loaded = new Set(readFileSync(log, "utf8").split("\n").filter(Boolean));
  need(rm.ports === 0 && loaded.size === 2 && rm.tests === soCa && rm.passed === soCa, `${ten}: ${rm.ports} cổng, nạp đủ ${loaded.size} cấu hình, ${rm.passed}/${soCa} ca xanh`);
  need(rc.ports === cuGiu && rc.passed === soCa, `chiều đỏ: ${ten} ở main giữ ${rc.ports} cổng (cần ${cuGiu})`);
}

// (c) A broken configuration still turns its test red.
const p1 = tree("pha-retries");
edit(p1, "playwright.db.config.ts", 'retries: process.env["CI"] ? 1 : 0,', "retries: 1,");
const p2 = tree("pha-output");
edit(p2, "playwright.config.ts", 'outputDir: thuMucKetQua("e2e", RUN),', "");
const [r1, r2] = await Promise.all([run(p1, HAI[0][0]), run(p2, HAI[1][0])]);
need(r1.failures.some((f) => f.name.startsWith("cau hinh that: db 1 lan tren CI, 0 o may")), `chiều đỏ: cấu hình db retries: 1 làm chay-lai-ci đỏ (${r1.failures.length} ca)`);
need(r2.failures.length === 1 && r2.failures[0].name.startsWith("playwright.config.ts: the output folder is below the results root"), `chiều đỏ: cấu hình bỏ outputDir làm thu-muc-ket-qua đỏ (${r2.failures.length} ca)`);

if (errors.length) {
  for (const e of errors) console.error(`cong: KHÔNG ĐẠT: ${e}`);
  process.exit(1);
}
