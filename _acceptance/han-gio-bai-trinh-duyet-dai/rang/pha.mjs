// E3 (AC-3): six tests of the five changed groups still go red for what they check, not for the time they take.
// The same six run twice at 1440 with CI set, so with the budgets of CI and without a retry, one after the other in a copy
// of this tree: as it is, where each must pass, and with the product broken in six places, where each must fail with the
// words pinned below and none of them may say that its time ran out. Beside the first run, the second Enter of the price is
// sent 700 ms late, as on a slow machine: the case as it was before must go red, the case as it is now must stay green. `node pha.mjs vua` only asks whether each break still fits the code.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const HERE = "_acceptance/han-gio-bai-trinh-duyet-dai/rang";
const M = "src/modules/messaging/ui";
const FAINT = "style={{ opacity: 0.3 }}";
/** `[file, what stands there, what stands there instead]`; the first text must stand there exactly once. */
const BREAKS = [
  // The inbox no longer says that there is no conversation yet.
  [`${M}/inbox/copy.ts`, 'none: "Chưa có cuộc trò chuyện nào"', 'none: "Chưa có cuộc trò chuyện"'],
  // Why the inbox is not connected is too faint to read.
  [`${M}/inbox/inbox-screen.tsx`, "{notConnectedSentence(inbox.channel)} {INBOX_COPY.willShow}", `<span ${FAINT}>{notConnectedSentence(inbox.channel)} {INBOX_COPY.willShow}</span>`],
  // An owner who is a friend already is called something else.
  [`${M}/person/copy.ts`, "friend: `Đã là bạn với ${OURS}.`", "friend: `Đã kết bạn với ${OURS}.`"],
  // What is known of an owner that was found is too faint to read.
  [`${M}/person/person.tsx`, '<p className="text-muted-foreground">{children}</p>', `<p className="text-muted-foreground" ${FAINT}>{children}</p>`],
  // The second Enter reaches the question that the first one brought up.
  ["src/modules/listings/ui/record-price-ask.tsx", "      {...own.guard}\n", ""],
  // The status at the head of a record has a colour of its own.
  ["src/app/globals.css", null, '\n[data-slot="record-panel"] [data-status]:not(li[data-listing-id] *) {\n  color: #7a0000;\n}\n'],
];
/** `[file, title, what the red run must say]`. */
const CASES = [
  ["hop-thu", "every state says its words, stands still and keeps the box whole", ["empty: Chưa có cuộc trò chuyện nào"]],
  ["hop-thu", "axe, light", ["not-connected", "color-contrast"]],
  ["ket-ban", "every state says the same words in every place, inside its record (1/3)", ["inventory friend: Đã là bạn với Zalo của sàn."]],
  ["ket-ban", "axe, light (1/3)", ["inventory found", "color-contrast"]],
  ["chuan-hoa-mau", "grid, phone card, record head and offer history agree, light and dark", ["differs between grid and record head, light"]],
  ["gia-chua-ro-don-vi", "Enter on «Lưu», then again after 400 ms", ["the second Enter took the question: 400 ms"]],
];
const PRICE = "gia-chua-ro-don-vi";
const ENTER = CASES.find(([f]) => f === PRICE);
const LATE = "      await page.waitForTimeout(700);\n";
/** `[name of the copy, how its text is made, how it must end]`. */
const SLOW = [
  ["gia-cham-cu", (now, base) => put(base, '      await page.waitForTimeout(gap);\n      await page.keyboard.press("Enter");\n', LATE), "failed"],
  ["gia-cham-moi", (now) => put(now, "        await again(gap);\n", LATE), "passed"],
];
/** `extra` before the last line of `at`, which must stand there exactly once. */
function put(text, at, extra) {
  if (text.split(at).length !== 2) throw new Error(`the late Enter fits ${text.split(at).length - 1} places, not one`);
  const lines = at.trimEnd().split("\n");
  const last = `${lines.pop()}\n`;
  return text.replace(at, () => at.slice(0, at.length - last.length) + extra + last);
}
const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const grepOf = (cases) => cases.map(([f, t]) => `${literal(f)}\\.spec\\.ts .*${literal(t)}$`).join("|");

const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 256 << 20, ...opts });
  return { status: r.status, out: `${r.stdout}${r.stderr}` };
};
function must(r) {
  if (r.status !== 0) throw new Error(r.out.slice(-4000));
  return r.out;
}

/** The text of a file with its break in it; a break that no longer fits is an error, never a green run. */
function broken(dir, [file, from, to]) {
  const text = readFileSync(join(dir, file), "utf8");
  if (from === null) return text + to;
  const n = text.split(from).length - 1;
  if (n !== 1) throw new Error(`the break of ${file} fits ${n} places, not one`);
  return text.replace(from, () => to);
}

