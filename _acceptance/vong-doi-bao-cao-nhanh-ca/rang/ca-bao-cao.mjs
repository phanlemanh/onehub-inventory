// E5 (AC-5): the lifecycle test file is green, and its slowest case — «the report lists each cell with its roles and
// never fails», three tool runs and a copy of the tree — takes at most half the 20-second cap on the grading machine.
// Runs the file once with vitest's JSON reporter into a temporary folder and reads that case's duration.
// Usage: node ca-bao-cao.mjs
// Exit 0 green and in time; 1 otherwise, with «ca-bao-cao: …» naming the case or the count.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root } from "./ban-cu.mjs";

const FILE = "tests/vong-doi-thao-tac.test.ts";
const CASE = "the report lists each cell with its roles and never fails";
const TRAN_MS = 10_000;

const dir = mkdtempSync(join(tmpdir(), "vong-doi-ca-"));
let exit = 0;
try {
  const out = join(dir, "kq.json");
  const r = spawnSync(
    "npx",
    ["vitest", "run", FILE, "--coverage.enabled=false", "--reporter=json", `--outputFile=${out}`],
    { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, env: { ...process.env, NO_COLOR: "1" } },
  );
  const doc = JSON.parse(readFileSync(out, "utf8"));
  const all = doc.testResults.flatMap((t) => t.assertionResults);
  const failed = all.filter((a) => a.status !== "passed" && a.status !== "skipped");
  console.log(`ca-bao-cao: ${all.length} ca, ${failed.length} đỏ, vitest thoát ${r.status}`);
  for (const a of failed) console.log(`ca-bao-cao: đỏ «${a.fullName}»`);
  if (r.status !== 0 || failed.length) exit = 1;
  const hit = all.filter((a) => a.title === CASE);
  if (hit.length !== 1) {
    console.log(`ca-bao-cao: không thấy đúng một ca «${CASE}» (thấy ${hit.length})`);
    exit = 1;
  } else {
    const ms = Math.round(hit[0].duration);
    const ok = ms <= TRAN_MS;
    console.log(`ca-bao-cao: «${CASE}» ${ms} ms (trần ${TRAN_MS} ms, nửa trần 20 giây)${ok ? "" : " — chậm"}`);
    if (!ok) exit = 1;
  }
  const slow = [...all].sort((a, b) => b.duration - a.duration).slice(0, 3);
  console.log(`ca-bao-cao: ba ca chậm nhất: ${slow.map((a) => `${a.title} ${Math.round(a.duration)} ms`).join("; ")}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.exit(exit);
