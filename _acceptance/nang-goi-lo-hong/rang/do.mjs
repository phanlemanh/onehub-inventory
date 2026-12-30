#!/usr/bin/env node
// Measures of nang-goi-lo-hong, one per call, run from any folder of a checkout installed with `npm ci`.
//   node do.mjs canh-bao   E1: npm's advisories. The old versions must raise them (control), this lockfile none
//   node do.mjs goi        E2: which packages moved, and that what is installed is what the lockfile says
//   node do.mjs luat       E3: each lint rule group still reaches the files its pattern names
//   node do.mjs cai        E4: the component installer still writes a component, offline, in a scratch project
// canh-bao asks the npm registry, so it needs the network. Everything it writes goes under .acceptance-runs/.
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, join, matchesGlob, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RUN = join(ROOT, ".acceptance-runs", "nang-goi-lo-hong");
/** The three packages with an advisory: the version main had, and the first version none of the advisories names. */
const HELD = {
  vite: { old: "8.3.6", from: "8.3.7" },
  "cross-spawn": { old: "7.0.6", from: "7.1.1" },
  minimatch: { old: "10.2.6", from: "11.0.10" },
};
/** Every entry of the lockfile this row moves, from and to; null where there was none, or there is none any more. */
const MOVES = JSON.parse(readFileSync(new URL("./goi-doi.json", import.meta.url), "utf8"));
/** The one file of a development package the product's stylesheet takes in (src/app/globals.css), as shadcn 4.23.0 had it. */
const SHARED_CSS = {
  path: "node_modules/shadcn/dist/tailwind.css",
  sha256: "4c371f7a1ff5d219ae2f7ff28bd256b4346fd546fe46fbae22092e57db2f0fae",
};

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

function bad(eval_, problems) {
  for (const p of problems) console.error(`${eval_}: ${p}`);
  process.exit(1);
}

