// E4 (AC-4): in tests/e2e, no test reads the page heading while a streamed page may still hold two of them.
// Usage: node kiem-h1.mjs [--tep <repo path>=<copy>]...
// A read is a line that uses an unscoped page heading — `page.locator("h1")` or `page.getByRole("heading", { level: 1 })`
// with no name — in any call other than the wait itself. Walking up from the read, a wait must come before the first
// navigation (goto, click, reload, waitForURL, back, forward) or the start of the test or helper: `toHaveCount(1)` on
// a page heading, or one of the repo's waits for a streamed page (pageReady, pageShown, blocksGone, or a count of
// `[hidden][id^="S:"]`). A read in a line that also filters the heading by name is out of the class (strict mode cannot
// see two of them) and is not counted; reads listed in rang/h1-mien.json are skipped with the reason printed.
// Exit 0 when every read waits; 1 with «đọc h1 không chờ một thẻ: <file>:<line>» per read; 2 when nothing is read.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const args = process.argv.slice(2);
const copies = Object.fromEntries(args.flatMap((a, i) => (a === "--tep" ? [args[i + 1].split("=")] : [])));
const mien = JSON.parse(readFileSync(join(here, "h1-mien.json"), "utf8"));

const HEADING = /page\.locator\(\s*["'`]h1["'`]\s*\)|page\.getByRole\(\s*["']heading["']\s*,\s*\{\s*level:\s*1\s*\}\s*\)/;
const NAMED = /getByRole\(\s*["']heading["']\s*,\s*\{[^}]*name:/;
const STREAM_WAIT = /\bpageReady\(|\bpageShown\(|\bblocksGone\(|\[hidden\]\[id\^=\\?["']S:/;
// Every way a test can move to another page (the matrix in design.md): goto, reload, goBack, goForward, waitForURL,
// click, dblclick, tap, check, selectOption, pressing Enter (on a locator or the keyboard), and setting location in
// page.evaluate.
const NAV =
  /\.(goto|reload|goBack|goForward|waitForURL)\(|\.(click|dblclick|tap|check|selectOption)\(|\.press\(\s*["'][^"']*Enter["']|location(\.href)?\s*=|location\.(assign|replace)\(/;
const START = /^\s*(test|it)(\.\w+)?\(|^\s*(export\s+)?(async\s+)?function\b|^\s*(const|let)\s+\w+\s*=\s*async\b/;

const files = execFileSync("git", ["ls-files", "tests/e2e"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((f) => /\.(ts|tsx)$/.test(f));
let reads = 0;
let skipped = 0;
const errors = [];
for (const file of files) {
  const path = copies[file] ?? join(root, file);
  const lines = readFileSync(path, "utf8").split("\n");
  // A name bound to the page heading itself (`const heading = page.locator("h1");`, not a value read from it) is a page
  // heading until the next test or helper starts. It counts where it is used as a value: `h1.count()`, `expect(h1)`.
  let aliases = [];
  const isHeading = (text) =>
    HEADING.test(text) || aliases.some((a) => new RegExp(`(?<![\\w."'\`])${a}(?=\\s*[.,)])`).test(text));
  const ONLY_HEADING = new RegExp(`^(?:${HEADING.source})$`);
  lines.forEach((text, i) => {
    if (START.test(text)) aliases = [];
    const bind = /^\s*(?:const|let)\s+(\w+)\s*=\s*(.*);\s*$/.exec(text);
    if (bind && ONLY_HEADING.test(bind[2].trim())) {
      aliases.push(bind[1]);
      return;
    }
    if (!isHeading(text) || NAMED.test(text)) return;
    if (/toHaveCount\(\s*1\s*\)/.test(text)) return;
    reads += 1;
    const key = `${file}:${i + 1}`;
    const why = mien[key];
    if (why) {
      skipped += 1;
      console.log(`kiem-h1: miễn ${key} — ${why}`);
      return;
    }
    for (let j = i - 1; j >= 0; j--) {
      const up = lines[j];
      if (STREAM_WAIT.test(up) || (isHeading(up) && /toHaveCount\(\s*1\s*\)/.test(up))) return;
      if (NAV.test(up) || START.test(up)) break;
    }
    errors.push(`đọc h1 không chờ một thẻ: ${path}:${i + 1}`);
  });
}
if (reads === 0) {
  console.error("kiem-h1: không thấy lần đọc h1 nào trong tests/e2e");
  process.exit(2);
}
if (errors.length) {
  for (const e of errors) console.error(`kiem-h1: ${e}`);
  process.exit(1);
}
console.log(`kiem-h1: ${reads} lần đọc h1 trong tests/e2e, ${reads - skipped} lần có chờ một thẻ, ${skipped} lần miễn có lý do`);
