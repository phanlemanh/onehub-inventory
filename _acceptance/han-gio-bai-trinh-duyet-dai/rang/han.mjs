// E2 (AC-2): the budget Playwright itself gives each test, read from its own list, with CI set and without.
// The list knows the budget of the config and of a group; one set inside a test is read from the source, where none may
// ask for CI. Without CI every test keeps the budget it had. With CI the shared 30 s are 90 s and nothing else moves.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OWN = 30_000;
const ON_CI = 90_000;
const COLOURS = /^chuan-hoa-mau\.spec\.ts › AC-2 · one colour per status everywhere ›/;
const COLOURS_MS = 120_000;

function budgets(ci) {
  const dir = mkdtempSync(join(tmpdir(), "han-gio-"));
  const file = join(dir, "list.json");
  const { CI: _, ...rest } = process.env;
  const env = { ...rest, PLAYWRIGHT_JSON_OUTPUT_FILE: file, ...(ci && { CI: "1" }) };
  const run = spawnSync("npx", ["playwright", "test", "--list", "--reporter=json"], { env, encoding: "utf8", maxBuffer: 64 << 20 });
  if (run.status !== 0) throw new Error(`playwright --list: ${run.status}\n${run.stderr}`);
  const out = new Map();
  const walk = (suite, path) => {
    for (const s of suite.suites ?? []) walk(s, [...path, s.title]);
    for (const spec of suite.specs ?? [])
      for (const t of spec.tests) out.set(`${[...path, spec.title].join(" › ")} [${t.projectName}]`, t.timeout);
  };
  for (const s of JSON.parse(readFileSync(file, "utf8")).suites) walk(s, [s.title]);
  rmSync(dir, { recursive: true });
  return out;
}

/** What is wrong with the budgets of a run on CI beside those of a run on one's own machine. */
function wrong(own, ci) {
  const out = own.size === ci.size ? [] : [`${own.size} tests on one's own machine, ${ci.size} on CI`];
  for (const [name, ms] of own) {
    const want = ms === OWN ? ON_CI : ms;
    if (ci.get(name) !== want) out.push(`${name}: ${ci.get(name)} on CI, want ${want}`);
    if (COLOURS.test(name) && ms !== COLOURS_MS) out.push(`${name}: ${ms}, want ${COLOURS_MS}`);
  }
  return out;
}

/** The budgets set inside the tests, and those of them that ask where they run. */
const LINE = /\b(?:test\.setTimeout|testInfo\.setTimeout|test\.slow|describe\.configure)\(/;
const asksCi = (text) => /process\.env(?:\.CI\b|\["CI"\])/.test(text);
const sources = readdirSync("tests/e2e", { recursive: true })
  .filter((f) => f.endsWith(".ts"))
  .map((f) => [f, readFileSync(join("tests/e2e", f), "utf8")]);
const inside = sources.flatMap(([, text]) => text.split("\n").filter((l) => LINE.test(l))).length;

const own = budgets(false);
const ci = budgets(true);
const count = (m, ms) => [...m.values()].filter((v) => v === ms).length;
const coloured = [...own.keys()].filter((n) => COLOURS.test(n)).length;
const faults = wrong(own, ci);
if (count(own, OWN) === 0) faults.push("no test has the shared budget: the reading proves nothing");
if (coloured === 0) faults.push("the group of colours was not found");
for (const [f, text] of sources) if (asksCi(text)) faults.push(`tests/e2e/${f} asks whether it runs on CI`);
if (inside === 0) faults.push("no budget inside a test was found: the reading proves nothing");
if (!asksCi('test.setTimeout(process.env["CI"] ? 1 : 2)')) faults.push("blind to a budget that asks for CI");
// Red directions: a CI that was never given its budget, and one that lost a test.
if (!wrong(own, own).some((f) => f.endsWith(`${OWN} on CI, want ${ON_CI}`))) faults.push("blind to a CI left at 30 s");
if (!wrong(own, new Map([...ci].slice(1))).length) faults.push("blind to a lost test");
if (faults.length) {
  for (const f of faults.slice(0, 20)) console.error(`E2: ${f}`);
  process.exit(1);
}
console.log(
  `E2: ${own.size} tests; the config or a group gives ${count(own, OWN)} of them 30 s here and 90 s on CI, and ${own.size - count(own, OWN)} the same in both; ` +
    `${coloured} of the colours have 120 s; none of the ${inside} budgets set in tests/e2e asks for CI`,
);
