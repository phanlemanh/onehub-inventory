// AC-2 and AC-3, E2 and E3: the isolation test file on a real Postgres (DB_LANE, DB_PORT).
//   node _acceptance/cach-ly-chia-ba/rang/ca.mjs E2   the whole file: exactly the cases of ca.txt, all passed; prints the time of each
//   node _acceptance/cach-ly-chia-ba/rang/ca.mjs E3   each of the three cases on a copy of the tree with one fault: red, with its pinned words
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const FILE = "tests/db/cach-ly-ban-mau.db.test.ts";
const RUNNER = "db/scripts/cach-ly.sh";
const GROUP = "a break file that leaves a role changed";
const LIMIT_S = 480;
const which = process.argv[2];
const home = join(ROOT, ".acceptance-runs/cach-ly-chia-ba", `${which}-${new Date().toISOString().replace(/[:.]/g, "-")}`);
mkdirSync(home, { recursive: true });

/** How the last run ended: a hook that fails leaves every case green and only this is not 0. */
let exit = null;
/** Runs the file in `tree`; every case that was not left out by `only`, with its seconds and what it threw. */
function run(tree, log, only) {
  const json = join(home, `${log}.json`);
  const args = ["vitest", "run", "-c", "vitest.db.config.ts", FILE, "--reporter=json", `--outputFile=${json}`, ...(only ? ["-t", only] : [])];
  const r = spawnSync("npx", args, { cwd: tree, encoding: "utf8", maxBuffer: 1 << 28 });
  exit = r.status;
  writeFileSync(join(home, `${log}.log`), `${r.stdout ?? ""}${r.stderr ?? ""}`);
  if (!existsSync(json)) throw new Error(`no report: ${join(home, `${log}.log`)}`);
  return JSON.parse(readFileSync(json, "utf8"))
    .testResults.flatMap((f) => f.assertionResults)
    .filter((t) => !only || t.status === "passed" || t.status === "failed")
    .map((t) => ({ name: t.fullName, status: t.status, s: Math.round((t.duration ?? 0) / 1000), thrown: (t.failureMessages ?? []).map((m) => m.split(/\n\s+at /)[0]).join("\n") }));
}

let ok = true;
const say = (good, line) => {
  if (!good) ok = false;
  console.log(`${good ? "ok  " : "HONG"} ${line}`);
};

function whole() {
  const want = readFileSync(join(HERE, "ca.txt"), "utf8").trim().split("\n");
  const got = run(ROOT, "ca-tep");
  say(exit === 0, `vitest ended with ${exit}`);
  for (const t of got) say(t.status === "passed" && t.s < LIMIT_S, `${String(t.s).padStart(4)} s  ${t.status}  ${t.name}${t.thrown ? `: ${t.thrown.slice(0, 200)}` : ""}`);
  for (const n of want) if (!got.some((t) => t.name === n)) say(false, `case missing: ${n}`);
  for (const t of got) if (!want.includes(t.name)) say(false, `case not in ca.txt: ${t.name}`);
  const three = got.filter((t) => t.name.includes(GROUP));
  say(three.length === 3, `three cases of «${GROUP}»: ${three.map((t) => `${t.s} s`).join(", ")}; the limit of each is ${LIMIT_S} s`);
  console.log(ok ? `E2: ${got.length} of ${want.length} cases passed` : "E2: KHONG dat");
}

const swap = (from, to) => (text) => {
  if (text.split(from).length !== 2) throw new Error(`«${from.slice(0, 60)}» is not there exactly once`);
  return text.replace(from, () => to);
};
const FAULTS = [
  { name: "a break file of the repository leaves a role changed", file: "db/tests/pha-thu/bang-moi-luat-mo.sql", edit: (t) => `${t}\nalter role quy_hang_app connection limit 7;\n`, aim: "the break files as they are leave every role as it was", says: "HỎNG vai-cum-doi: quy_hang_app" },
  { name: "the runner does not look at the roles a second time", file: RUNNER, edit: swap(`vai_sau=$(chup_vai) || vai_sau=$'(không đọc được)\\t'`, 'vai_sau="$vai_truoc"'), aim: "the role is named", says: "expected [] to deeply equal [ 'HỎNG vai-cum-doi: quy_hang_app' ]" },
  { name: "the runner says nothing of the break files", file: RUNNER, edit: swap(`    rc=$?\n    printf '%s\\n' "$do_ra" | sed "s/^/  [pha-thu $tep] /"\n    thieu=""\n`, `    rc=$?\n    thieu=""\n`), aim: "red direction: without the second look nothing says so", says: "[pha-thu bang-moi-luat-mo] " },
];

function faults() {
  // Every fault has to find its place before the first long run.
  for (const f of FAULTS) f.edit(readFileSync(join(ROOT, f.file), "utf8"));
  const tree = join(home, "cay");
  const git = (...a) => execFileSync("git", a, { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
  git("worktree", "add", "--quiet", "--detach", tree, "HEAD");
  let tried = 0;
  try {
    execFileSync("cp", ["-cR", join(ROOT, "node_modules"), join(tree, "node_modules")]);
    for (const [i, f] of FAULTS.entries()) {
      const at = join(tree, f.file);
      const was = readFileSync(at, "utf8");
      const now = f.edit(was);
      if (now === was) throw new Error(`${f.name}: changes nothing`);
      writeFileSync(at, now);
      tried += 1;
      let got;
      try {
        got = run(tree, `loi-${i + 1}`, f.aim);
      } finally {
        writeFileSync(at, was);
      }
      const [t] = got;
      say(got.length === 1 && t.status === "failed" && t.thrown.includes(f.says), `${f.name}: «${f.aim}» ${t?.status} in ${t?.s} s, wanted «${f.says}», threw «${(t?.thrown ?? "").split("\n")[0].slice(0, 160)}»`);
    }
  } finally {
    git("worktree", "remove", "--force", tree);
  }
  say(tried === FAULTS.length, `${tried} faults tried`);
  console.log(ok ? `E3: ${tried} of ${tried} faults red with their own words` : "E3: KHONG dat");
}

if (which === "E2") whole();
else if (which === "E3") faults();
else throw new Error(`unknown: ${which}`);
process.exit(ok ? 0 : 1);
