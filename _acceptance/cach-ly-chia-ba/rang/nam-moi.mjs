// AC-5, E5: the buyer states read the same before and after New Year. No Postgres; one size, a sentence does not turn with it.
//   node _acceptance/cach-ly-chia-ba/rang/nam-moi.mjs   on a copy of HEAD: the three cases green, then three faults, each red where it has to be
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const STATES = "tests/e2e/khach-trang-thai.ts";
const COPY = "src/modules/messaging/ui/person/copy.ts";
const TABLE = "every state says its words, stands still and keeps the box whole";
const OLD_YEAR = "the day of an invitation, read at 2026-12-31T23:59";
const NEW_YEAR = "the day of an invitation, read at 2027-01-01T00:01";
const CASES = [TABLE, OLD_YEAR, NEW_YEAR];
const SHORT = "(invited): Đã mời kết bạn 24/12 · [Tên] K";
const LONG = "(invited): Đã mời kết bạn 24/12/2026 · [Tên] K";

const swap = (from, to) => (text) => {
  if (text.split(from).length !== 2) throw new Error(`«${from.slice(0, 60)}» is not there exactly once`);
  return text.replace(from, () => to);
};
const RULE = "return day.slice(-4) === formatDate(now).slice(-4) ? day.slice(0, -5) : day;";
/** `red`: the cases that have to fail, each with a piece of what it throws. The others stay green. */
const FAULTS = [
  { name: "the scene waits for the words of 2026, as it did", file: STATES, edit: swap('vietnamYear.format(now) === "2026" ? "24/12" : "24/12/2026"', '((_: Date) => "24/12")(now)'), red: { [TABLE]: SHORT, [NEW_YEAR]: "what the states above wait for" } },
  { name: "the screen never says the year", file: COPY, edit: swap(RULE, "return day.slice(0, -5);"), red: { [TABLE]: LONG, [NEW_YEAR]: LONG } },
  { name: "the screen always says the year", file: COPY, edit: swap(RULE, "return day;"), red: { [OLD_YEAR]: SHORT } },
];
for (const f of FAULTS) f.edit(readFileSync(join(ROOT, f.file), "utf8"));

const home = join(ROOT, ".acceptance-runs/cach-ly-chia-ba", `E5-${new Date().toISOString().replace(/[:.]/g, "-")}`);
const tree = join(home, "cay");
mkdirSync(home, { recursive: true });
let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "ok  " : "HONG"} ${line}`);
};
const git = (...a) => execFileSync("git", a, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });

/** Runs the three cases in the copy; the name of each, whether it failed and what it threw. */
function run(log) {
  const json = join(home, `${log}.json`);
  const args = ["playwright", "test", "tests/e2e/khach.spec.ts", "--project=1440", "--workers=1", "--retries=0", "--reporter=json", "-g", "every state says its words|the day of an invitation"];
  const r = spawnSync("npx", args, { cwd: tree, env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: json }, encoding: "utf8", maxBuffer: 1 << 28 });
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  const found = [];
  const walk = (suite) => {
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? []) {
        const last = t.results?.at(-1);
        found.push({ name: spec.title, status: last?.status ?? "none", thrown: (last?.errors ?? []).map((e) => (e.message ?? "").split(/\n\s+at |\n\s+\d+ \|/)[0]).join("\n") });
      }
    for (const s of suite.suites ?? []) walk(s);
  };
  for (const s of JSON.parse(readFileSync(json, "utf8")).suites ?? []) walk(s);
  return found;
}
/** Each of the three cases ran once and ended as it had to. */
function judge(got, red) {
  for (const name of CASES) {
    const mine = got.filter((c) => c.name === name);
    const want = red[name];
    const [c] = mine;
    const good = mine.length === 1 && (want ? c.status === "failed" && c.thrown.includes(want) : c.status === "passed");
    say(good, `  «${name}» ${c?.status ?? "did not run"}, wanted ${want ? `failed with «${want}»` : "passed"}${c?.thrown ? `; threw «${c.thrown.split("\n")[0].slice(0, 150)}»` : ""}`);
  }
  if (got.length !== CASES.length) say(false, `  ${got.length} cases ran, not ${CASES.length}`);
}

let tried = 0;
try {
  git("worktree", "add", "--quiet", "--detach", tree, "HEAD");
  execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
  console.log("nothing broken");
  judge(run("nguyen-ban"), {});
  for (const [i, f] of (ok ? FAULTS : []).entries()) {
    const at = join(tree, f.file);
    const was = readFileSync(at, "utf8");
    writeFileSync(at, f.edit(was));
    tried += 1;
    console.log(`fault ${i + 1}: ${f.name}`);
    try {
      judge(run(`loi-${i + 1}`), f.red);
    } finally {
      writeFileSync(at, was);
    }
  }
} finally {
  if (existsSync(tree)) git("worktree", "remove", "--force", tree);
}
say(tried === FAULTS.length, `${tried} of ${FAULTS.length} faults tried`);
console.log(ok ? `E5: ${CASES.length} cases green on both sides of New Year; ${tried} of ${FAULTS.length} faults red with their own words` : "E5: KHONG dat");
process.exit(ok ? 0 : 1);
