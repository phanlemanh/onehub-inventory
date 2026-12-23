// E5 of nap-tep-trang-dau-qua-dai: the old tests of the import module against the point the branch left main. Every line
// removed, changed or added is red, but the ones of the twelve approved assertions, listed line by line in
// doi-khang-dinh.md. The browser test on a database is read from CI (ci-e2e-db.json).
// node doi-chieu.mjs [--base <ref>] · --tu-kiem runs the three red directions on temporary copies.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const E2E = "tests/e2e-db/nhap-excel.spec.ts";
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });

/** file → its approved lines, «-old» and «+new», in the order of the file. */
export function approved() {
  const out = new Map();
  const md = readFileSync(join(HERE, "doi-khang-dinh.md"), "utf8");
  for (const [, file, lines] of md.matchAll(/^### `([^`]+)`\n[\s\S]*?```diff\n([\s\S]*?)```/gm))
    out.set(file, lines.trimEnd().split("\n"));
  return out;
}

/** The lines that differ between two texts, «-old» and «+new». */
function changed(before, now) {
  const dir = mkdtempSync(join(tmpdir(), "doi-chieu-"));
  try {
    writeFileSync(join(dir, "a"), before);
    writeFileSync(join(dir, "b"), now);
    const r = spawnSync("git", ["diff", "--no-index", "-U0", join(dir, "a"), join(dir, "b")], {
      encoding: "utf8",
      maxBuffer: 1 << 28,
    });
    if (r.status > 1) throw new Error(r.stderr);
    // Everything before the first hunk is the header of the diff.
    const body = r.stdout.split("\n");
    const from = body.findIndex((l) => l.startsWith("@@"));
    return from < 0 ? [] : body.slice(from).filter((l) => /^[-+]/.test(l));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** What is wrong with one old test file: each line past the approved ones, and each approved one not found. */
export function wrongIn(file, before, now, allowed) {
  const got = changed(before, now);
  const left = [...(allowed.get(file) ?? [])];
  const wrong = [];
  for (const line of got) {
    const at = left.indexOf(line);
    if (at < 0) wrong.push(`${file}: not approved: ${line}`);
    else left.splice(at, 1);
  }
  for (const line of left) wrong.push(`${file}: approved but not there: ${line}`);
  return wrong;
}

function selfCheck(base) {
  const allowed = approved();
  const file = "tests/nhap-tep-hinh-dang-man.test.tsx";
  const before = git("show", `${base}:${file}`);
  const now = readFileSync(file, "utf8");
  if (wrongIn(file, before, now, allowed).length) throw new Error("the file is red before any change");
  const swap = (a, b) => {
    if (!now.includes(a)) throw new Error(`nothing to change: ${a}`);
    return now.replace(a, b);
  };
  const dropped = '    expect((big as HTMLButtonElement).disabled).toBe(true);\n';
  const cases = [
    ["an expect removed", swap(dropped, ""), dropped.trimEnd()],
    ["6_000 rows lowered to 4_000", swap("manyRows(6_000)", "manyRows(4_000)"), "manyRows(4_000)"],
    ["a skip added", swap('  it("control: every sheet', '  it.skip("control: every sheet'), "it.skip("],
  ];
  let bad = 0;
  for (const [what, text, named] of cases) {
    const wrong = wrongIn(file, before, text, allowed);
    const ok = wrong.some((w) => w.includes(named));
    console.log(`${ok ? "red as it must be" : "NOT RED"}: ${what}${ok ? ` — ${wrong[0]}` : ""}`);
    if (!ok) bad += 1;
  }
  return bad;
}

function ciProblems(head) {
  const path = join(HERE, "ci-e2e-db.json");
  if (!existsSync(path)) return ["ci-e2e-db.json is missing: no CI run of the database browser test"];
  const ci = JSON.parse(readFileSync(path, "utf8"));
  if (ci.conclusion !== "success") return [`the CI run ${ci.run_id} is «${ci.conclusion}»`];
  const moved = git("diff", "--name-only", ci.sha, head, "--", "src", "tests").trim();
  return moved ? [`src or tests changed since the CI run on ${ci.sha}:\n${moved}`] : [];
}

const argOf = (name) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? null : process.argv[i + 1];
};
const head = git("rev-parse", "HEAD").trim();
const base = argOf("--base") ?? git("merge-base", "origin/main", "HEAD").trim();

if (process.argv.includes("--tu-kiem")) process.exit(selfCheck(base) ? 1 : 0);

const problems = [];
if (base === head) {
  console.log("the branch is in main: no base to compare the old tests with");
} else {
  const allowed = approved();
  const old = git("grep", "-lE", "modules/imports", base, "--", "tests/*.test.ts", "tests/*.test.tsx")
    .trim()
    .split("\n")
    .map((l) => l.slice(base.length + 1))
    .filter((f) => !/^tests\/(db|e2e|e2e-db)\//.test(f));
  for (const f of allowed.keys())
    if (f !== E2E && !old.includes(f)) problems.push(`${f}: approved, but not a test of the module`);
  for (const file of [...old, E2E]) {
    if (!existsSync(file)) problems.push(`${file}: removed`);
    else
      problems.push(
        ...wrongIn(file, git("show", `${base}:${file}`), readFileSync(file, "utf8"), allowed),
      );
  }
  console.log(`compared ${old.length + 1} old test files with ${base.slice(0, 8)}`);
}
problems.push(...ciProblems(head));
for (const p of problems) console.error(p);
process.exit(problems.length ? 1 : 0);
