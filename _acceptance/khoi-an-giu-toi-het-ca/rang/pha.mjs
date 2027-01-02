// E1, E2 and the red half of E3: the break «khoi an khong mat» of the loading check on slowed machines, and what each
// part of the change is for. Every run is made in a copy of this tree, one after the other, on the screen inventory at
// 1440 with one worker and no retry; the tree itself and its product code are never changed.
// `node pha.mjs vua` only asks whether each change still fits the code.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const [BASE] = readFileSync(fileURLToPath(new URL("moc.txt", import.meta.url)), "utf8").trim().split(/\s+/);
const T = "tools/e2e_templates";
const STAYS = "khoi an khong mat";
const NEVER = "khung cho khong bao gio hien";
const OPEN = "  const ctx = await open(page, url, recipe, base, brk);\n";
const SLOW_OPEN = "  await new Promise((done) => setTimeout(done, 12_000));\n";
const START = "  const started = Date.now();\n";
const PIN = "the check waits 5 seconds for a hidden block and no longer";
const WAIT = "        await blocksGone(page);\n";

/** `[file, what stands there, what stands there instead]`; the first text must stand there exactly once. */
const NO_BLOCK = [[`${T}/recipes.ts`, "              document.body.appendChild(block);\n", "              void block;\n"]];
const LATE_OPEN = [[`${T}/runner.ts`, OPEN, SLOW_OPEN + OPEN]];
const LATE_OPEN_OLD_CLOCK = [
  [`${T}/runner.ts`, START, ""],
  [`${T}/runner.ts`, OPEN, START + SLOW_OPEN + OPEN],
];
const SHORT_LIMIT = [
  [
    `${T}/recipes.ts`,
    "        message: /cho-tai: trang chua thay xong/,\n        withinMs: 15_000,\n",
    "        message: /cho-tai: trang chua thay xong/,\n        withinMs: 5_000,\n",
  ],
];
/** The check reaches the block 4 s later, as on a slow machine, whatever the speed of this one. */
const LATE_CHECK = [[`${T}/recipes.ts`, WAIT, `        await new Promise((done) => setTimeout(done, 4_000));\n${WAIT}`]];
const LONG_SWAP = [[`${T}/settle.ts`, "SWAP_LIMIT_MS = 5_000;", "SWAP_LIMIT_MS = 8_000;"]];
/** The number stays, the wait does not. */
const TWICE = [[`${T}/settle.ts`, "Date.now() + SWAP_LIMIT_MS;", "Date.now() + 2 * SWAP_LIMIT_MS;"]];

const STILL_GREEN = `pha "${STAYS}" ma ham kiem van xanh`;
const late = (ms) => `pha "${STAYS}" phai do trong ${ms}ms`;
const green = (name, change, slow, breaks, times) => ({ name, change, slow, breaks, times });
const red = (name, change, slow, times, words, from) => ({ name, change, slow, breaks: [STAYS], times, words, from });
const RUNS = {
  E1: [
    green("slowed 4 times", [], 4, [STAYS, NEVER], 10),
    green("slowed 8 times", [], 8, [STAYS, NEVER], 10),
    green("slowed 12 times", [], 12, [STAYS, NEVER], 10),
    green("the block reached 4 s late", LATE_CHECK, 0, [STAYS], 2),
    red("the block reached 4 s late, the code as it was", LATE_CHECK, 0, 2, STILL_GREEN, BASE),
    red("no block put in, slowed 4 times", NO_BLOCK, 4, 2, STILL_GREEN),
  ],
  E2: [
    green("opening 12 s longer", LATE_OPEN, 0, [STAYS, NEVER], 1),
    red("opening 12 s longer, the clock started before it", LATE_OPEN_OLD_CLOCK, 0, 1, late(15000)),
    red("a limit of 5 s", SHORT_LIMIT, 0, 1, late(5000)),
  ],
  E3: [],
};

const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 << 20, ...opts });
  return { status: r.status, out: stripVTControlCharacters(`${r.stdout}${r.stderr}`) };
};
function must(r) {
  if (r.status !== 0) throw new Error(r.out.slice(-4000));
  return r.out;
}
const FILES = [`${T}/recipes.ts`, `${T}/runner.ts`, `${T}/settle.ts`];
const now = Object.fromEntries(FILES.map((f) => [f, readFileSync(join(ROOT, f), "utf8")]));

