// The red direction of the record khoi-phuc-thu-khong-do-oan. In a throwaway worktree of HEAD each group runs as it is, all green, and
// says how many tests ran. Then once per break of the commands: the tests it aims at must fail with their pinned message, and the
// others that run beside them may not.
//   node _acceptance/khoi-phuc-thu-khong-do-oan/rang/pha-bai.mjs <E1|E2|E3>   E1 starts a Postgres of its own
//   node _acceptance/khoi-phuc-thu-khong-do-oan/rang/pha-bai.mjs soat         only checks that every break finds its place
//   … <E1|E2|E3> --thu   a trial on the files as they stand, committed or not: always exit 3, so it never passes for a graded run
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "khoi-phuc-thu-khong-do-oan";
const DRILL = "db/scripts/khoi-phuc-thu.sh";
const HIDE = "db/scripts/dia-chi-kin.sh";
const BOOK = "docs/van-hanh/khoi-phuc.md";

const swap = (...pairs) => (text) => {
  for (let i = 0; i < pairs.length; i += 2) {
    const n = text.split(pairs[i]).length - 1;
    if (n !== 1) throw new Error(`«${pairs[i].trim().slice(0, 60)}» occurs ${n} times, not once`);
    text = text.replace(pairs[i], () => pairs[i + 1]);
  }
  return text;
};
const RUNBOOK = "a sound backup of the schemas of the runbook";
const WHOLE = "a sound backup of the whole database";
const ASKS = "the server does ask";
/** `only`: the tests a break runs, those it aims at and one that has to stay green. `reds`: each one's name and what it must say. */
const GROUPS = {
  E1: {
    files: ["tests/db/khoi-phuc-thu-khong-do-oan.db.test.ts"],
    config: ["--config", "vitest.db.config.ts"],
    tests: 8,
    breaks: [
      { name: "không bỏ lược đồ public trống", file: DRILL, edit: swap('if ! ra=$(quan_tri "drop schema public" "$NHAP_CHU"); then', "if false; then"), only: `${RUNBOOK}|${WHOLE}`, reds: [[RUNBOOK, 'schema "public" already exists']] },
      { name: "bỏ lược đồ public cả khi tệp không mang nó", file: DRILL, edit: swap("if [[ $'\\n'\"$dau_tep\" =~ $'\\n'[0-9]+\\;\\ [0-9]+\\ [0-9]+\\ SCHEMA\\ -\\ public\\  ]]; then", "if true; then"), only: `${RUNBOOK}|${WHOLE}`, reds: [[WHOLE, 'schema "public" does not exist']] },
      { name: "bỏ lược đồ public kèm mọi thứ trong đó", file: DRILL, edit: swap('"drop schema public"', '"drop schema public cascade"'), only: `${ASKS}|is not dropped`, reds: [["is not dropped", "what stood in `public` was dropped"]] },
      { name: "không cho mượn quyền tạo", file: DRILL, edit: swap("if ! ra=$(quyen_tao cho); then", "if false; then"), only: `${ASKS}|${RUNBOOK}|${WHOLE}`, reds: [[RUNBOOK, "permission denied for schema"], [WHOLE, "permission denied for schema"]] },
      { name: "không thu lại quyền đã cho mượn", file: DRILL, edit: swap("if ! ra=$(quyen_tao thu); then", "if false; then"), only: `${ASKS}|is taken back`, reds: [["is taken back", "rights differ from the source's"]] },
      { name: "thiếu bảng mà không nói", file: DRILL, edit: swap('  !($1 in kp) { print "thieu bang: " $1; next }\n', "  !($1 in kp) { next }\n"), only: `${ASKS}|are red, each by name`, reds: [["are red, each by name", "a backup that lost a table is green"]] },
      { name: "đưa trọn địa chỉ lên dòng lệnh", file: HIDE, edit: swap('exec "${lenh[@]}" -d "$KIN_DIA_CHI"', 'exec "${lenh[@]}" -d "$dia_chi"', 'kin_exec() {\n', 'kin_exec() {\n  local dia_chi="$1"\n'), only: `${ASKS}|is in no line of it`, reds: [["is in no line of it", "the password is in the process list"]] },
    ],
  },
  E2: {
    files: ["tests/dia-chi-kin.test.ts"],
    config: [],
    tests: 41,
    breaks: [
      { name: "container không được đưa tên biến", file: HIDE, edit: swap('[ -n "$KIN_MAT_KHAU" ] && lenh+=(-e PGPASSWORD)', ":"), only: "the three commands", reds: [["docker exec is told", "PGPASSWORD"], ["docker run is told", "PGPASSWORD"]] },
      { name: "không xét địa chỉ trước khi gọi công cụ", file: HIDE, edit: swap('  kin_tach "${!2}" && return 0\n', "  return 0\n"), only: "the three commands", reds: [["sao-luu.sh stops before", "an address nobody can split reached a tool"], ...["khoi-phuc-thu.sh", "cach-ly-dich.sh"].map((s) => [`${s} stops before`, "the command did not stop at the address"])] },
      { name: "mật khẩu không được giải mã", file: HIDE, edit: swap("${ma//%/\\\\x}", "$ma"), only: "the three commands", reds: ["a tool on this machine", "docker exec is told", "docker run is told"].map((s) => [s, "gia%401%2Fx%25"]) },
      { name: "sổ vận hành không nói khi mật khẩu không tách được", file: BOOK, edit: swap("- `mật khẩu trong <tên biến> không tách ra được`", "- `…`"), only: "the runbook says|a tool on this machine", reds: [["the runbook says", "nobody told the operator"]] },
    ],
  },
  E3: {
    files: ["tests/van-hanh.test.ts"],
    config: [],
    tests: 34,
    breaks: [
      { name: "sổ vận hành thiếu một dòng dừng", file: BOOK, edit: swap("`khoi-phuc: không chuẩn bị được quyền trên cơ sở nháp`", "`khoi-phuc: …`"), only: "stop line", reds: [["every stop line of khoi-phuc-thu.sh is in", "expected [ Array(1) ] to deeply equal []"], ["a copy whose script gains a new stop line", "expected [ …(2) ] to deeply equal [ Array(1) ]"]] },
    ],
  },
};

