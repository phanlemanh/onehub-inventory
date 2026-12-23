// Breaks a throwaway copy of so-do/ in one way (the red sides of E3, E4 and E5):
//   node pha.mjs phieu <dir> <which> <field> <json>       which: 0 the old run, 1 to 3 the new ones, of the last four
//   node pha.mjs log <dir> <which|all> <xoa|xoa-sua|bo-qua|do|retry>
// The log breaks work on the first green case of the slowed copy. «xoa» drops its line only; the others keep Playwright's
// own counts right, so that only the comparison can notice.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";

const [what, dir, which, how, json] = process.argv.slice(2);
const slips = readdirSync(dir)
  .filter((f) => /^luot-\d+\.json$/.test(f))
  .sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)))
  .slice(-4);
const chosen = which === "all" ? slips : [slips[Number(which)]];
if (!chosen[0]) throw new Error(`pha: không có lượt ${which}`);
const change = (text, re, to) => {
  if (!re.test(text)) throw new Error(`pha: không thấy ${re}`);
  return text.replace(re, to);
};
for (const slip of chosen) {
  const path = join(dir, slip);
  if (what === "phieu") {
    const s = JSON.parse(readFileSync(path, "utf8"));
    if (!(how in s)) throw new Error(`pha: phiếu không có ${how}`);
    const next = { ...s, [how]: JSON.parse(json) };
    if (how === "giay") next.ket_thuc = new Date(Date.parse(s.bat_dau) + next.giay * 1000).toISOString();
    writeFileSync(path, `${JSON.stringify(next, null, 2)}\n`);
    continue;
  }
  const file = path.replace(/json$/, "log.gz");
  const CASE = /^ {2}✓ +\d+ \[1440\] › tools\/e2e_templates\/suite\.ts:\d+:\d+ › cham › .*$/m;
  let t = gunzipSync(readFileSync(file)).toString("utf8");
  const line = CASE.exec(t)?.[0];
  if (!line) throw new Error("pha: không thấy bài hãm CPU nào xanh");
  const passed = (d) => {
    t = change(t, /^( {2})(\d+)( passed)/m, (_, a, n, b) => `${a}${Number(n) + d}${b}`);
  };
  if (how === "xoa" || how === "xoa-sua") t = t.replace(`${line}\n`, "");
  if (how === "xoa-sua") {
    passed(-1);
    t = change(t, /^Running (\d+) tests/m, (_, n) => `Running ${Number(n) - 1} tests`);
  }
  if (how === "bo-qua") {
    t = t.replace(line, () => line.replace("✓", "-").replace(/ \([\d.]+m?s\)$/, ""));
    passed(-1);
    t = change(t, /^( {2})(\d+)( skipped)/m, (_, a, n, b) => `${a}${Number(n) + 1}${b}`);
  }
  if (how === "do") {
    t = t.replace(line, () => line.replace("✓", "✘"));
    passed(-1);
    t = change(t, /^( {2}\d+ skipped)/m, (l) => `  1 failed\n${l}`);
  }
  if (how === "retry") t = t.replace(line, () => `${line}\n${line.replace(/( \([\d.]+m?s\))$/, " (retry #1)$1")}`);
  writeFileSync(file, gzipSync(t));
}