/** The three files with the change in them; a change that no longer fits is an error, never a green run. */
function texts(change, from) {
  const out = from ? Object.fromEntries(FILES.map((f) => [f, must(sh("git", ["-C", ROOT, "show", `${from}:${f}`]))])) : { ...now };
  for (const [file, there, instead] of change) {
    const n = out[file].split(there).length - 1;
    if (n !== 1) throw new Error(`the change of ${file} fits ${n} places, not one: ${there.trim()}`);
    out[file] = out[file].replace(there, () => instead);
  }
  return out;
}

/** A copy of what git knows of, with packages of its own: Turbopack takes none from outside the folder. */
function copy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "khoi-an-")));
  for (const args of [["-c", "-o", "--exclude-standard"], ["-o", "-i", "--exclude-standard", "--", "design", "src"]])
    for (const rel of must(sh("git", ["-C", ROOT, "ls-files", "-z", ...args])).split("\0").filter(Boolean)) {
      if (!existsSync(join(ROOT, rel)) || rel.startsWith("_acceptance/")) continue;
      mkdirSync(dirname(join(dir, rel)), { recursive: true });
      cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
    }
  mkdirSync(join(dir, "node_modules"));
  const from = realpathSync(join(ROOT, "node_modules"));
  const packages = readdirSync(from).filter((name) => name !== ".cache");
  must(sh("cp", ["-cR", ...packages.map((name) => join(from, name)), join(dir, "node_modules")]));
  must(sh("git", ["init", "-q", dir]));
  return dir;
}
const put = (dir, change, from) => {
  for (const [file, text] of Object.entries(texts(change, from))) writeFileSync(join(dir, file), text);
};

const count = (out, word) => Number(new RegExp(`^ +(\\d+) ${word}\\b`, "m").exec(out)?.[1] ?? 0);
/** One run of the screen suite; the reporters of the config stay on, so the hydration guard still counts. */
function run(dir, { slow, breaks, times }) {
  const env = { ...process.env };
  for (const name of ["CI", "E2E_RUN", "E2E_PORT", "E2E_CPU_THROTTLE"]) delete env[name];
  if (slow) env["E2E_CPU_THROTTLE"] = String(slow);
  const only = `screens\\.spec\\.ts man inventory vung pha vung cho-tai: (${breaks.join("|")})$`;
  const args = ["playwright", "test", "tests/e2e/screens/screens.spec.ts", "--project=1440", "--workers=1", "--retries=0"];
  return sh("npx", [...args, `--repeat-each=${times}`, "-g", only], { cwd: dir, env });
}

const what = process.argv[2];
for (const change of [NO_BLOCK, LATE_OPEN, LATE_OPEN_OLD_CLOCK, LATE_CHECK, SHORT_LIMIT, LONG_SWAP, TWICE]) texts(change);
texts(LATE_CHECK, BASE);
if (what === "vua") {
  console.log("the changes of E1, E2 and E3 fit the code");
  process.exit(0);
}
if (!RUNS[what]) throw new Error("pha.mjs: E1, E2, E3 or vua");

let wrong = 0;
const fault = (text) => {
  wrong = 1;
  console.error(`${what}: ${text}`);
};
const dir = copy();
try {
  for (const r of RUNS[what]) {
    put(dir, r.change, r.from);
    const { status, out } = run(dir, r);
    const all = r.breaks.length * r.times;
    const passed = count(out, "passed");
    const failed = count(out, "failed");
    const said = r.words ? out.split("\n").filter((l) => l.includes("Error: ") && l.includes(r.words)).length : 0;
    const as = r.words ? status !== 0 && passed === 0 && failed === all && said === all : status === 0 && passed === all && failed === 0;
    if (!as) fault(`${r.name}: ${passed} green, ${failed} red, ${said} with the pinned words, of ${all} (exit ${status})\n${out.slice(-3000)}`);
    else if (r.words) console.log(`${what}: red as it should be: ${r.name}: ${all} of ${all}, «${r.words}»`);
    else console.log(`${what}: ${r.name}: ${all} of ${all} green`);
  }
  if (what === "E3") {
    for (const [change, ms] of [
      [LONG_SWAP, 8000],
      [TWICE, 10000],
    ]) {
      put(dir, change);
      const pin = sh("npx", ["vitest", "run", `${T}/e2e-templates.test.ts`, "--coverage.enabled=false", "--reporter=default", "-t", PIN], { cwd: dir });
      if (pin.status === 0 || !pin.out.includes(`after ${ms} ms`)) fault(`the pin does not see a wait of ${ms} ms (exit ${pin.status})\n${pin.out.slice(-3000)}`);
      else console.log(`E3: the pin goes red at a wait of ${ms} ms`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (wrong) process.exit(1);
if (RUNS[what].length) console.log(`${what}: every run went as it had to`);