const read = (dir, file) => readFileSync(join(dir, file), "utf8");
for (const { breaks } of Object.values(GROUPS))
  for (const b of breaks) if (b.edit(read(ROOT, b.file)) === read(ROOT, b.file)) throw new Error(`${b.name}: changes nothing in ${b.file}`);
const which = process.argv[2];
if (which === "soat") {
  console.log(`soat: ${Object.values(GROUPS).flatMap((g) => g.breaks).length} phép phá đều tìm thấy chỗ`);
  process.exit(0);
}
const trial = process.argv[3] === "--thu";
const group = GROUPS[which];
if (!group) throw new Error(`unknown group: ${which}`);

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
const home = join(ROOT, ".acceptance-runs", SLUG, `${which}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
/** The tests that ran, and what each that failed threw: its message, never the code around it. */
function run(log, only = []) {
  const json = join(home, `${log}.json`);
  const args = ["vitest", "run", ...group.config, "--coverage.enabled=false", ...group.files, ...only, "--reporter=json", `--outputFile=${json}`];
  const r = spawnSync("npx", args, { cwd: tree, env: process.env, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  return JSON.parse(readFileSync(json, "utf8"))
    .testResults.flatMap((f) => f.assertionResults)
    .filter((t) => t.status === "passed" || t.status === "failed")
    .map((t) => ({ name: t.fullName, red: t.status === "failed", thrown: (t.failureMessages ?? []).map((m) => m.split(/\n\s+at /)[0]).join("\n") }));
}

let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
mkdirSync(home, { recursive: true });
git("worktree", "add", "--quiet", "--detach", tree, "HEAD");
let tried = 0;
try {
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  if (trial)
    for (const f of git("ls-files", "-mo", "--exclude-standard").split("\n").filter(Boolean)) cpSync(join(ROOT, f), join(tree, f), { recursive: true });
  // A fresh worktree has not drawn this one yet, and tests read it.
  execFileSync("make", ["design-role-table"], { cwd: tree, stdio: "ignore" });
  const held = run("nguyen-ban");
  for (const t of held) if (t.red) say(false, `${t.name}: đỏ khi chưa phá — ${t.thrown.split("\n")[0].slice(0, 170)}`);
  say(held.length === group.tests, `chưa phá: ${held.length} ca (cần ${group.tests}), ${held.filter((t) => t.red).length} đỏ`);
  for (const [i, b] of (ok ? group.breaks : []).entries()) {
    const was = read(tree, b.file);
    writeFileSync(join(tree, b.file), b.edit(was));
    tried += 1;
    let got;
    try {
      got = run(`phep-${i + 1}`, ["-t", b.only]);
    } finally {
      writeFileSync(join(tree, b.file), was);
    }
    for (const [name, says] of b.reds) {
      const aimed = got.filter((t) => t.name.includes(name));
      say(aimed.length === 1 && aimed[0].red && aimed[0].thrown.includes(says), `phép ${i + 1} · ${b.name} · ${name}: ${aimed[0]?.red ? "đỏ" : "không đỏ, phải đỏ"} «${says}»`);
    }
    for (const t of got) if (t.red && !b.reds.some(([name]) => t.name.includes(name))) say(false, `phép ${i + 1}: ${t.name}: đỏ, phải xanh`);
  }
} finally {
  git("worktree", "remove", "--force", tree);
}
say(tried === group.breaks.length, `${tried} phép phá đã chạy`);
console.log(ok ? `${which}: bản nguyên xanh, ${tried} phép phá đỏ đúng chỗ, đúng lời` : `${which}: KHÔNG đạt`);
if (trial) console.log("lượt thử trên bản chưa commit: không tính là lượt chấm");
process.exit(trial ? 3 : ok ? 0 : 1);