/** Is version a at least b? Plain x.y.z only, which is all this row pins. */
function atLeast(a, b) {
  const [x, y] = [a, b].map((v) => v.split("-")[0].split(".").map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return true;
}

function scratch(name) {
  const dir = join(RUN, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

/** npm's answer for one lockfile: advisories by the package that has them, and the total. */
function audit(dir) {
  // The machine's own settings may leave development packages out; these three put them back.
  const all = ["--include=dev", "--include=optional", "--include=peer"];
  const run = spawnSync("npm", ["audit", "--package-lock-only", "--json", ...all], {
    cwd: dir,
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  let json;
  try {
    json = JSON.parse(run.stdout);
  } catch {
    json = null;
  }
  if (!json?.metadata) {
    console.error(
      `E1: npm audit gave no answer in ${dir}: ${(run.stdout + run.stderr).slice(0, 400)}`,
    );
    process.exit(2);
  }
  const by = {};
  for (const [name, v] of Object.entries(json.vulnerabilities))
    for (const via of v.via)
      if (typeof via === "object") (by[name] ??= []).push(via.url.split("/").pop());
  return { by, total: json.metadata.vulnerabilities.total };
}

function canhBao() {
  // The control is built here and not kept in the record: a lockfile in git with these versions would raise the alarm again.
  const dir = scratch("goi-cu");
  const deps = Object.fromEntries(Object.entries(HELD).map(([n, v]) => [n, v.old]));
  const packages = { "": { name: "goi-cu", version: "0.0.0", devDependencies: deps } };
  for (const [n, v] of Object.entries(deps))
    packages[`node_modules/${n}`] = { version: v, dev: true };
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ name: "goi-cu", version: "0.0.0", private: true, devDependencies: deps }),
  );
  writeFileSync(
    join(dir, "package-lock.json"),
    JSON.stringify({ name: "goi-cu", version: "0.0.0", lockfileVersion: 3, packages }),
  );
  const old = audit(dir);
  const silent = Object.keys(HELD).filter((n) => !old.by[n]);
  if (silent.length)
    bad(
      "E1",
      silent.map((n) => `the control raises nothing for ${n} ${HELD[n].old}`),
    );
  console.log(
    `E1: bản cũ có cảnh báo ở cả ba gói (${Object.values(old.by).flat().length} cảnh báo)`,
  );
  for (const where of [".", "services/zalo"]) {
    const now = audit(join(ROOT, where));
    const left = Object.entries(now.by).map(
      ([n, ids]) => `${where}: ${n} still has ${ids.join(", ")}`,
    );
    if (left.length || now.total) bad("E1", [...left, `${where}: npm counts ${now.total}`]);
    console.log(`E1: ${where === "." ? "gốc kho" : where} không còn cảnh báo nào`);
  }
}

/** What is wrong with the moves from one lockfile to another: anything but the table, and anything that ships. */
function moveProblems(before, after, table) {
  const out = [];
  const paths = new Set([...Object.keys(before), ...Object.keys(after), ...Object.keys(table)]);
  for (const path of paths) {
    if (path === "") continue;
    const [from, to] = [before[path]?.version ?? null, after[path]?.version ?? null];
    const [wantFrom, wantTo] = table[path] ?? [from, from];
    if (from !== wantFrom || to !== wantTo)
      out.push(`${path} goes ${from} → ${to}, the row says ${wantFrom} → ${wantTo}`);
    if (from !== to && !(after[path] ?? before[path]).dev)
      out.push(`a package of the running product moved: ${path}`);
  }
  return out;
}

/** The merge-base with main, its lockfile, and whether main already holds this row. */
function baseOf() {
  try {
    const base = git("merge-base", "HEAD", "origin/main").trim();
    const before = JSON.parse(git("show", `${base}:package-lock.json`)).packages;
    const merged =
      git("ls-tree", "--name-only", base, "_acceptance/nang-goi-lo-hong/contract.md").trim() !== "";
    return { base, before, merged };
  } catch (e) {
    console.error(
      `E2: origin/main or its history cannot be read here, run git fetch: ${String(e.message).split("\n")[0]}`,
    );
    process.exit(2);
  }
}

function goi() {
  const now = read("package-lock.json").packages;
  const problems = [];
  for (const [path, p] of Object.entries(now)) {
    if (path === "") continue;
    for (const [name, v] of Object.entries(HELD)) {
      // eslint's own plugins keep minimatch 3, which no advisory names.
      const old3 = name === "minimatch" && p.version.startsWith("3.");
      if (`/${path}`.endsWith(`/node_modules/${name}`) && !old3 && !atLeast(p.version, v.from))
        problems.push(`${path} is ${p.version}, wanted ${v.from} or later`);
    }
    // Every package, not only the ones that moved: the suites of this round run on what is installed.
    const file = join(ROOT, path, "package.json");
    if (!existsSync(file)) {
      if (!p.optional) problems.push(`${path} is not installed: run npm ci`);
      continue;
    }
    const here = JSON.parse(readFileSync(file, "utf8")).version;
    if (here !== p.version)
      problems.push(`${path} is installed at ${here}, the lockfile says ${p.version}: run npm ci`);
  }
  const { base, before, merged } = baseOf();
  // Once main holds the row, another row may move other packages: only what is above is still asked for.
  if (!merged) {
    problems.push(...moveProblems(before, now, MOVES));
    const css = createHash("sha256")
      .update(readFileSync(join(ROOT, SHARED_CSS.path)))
      .digest("hex");
    if (css !== SHARED_CSS.sha256)
      problems.push(
        `${SHARED_CSS.path} is not the file of shadcn 4.23.0: the product's look may change`,
      );
  }

  // The red direction, on made-up moves of the real table.
  const vite = "node_modules/vite";
  const table = { [vite]: ["8.3.6", "8.3.7"] };
  const lock = (path, version, dev = true) => ({ [path]: { version, dev } });
  const right = [lock(vite, "8.3.6"), lock(vite, "8.3.7")];
  if (moveProblems(...right, table).length) problems.push("the right move is refused");
  const wrong = [
    ["node_modules/vite goes 8.3.6 → 9.0.0", [lock(vite, "8.3.6"), lock(vite, "9.0.0")]],
    ["node_modules/vite goes 8.3.6 → 8.3.6", [lock(vite, "8.3.6"), lock(vite, "8.3.6")]],
    ["node_modules/next goes", [right[0], { ...right[1], ...lock("node_modules/next", "16.4.3") }]],
    [
      "a package of the running product moved",
      [lock(vite, "8.3.6", undefined), { [vite]: { version: "8.3.7" } }],
    ],
  ];
  for (const [want, [a, b]] of wrong)
    if (!moveProblems(a, b, table).some((p) => p.startsWith(want)))
      problems.push(`a wrong move went through: ${want}`);

  if (problems.length) bad("E2", problems.slice(0, 30));
  console.log(
    `E2: ${Object.keys(now).length - 1} mục của bộ khoá khớp bản đã cài, ba gói ở bản đã vá, ${wrong.length} lần đổi sai đều bị gọi tên`,
  );
  console.log(
    merged
      ? `E2: hàng đã vào nhánh chính (${base.slice(0, 9)})`
      : `E2: đúng ${Object.keys(MOVES).length} mục đổi như bảng, đều là gói phát triển, tệp kiểu dùng chung giữ nguyên (so với ${base.slice(0, 9)})`,
  );
}

async function luat() {
  const { ESLint } = createRequire(join(ROOT, "package.json"))("eslint");
  const eslint = new ESLint({ cwd: ROOT });
  const ui = [
    "src/app/**/*.{ts,tsx}",
    "src/components/**/*.{ts,tsx}",
    "src/modules/*/ui/**/*.{ts,tsx}",
  ];
  const vendor = ["src/components/ui/**", "src/components/reui/**", "src/hooks/use-mobile.ts"];
  const layers = ["templates", "candidate", "core", "ui"].map(
    (d) => `src/components/${d}/**/*.{ts,tsx}`,
  );
  const probes = ["_acceptance/*/rang/**"];
  // The groups of eslint.config.js, read a second time by Node's own matcher: [name, rule, on or off, the files].
  const any = (f, globs) => globs.some((g) => matchesGlob(f, g));
  const cleanup = "import/no-anonymous-default-export";
  const probe = (f) => any(f, probes);
  const fromNext = [cleanup, "react-hooks/rules-of-hooks", "react-hooks/set-state-in-effect"];
  const groups = [
    ["screens and components", "shadcn/no-restyle", true, (f) => any(f, ui) && !any(f, vendor)],
    ["layers of components", "no-restricted-imports", true, (f) => any(f, layers)],
    ["probes of a round", "@typescript-eslint/no-unused-vars", false, probe],
    ["plain Node files", cleanup, false, (f) => any(f, ["**/*.mjs", "tools/**/*.js"]) || probe(f)],
    [
      "the design tool",
      "react-hooks/rules-of-hooks",
      false,
      (f) => any(f, ["tools/design-assembly/**"]),
    ],
    [
      "one vendor hook",
      "react-hooks/set-state-in-effect",
      false,
      (f) => f === "src/hooks/use-mobile.ts",
    ],
  ];
  const files = git("ls-files", "*.ts", "*.tsx", "*.mts", "*.mjs", "*.cjs", "*.js")
    .split("\n")
    .filter(Boolean);
  const seen = groups.map(() => 0);
  const checked = [];
  let ignored = 0;
  const problems = [];
  for (const f of files) {
    const skip = any(f, ["src/generated/**", "src/components/reui/**"]) || f === "next-env.d.ts";
    if ((await eslint.isPathIgnored(f)) !== skip)
      problems.push(`${f}: ignored is ${!skip}, the pattern says ${skip}`);
    if (skip) {
      ignored += 1;
      continue;
    }
    checked.push(f);
    const rules = (await eslint.calculateConfigForFile(f))?.rules ?? {};
    groups.forEach(([name, rule, on, reaches], i) => {
      // The last three groups switch off rules of eslint-config-next, whose own pattern leaves .cjs files out.
      if (f.endsWith(".cjs") && fromNext.includes(rule)) return;
      const level = Array.isArray(rules[rule]) ? rules[rule][0] : (rules[rule] ?? 0);
      const isOn = level !== 0 && level !== "off";
      const want = reaches(f) ? on : !on;
      if (reaches(f)) seen[i] += 1;
      if (isOn !== want)
        problems.push(
          `${f}: ${rule} is ${isOn ? "on" : "off"}, the group «${name}» wants it ${want ? "on" : "off"}`,
        );
    });
  }
  // What `eslint .` finds by walking the folders, with every rule left out: a file it never opens is a file nobody checks.
  const walk = new ESLint({ cwd: ROOT, ruleFilter: () => false });
  const opened = new Set((await walk.lintFiles(["."])).map((r) => r.filePath));
  const unread = checked.filter((f) => !opened.has(join(ROOT, f)));
  problems.push(...unread.map((f) => `${f}: eslint . never opens it`));
  // Folders outside git that the lint must leave alone, each by a file that could stand there.
  const outside = [
    ".next",
    "dist",
    "coverage",
    "node_modules",
    "playwright-report",
    "test-results",
    ".acceptance-runs",
    ".claude/worktrees",
  ];
  for (const d of outside)
    if (!(await eslint.isPathIgnored(`${d}/x/y.ts`)))
      problems.push(`${d}/ is no longer left alone`);
  // A group that reaches nothing proves nothing.
  groups.forEach(
    ([name], i) => seen[i] === 0 && problems.push(`the group «${name}» reaches no file`),
  );
  if (ignored === 0) problems.push("no ignored file was seen");
  // The red direction: a rule broken on purpose, in a file name of the first group, must be reported.
  const text = `export function Thu() {\n  return <div style={{ color: "red" }} />;\n}\n`;
  const [planted] = await eslint.lintText(text, { filePath: join(ROOT, "src/app/thu-luat.tsx") });
  if (!planted.messages.some((m) => m.ruleId === "shadcn/no-inline-styles"))
    problems.push("a planted inline style is not reported");
  if (problems.length) bad("E3", problems.slice(0, 20));
  console.log(
    `E3: ${files.length} tệp nhận đúng luật ở sáu nhóm (${seen.join(" · ")}), eslint . mở đủ ${checked.length} tệp, ${ignored} tệp bỏ qua đúng chỗ`,
  );
}

async function cai() {
  const dir = scratch("cai-thu");
  for (const d of ["src/app", "src/lib"]) mkdirSync(join(dir, d), { recursive: true });
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  cpSync(join(ROOT, "components.json"), join(dir, "components.json"));
  const write = (p, v) =>
    writeFileSync(join(dir, p), typeof v === "string" ? v : JSON.stringify(v));
  write("package.json", {
    name: "cai-thu",
    private: true,
    dependencies: { next: "16.0.0", react: "19.0.0", tailwindcss: "4.0.0" },
  });
  write("tsconfig.json", {
    compilerOptions: { jsx: "preserve", baseUrl: ".", paths: { "@/*": ["./src/*"] } },
  });
  write("src/app/globals.css", '@import "tailwindcss";\n');
  write("src/lib/utils.ts", 'export const cn = (...a: string[]) => a.join(" ");\n');
  // The import below is written the registry's way; the installer rewrites it to this repository's alias.
  const content = `import { cn } from "@/registry/new-york/lib/utils"\n\nexport function Thu({ className }: { className?: string }) {\n  return <button className={cn("ml-2", className)} />\n}\n`;
  write("item.json", {
    name: "thu",
    type: "registry:ui",
    files: [{ path: "ui/thu.tsx", type: "registry:ui", content }],
    cssVars: { light: { thu: "oklch(0.5 0 0)" } },
  });
  // No network: the registry is this server, and every other host goes to it as a proxy, which refuses and keeps the name.
  const none = { light: {}, dark: {} };
  const colors = {
    inlineColors: none,
    cssVars: none,
    inlineColorsTemplate: "",
    cssVarsTemplate: "",
  };
  const asked = [];
  const server = createServer((req, res) => {
    const known = req.url === "/r/colors/neutral.json";
    if (!known) asked.push(req.url);
    res.writeHead(known ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify(known ? colors : {}));
  });
  server.on("connect", (req, socket) => {
    asked.push(req.url);
    socket.destroy();
  });
  await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
  const here = `http://127.0.0.1:${server.address().port}`;
  const env = {
    ...process.env,
    npm_config_offline: "true",
    REGISTRY_URL: `${here}/r`,
    NO_PROXY: "127.0.0.1",
    no_proxy: "127.0.0.1",
  };
  for (const n of ["HTTPS_PROXY", "https_proxy", "HTTP_PROXY", "http_proxy"]) env[n] = here;
  const cli = join(ROOT, "node_modules/shadcn/dist/index.js");
  const run = await new Promise((done) => {
    const child = spawn(process.execPath, [cli, "add", "./item.json", "--yes"], {
      cwd: dir,
      env,
      timeout: 120_000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let text = "";
    child.stdout.on("data", (d) => (text += d));
    child.stderr.on("data", (d) => (text += d));
    child.on("close", (status) => done({ status, text }));
  });
  server.closeAllConnections();
  server.close();
  const made = join(dir, "src/components/ui/thu.tsx");
  const problems = [];
  if (run.status !== 0)
    problems.push(`the installer exited ${run.status}: ${run.text.slice(-600)}`);
  if (asked.length) problems.push(`the installer asked the network for ${asked.join(", ")}`);
  if (!existsSync(made)) problems.push("the component was not written");
  else if (!readFileSync(made, "utf8").includes('from "@/lib/utils"'))
    problems.push("the component's import was not rewritten");
  if (!readFileSync(join(dir, "src/app/globals.css"), "utf8").includes("--thu: oklch(0.5 0 0)"))
    problems.push("the stylesheet did not get the colour");
  if (problems.length) bad("E4", problems);
  console.log(
    "E4: bộ cài thành phần ghi tệp, đổi đường nhập và thêm màu như trước, không hỏi ra mạng",
  );
}

const calls = { "canh-bao": canhBao, goi, luat, cai };
const call = calls[process.argv[2]];
if (!call) {
  console.error(`usage: do.mjs ${Object.keys(calls).join("|")}`);
  process.exit(2);
}
await call();
