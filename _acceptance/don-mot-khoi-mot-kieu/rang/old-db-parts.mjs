// E17 of the record don-mot-khoi-mot-kieu (row NQ-C): the three parts of the browser suite hold every test of the whole suite,
// each once. chay.sh old-db runs this before any part and gives its plan on standard input, «<part> <size> <half>» a line. Both
// sides are what `playwright --list` prints, so nothing is counted by hand. Every run first shows the comparison going red on
// copies kept in memory: one part taken away, for each part, and one line of the plan run twice.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/** These sign the test people in. Playwright runs them again in each run that needs them. */
const SIGN_IN = /^\[(phien|vai)\] /;

const lines = (command, args) =>
  execFileSync(command, args, { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n");
/** The tests of one run, «[project] › file:line:column › title». */
const listed = (args = []) =>
  lines("npx", ["playwright", "test", "-c", "playwright.db.config.ts", "--list", ...args])
    .map((line) => line.trim())
    .filter((line) => /^\[[^\]]+\] › /.test(line));

/** What is wrong with the runs of the parts against the whole suite. */
function problems(whole, runs) {
  const times = new Map(whole.map((test) => [test, 0]));
  const found = [];
  for (const { tests } of runs)
    for (const test of tests)
      if (times.has(test)) times.set(test, times.get(test) + 1);
      else found.push(`not in the whole suite: ${test}`);
  for (const [test, n] of times)
    if (n === 0) found.push(`in no part: ${test}`);
    else if (n > 1 && !SIGN_IN.test(test)) found.push(`in ${n} runs: ${test}`);
  if (whole.length === 0) found.push("the whole suite is empty");
  return found;
}

const plan = readFileSync(0, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => line.split(" "));
const whole = listed();
const runs = plan.map(([part, size, half]) => ({
  part,
  tests: listed(lines("bash", ["db/scripts/ci-db.sh", "--lua-chon", size, half]).filter(Boolean)),
}));
const parts = [...new Set(runs.map(({ part }) => part))];

const copies = [
  ...parts.map((gone) => [`part ${gone} taken away`, runs.filter(({ part }) => part !== gone)]),
  ["one run twice", [...runs, runs[0]]],
];
for (const [what, copy] of copies) {
  const wrong = problems(whole, copy);
  if (wrong.length === 0) {
    console.error(`old-db: the comparison did not see ${what}`);
    process.exit(1);
  }
  console.log(`red on a copy, as it should be: ${what}: ${wrong.length} tests, the first ${wrong[0]}`);
}

const wrong = problems(whole, runs);
if (wrong.length > 0) {
  console.error(`old-db: the parts are not the whole suite, ${wrong.length} tests:`);
  for (const one of wrong.slice(0, 20)) console.error(`  ${one}`);
  process.exit(1);
}
for (const one of parts) {
  const own = runs.filter(({ part }) => part === one).flatMap(({ tests }) => tests);
  console.log(`old-db: part ${one}: ${own.filter((test) => !SIGN_IN.test(test)).length} tests`);
}
const signIn = whole.filter((test) => SIGN_IN.test(test)).length;
console.log(
  `old-db: the whole suite has ${whole.length} tests; ${whole.length - signIn} are in one part each, ${signIn} sign people in wherever they are needed`,
);
