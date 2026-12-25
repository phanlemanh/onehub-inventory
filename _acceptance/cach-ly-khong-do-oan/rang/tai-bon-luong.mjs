// E10 (AC-10): the two isolation test files under the load that made the control case run 309.9 s against its 300 s.
// Worker one runs them; workers two to four run the other files of tests/db, each on a Postgres of its own, from a shared
// list that starts again when it is empty, until worker one is done. Beside them, 200 clones of a template on worker
// one's Postgres, each right after a session on that template closed. No limit is raised here: over it, the measure is red.
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { hostname, loadavg } from "node:os";
import { join } from "node:path";

import pg from "pg";

import { end, onExit, startPg, workDir } from "./chung.mjs";

const ISOLATION = ["cach-ly.db.test.ts", "cach-ly-hai-luot.db.test.ts"];
const TWO_RUNS = "two untagged runs on one lane at the same time both pass";
const CONTROL = "control: an unchanged copy passes";
const LIMIT = { one: 150, two: 240 };
const CLONES = 200;
const GAP = 5; // seconds a load worker may stand still between two files
const others = readdirSync("tests/db").filter((f) => f.endsWith(".db.test.ts") && !ISOLATION.includes(f)).toSorted();

/** The faults of a finished measure, from its log alone: the red directions below change the log and ask again. */
function judge({ first, load, clones, cases }) {
  const out = [];
  for (const [i, files] of load.entries()) {
    const seen = files.toSorted((a, b) => a.from - b.from);
    let upTo = first.from;
    let gap = 0;
    for (const f of seen) {
      gap = Math.max(gap, f.from - upTo);
      upTo = Math.max(upTo, f.to);
    }
    if (Math.max(gap, first.to - upTo) > GAP * 1000) out.push(`tải dừng sớm: luồng ${i + 2}`);
  }
  if (clones.from < first.from || clones.to > first.to) out.push("tải dừng sớm: 200 vòng sao không nằm trọn trong lượt cách ly");
  if (clones.done !== CLONES) out.push(`chỉ sao ${clones.done}/${CLONES} lần`);
  for (const r of clones.refused) out.push(`sao bị từ chối: ${r}`);
  for (const c of cases) if (c.status !== "passed" && c.status !== "pending" && c.status !== "skipped") out.push(`ca đỏ: ${c.title}`);
  for (const title of [CONTROL, TWO_RUNS]) if (!cases.some((c) => c.title.startsWith(title))) out.push(`không thấy ca: ${title}`);
  const longest = Math.max(0, ...cases.filter((c) => c.file === ISOLATION[0]).map((c) => c.seconds));
  if (longest > LIMIT.one) out.push(`ca dài ${Math.round(longest)} giây, trần ${LIMIT.one}`);
  const two = cases.find((c) => c.title.startsWith(TWO_RUNS))?.seconds ?? 0;
  if (two > LIMIT.two) out.push(`ca hai lượt ${Math.round(two)} giây, trần ${LIMIT.two}`);
  return out;
}

const work = workDir("e10");
const running = new Set();
onExit(() => running.forEach((c) => c.kill("SIGTERM")));
/** One vitest run of one file; returns its times and its cases. */
function vitest(file, env, label) {
  const report = join(work, `${label}.json`);
  const from = Date.now();
  return new Promise((resolve) => {
    const child = spawn(
      "npx",
      ["vitest", "run", "-c", "vitest.db.config.ts", `tests/db/${file}`, "--reporter=json", `--outputFile=${report}`],
      { env, stdio: "ignore" },
    );
    running.add(child);
    child.on("close", (code) => {
      running.delete(child);
      let cases;
      try {
        cases = JSON.parse(readFileSync(report, "utf8")).testResults.flatMap((t) =>
          t.assertionResults.map((a) => ({ file, title: a.title, status: a.status, seconds: (a.duration ?? 0) / 1000 })),
        );
      } catch {
        cases = [{ file, title: `${file}: không có báo cáo`, status: "failed", seconds: 0 }];
      }
      resolve({ file, from, to: Date.now(), code, cases });
    });
  });
}

const lanes = [1, 2, 3, 4].map((n) => startPg(`tai${n}x`));
const adminUrl = (env, db) => `postgres://postgres:local-only@127.0.0.1:${env.DB_PORT}/${db}`;
async function sql(env, db, text) {
  const c = new pg.Client({ connectionString: adminUrl(env, db) });
  await c.connect();
  try {
    await c.query(text);
  } finally {
    await c.end();
  }
}

