#!/usr/bin/env node
// E3 of thuc-don-cot-dong-han: what this row changed in the tests, read from the merge-base with origin/main.
//   node vung.mjs         the spec only gains lines, one of them the wait; no other test file but the guide's step list
//   node vung.mjs --thu   the red direction: each made-up diff below must be refused, by name
// Once the row is on main, the merge-base holds the wait: another row's branch may then change what it likes, and only
// the wait itself is still asked for, once.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SPEC = "tests/e2e-db/ma-can-khong-co-day.spec.ts";
const STEPS = "tests/db/du-lieu-thu-buoc.ts";
const WAIT = `await expect(page.getByRole("menu"), "the header's menu has left the page").toHaveCount(0);`;
/** Every way this repository's tests can wait longer, try again or step aside. */
const LOOSER =
  /timeout|setTimeout|retries|retry|toPass|\.catch\(|test\.(skip|fixme|slow|fail|only)|describe\.(skip|only|configure)|force:/i;
const FREE = [
  /^_acceptance\/thuc-don-cot-dong-han\//,
  /^wiki\//,
  /^docs\//,
  // A re-pin of the two signed records that measure these files writes its evidence, never what they ask for.
  /^_acceptance\/(ma-can-khong-co-day|du-lieu-thu)\/(evidence-report\.md|run-log\.jsonl|usage-report\.md|evidence\/.+)$/,
];

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });

/** The problems of a change: its files, the spec's diff lines and the spec's text. */
function problems({ files, diff, text }) {
  const out = [];
  for (const f of files)
    if (f !== SPEC && f !== STEPS && !FREE.some((r) => r.test(f))) out.push(`outside the row: ${f}`);
  const lines = diff.split("\n").filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
  for (const l of lines.filter((x) => x.startsWith("-"))) out.push(`a line of the test was taken out: ${l}`);
  for (const l of lines.filter((x) => x.startsWith("+"))) {
    const code = l.slice(1).trim();
    if (code === "" || code.startsWith("//") || code === WAIT) continue;
    out.push(LOOSER.test(code) ? `a looser test: ${code}` : `more than the wait was added: ${code}`);
  }
  const waits = text.split(WAIT).length - 1;
  if (waits !== 1) out.push(`the wait stands ${waits} times in the test, expected once`);
  return out;
}

if (process.argv[2] === "--thu") {
  const good = { files: [SPEC, STEPS, "wiki/log/x.md"], diff: `+// why\n+    ${WAIT}`, text: WAIT };
  const repin = "_acceptance/ma-can-khong-co-day/run-log.jsonl";
  if (problems({ ...good, files: [repin] }).length) throw new Error("a re-pin is refused");
  const asked = "_acceptance/ma-can-khong-co-day/evals.yaml";
  const cases = [
    [`outside the row: ${asked}`, { ...good, files: [asked] }],
    ["outside the row: src/x.ts", { ...good, files: [...good.files, "src/x.ts"] }],
    ["outside the row: playwright.db.config.ts", { ...good, files: ["playwright.db.config.ts"] }],
    ["a line of the test was taken out", { ...good, diff: `-    await expect(head).toHaveAttribute("a", "b");` }],
    ...[
      "await page.waitForTimeout(500);",
      "test.setTimeout(600_000);",
      "await expect(x).toBeVisible({ timeout: 60_000 });",
      "await expect(async () => {}).toPass();",
      "await x.click().catch(() => {});",
      "test.slow();",
      "test.skip(true);",
      "await x.click({ force: true });",
    ].map((code) => ["a looser test", { ...good, diff: `+    ${code}` }]),
    ["more than the wait was added", { ...good, diff: "+    await page.reload();" }],
    ["the wait stands 0 times", { ...good, text: "" }],
  ];
  if (problems(good).length) throw new Error(`the right change is refused: ${problems(good)}`);
  for (const [want, change] of cases)
    if (!problems(change).some((p) => p.startsWith(want))) {
      console.error(`E3: a wrong change went through, expected «${want}»`);
      process.exit(1);
    }
  console.log(`E3: ${cases.length} thay đổi sai đều bị gọi tên`);
  process.exit(0);
}

const base = git("merge-base", "HEAD", "origin/main").trim();
const merged = git("show", `${base}:${SPEC}`).includes(WAIT);
const found = problems({
  files: merged ? [] : git("diff", "--name-only", base, "HEAD").split("\n").filter(Boolean),
  diff: merged ? "" : git("diff", "-U0", base, "HEAD", "--", SPEC),
  text: readFileSync(resolve(ROOT, SPEC), "utf8"),
});
if (found.length) {
  console.error(found.map((p) => `E3: ${p}`).join("\n"));
  process.exit(1);
}
console.log(
  merged
    ? `E3: hàng đã vào nhánh chính (${base.slice(0, 9)}), lời chờ còn nguyên`
    : `E3: bài kiểm chỉ thêm một lời chờ, không nới, không bỏ dòng nào (so với ${base.slice(0, 9)})`,
);
