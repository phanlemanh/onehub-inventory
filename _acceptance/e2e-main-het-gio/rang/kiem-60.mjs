// E2 (AC-2): the 60 s set, read from the spec's own code, is exactly the walks that took over 20 s on main, and it
// follows the register. Usage: node kiem-60.mjs [--spec <path>] [--so-do <path>]
// Exit 0 when it holds, 1 with pinned lines when it does not, 2 when the spec cannot be loaded or declares no walk.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL("./kiem-60/", import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const SPEC = opt("--spec", "tests/e2e/may-giu-nut.spec.ts");
const SO_DO = opt("--so-do", "_acceptance/e2e-main-het-gio/so-do/luot-job-main.txt");
const VAI_THU = "VaiThu";

// The eight walks main already gave 60 s for covered openers (NUT_BI_CHE), and the three Contacts walks at 414
// (Hỏi-1). The computer-width part is drawn from the register below, as the spec draws it.
const NUT_BI_CHE_MAIN = [
  "contacts|ListAgent|360",
  "contacts|BuyerAgent|360",
  "contacts|TeamLead|360",
  "sent|khach|360",
  "today|khach|360",
  "today|khach|414",
  "not-found|khach|360",
  "not-found|khach|414",
];
const LIEN_HE_414 = ["contacts|ListAgent|414", "contacts|BuyerAgent|414", "contacts|TeamLead|414"];
const ROLE_SCREENS = ["inventory", "contacts"];
const KHO_MAY_TINH = ["1024", "1440"];

function chay(extraRole) {
  const env = { ...process.env };
  if (extraRole) env["KIEM60_VAI_THEM"] = extraRole;
  else delete env["KIEM60_VAI_THEM"];
  try {
    const out = execFileSync(
      process.execPath,
      ["--import", "tsx", "--import", `${HERE}dang-ky.mjs`, `${HERE}chay-spec.mjs`, SPEC],
      { encoding: "utf8", env, stdio: ["ignore", "pipe", "pipe"], timeout: 120_000 },
    );
    return JSON.parse(out);
  } catch (err) {
    console.error(`kiem-60: không nạp được ${SPEC}: ${String(err.stderr || err.message).split("\n")[0]}`);
    process.exit(2);
  }
}

function roles() {
  const out = execFileSync("python3", ["tools/e2e_templates/register.py", "--root", "."], { encoding: "utf8" });
  return JSON.parse(out).roles.map((r) => r.name);
}

const errors = [];
const run = chay(null);
if (run.walks === 0) {
  console.error(`kiem-60: 0 lượt đi trong ${SPEC}`);
  process.exit(2);
}
for (const o of run.other) errors.push(`setTimeout khác 60 s: ${o}`);
const got = new Set(run.sixty);
const want = new Set([
  ...NUT_BI_CHE_MAIN,
  ...ROLE_SCREENS.flatMap((man) => roles().flatMap((vai) => KHO_MAY_TINH.map((kho) => `${man}|${vai}|${kho}`))),
  ...LIEN_HE_414,
]);
for (const k of [...want].filter((k) => !got.has(k)).sort()) errors.push(`thiếu 60 s: ${k}`);
for (const k of [...got].filter((k) => !want.has(k)).sort()) errors.push(`thừa 60 s: ${k}`);

// Against the measurements of the two main runs: every walk over 20 s at its slowest has 60 s.
const max = new Map();
let readings = 0;
for (const line of readFileSync(SO_DO, "utf8").split("\n")) {
  const m = /^\d+ [✓✘] (\S+) ([\d.]+)s$/.exec(line.trim());
  if (!m) continue;
  readings++;
  max.set(m[1], Math.max(max.get(m[1]) ?? 0, Number(m[2])));
}
if (readings !== 160 || max.size !== 80)
  errors.push(`số đo không đủ: ${max.size} lượt, ${readings} số đo (cần 80 và 160)`);
const over = [...max].filter(([, s]) => s > 20).map(([k]) => k);
for (const k of over.filter((k) => !got.has(k)).sort()) errors.push(`quá 20 s mà còn 30 s: ${k}`);

// Against the register: one more role adds exactly its two screens × two computer widths.
const withRole = chay(VAI_THU);
const grew = withRole.sixty.length - run.sixty.length;
const wantGrow = ROLE_SCREENS.length * KHO_MAY_TINH.length;
if (grew !== wantGrow) errors.push(`tập 60 s không đi theo sổ: thêm 1 vai, tăng ${grew} lượt`);

if (errors.length > 0) {
  for (const e of errors) console.error(`kiem-60: ${e}`);
  process.exit(1);
}
console.log(`kiem-60: ${got.size} lượt 60 s, ${run.walks * 4 - got.size} lượt 30 s, khớp`);
for (const k of [...got].sort()) console.log(`kiem-60:   60 s ${k}${max.has(k) ? ` (lớn nhất ${max.get(k)} s)` : ""}`);
console.log(`kiem-60: ${max.size} lượt, ${readings} số đo, ${over.length} lượt quá 20 s, đều 60 s`);
console.log(`kiem-60: sổ thêm 1 vai, tập tăng ${grew} lượt`);
