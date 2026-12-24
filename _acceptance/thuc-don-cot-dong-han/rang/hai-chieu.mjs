#!/usr/bin/env node
// Two-way measure of thuc-don-cot-dong-han (E1): the repository's own browser case «places and groups», on the lane's
// Postgres at 1440, with the fade of a closing menu stretched to FADE ms and PACE ms between two steps of the browser.
//
// Both are needed. The next header's menu enters the page some 20 ms after the press on its header. A fast machine looks
// for «Ghim bên trái» before that, finds only the fading item, and waits for it to leave: green by luck, however long the
// fade. A slower one, as CI was, looks later and finds two. PACE makes every run look later.
//
//   node hai-chieu.mjs cu    the spec without its wait for the menu: every run must go red at the pinned message
//   node hai-chieu.mjs moi   the spec as the working tree has it: every run must go green
//   node hai-chieu.mjs xem   builds both copies and lists the case, runs nothing, connects to nothing
//
// «cu» is made from the working tree by taking the one wait out, so the red side stays the same after the merge and in a
// checkout with no history. The copies go under .acceptance-runs/<slug>/, relative imports rewritten to the repository's
// files. The config beside them is the repository's playwright.db.config.ts with the test folder, reporters and paths
// changed. Each run also says how long the closing menu really fades, read from the page: a run whose menu does not fade
// for FADE ms measured nothing.
// Exit 0 as expected; 1 when a run ended the other way; 2 when nothing was measured.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RUN = join(ROOT, ".acceptance-runs", "thuc-don-cot-dong-han");
const SPEC = "tests/e2e-db/ma-can-khong-co-day.spec.ts";
const CASE = "places and groups";
const FADE = 2000;
const PACE = 200;
const REPEAT = 3;
/** The wait this row added, as one whole statement on one line. */
const WAIT =
  /^[ \t]*await expect\(page\.getByRole\("menu"\), "the header's menu has left the page"\)\.toHaveCount\(0\);\n/gm;
/** What the red side must say: two menus stood side by side, each with the item the test presses. */
const PINNED = [/strict mode violation/, /Ghim bên trái/, /resolved to 2 elements/];
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");

function stop(why) {
  console.error(`hai-chieu: ${why}`);
  process.exit(2);
}

function source(version) {
  const text = readFileSync(join(ROOT, SPEC), "utf8");
  const found = text.match(WAIT)?.length ?? 0;
  if (found !== 1) stop(`the wait for the menu stands ${found} times in ${SPEC}, expected once`);
  return version === "cu" ? text.replace(WAIT, "") : text;
}

/** The spec's copy: imports point at the repository, and one beforeEach stretches the fade in every page it opens. */
function copy(version) {
  const dir = join(RUN, version);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const text = source(version).replace(
    /(\bfrom\s+)"(\.{1,2}\/[^"]+)"/g,
    (_, lead, to) => `${lead}"${resolve(dirname(join(ROOT, SPEC)), to)}"`,
  );
  const imports = [...text.matchAll(/^import\b[\s\S]*?\bfrom\s+"[^"]+";[ \t]*$/gm)];
  if (imports.length === 0) stop("no import found to place the slow fade after");
  const last = imports.at(-1);
  const at = last.index + last[0].length;
  // An adopted stylesheet adds nothing to the page's markup, so hydration sees the page it expects. The observer reads the
  // fade of each menu at the moment it starts to close.
  const slow = `

test.beforeEach(async ({ page }) => {
  page.on("console", (m) => {
    if (m.text().startsWith("menu-fade ")) console.log(m.text());
  });
  await page.addInitScript((ms) => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      \`[role="menu"][data-closed]{transition-duration:\${ms}ms!important;animation-duration:\${ms}ms!important}\`,
    );
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    new MutationObserver((list) => {
      for (const { target } of list)
        if (target instanceof HTMLElement && target.matches('[role="menu"][data-closed]')) {
          const css = getComputedStyle(target);
          console.log("menu-fade " + css.transitionDuration + " " + css.animationDuration);
        }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-closed"] });
  }, ${FADE});
});
`;
  writeFileSync(join(dir, "places.spec.ts"), text.slice(0, at) + slow + text.slice(at));
  return dir;
}

