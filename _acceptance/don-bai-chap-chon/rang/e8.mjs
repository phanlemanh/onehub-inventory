// E2 and E3 (AC-2): case E8 of tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts at 1440.
// Usage: node e8.mjs lien    20 runs in a row of the real file, no retry
//        node e8.mjs cham    the history answers 3 s late: with the wait 5/5 green, without it 5/5 red at the comparison
// Needs this lane's Postgres (make db-up; DB_LANE and DB_PORT) and a browser. The copies of `cham` and their configuration
// live under .acceptance-runs/, so the tree that lint and format read is never touched.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";

const ROOT = resolve(".");
const SPEC = "tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts";
const TEN = "E8 · no write request and no change through every branch";
const CHO = `  await expect(page.locator('[data-history="loading"]')).toHaveCount(0);\n`;
const TRUOC = "  const before = await recordText(page);\n";
const SO = "  expect(await recordText(page)).toBe(before);\n";
const die = (m, ma = 1) => {
  console.error(`e8: ${m}`);
  process.exit(ma);
};
for (const v of ["DB_LANE", "DB_PORT"]) if (!process.env[v]) die(`thiếu ${v} — dựng Postgres của dãy bằng make db-up rồi đặt DB_LANE và DB_PORT`, 2);
mkdirSync(join(ROOT, ".acceptance-runs/don-bai-chap-chon"), { recursive: true });
const OUT = mkdtempSync(join(ROOT, ".acceptance-runs/don-bai-chap-chon/e8-"));
process.once("exit", () => rmSync(OUT, { recursive: true, force: true }));

/** Runs Playwright and returns one row per run of a case: { file, title, status, retry, line, message, out }. */
function chay(config, ...args) {
  const json = join(OUT, "bao.json");
  const r = spawnSync("npx", ["playwright", "test", "-c", config, "--project=1440", "--retries=0", "--reporter=list,json", ...args], {
    cwd: ROOT,
    env: { ...process.env, CI: "", PLAYWRIGHT_JSON_OUTPUT_NAME: json, NO_COLOR: "1", FORCE_COLOR: "0" },
    stdio: ["ignore", "inherit", "inherit"],
  });
  let j;
  try {
    j = JSON.parse(readFileSync(json, "utf8"));
  } catch {
    die(`Playwright không ghi báo cáo (thoát ${r.status})`);
  }
  const rows = [];
  const walk = (s) => {
    for (const x of s.suites ?? []) walk(x);
    for (const sp of s.specs ?? [])
      for (const t of sp.tests)
        for (const k of t.results)
          rows.push({ file: sp.file.split("/").pop(), title: sp.title, status: k.status, retry: k.retry, line: k.error?.location?.line, message: stripVTControlCharacters(k.error?.message ?? ""), out: k.stdout.map((o) => o.text ?? "").join("") });
  };
  j.suites.forEach(walk);
  if (j.errors?.length) die(`Playwright báo lỗi ngoài ca: ${j.errors[0].message}`);
  return rows;
}

const mode = process.argv[2];
if (mode === "lien") {
  const rows = chay("playwright.db.config.ts", SPEC, "-g", TEN, "--repeat-each=20");
  const xanh = rows.filter((r) => r.title === TEN && r.status === "passed" && r.retry === 0).length;
  if (rows.length !== 20 || xanh !== 20) die(`${xanh}/20 lượt xanh ở 1440, đọc được ${rows.length} lượt: ${rows.map((r) => r.status).join(" ")}`);
  console.log("e8: 20/20 lượt xanh ở 1440, 0 thử lại");
} else if (mode === "cham") {
  let src = readFileSync(SPEC, "utf8");
  const i = src.indexOf(`test("${TEN}"`);
  const j = src.indexOf("\n});\n", i);
  const ca = src.slice(i, j);
  for (const [ten, s] of [["bước chờ lịch sử", CHO], ["dòng chụp «trước»", TRUOC], ["dòng so «sau»", SO]])
    if (i < 0 || ca.split(s).length !== 2) die(`ca E8 không còn đúng một ${ten}`, 2);
  // The delay sits in the page, before the request leaves: a request in flight would hold `networkidle`, and that wait
  // alone would hide the race this case is about.
  const cham = `test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const goi = window.fetch.bind(window);
    window.fetch = async (...a) => {
      if (/\\/api\\/v1\\/listings\\/[^/]+\\/events/.test(String(a[0]))) await new Promise((r) => setTimeout(r, 3000));
      return goi(...a);
    };
  });
});
`;
  const dau = `  console.log("data-history=loading: " + (await page.locator('[data-history="loading"]').count()));\n`;
  const abs = (t) => t.replace(/from "\.\.\/\.\.\//g, `from "${ROOT}/`).replace(/from "\.\.\//g, `from "${ROOT}/tests/`).replace(/from "\.\//g, `from "${ROOT}/tests/e2e-db/`);
  const ban = (caMoi) => abs(`${src.slice(0, i)}${cham}${caMoi}${src.slice(j)}`);
  const co = ca.replace(TRUOC, dau + TRUOC);
  const bo = co.replace(CHO, "");
  mkdirSync(join(OUT, "ca"));
  const tep = { "co-cho.spec.ts": ban(co), "bo-cho.spec.ts": ban(bo) };
  for (const [f, t] of Object.entries(tep)) writeFileSync(join(OUT, "ca", f), t);
  const config = join(OUT, "playwright.config.ts");
  writeFileSync(config, `import goc from "${ROOT}/playwright.db.config";
export default {
  ...goc,
  reporter: [["list"]],
  testDir: "${join(OUT, "ca")}",
  outputDir: "${join(OUT, "ket-qua")}",
  globalSetup: "${ROOT}/tests/e2e-db/setup.ts",
  globalTeardown: "${ROOT}/tests/e2e-db/teardown.ts",
  webServer: { ...goc.webServer, cwd: "${ROOT}" },
};
`);
  const rows = chay(config, "-g", TEN, "--repeat-each=5");
  const dongSo = tep["bo-cho.spec.ts"].split("\n").findIndex((l) => `${l}\n` === SO) + 1;
  const a = rows.filter((r) => r.file === "co-cho.spec.ts");
  const b = rows.filter((r) => r.file === "bo-cho.spec.ts");
  const xanh = a.filter((r) => r.status === "passed" && r.out.includes("data-history=loading: 0")).length;
  const dang = b.filter((r) => /data-history=loading: [1-9]/.test(r.out)).length;
  const dung = b.filter((r) => r.status === "failed" && r.line === dongSo && r.message.includes("toBe(")).length;
  if (a.length !== 5 || xanh !== 5) die(`có chờ: ${xanh}/5 xanh (${a.map((r) => `${r.status}@${r.line ?? "-"}`).join(" ")})`);
  console.log("e8-cham: có chờ, 5/5 xanh");
  if (b.length !== 5 || dung !== 5 || dang !== 5) die(`bỏ chờ: ${dung}/5 đỏ ở phép so (dòng ${dongSo}), ${dang}/5 còn dấu đang tải (${b.map((r) => `${r.status}@${r.line ?? "-"}`).join(" ")})`);
  console.log("e8-cham: bỏ chờ, dấu data-history=loading còn trên trang lúc chụp «trước» ở 5/5 lượt");
  console.log("e8-cham: bỏ chờ, 5/5 đỏ ở phép so chữ trước và sau");
} else die("cần lien hay cham", 2);
