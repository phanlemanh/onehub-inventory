// Reads one break lot's Playwright JSON report. Usage: node pha-doc.mjs <report> <sizes> <title=>message>…
// Every aimed case must have run at every size, each run red, and each red must carry that case's own message in its
// error text (the code Playwright prints beside an error is not read). Anything else is named and fails the lot.
import { readFileSync } from "node:fs";

const [, , report, sizes, ...aims] = process.argv;
const runs = [];
const walk = (suite) => {
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests)
      runs.push({
        title: spec.title,
        size: t.projectName,
        status: t.results.at(-1)?.status,
        said: (t.results.at(-1)?.errors ?? [])
          .map((e) => (e.message ?? "").split(/\n\s*(?:>|\d+ \|)/u)[0])
          .join("\n"),
      });
  for (const child of suite.suites ?? []) walk(child);
};
for (const suite of JSON.parse(readFileSync(report, "utf8")).suites) walk(suite);

const problems = aims.flatMap((aim) => {
  const [title, message] = aim.split("=>");
  const mine = runs.filter((r) => r.title === title);
  if (mine.length !== Number(sizes)) return [`${title}: chay ${mine.length} luot, can ${sizes}`];
  return mine
    .filter((r) => r.status === "passed" || r.status === "skipped" || !new RegExp(message, "u").test(r.said))
    .map((r) => `${title} [${r.size}]: ${r.status}, khong co «${message}»`);
});
const stray = runs.filter((r) => !aims.some((aim) => aim.split("=>")[0] === r.title));
for (const r of stray) problems.push(`ca ngoai lo: ${r.title}`);
console.log(`${runs.length - problems.length}/${aims.length * Number(sizes)} luot do dung thong diep`);
for (const p of problems) console.log(`  ${p}`);
process.exit(problems.length === 0 && runs.length > 0 ? 0 : 1);