function config(dir) {
  const report = join(dir, "report.json");
  const file = join(dir, "pw.config.ts");
  const s = JSON.stringify;
  writeFileSync(
    file,
    `import base from ${s(join(ROOT, "playwright.db.config"))};
const abs = (p: string) => (p.startsWith(".") ? ${s(ROOT)} + "/" + p.slice(2) : p);
export default {
  ...base,
  testDir: ${s(dir)},
  outputDir: abs("./" + base.outputDir),
  retries: 0,
  use: { ...base.use, launchOptions: { ...base.use?.launchOptions, slowMo: ${PACE} } },
  projects: base.projects?.map((p) => ({
    ...p,
    use: { ...p.use, launchOptions: { ...base.use?.launchOptions, ...p.use?.launchOptions, slowMo: ${PACE} } },
  })),
  reporter: [["list"], ["json", { outputFile: ${s(report)} }]],
  globalSetup: abs(base.globalSetup as string),
  globalTeardown: abs(base.globalTeardown as string),
  webServer: { ...(base.webServer as object), cwd: ${s(ROOT)} },
};
`,
  );
  return { file, report };
}

function playwright(file, more) {
  const cli = ["playwright", "test", "-c", file, "-g", CASE, "--project=1440", "--workers=1"];
  cli.push(`--repeat-each=${REPEAT}`, ...more);
  return spawnSync("npx", cli, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
}

function results(report) {
  const out = [];
  const walk = (suite) => {
    for (const s of suite.suites ?? []) walk(s);
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? [])
        for (const r of t.results ?? [])
          out.push({
            status: r.status,
            fades: (r.stdout ?? []).map((o) => o.text ?? "").join("").match(/^menu-fade .*$/gm) ?? [],
            error: (r.errors ?? []).map((e) => e.message ?? "").join("\n").replace(ANSI, ""),
          });
  };
  for (const s of JSON.parse(readFileSync(report, "utf8")).suites ?? []) walk(s);
  return out;
}

const version = process.argv[2];
if (!["cu", "moi", "xem"].includes(version)) stop("usage: hai-chieu.mjs cu|moi|xem");

if (version === "xem") {
  for (const v of ["cu", "moi"]) {
    const { file } = config(copy(v));
    const run = playwright(file, ["--list", "--reporter=list"]);
    const total = /Total: (\d+) test/.exec(run.stdout)?.[1];
    if (Number(total) !== REPEAT) stop(`${v}: listed ${total}, expected ${REPEAT}\n${run.stdout}${run.stderr}`);
    console.log(`${v}: ${total} runs listed`);
  }
  process.exit(0);
}

const { file, report } = config(copy(version));
const run = playwright(file, []);
console.log(run.stdout.split("\n").filter((l) => !l.startsWith("[WebServer]")).slice(-40).join("\n"));
if (!existsSync(report)) stop(`no report (playwright exited ${run.status})\n${run.stderr.slice(-2000)}`);
const got = results(report);
if (got.length !== REPEAT) stop(`${got.length} runs reported, expected ${REPEAT}`);
const slow = `menu-fade ${FADE / 1000}s ${FADE / 1000}s`;
got.forEach((r, i) => {
  if (r.fades.length === 0) stop(`run ${i + 1}: no menu was seen closing`);
  const other = r.fades.find((f) => f !== slow);
  if (other) stop(`run ${i + 1}: a menu closed with «${other}», expected «${slow}»`);
});
const right = got.filter((r) =>
  version === "moi" ? r.status === "passed" : r.status === "failed" && PINNED.every((p) => p.test(r.error)),
).length;
const words = version === "cu" ? "bỏ lời chờ thì đỏ vì hai thực đơn" : "bài hiện tại xanh";
console.log(`E1: ${words} ${right} trên ${REPEAT}`);
process.exit(right === REPEAT ? 0 : 1);