/** Opens and closes a session on the template, clones it at once, drops the clone; 200 times, spread over the run. */
async function cloneRounds(env, isOver) {
  const mau = "sao_mau";
  await sql(env, "postgres", `create database ${mau}`);
  const first = spawn("bash", ["db/scripts/migrate.sh", mau], { env, stdio: "ignore" });
  if ((await new Promise((r) => first.on("close", r))) !== 0) throw new Error("the template to clone could not be made");
  const out = { from: Date.now(), to: 0, done: 0, refused: [], slowest: 0 };
  for (let i = 0; i < CLONES && !isOver(); i++) {
    await sql(env, mau, "select 1");
    const t0 = Date.now();
    try {
      await sql(env, "postgres", `create database sao_${i} template ${mau}`);
      out.slowest = Math.max(out.slowest, Date.now() - t0);
      await sql(env, "postgres", `drop database sao_${i}`);
    } catch (e) {
      out.refused.push(String(e.message));
    }
    out.done++;
    out.to = Date.now();
  }
  // Red direction, while the template is still there: a session that stays open must make the clone fail.
  const held = new pg.Client({ connectionString: adminUrl(env, mau) });
  await held.connect();
  out.heldOpen = await sql(env, "postgres", `create database sao_giu template ${mau}`).then(() => "", (e) => `${e.message} ${e.detail ?? ""}`);
  await held.end();
  return out;
}

let over = false;
let next = 0;
const averages = [];
const sample = setInterval(() => averages.push(loadavg()[0]), 10_000);
const first = { from: 0, to: 0 };
async function worker(env, n) {
  const files = [];
  while (!over) {
    const file = others[next++ % others.length];
    files.push(await vitest(file, env, `l${n}-${files.length}`));
  }
  return files;
}
const loads = lanes.slice(1).map(({ env }, i) => worker(env, i + 2));
// Worker one starts once the others have a file running, so no part of it is measured on a quiet machine.
while (running.size < 3) await new Promise((r) => setTimeout(r, 50));
first.from = Date.now();
const clonesDone = cloneRounds(lanes[0].env, () => over);
const isolation = [];
for (const f of ISOLATION) isolation.push(await vitest(f, lanes[0].env, `l1-${f}`));
first.to = Date.now();
over = true;
const clones = await clonesDone;
const load = await Promise.all(loads);
clearInterval(sample);

const log = { first, load: load.map((l) => l.map(({ file, from, to, code }) => ({ file, from, to, code }))), clones, cases: isolation.flatMap((r) => r.cases) };
writeFileSync(join(process.cwd(), ".acceptance-runs/cach-ly-khong-do-oan/e10-nhat-ky.json"), JSON.stringify(log, null, 1));

const time = (title) => log.cases.find((c) => c.title.startsWith(title))?.seconds?.toFixed(1) ?? "—";
console.log(`máy ${hostname()} · luồng cách ly ${Math.round((first.to - first.from) / 1000)} giây`);
console.log(`ca đối chứng ${time(CONTROL)} giây (trần ${LIMIT.one}) · ca hai lượt cùng lúc ${time(TWO_RUNS)} giây (trần ${LIMIT.two})`);
console.log(`sao mẫu ${clones.done} lần, bị từ chối ${clones.refused.length}, lâu nhất ${clones.slowest} ms`);
console.log(`tải một phút, mỗi 10 giây: ${averages.map((a) => a.toFixed(1)).join(" ")}`);
for (const [i, files] of load.entries()) {
  const red = files.filter((f) => f.code !== 0).map((f) => f.file);
  console.log(`luồng ${i + 2}: ${files.length} tệp${red.length ? `, đỏ (không tính vào phép này): ${red.join(", ")}` : ""}`);
}

const faults = judge(log);
const cutAt = (first.from + first.to) / 2;
const RED = [
  ["tải dừng sớm", { ...log, load: log.load.map((l, i) => (i === 1 ? l.filter((f) => f.to < cutAt) : l)) }],
  [`ca dài 151 giây, trần ${LIMIT.one}`, { ...log, cases: log.cases.map((c) => (c.title.startsWith(CONTROL) ? { ...c, seconds: 151 } : c)) }],
];
for (const [want, changed] of RED) {
  const got = judge(changed).find((f) => f.startsWith(want));
  console.log(`chiều đỏ «${want}»: ${got ?? "—"}`);
  if (!got) faults.push(`chiều đỏ: không nêu «${want}»`);
}
console.log(`chiều đỏ, giữ một phiên trên mẫu: ${clones.heldOpen || "sao được"}`);
if (!clones.heldOpen.includes("is being accessed by other users")) faults.push("chiều đỏ: sao được mẫu đang có phiên");
end("E10", faults);