/** A copy of what git knows of, with packages of its own: Turbopack takes none from outside the folder. */
function copy() {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "han-gio-pha-")));
  for (const rel of must(sh("git", ["-C", ROOT, "ls-files", "-z", "-c", "-o", "--exclude-standard"])).split("\0").filter(Boolean)) {
    if (!existsSync(join(ROOT, rel)) || rel.startsWith("_acceptance/")) continue;
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel), { verbatimSymlinks: true });
  }
  // What `make gen` and `make derived` draw is ignored by git and read by the tests.
  for (const rel of must(sh("git", ["-C", ROOT, "ls-files", "-z", "-o", "-i", "--exclude-standard", "--", "design", "src"])).split("\0").filter(Boolean)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    cpSync(join(ROOT, rel), join(dir, rel));
  }
  mkdirSync(join(dir, "node_modules"));
  const from = realpathSync(join(ROOT, "node_modules"));
  const packages = readdirSync(from).filter((name) => name !== ".cache");
  must(sh("cp", ["-cR", ...packages.map((name) => join(from, name)), join(dir, "node_modules")]));
  must(sh("git", ["init", "-q", dir]));
  return dir;
}

/** Runs the six and says of each how it ended and with which words. */
function run(dir, cases) {
  const file = join(mkdtempSync(join(tmpdir(), "han-gio-kq-")), "ket-qua.json");
  const env = { ...process.env, CI: "1", PLAYWRIGHT_JSON_OUTPUT_FILE: file };
  delete env["E2E_RUN"];
  delete env["E2E_PORT"];
  const files = [...new Set(cases.map(([f]) => `tests/e2e/${f}.spec.ts`))];
  const r = sh("npx", ["playwright", "test", ...files, "--project=1440", "--workers=1", "--retries=0", "--reporter=json", "-g", grepOf(cases)], { cwd: dir, env });
  if (!existsSync(file)) throw new Error(`no result of the run (exit ${r.status})\n${r.out.slice(-4000)}`);
  const ends = new Map();
  const walk = (suite, spec) => {
    for (const s of suite.suites ?? []) walk(s, spec);
    for (const s of suite.specs ?? [])
      for (const t of s.tests) {
        const last = t.results.at(-1);
        const said = stripVTControlCharacters((last?.errors ?? []).map((e) => e.message ?? "").join("\n"));
        ends.set(`${spec} › ${s.title}`, { status: last?.status ?? "not run", said, ms: last?.duration ?? 0, budget: t.timeout });
      }
  };
  for (const s of JSON.parse(readFileSync(file, "utf8")).suites) walk(s, s.title.replace(/\.spec\.ts$/, ""));
  return ends;
}

const OUT_OF_TIME = /Test timeout of|timedOut|Target page, context or browser has been closed/;
let red = 0;
const fault = (text) => {
  red = 1;
  console.error(`E3: ${text}`);
};
for (const b of BREAKS) broken(ROOT, b);
if (process.argv[2] === "vua") {
  console.log(`E3: ${BREAKS.length} breaks fit the code`);
  process.exit(0);
}

const spec = (name) => join("tests/e2e", `${name}.spec.ts`);
const now = readFileSync(join(ROOT, spec(PRICE)), "utf8");
const before = must(sh("git", ["-C", ROOT, "show", `${readFileSync(join(ROOT, HERE, "moc.txt"), "utf8").split(/\s/)[0]}:${spec(PRICE)}`]));
const slow = SLOW.map(([name, make, want]) => [name, make(now, before), want]);

const dir = copy();
try {
  for (const [name, text] of slow) writeFileSync(join(dir, spec(name)), text);
  const whole = run(dir, [...CASES, ...slow.map(([name]) => [name, ENTER[1]])]);
  if (whole.size !== CASES.length + slow.length) fault(`${whole.size} cases ran on the tree as it is: ${[...whole.keys()].join(" | ")}`);
  for (const [f, t] of CASES) {
    const end = whole.get(`${f} › ${t}`);
    if (end?.status !== "passed") fault(`not green on the tree as it is: ${f} › ${t}: ${end?.status} ${end?.said.slice(0, 600)}`);
    else console.log(`E3: green on the tree as it is: ${f} › ${t} (${Math.round(end.ms / 1000)} s)`);
  }
  for (const [name, , want] of slow) {
    const end = whole.get(`${name} › ${ENTER[1]}`);
    if (end?.status !== want || (want === "failed" && !end.said.includes(ENTER[2][0])))
      fault(`a second Enter 700 ms late, ${name}: ${end?.status}, want ${want}: ${end?.said.slice(0, 600)}`);
    else console.log(`E3: a second Enter 700 ms late, ${want === "failed" ? "the case as it was: red" : "the case as it is now: green"}`);
    rmSync(join(dir, spec(name)));
  }
  for (const b of BREAKS) writeFileSync(join(dir, b[0]), broken(dir, b));
  const ends = run(dir, CASES);
  for (const [f, t, words] of CASES) {
    const end = ends.get(`${f} › ${t}`);
    if (!end || end.status !== "failed" || OUT_OF_TIME.test(end.said))
      fault(`not red for what it checks: ${f} › ${t}: ${end?.status} ${end?.said.slice(0, 600)}`);
    else if (!words.every((w) => end.said.includes(w))) fault(`red without «${words.join("» and «")}»: ${f} › ${t}: ${end.said.slice(0, 600)}`);
    else console.log(`E3: red as it should be: ${f} › ${t}: «${words.join("», «")}» (${Math.round(end.ms / 1000)} s)`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (red) process.exit(1);
console.log(`E3: ${CASES.length} of ${CASES.length} green on the tree as it is, ${CASES.length} of ${CASES.length} red on the broken copy, none by its time`);
