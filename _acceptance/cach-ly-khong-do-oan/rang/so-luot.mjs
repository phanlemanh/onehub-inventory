// E3 (AC-3): the runner of before, with only its case lookup replaced, and the runner of now print the same lines in the
// same order on the same Postgres, and the new one has no fewer cases, break files and pinned lines.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { before, end, startPg, workDir } from "./chung.mjs";

const RUNNER = "db/scripts/cach-ly.sh";
const now = readFileSync(RUNNER, "utf8");
const old = before(RUNNER);
const faults = [];

/** The function that holds the lookup; replaced as a whole only after the check that nothing else in it changed. */
const LOOKUP = /^chay_bo_kiem\(\) \{[\s\S]*?^\}$/m;
const OLD_BLOCK = `    if ! printf '%s\\n' "\${CA_SQL[@]}" | grep -qxF "$ca"; then
      echo "HỎNG $ca: ca không có trong danh sách"
      rc=1
    fi
`;
const NEW_BLOCK = `    case "$khai" in
      *$'\\n'"$ca"$'\\n'*) ;;
      *)
        echo "HỎNG $ca: ca không có trong danh sách"
        rc=1
        ;;
    esac
`;
const oldFn = LOOKUP.exec(old)[0];
const newFn = LOOKUP.exec(now)[0];
const bare = (fn, block) => {
  if (fn.split(block).length !== 2) throw new Error("the lookup block is not there exactly once");
  return fn
    .replace(block, "")
    .replace(/^ *#.*\n/gm, "")
    .replace(/^ *khai=.*\n/m, "")
    .replace("local db=\"$1\" lines rc=0 ca n khai\n", "local db=\"$1\" lines rc=0 ca n\n");
};
if (bare(oldFn, OLD_BLOCK) !== bare(newFn, NEW_BLOCK)) end("E3", ["phần thay nhiều hơn khối tra tên ca"]);
const base = old.replace(LOOKUP, () => newFn);
console.log(`thay trong bộ chạy gốc:\n${OLD_BLOCK}bằng:\n${NEW_BLOCK}`);

/** Cases, break files and pinned lines, read by running the runner's own functions. */
function shape(text) {
  const pick = (re) => re.exec(text)?.[0] ?? "";
  const defs = [
    pick(/^CA_SQL=\([\s\S]*?^\)$/m), pick(/^CA_LENH=\([\s\S]*?^\)$/m), pick(/^CA_DANG_NHAP=\([\s\S]*?^\)$/m),
    pick(/^VAI_DANG_NHAP_PHA=.*$/m), pick(/^vai_dang_nhap_ghim\(\) \{[\s\S]*?^\}$/m),
    pick(/^pha_thu_tep\(\) \{[\s\S]*?^\}$/m), pick(/^pha_thu_ghim\(\) \{[\s\S]*?^\}$/m),
  ].join("\n");
  const out = execFileSync("bash", ["-c", `eval "$DEFS"
    for c in "\${CA_SQL[@]}" "\${CA_LENH[@]}" "\${CA_DANG_NHAP[@]}"; do echo "ca $c"; done
    for c in "\${CA_LENH[@]}"; do for t in $(pha_thu_tep "\${c#pha-thu-}"); do echo "tep $t"; pha_thu_ghim "$t" | sed "s/^/ghim $t: /"; done; done
    for t in "\${VAI_DANG_NHAP_PHA[@]}"; do echo "tep $t"; vai_dang_nhap_ghim "$t" | sed "s/^/ghim $t: /"; done`],
    { env: { ...process.env, DEFS: defs }, encoding: "utf8" });
  const of = (kind) => out.split("\n").filter((l) => l.startsWith(`${kind} `)).map((l) => l.slice(kind.length + 1));
  return { "ca": of("ca"), "tệp phá": of("tep"), "dòng ghim": of("ghim") };
}
function lost(a, b) {
  const out = [];
  for (const kind of Object.keys(a)) {
    for (const x of a[kind]) if (!b[kind].includes(x)) out.push(`mất ${kind}: ${x}`);
    if (b[kind].length < a[kind].length) out.push(`ít ${kind} hơn: ${b[kind].length} < ${a[kind].length}`);
  }
  return out;
}

const work = workDir("e3");
const { env } = startPg("ba");
/** One whole run; its stdout and stderr in the order they came. */
function run(label, text, tag) {
  const dir = join(work, label, "scripts");
  cpSync("db/scripts", dir, { recursive: true });
  writeFileSync(join(dir, "cach-ly.sh"), text);
  const t0 = Date.now();
  return new Promise((resolve) => {
    const child = spawn("bash", ["-c", 'exec bash "$0" 2>&1', join(dir, "cach-ly.sh")], {
      env: { ...env, CACH_LY_NHAN: tag, TESTS_DIR: `${process.cwd()}/db/tests`, MIGRATIONS_DIR: `${process.cwd()}/db/migrations` },
      stdio: ["ignore", "pipe", "inherit"],
    });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("close", (code) => {
      const lines = out.trimEnd().split("\n");
      const seconds = Math.round((Date.now() - t0) / 1000);
      console.log(`${label}: mã ${code}, ${lines.length} dòng, ${seconds} giây — ${lines.at(-1)}`);
      resolve({ code, lines });
    });
  });
}
/** The first lines the two outputs do not share, by position in a line diff. */
function diff(a, b) {
  const [fa, fb] = [join(work, "a.txt"), join(work, "b.txt")];
  writeFileSync(fa, `${a.join("\n")}\n`);
  writeFileSync(fb, `${b.join("\n")}\n`);
  try {
    execFileSync("diff", [fa, fb], { encoding: "utf8" });
    return [];
  } catch (e) {
    return e.stdout.split("\n").filter((l) => /^[<>]/.test(l)).map((l) => (l[0] === "<" ? `mất dòng: ${l.slice(2)}` : `thêm dòng: ${l.slice(2)}`));
  }
}

const GONE = "dang-xem-vat-chat";
const fewer = now.replace(` ${GONE} ;;`, " ;;");
if (fewer === now) end("E3", ["bản phá không đổi bộ chạy"]);
// The run of before is long; the copy with one break file less runs beside it, under a tag of its own.
const [goc, bot] = await Promise.all([run("bộ chạy gốc", base, "dosanh"), run(`bộ chạy mới bớt ${GONE}`, fewer, "dobot")]);
const moi = await run("bộ chạy mới", now, "dosanh");

const [sGoc, sMoi, sBot] = [base, now, fewer].map(shape);
for (const [ten, s] of [["gốc", sGoc], ["mới", sMoi]])
  console.log(`${ten}: ${Object.entries(s).map(([k, v]) => `${v.length} ${k}`).join(", ")}`);
if (goc.code !== 0) faults.push(`bộ chạy gốc thoát ${goc.code}`);
if (moi.code !== 0) faults.push(`bộ chạy mới thoát ${moi.code}`);
if (moi.lines.length < 1000) faults.push(`đầu ra chỉ ${moi.lines.length} dòng: phép so rỗng`);
if (Object.values(sGoc).some((v) => v.length === 0)) faults.push("không đọc được danh sách của bộ chạy gốc");
faults.push(...diff(goc.lines, moi.lines).slice(0, 40), ...lost(sGoc, sMoi));

const red = [...diff(goc.lines, bot.lines), ...lost(sGoc, sBot)];
console.log(`chiều đỏ, bớt ${GONE}: ${red.length} lỗi, trong đó «${red.find((f) => f.startsWith("mất tệp phá")) ?? "—"}»`);
if (!red.some((f) => f.startsWith("mất dòng: ") && f.includes(GONE))) faults.push("chiều đỏ: phép so không nêu dòng của tệp bị bớt");
if (!red.includes(`mất tệp phá: ${GONE}`)) faults.push("chiều đỏ: phép đếm không nêu tệp bị bớt");
end("E3", faults);
