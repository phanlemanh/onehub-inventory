// AC-1, AC-2, AC-3 of the record tieu-diem-ve-nut-trang-thai, the red direction. In a throwaway worktree of HEAD it runs
// the cases as they are (all green), then once per break, with the code broken the way the break names: every case the
// break aims at must turn red with its pinned sentence, every other case must stay green. Nothing is written outside
// .acceptance-runs/; the worktree is removed at the end. Exit 0 only when HEAD is green and every break matches.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SLUG = "tieu-diem-ve-nut-trang-thai";
const GRID = "src/modules/listings/ui/inventory-grid.tsx";
const UNIT = "tests/status-menu-focus.test.tsx";
const FOCUS = "tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts";
const FIRST_COLUMN = "tests/e2e/loc-dau-cot-an-dong.spec.ts";

const OWN = /^unit: AC-9: the new grid's status button holds/;
const COLUMN = /^unit: AC-9: a place picked in the second column/;
const PLACE = /^e2e: a place picked in the second column/;
const BROWSER = /^e2e: the status button of the new grid holds the keyboard/;
const CONTROL = /^e2e: red case: hiding with display none/;

// Each edit is one exact text, found exactly once, so a break that no longer fits the code stops the measure.
const PAIRS = [
  {
    name: "tiêu điểm theo khung hình, như mã cũ",
    edits: [
      [GRID, "    statusPicked.current = false;\n    focusStatusMenu();\n", "    statusPicked.current = false;\n"],
      [
        GRID,
        "                    geo.pickStatus(picked);\n",
        "                    geo.pickStatus(picked);\n                    requestAnimationFrame(() => focusStatusMenu());\n",
      ],
    ],
    red: [
      [OWN, "focus left the status button"],
      [BROWSER, "focus left the status button"],
    ],
  },
  {
    name: "nút lấy bàn phím ở mọi lần lưới dựng lại",
    edits: [[GRID, "    if (!statusPicked.current) return;\n", ""]],
    red: [
      [COLUMN, "the status button took the keyboard from the column"],
      [PLACE, "the status button took the keyboard from the column"],
    ],
  },
  {
    name: "ca đối chứng không còn ẩn dòng bằng display none",
    edits: [[FIRST_COLUMN, '(tr as HTMLElement).style.display = "none";', '(tr as HTMLElement).style.visibility = "hidden";']],
    red: [[CONTROL, "the old break hid no row"]],
  },
];

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim();
function run(cwd, args, env = {}) {
  const r = spawnSync("npx", args, { cwd, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 1 << 28 });
  return { code: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

/** Every case of one run: name → { red, text }. */
function cases(cwd, out) {
  mkdirSync(out, { recursive: true });
  const found = new Map();
  const unitJson = join(out, "unit.json");
  const unit = run(cwd, ["vitest", "run", UNIT, "--coverage.enabled=false", "--reporter=json", `--outputFile=${unitJson}`]);
  const e2eJson = join(out, "e2e.json");
  const e2e = run(
    cwd,
    ["playwright", "test", FOCUS, FIRST_COLUMN, "--project=1440", "--retries=0", "--workers=1", "--reporter=json"].concat(
      "-g",
      "holds the keyboard|does not take the focus|keeps the keyboard|red case: hiding",
    ),
    { PLAYWRIGHT_JSON_OUTPUT_NAME: e2eJson },
  );
  writeFileSync(join(out, "run.log"), `${unit.out}\n${e2e.out}`);
  for (const f of [unitJson, e2eJson]) if (!existsSync(f)) throw new Error(`no report ${f}; see ${join(out, "run.log")}`);
  for (const file of JSON.parse(readFileSync(unitJson, "utf8")).testResults ?? [])
    for (const t of file.assertionResults ?? [])
      found.set(`unit: ${t.title}`, { red: t.status !== "passed", text: (t.failureMessages ?? []).join("\n") });
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1) ?? {};
        found.set(`e2e: ${spec.title}`, {
          red: last.status !== "passed",
          text: (last.errors ?? []).map((e) => e.message ?? "").join("\n"),
        });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of JSON.parse(readFileSync(e2eJson, "utf8")).suites ?? []) walk(s);
  return found;
}

function edit(cwd, [file, from, to]) {
  const path = join(cwd, file);
  const text = readFileSync(path, "utf8");
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`${file}: «${from.trim()}» occurs ${n} times, not once`);
  writeFileSync(path, text.replace(from, () => to));
}

const home = join(ROOT, ".acceptance-runs", SLUG, `hai-chieu-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
mkdirSync(home, { recursive: true });
git("worktree", "add", "--detach", tree, "HEAD");
let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "đạt " : "SAI "} ${line}`);
};
try {
  // Turbopack does not follow a linked node_modules: a copy-on-write clone (APFS) costs no disk.
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  const held = cases(tree, join(home, "head"));
  const reds = [...held].filter(([, c]) => c.red);
  say(held.size === 6 && reds.length === 0, `HEAD: ${held.size} ca (cần 6), ${reds.length} đỏ`);
  for (const [name, c] of reds) console.log(`     đỏ ${name} — ${c.text.split("\n")[0]}`);
  if (ok)
    for (const [i, pair] of PAIRS.entries()) {
      for (const e of pair.edits) edit(tree, e);
      const got = cases(tree, join(home, `cap-${i + 1}`));
      execFileSync("git", ["checkout", "HEAD", "--", "."], { cwd: tree });
      console.log(`cặp ${i + 1} · ${pair.name}`);
      for (const name of held.keys()) {
        const c = got.get(name);
        const aim = pair.red.find(([r]) => r.test(name));
        if (!c) say(false, `${name}: không chạy tới`);
        else if (!aim) say(!c.red, `${name}: ${c.red ? "đỏ, phải xanh" : "xanh"}`);
        else say(c.red && c.text.includes(aim[1]), `${name}: ${c.red ? "đỏ" : "xanh, phải đỏ"} — ${c.text.split("\n")[0]}`);
      }
      for (const [r] of pair.red) if (![...held.keys()].some((k) => r.test(k))) say(false, `không ca nào khớp ${r}`);
    }
} finally {
  git("worktree", "remove", "--force", tree);
}
console.log(ok ? "hai-chieu: HEAD xanh, ba cách phá đỏ đúng chỗ và đúng lời" : "hai-chieu: KHÔNG đạt");
process.exit(ok ? 0 : 1);
