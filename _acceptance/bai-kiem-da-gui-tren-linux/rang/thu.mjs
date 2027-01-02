// E2, E3 and E4: the test of the Sent list runs in a copy of this tree, on this machine's Chromium and on the small Chromium of
// Linux that CI runs (the Playwright image, which must already be here: never pulled), as it is and with the product broken.
// `widths`: the test of main goes red on Linux with the words CI printed, the one of now is green there at the four sizes, and a column
//   two pixels wider in the product is named on both systems.
// `axe`: the six parts hold every state once; every part is green on Linux at the two wide sizes inside half of its budget; with the text
//   of a message too faint in the product, exactly the parts that hold a message go red.
// `words`: with one sentence of the product changed, the test of the words names it.
// `fit`: whether each break still fits the code, without a browser.
// Nothing is retried, and a run that ended by its time is a fault, never a red that counts.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const HERE = "_acceptance/bai-kiem-da-gui-tren-linux/rang";
const NAME = "gui-can-zalo-bon-kho";
const spec = (name) => join("tests/e2e", `${name}.spec.ts`);
const JOB = process.argv[2];
const EVAL = { widths: "E2", axe: "E3", words: "E4", fit: "vua", clean: "clean" }[JOB];
if (!EVAL) throw new Error("usage: thu.mjs widths|axe|words|fit|clean");

/** `[file, what stands there, what stands there instead]`; the first text must stand there exactly once. */
const WIDER = ["src/components/candidate/data-region.tsx", "own: Math.floor(ch * chPx),", 'own: Math.floor(ch * chPx) + (id === "custom.units" ? 2 : 0),'];
const FAINT = ["src/modules/messaging/ui/sent/sent-record.tsx", '<p data-slot="sent-text"', '<p style={{ opacity: 0.3 }} data-slot="sent-text"'];
const OTHER_WORDS = ["src/modules/messaging/ui/sent/sent-copy.ts", "toInventory: `Mở ${", "toInventory: `Tới ${"];
const WIDTHS = "the six columns of the list keep their widths; one that is off by two is named";
const WORDS = "every state says its words and fits its screen; a sentence taken out is named by its state";

/** The text with `to` in the place of `from`; one that no longer fits is an error, never a green run. */
function put(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`the change of ${where} fits ${n} places, not one`);
  return text.replace(from, () => to);
}
const broken = (dir, [file, from, to]) => put(readFileSync(join(dir, file), "utf8"), from, to, file);
const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 << 20, ...opts });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ?? ""}` };
};
function must(r) {
  if (r.status !== 0) throw new Error(r.out.slice(-4000));
  return r.out;
}

const now = readFileSync(join(ROOT, spec(NAME)), "utf8");
const [BASE] = readFileSync(join(ROOT, HERE, "moc.txt"), "utf8").split(/\s+/);
const before = must(sh("git", ["-C", ROOT, "show", `${BASE}:${spec(NAME)}`]));
// The tests run on this machine and only Chromium on Linux, so the copy is told which system draws.
const onLinux = put(now, "keptWidths(process.platform,", 'keptWidths("linux",', "the system");
/** One more test at the end of the file: what the parts hold together. */
const PARTS_READ = `
test("the parts hold every state once", () => {
  const all = Object.keys(STATES);
  const held = PARTS.flat().map(([name]) => name);
  test.info().annotations.push({ type: "parts", description: PARTS.map((p) => p.length).join("+") + " = " + held.length });
  expect(all.length, "no states to hold").toBeGreaterThan(30);
  expect(all.filter((name) => !held.includes(name)), "left out of the parts").toEqual([]);
  expect(held.filter((name, i) => held.indexOf(name) !== i), "held twice").toEqual([]);
});
`;
const holds = now + PARTS_READ;
const leavesOut = put(now, "filter((_, n) => n % AXE_PARTS === part)", "filter((_, n) => n % (AXE_PARTS + 1) === part)", "the parts") + PARTS_READ;
for (const b of [WIDER, FAINT, OTHER_WORDS]) broken(ROOT, b);
if (JOB === "fit") {
  console.log("vua: 3 breaks of the product and 2 of the test fit the code");
  process.exit(0);
}

/** A copy of what git knows of, with packages of its own: Turbopack takes none from outside the folder. */
function copy() {
  const dir = realpathSync(mkdtempSync(join(process.env["DA_GUI_TAM"] ?? tmpdir(), "da-gui-linux-")));
  const take = (args) => must(sh("git", ["-C", ROOT, "ls-files", "-z", ...args])).split("\0").filter(Boolean);
  // What `make gen` and `make derived` draw is ignored by git and read by the tests.
  for (const rel of [...take(["-c", "-o", "--exclude-standard"]), ...take(["-o", "-i", "--exclude-standard", "--", "design", "src"])]) {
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

const box = process.env["DA_GUI_HOP"] ?? `da-gui-linux-${process.pid}`;
let server = null;
/** Chromium of Linux in a container of its own, once for the whole run. */
function linux(dir) {
  if (server) return server;
  const version = JSON.parse(readFileSync(join(dir, "node_modules/playwright/package.json"), "utf8")).version;
  must(sh("docker", ["run", "-d", "--rm", "--init", "--pull=never", "--name", box, "--shm-size=1g", "-p", "127.0.0.1::3000", "-v", `${join(dir, "node_modules")}:/w/node_modules:ro`, "-w", "/w", `mcr.microsoft.com/playwright:v${version}-noble`, "node", "node_modules/playwright/cli.js", "run-server", "--port", "3000", "--host", "0.0.0.0"]));
  for (let i = 0; i < 60 && !/Listening on/.test(sh("docker", ["logs", box]).out); i++) sh("sleep", ["0.5"]);
  if (!/Listening on/.test(sh("docker", ["logs", box]).out)) throw new Error("the browser of Linux did not start");
  const port = must(sh("docker", ["port", box, "3000"])).trim().split("\n")[0].split(":").pop();
  console.log(`${EVAL}: the second browser runs on ${must(sh("docker", ["exec", box, "uname", "-sm"])).trim()}, Playwright ${version}`);
  server = { PW_TEST_CONNECT_WS_ENDPOINT: `ws://127.0.0.1:${port}/`, PW_TEST_CONNECT_EXPOSE_NETWORK: "<loopback>" };
  return server;
}

