// E4's report: from Playwright's JSON report, the walks of the no-session lane that passed at each width, held against
// the screen × role matrix at each width, and a table of every walk's time against its budget. The times are printed,
// never a pass condition. The matrix is the lane's walks as Playwright itself lists them from the spec (the spec draws
// them from the register, as E2 counts them); `--ky-vong <file>` gives it instead, as {"walks": ["man|vai|kho", ...]}.
// Usage: node bao-e4.mjs <report.json> [--ky-vong <walks.json>]
// Exit 1 when no case ran, a walk is red, a width is missing, or a walk of the matrix is missing at a width (or one
// outside it ran); 2 when the matrix cannot be listed or is empty.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const LANE = "may giu nut: lan khong phien";
const SPEC = "tests/e2e/may-giu-nut.spec.ts";
const WIDTHS = ["360", "414", "1024", "1440"];
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

/** The lane's walks in a Playwright JSON report (a run, or a `--list`): one row per walk and width. */
function rowsOf(report) {
  const rows = [];
  const walk = (suite, path) => {
    const here = suite.title ? [...path, suite.title] : path;
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? [])
        if (here.includes(LANE) && / × /.test(spec.title)) {
          const r = t.results?.at(-1) ?? {};
          const [man, vai] = spec.title.split(" × ");
          const kho = t.projectName;
          rows.push({ man, vai, kho, key: `${man}|${vai}|${kho}`, ok: r.status === "passed", ms: r.duration ?? 0, han: t.timeout });
        }
    for (const s of suite.suites ?? []) walk(s, here);
  };
  for (const s of report.suites ?? []) walk(s, []);
  return rows;
}

/** The matrix: every screen × role walk of the lane at each of the four widths. */
function matrix() {
  const file = opt("--ky-vong");
  if (file) return JSON.parse(readFileSync(file, "utf8")).walks ?? [];
  const r = spawnSync(
    "npx",
    ["playwright", "test", SPEC, ...WIDTHS.map((w) => `--project=${w}`), "--list", "--reporter=json"],
    { encoding: "utf8", maxBuffer: 1 << 28, env: { ...process.env, E2E_RUN: process.env.E2E_RUN ?? "bao-e4-list" } },
  );
  if (r.status !== 0) {
    console.error(`chay.sh: không liệt kê được sổ màn × vai từ ${SPEC} (thoát ${r.status}): ${String(r.stderr).split("\n")[0]}`);
    process.exit(2);
  }
  return rowsOf(JSON.parse(r.stdout)).map((row) => row.key);
}

const expected = new Set(matrix());
if (expected.size === 0) {
  console.error("chay.sh: sổ màn × vai rỗng — không có gì để đối");
  process.exit(2);
}
const rows = rowsOf(JSON.parse(readFileSync(args[0], "utf8")));
if (rows.length === 0) {
  console.error("chay.sh: 0 ca chay");
  process.exit(1);
}

const problems = [];
const ran = new Set(rows.map((r) => r.key));
for (const kho of WIDTHS) {
  const at = rows.filter((r) => r.kho === kho);
  const due = [...expected].filter((k) => k.endsWith(`|${kho}`));
  console.log(`chay.sh: ${at.filter((r) => r.ok).length} lượt đi xanh ở ${kho} (của ${at.length}, sổ có ${due.length})`);
  if (at.length === 0) problems.push(`chay.sh: thiếu khổ ${kho}: 0 lượt đi của ${due.length}`);
  else for (const k of due) if (!ran.has(k)) problems.push(`chay.sh: thiếu lượt đi ${k}`);
}
for (const k of ran) if (!expected.has(k)) problems.push(`chay.sh: lượt đi ngoài sổ ${k}`);

for (const r of [...rows].sort((a, b) => b.ms - a.ms))
  console.log(`${r.man}|${r.vai}|${r.kho}  ${(r.ms / 1000).toFixed(1)} s  / ${(r.han / 1000).toFixed(0)} s${r.ok ? "" : "  ĐỎ"}`);
for (const p of problems) console.error(p);
process.exit(problems.length === 0 && rows.every((r) => r.ok) ? 0 : 1);
