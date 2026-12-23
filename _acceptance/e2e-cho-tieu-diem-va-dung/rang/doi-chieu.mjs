#!/usr/bin/env node
// Two-way measure of e2e-cho-tieu-diem-va-dung (E1, E3, E5, E7): runs one browser case of the repository, as the
// merge-base wrote it ("cu") or as the working tree has it ("moi"), under an injection that shows the race.
//
//   node doi-chieu.mjs <ca> <ban> <tiem> [--project <name>] [--repeat <n>]
//     ca:   space (sua-tren-o «phim-giu-nguyen») · ac9 (bang-hang-mot-dong-cong-cu «AC-9 · phone and keys»)
//           · toast (dong-hop-xoa «ảnh cổng · hai khổ · axe», e2e-db, lane Postgres)
//     ban:  cu | moi | moi-bo-hang2 (the fix without the wait before ArrowDown) | moi-bo-toast (the fix without
//           the toast's final-state wait, dungYen alone before the scan)
//     tiem: DELAY_RAF=<ms> (each frame callback runs <ms> later) · SLOW_TOAST (the toast fades in over 8 s, held at
//           opacity 0.4 until the last tenth of a second) · none
//
// The spec (and, for ac9, its step file) is copied into .acceptance-runs/<slug>/doi-chieu/<ban>-<ca>/; relative imports
// are rewritten to the repository's own files, except the step file, which is copied with the spec so "cu" runs the
// old step file too. A file-level test.beforeEach installs the injection. A config next to the copies reuses the
// repository's config with only testDir, the reporters, the global setup paths and the server's folder changed.
// Prints one line per run: `<ca> <ban> <tiem> <project> <status> <first error line>`, then a JSON summary line.
// Exit 0 when every run finished (whatever its status); 2 on a bad call or when the run produced no report.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../../..");
const SLUG = "e2e-cho-tieu-diem-va-dung";
// Colour codes Playwright writes into error messages.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
const RUN_DIR = join(ROOT, ".acceptance-runs", SLUG, "doi-chieu");

const CASES = {
  space: {
    spec: "tests/e2e/sua-tren-o.spec.ts",
    extra: [],
    grep: "phim-giu-nguyen",
    config: "playwright.config.ts",
  },
  ac9: {
    spec: "tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts",
    extra: ["tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts"],
    grep: "AC-9 · phone and keys: a 44 px target",
    config: "playwright.config.ts",
  },
  toast: {
    spec: "tests/e2e-db/dong-hop-xoa.spec.ts",
    extra: [],
    grep: "ảnh cổng · hai khổ · axe",
    config: "playwright.db.config.ts",
  },
};

// Variants of the fixed file with one wait taken out, so the red side reaches a place the merge-base copy never gets
// to (it goes red at the first place of its case).
const VARIANTS = {
  "moi-bo-hang2": {
    file: "tests/e2e/sua-tren-o.spec.ts",
    needle: `    await expect(cellOf(page, "1101", PRICE)).toHaveAttribute("data-cell-focused", /.*/);\n    await gridHasKeys(page);\n`,
    keep: `    await expect(cellOf(page, "1101", PRICE)).toHaveAttribute("data-cell-focused", /.*/);\n`,
  },
  "moi-bo-toast": {
    file: "tests/e2e-db/dong-hop-xoa.spec.ts",
    needle: `        if (s.state !== "hop-chua-ro") await toastSettled(toast);\n`,
    keep: "",
  },
};

const INJECT = {
  // As the analysis probe of 22/12 did: a late frame, as on a loaded machine.
  DELAY_RAF: (ms) => `await page.addInitScript((ms) => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => raf(() => setTimeout(() => raf(cb), ms));
    }, ${ms});`,
  // Only the toast's fade is stretched; its slide keeps sonner's 400 ms. The fade jumps to 0.4 and is held there: on an
  // eased curve a fast machine scans at opacity 0.002-0.009, where axe calls the contrast undecided and stays green.
  // Set inline with !important on each toast as it mounts, so no stylesheet and no re-render of the page can take it back.
  SLOW_TOAST: () => `await page.addInitScript(() => {
      const slow = (el) =>
        el.style.setProperty("transition", "transform 400ms, opacity 8s linear(0, 0.4 1%, 0.4 99%, 1), height 400ms, box-shadow 200ms", "important");
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes) {
            if (n.nodeType !== 1) continue;
            if (n.matches("[data-sonner-toast]")) slow(n);
            n.querySelectorAll("[data-sonner-toast]").forEach(slow);
          }
      }).observe(document, { childList: true, subtree: true });
    });`,
};

