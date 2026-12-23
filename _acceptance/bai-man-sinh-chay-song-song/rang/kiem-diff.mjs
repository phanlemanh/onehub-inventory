// E6 (AC-6): node kiem-diff.mjs --base <sha> [--root <checkout>]. The row changes suite.ts by one new line and two lines
// that gain a group mode, comments aside, and adds the guard test; nothing else but its own record and the wiki log.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : undefined);
const cwd = arg("--root") ?? process.cwd();
const base = arg("--base");
const git = (...a) => execFileSync("git", ["-c", "color.ui=false", "-c", "core.quotepath=false", ...a], { cwd, encoding: "utf8", maxBuffer: 64 << 20 });
const SUITE = "tools/e2e_templates/suite.ts";
const GUARD = "tests/bo-man-song-song.test.ts";
const ALLOWED = [/^_acceptance\/bai-man-sinh-chay-song-song\//, /^wiki\/log\//];
const OLD = "test.describe.configure({ timeout: 90_000 });";
const NEW = 'test.describe.configure({ timeout: 90_000, mode: "default" });';
const WANT = { "+": ['test.describe.configure({ mode: "parallel" });', NEW, NEW], "-": [OLD, OLD] };

const kind = new Map(git("diff", "--no-ext-diff", "--no-renames", "--name-status", base, "--").split("\n").filter(Boolean).map((l) => l.split("\t").reverse()));
for (const f of git("ls-files", "--others", "--exclude-standard").split("\n")) if (f) kind.set(f, "A");
const bad = [];
if (kind.size === 0) bad.push("không tệp nào đổi");
for (const f of kind.keys()) if (f !== SUITE && f !== GUARD && !ALLOWED.some((r) => r.test(f))) bad.push(`${f}: tệp ngoài danh sách`);
if (kind.get(SUITE) !== "M") bad.push(`${SUITE}: không đổi`);
if (kind.get(GUARD) !== "A") bad.push(`${GUARD}: không phải tệp mới`);
const lines = git("diff", "--no-ext-diff", "-U0", base, "--", SUITE).split("\n").filter((l) => /^[-+](?![-+]{2} )/.test(l));
for (const sign of ["+", "-"]) {
  const left = [...WANT[sign]];
  for (const l of lines.filter((x) => x[0] === sign)) {
    const code = l.slice(1).trim();
    if (code === "" || (sign === "+" && code.startsWith("//"))) continue;
    const at = left.indexOf(code);
    if (at < 0) bad.push(`${SUITE}: dòng ngoài phép: ${sign} ${code}`);
    else left.splice(at, 1);
  }
  for (const code of left) bad.push(`${SUITE}: thiếu dòng: ${sign} ${code}`);
}
if (!/^const SLOW_RATE = 4;$/m.test(readFileSync(join(cwd, SUITE), "utf8"))) bad.push(`${SUITE}: mức hãm không còn là 4`);
for (const b of bad) console.error(`kiem-diff: ngoài phép: ${b}`);
if (!bad.length) console.log(`kiem-diff: ${kind.size} tệp đổi so với ${base.slice(0, 9)}, đều trong phép; suite.ts đúng 1 dòng thêm và 2 dòng sửa`);
process.exit(bad.length ? 1 : 0);