const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** How each test of these files ended: `file › size › title` to its state, its words and its time. One server for them all. */
function run(dir, names, { title, sizes, env = {}, workers = 1 }) {
  const out = mkdtempSync(join(dir, "ket-qua-"));
  const file = join(out, "ket-qua.json");
  const mine = { ...process.env, ...env, PLAYWRIGHT_JSON_OUTPUT_FILE: file };
  for (const key of ["E2E_RUN", "E2E_PORT", "CI", "VITEST"]) delete mine[key];
  const r = sh("npx", ["playwright", "test", ...names.map(spec), ...sizes.map((s) => `--project=${s}`), `--workers=${workers}`, "--retries=0", "--reporter=json", "-g", title], { cwd: dir, env: mine });
  if (!existsSync(file)) throw new Error(`no result of the run (exit ${r.status})\n${r.out.slice(-4000)}`);
  const ends = new Map();
  const walk = (suite, from) => {
    for (const s of suite.suites ?? []) walk(s, from);
    for (const s of suite.specs ?? [])
      for (const t of s.tests) {
        const last = t.results.at(-1);
        const said = stripVTControlCharacters((last?.errors ?? []).map((e) => e.message ?? "").join("\n"));
        ends.set(`${from} › ${t.projectName} › ${s.title}`, { status: last?.status ?? "not run", said, ms: last?.duration ?? 0, notes: [...(t.annotations ?? []), ...(last?.annotations ?? [])] });
      }
  };
  for (const s of JSON.parse(readFileSync(file, "utf8")).suites) walk(s, s.title.replace(/^.*\/|\.spec\.ts$/g, ""));
  return ends;
}
/** The tests of one file alone. */
const of = (ends, name) => new Map([...ends].filter(([key]) => key.startsWith(`${name} › `)));

const OUT_OF_TIME = /Test timeout of|timedOut|Target page, context or browser has been closed/;
let faults = 0;
const fault = (text) => {
  faults += 1;
  console.error(`${EVAL}: ${text}`);
};
const seconds = (end) => `${Math.round(end.ms / 1000)} s`;
function green(ends, n, what) {
  if (ends.size !== n) fault(`${ends.size} tests ran, not ${n}: ${what}`);
  for (const [name, end] of ends)
    if (end.status !== "passed") fault(`not green, ${what}: ${name}: ${end.status} ${end.said.slice(0, 600)}`);
    else console.log(`${EVAL}: green, ${what}: ${name} (${seconds(end)})`);
}
/** Red for what it checks: its own words, and not its time. */
function red(name, end, words, what) {
  if (end?.status !== "failed" || OUT_OF_TIME.test(end.said)) fault(`not red for what it checks, ${what}: ${name}: ${end?.status} ${end?.said.slice(0, 600)}`);
  else if (!words.every((w) => end.said.includes(w))) fault(`red without «${words.join("» and «")}», ${what}: ${name}: ${end.said.slice(0, 600)}`);
  else console.log(`${EVAL}: red as it should be, ${what}: ${name}: «${words.join("», «")}» (${seconds(end)})`);
}
function allRed(ends, n, words, what) {
  if (ends.size !== n) fault(`${ends.size} tests ran, not ${n}: ${what}`);
  for (const [name, end] of ends) red(name, end, words, what);
}