function fail(msg) {
  console.error(`doi-chieu: ${msg}`);
  process.exit(2);
}

function args() {
  const [ca, ban, tiem, ...rest] = process.argv.slice(2);
  if (!CASES[ca]) fail(`unknown case «${ca}» (space · ac9 · toast)`);
  if (ban !== "cu" && ban !== "moi" && !VARIANTS[ban])
    fail(`unknown version «${ban}» (cu · moi · ${Object.keys(VARIANTS).join(" · ")})`);
  let inject = null;
  if (tiem && tiem !== "none") {
    const m = /^DELAY_RAF=(\d+)$/.exec(tiem);
    if (m) inject = INJECT.DELAY_RAF(Number(m[1]));
    else if (tiem === "SLOW_TOAST") inject = INJECT.SLOW_TOAST();
    else fail(`unknown injection «${tiem}» (DELAY_RAF=<ms> · SLOW_TOAST · none)`);
  }
  const opt = { project: null, repeat: 1 };
  for (let i = 0; i < rest.length; i += 2) {
    if (rest[i] === "--project") opt.project = rest[i + 1];
    else if (rest[i] === "--repeat") opt.repeat = Number(rest[i + 1]);
    else fail(`unknown option «${rest[i]}»`);
  }
  return { ca, ban, tiem: tiem ?? "none", inject, ...opt };
}

/** The merge-base with origin/main: the "cu" version of every file. */
function base() {
  return execFileSync("git", ["merge-base", "HEAD", "origin/main"], { cwd: ROOT, encoding: "utf8" }).trim();
}

