// E10 of the record don-mot-khoi-mot-kieu (row NQ-C): no test that was there before lost a case or an assertion, and the
// files this row changed are green. The whole suites are run elsewhere in the same round: make check and make e2e as the
// shared suites of _acceptance/config.yaml, the browser suite with a database as E17 (chay.sh old-db). From the repository root:
//   bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh old              compare, then run the changed files: chay.sh
//                                                                        names the lane and the port of the database
//   node _acceptance/don-mot-khoi-mot-kieu/rang/old-tests.mjs --compare  the comparison alone, no test run
// The base is rang/base.txt. A file counts when this row changed it: it differs from the base and from what main already
// has. The counts are read from the parsed file, so a call in a comment or a string is none. Every run first shows the
// comparison going red on two copies kept in memory: one without a case, one without an assertion.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = readFileSync(join(HERE, "base.txt"), "utf8").trim();
const TEST_FILE = /\.(test|spec)\.tsx?$/;
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });

/** The name a call starts from: `it` of it(…), it.only(…), it.each(…)(…). */
function rootOf(callee) {
  let at = callee;
  while (!ts.isIdentifier(at)) {
    if (ts.isPropertyAccessExpression(at) || ts.isCallExpression(at)) at = at.expression;
    else if (ts.isTaggedTemplateExpression(at)) at = at.tag;
    else return "";
  }
  return at.text;
}
/** How many cases one it.each(table)(…) makes; a table written elsewhere counts as one. */
function rowsOf(callee) {
  if (!ts.isCallExpression(callee)) return 1;
  let table = callee.arguments[0];
  while (table && (ts.isAsExpression(table) || ts.isParenthesizedExpression(table)))
    table = table.expression;
  return table && ts.isArrayLiteralExpression(table) ? Math.max(1, table.elements.length) : 1;
}
const isBody = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n);

/** Cases and assertions of one test file. */
export function countsOf(name, text) {
  const counts = { cases: 0, assertions: 0 };
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const root = rootOf(node.expression);
      // A case has a name and a body; test.skip(condition, why) and test.describe(…) are none.
      const isCase =
        (root === "it" || root === "test") &&
        !/\.(describe|beforeEach|afterEach|beforeAll|afterAll|use|step)\b/.test(
          node.expression.getText(),
        ) &&
        node.arguments.length > 1 &&
        node.arguments.slice(1).some(isBody) &&
        !isBody(node.arguments[0]);
      if (isCase) counts.cases += rowsOf(node.expression);
      if (ts.isIdentifier(node.expression) && node.expression.text === "expect")
        counts.assertions += 1;
      if (/^expect\.(poll|soft)$/.test(node.expression.getText())) counts.assertions += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true));
  return counts;
}

/** What is wrong with a file against its base. */
function compare(file, before, now) {
  if (now === null) return [`${file}: gone since the base`];
  const [was, is] = [countsOf(file, before), countsOf(file, now)];
  return [
    ...(is.cases < was.cases
      ? [`${file}: fewer cases than the base (${is.cases}, not ${was.cases})`]
      : []),
    ...(is.assertions < was.assertions
      ? [`${file}: fewer assertions than the base (${is.assertions}, not ${was.assertions})`]
      : []),
  ];
}

const changedSince = (ref) =>
  new Set(git("diff", "--name-only", "--no-renames", "--diff-filter=MD", ref, "--").split("\n"));
const onMain = git("merge-base", "origin/main", "HEAD").trim();
const sinceMain = new Set(git("diff", "--name-only", "--no-renames", onMain, "--").split("\n"));
const files = [...changedSince(BASE)].filter((f) => TEST_FILE.test(f) && sinceMain.has(f));
if (files.length === 0) {
  console.error("no old test file changed since the base: nothing was compared");
  process.exit(1);
}

const problems = [];
for (const file of files) {
  const before = git("show", `${BASE}:${file}`);
  const now = existsSync(file) ? readFileSync(file, "utf8") : null;
  const [was, is] = [countsOf(file, before), now === null ? null : countsOf(file, now)];
  console.log(
    `${file}: cases ${was.cases} → ${is?.cases ?? "-"}, assertions ${was.assertions} → ${is?.assertions ?? "-"}`,
  );
  problems.push(...compare(file, before, now));
}

// The red direction, on copies in memory: the base against itself without its first case, and without one assertion.
const sample = files.find((f) => countsOf(f, git("show", `${BASE}:${f}`)).cases > 1);
const text = git("show", `${BASE}:${sample}`);
const withoutCase = text.replace(/^(\s*)(it|test)(\(|\.each)/m, "$1void (0 as never as typeof $2)$3");
const withoutAssertion = text.replace(/\bexpect\(/, "String(");
for (const [copy, says] of [
  [withoutCase, `${sample}: fewer cases than the base`],
  [withoutAssertion, `${sample}: fewer assertions than the base`],
]) {
  const found = compare(sample, text, copy);
  if (!found.some((p) => p.startsWith(says))) {
    problems.push(`the comparison did not go red on a copy: ${says}`);
  } else console.log(`red on a copy, as it should be: ${says}`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${files.length} old test files: none lost a case or an assertion`);
if (process.argv.includes("--compare")) process.exit(0);
if (!process.env.DB_LANE || !process.env.DB_PORT) {
  console.error("DB_LANE and DB_PORT are not set: run this through chay.sh old");
  process.exit(2);
}

const runWith = (env, ...command) => {
  console.log(`\n$ ${command.join(" ")}`);
  const { status } = spawnSync(command[0], command.slice(1), {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
  if (status !== 0) process.exit(status ?? 1);
};
const run = (...command) => runWith({}, ...command);
const DB = "playwright.db.config.ts";
// The unit configuration leaves tests/db out, and vitest says nothing of a file it was given and leaves out: the database
// tests go by their own configuration. A file that belongs to no kind stops the run instead of going by unrun.
const kindOf = (f) => {
  if (f.startsWith("tests/e2e-db/")) return "e2e-db";
  if (f.startsWith("tests/e2e/")) return "e2e";
  if (f.startsWith("tests/db/")) return f.endsWith(".db.test.ts") ? "db" : "none";
  return /\.test\.tsx?$/.test(f) ? "unit" : "none";
};
const homeless = files.filter((f) => kindOf(f) === "none");
if (homeless.length > 0) {
  console.error(`no command runs these test files: ${homeless.join(", ")}`);
  process.exit(1);
}
const of = (kind) => files.filter((f) => existsSync(f) && kindOf(f) === kind);
const [unit, stored, db, web] = ["unit", "db", "e2e-db", "e2e"].map(of);
if (unit.length > 0) run("npx", "vitest", "run", ...unit, "--coverage.enabled=false");
if (stored.length > 0) run("npx", "vitest", "run", "--config", "vitest.db.config.ts", ...stored);
if (db.length > 0) run("npx", "playwright", "test", "-c", DB, ...db);
// The sample company: with a DATABASE_URL (a .env.local in the checkout) its pages would open the sign-in page.
if (web.length > 0) runWith({ DATABASE_URL: "" }, "npx", "playwright", "test", ...web);