/** What a part may take here: 300 s over the 2.9 times CI needs beside this kind of machine, and over the 1.49 of its slowest day. */
const ROOM_MS = 69_000;
const SIZES = ["360", "414", "1024", "1440"];
/** «Khách» in the words of CI run 53164361042, by size. */
const CI_SAID = [["360", "Khách 207 px, not 205"], ["414", "Khách 207 px, not 205"], ["1024", "Khách 132.3 px, not 138"], ["1440", "Khách 379.3 px, not 446.2"]];
const JOBS = {
  widths(dir) {
    const title = literal(WIDTHS);
    writeFileSync(join(dir, spec("bai-cua-main")), before);
    writeFileSync(join(dir, spec("bai-tren-linux")), onLinux);
    const env = linux(dir);
    const there = run(dir, ["bai-cua-main", "bai-tren-linux"], { title, sizes: SIZES, env, workers: 2 });
    const main = of(there, "bai-cua-main");
    if (main.size !== 4) fault(`${main.size} tests of main ran, not 4`);
    for (const [size, khach] of CI_SAID) red(`${size}`, main.get(`bai-cua-main › ${size} › ${WIDTHS}`), ["columns of another width: ", khach], "the test of main on Linux");
    green(of(there, "bai-tren-linux"), 4, "the test of now on Linux");
    green(run(dir, [NAME], { title, sizes: SIZES, workers: 2 }), 4, "the test of now on this machine");
    writeFileSync(join(dir, WIDER[0]), broken(dir, WIDER));
    // On a phone every column stands at its own width, so the two pixels are seen as two.
    allRed(run(dir, [NAME], { title, sizes: ["414"] }), 1, ["columns of another width: Số căn 100 px, not 98"], "a column two pixels wider, on this machine");
    allRed(run(dir, ["bai-tren-linux"], { title, sizes: ["414"], env }), 1, ["columns of another width: Số căn 101 px, not 99"], "a column two pixels wider, on Linux");
  },
  axe(dir) {
    writeFileSync(join(dir, spec("bai-phan")), holds);
    writeFileSync(join(dir, spec("bai-phan-thieu")), leavesOut);
    const parts = run(dir, ["bai-phan", "bai-phan-thieu"], { title: "the parts hold every state once", sizes: ["1440"] });
    const held = of(parts, "bai-phan");
    green(held, 1, "the parts");
    console.log(`${EVAL}: the parts hold ${[...held.values()][0]?.notes.find((n) => n.type === "parts")?.description} states`);
    allRed(of(parts, "bai-phan-thieu"), 1, ["left out of the parts"], "parts that leave states out");
    const wide = run(dir, [NAME], { title: "axe, (light|dark) \\(\\d/6\\)$", sizes: ["1024", "1440"], env: linux(dir), workers: 3 });
    green(wide, 24, "axe on Linux");
    for (const [name, end] of wide) if (end.ms > ROOM_MS) fault(`too close to its 300 s on a slow CI machine: ${name}: ${seconds(end)}`);
    writeFileSync(join(dir, FAINT[0]), broken(dir, FAINT));
    const faint = run(dir, [NAME], { title: "axe, light \\(\\d/6\\)$", sizes: ["1440"], workers: 2 });
    if (faint.size !== 6) fault(`${faint.size} parts ran, not 6`);
    const part = (n) => faint.get(`${NAME} › 1440 › axe, light (${n}/6)`);
    // The four states that show the text of a message stand in these four parts; the other two have none to find faint.
    for (const n of [1, 4, 5, 6]) red(`part ${n}`, part(n), ["ST-sent-record", "color-contrast"], "a text too faint");
    for (const n of [2, 3]) if (part(n)?.status !== "passed") fault(`part ${n} holds no message and is not green: ${part(n)?.said.slice(0, 600)}`);
  },
  words(dir) {
    const title = literal(WORDS);
    green(run(dir, [NAME], { title, sizes: ["1440"] }), 1, "every state says its words");
    writeFileSync(join(dir, OTHER_WORDS[0]), broken(dir, OTHER_WORDS));
    allRed(run(dir, [NAME], { title, sizes: ["1440"] }), 1, ["ST-sent-empty: Mở Bảng hàng"], "a sentence changed in the product");
  },
};
/** The dev server writes a last file as it ends, so an empty folder may fill once more while it is being removed. */
const remove = (path) => rmSync(path, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
// chay.sh asks for this at its end, however the run ended: after a kill nothing below has run.
if (JOB === "clean") {
  // A server left behind by a kill is known by the folder it runs in, and nobody else has that folder.
  sh("pkill", ["-KILL", "-f", `${process.env["DA_GUI_TAM"]}/`]);
  if (sh("docker", ["ps", "-aq", "--filter", `name=^${box}$`]).out.trim()) sh("docker", ["rm", "-f", box]);
  remove(process.env["DA_GUI_TAM"]);
  process.exit(0);
}
const dir = copy();
try {
  JOBS[JOB](dir);
} finally {
  if (server) sh("docker", ["rm", "-f", box]);
  // What could not be removed must not stand in front of what went wrong; chay.sh tries once more.
  try {
    remove(dir);
  } catch (error) {
    console.error(`${EVAL}: the folder of the run stays for now: ${error.code}`);
  }
}
if (faults > 0) process.exit(1);
console.log(`${EVAL}: ${JOB}: as it should be on the tree as it is and on the broken one; no run ended by its time`);