function source(path, ban, sha) {
  const v = VARIANTS[ban];
  if (v) {
    const text = readFileSync(join(ROOT, path), "utf8");
    if (path !== v.file) return text;
    if (text.split(v.needle).length !== 2) fail(`variant ${ban}: the wait to take out is not found once in ${path}`);
    return text.replace(v.needle, v.keep);
  }
  if (ban === "moi") return readFileSync(join(ROOT, path), "utf8");
  return execFileSync("git", ["show", `${sha}:${path}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 });
}

/** Relative imports point at the repository's files, except the copied ones, which stay next to the copy. */
function rewrite(text, from, copied) {
  return text.replace(/(\bfrom\s+|\bimport\s+)"(\.{1,2}\/[^"]+)"/g, (whole, lead, spec) => {
    const target = resolve(dirname(join(ROOT, from)), spec);
    if (copied.some((c) => join(ROOT, c).replace(/\.ts$/, "") === target)) return whole;
    return `${lead}"${target}"`;
  });
}

/** Adds one file-level beforeEach after the last top-level import. */
function withInjection(text, inject) {
  if (!inject) return text;
  const imports = [...text.matchAll(/^import\b[\s\S]*?\bfrom\s+"[^"]+";[ \t]*$/gm)];
  if (imports.length === 0) fail("no import block found to place the injection after");
  const last = imports[imports.length - 1];
  const at = last.index + last[0].length;
  const hook = `\n\n// doi-chieu injection\ntest.beforeEach(async ({ page }) => {\n  ${inject}\n});\n`;
  return text.slice(0, at) + hook + text.slice(at);
}

function measureConfig(dir, c) {
  const report = join(dir, "report.json");
  // The config sits at the repository root under a run-only name: the global setups find src/ from the config's own
  // folder (tests/e2e/lam-nong.ts reads dirname(config.configFile)). It is removed when the run ends.
  const conf = join(ROOT, `.doi-chieu-${process.pid}.config.ts`);
  const baseConf = join(ROOT, c.config);
  writeFileSync(
    conf,
    `import base from ${JSON.stringify(baseConf.replace(/\.ts$/, ""))};
const abs = (p: string) => (p.startsWith(".") ? ${JSON.stringify(ROOT)} + "/" + p.slice(2) : p);
const setup = base.globalSetup;
export default {
  ...base,
  testDir: ${JSON.stringify(dir)},
  retries: 0,
  reporter: [["list"], ["json", { outputFile: ${JSON.stringify(report)} }]],
  globalSetup: Array.isArray(setup) ? setup.map(abs) : setup ? abs(setup) : undefined,
  globalTeardown: base.globalTeardown ? abs(base.globalTeardown as string) : undefined,
  webServer: { ...(base.webServer as object), cwd: ${JSON.stringify(ROOT)} },
};
`,
  );
  return { conf, report };
}

function results(report) {
  if (!existsSync(report)) return null;
  const json = JSON.parse(readFileSync(report, "utf8"));
  const out = [];
  const walk = (suite) => {
    for (const s of suite.suites ?? []) walk(s);
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests ?? [])
        for (const r of t.results ?? []) {
          const err = (r.errors?.[0]?.message ?? r.error?.message ?? "").replace(ANSI, "");
          out.push({
            title: spec.title,
            project: t.projectName,
            status: r.status === "passed" || r.status === "skipped" ? r.status : "failed",
            error: err.split("\n").filter((l) => l.trim()).slice(0, 16).join(" ⏎ "),
          });
        }
  };
  for (const s of json.suites ?? []) walk(s);
  return out;
}

const a = args();
const c = CASES[a.ca];
const sha = base();
const dir = join(RUN_DIR, `${a.ban}-${a.ca}-${a.tiem.replace(/[^A-Za-z0-9]/g, "_")}`);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const copied = [c.spec, ...c.extra];
for (const path of copied) {
  let text = rewrite(source(path, a.ban, sha), path, copied);
  if (path === c.spec) text = withInjection(text, a.inject);
  writeFileSync(join(dir, path.split("/").pop()), text);
}
const { conf, report } = measureConfig(dir, c);
const cli = ["playwright", "test", "-c", conf, "-g", c.grep, "--workers", "1", "--retries", "0"];
if (a.project) cli.push("--project", a.project);
if (a.repeat > 1) cli.push("--repeat-each", String(a.repeat));
// How many runs the repository's config lists for this case (every project it runs in, times the repeats).
const list = spawnSync("npx", [...cli, "--list", "--reporter", "list"], { cwd: ROOT, encoding: "utf8", env: process.env });
const listed = Number(/Total: (\d+) tests? in/.exec(list.stdout ?? "")?.[1] ?? NaN);
if (process.env["DOI_CHIEU_LIST"]) {
  rmSync(conf, { force: true });
  // A dry look: the copies and the config are built, the case is listed, nothing runs.
  console.log(list.stdout.trim().split("\n").slice(-6).join("\n"));
  console.log(`listed ${listed}${list.status ? ` (list exited ${list.status}: ${(list.stderr ?? "").slice(0, 400)})` : ""}`);
  process.exit(list.status ? 2 : 0);
}
let run;
try {
  run = spawnSync("npx", cli, { cwd: ROOT, stdio: ["ignore", "inherit", "inherit"], env: process.env });
} finally {
  rmSync(conf, { force: true });
}
const got = results(report);
if (!got) fail(`no report at ${report} (playwright exited ${run.status})`);
for (const r of got) console.log(`${a.ca} ${a.ban} ${a.tiem} ${r.project} ${r.status} ${r.error}`);
console.log(
  JSON.stringify({
    ca: a.ca,
    ban: a.ban,
    tiem: a.tiem,
    base: sha,
    listed,
    passed: got.filter((r) => r.status === "passed").length,
    failed: got.filter((r) => r.status === "failed").length,
    skipped: got.filter((r) => r.status === "skipped").length,
    runs: got,
  }),
);
