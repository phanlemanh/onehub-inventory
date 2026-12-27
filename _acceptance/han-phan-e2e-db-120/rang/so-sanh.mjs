// E2 and E3 of han-phan-e2e-db-120: the row changes one ceiling in ci.yml and the agreed places of one test file.
//   node so-sanh.mjs ci  [--pha <name>] [--them-tep <path>]   ci.yml, line by line, and the files the branch changes
//   node so-sanh.mjs bai [--pha <name>]                       the test file is the base plus rang/bai-kiem.patch
// The base is `git merge-base HEAD origin/main`. When the history of that base holds the commit that brought the change in,
// the row is in main: that commit is compared with its parent, whatever a later row made of the two files. `--pha` breaks the
// text as read, never a file.
// Exit 0 in bounds; 1 with «ngoài phép: …»; 2 when git or the arguments fail; 3 when a break changes nothing.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..", "..");
const SLUG = "han-phan-e2e-db-120";
const CI = ".github/workflows/ci.yml";
const TEST = "tests/ci-yml-patch.test.ts";
const PARTS = "e2e-db-phan";
const OLD = "    timeout-minutes: 90";
const NEW = "    timeout-minutes: 150";
const REMARK = "  # inputs. Ceiling 90 minutes for each of its jobs (owner, 2026-12-02).";

const [mode, ...args] = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const stop = (code, text) => {
  console.error(text);
  process.exit(code);
};
function git(...a) {
  try {
    return execFileSync("git", ["-C", ROOT, ...a], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  } catch (e) {
    return stop(2, `so-sanh: git ${a.slice(0, 2).join(" ")} hỏng: ${e.message.split("\n")[0]}`);
  }
}
const lines = (out) => out.split("\n").filter(Boolean);
const short = (rev) => git("rev-parse", "--short=9", rev).trim();

/** The two versions of a file to compare, and where the first comes from. `has` says that a text holds the change. */
function versions(path, has, mark) {
  const base = git("merge-base", "HEAD", "origin/main").trim();
  const found = lines(git("log", "--reverse", "--no-merges", "--format=%H", `-S${mark}`, base, "--", path)).find(
    (c) => has(git("show", `${c}:${path}`)) && !has(git("show", `${c}^:${path}`)),
  );
  if (!found) {
    const from = git("show", `${base}:${path}`);
    return { from, to: readFileSync(join(ROOT, path), "utf8"), rev: base, inMain: false };
  }
  return { from: git("show", `${found}^:${path}`), to: git("show", `${found}:${path}`), rev: `${found}^`, inMain: true };
}

/** The text with the break named by --pha in it. */
function broken(text, breaks) {
  const name = opt("--pha");
  if (name === undefined) return text;
  if (!breaks[name]) return stop(2, `so-sanh: không có chỗ phá «${name}»`);
  const out = breaks[name](text);
  return out === text ? stop(3, `so-sanh: chỗ phá «${name}» không đổi gì`) : out;
}

/** Index of the ceiling line of a job, -1 when the job has none. */
function ceilingAt(all, job) {
  const start = all.indexOf(`  ${job}:`);
  if (start < 0) return -1;
  const end = all.findIndex((l, i) => i > start && /^ {2}[a-z0-9-]+:$/.test(l));
  return all.findIndex((l, i) => i > start && (end < 0 || i < end) && /^ {4}timeout-minutes:/.test(l));
}
const setCeiling = (job, value) => (text) => {
  const all = text.split("\n");
  const at = ceilingAt(all, job);
  return all.map((l, i) => (i === at ? `    timeout-minutes: ${value}` : l)).join("\n");
};

/** The text with a unified diff put in: the old side of every block must be in the text exactly once. */
function patched(text, patch) {
  const blocks = patch
    .split(/^@@ .*$/m)
    .slice(1)
    .map((h) => h.replace(/^\n/, "").replace(/\n$/, "").split("\n"));
  return blocks.reduce((t, h) => {
    // Editors strip the space of an empty context line, so "" is one.
    const side = (drop) => `${h.filter((l) => l[0] !== drop).map((l) => l.slice(1)).join("\n")}\n`;
    if (t.split(side("+")).length !== 2) return stop(2, `so-sanh: gốc không có đúng một chỗ như bản vá: ${h[0]}`);
    return t.replace(side("+"), () => side("-"));
  }, text);
}

const CI_BREAKS = {
  "con-90": setCeiling(PARTS, 90),
  "thanh-360": setCeiling(PARTS, 360),
  "nang-khoa": setCeiling("e2e-db-khoa", 150),
  "cho-qua": (t) => t.replace(`  ${PARTS}:\n`, `  ${PARTS}:\n    continue-on-error: true\n`),
  "dung-som": (t) => t.replace("      fail-fast: false\n", "      fail-fast: true\n"),
  "bo-phan": (t) => t.replace(/^ {10}- \{ phan: co-phien-1440-2,.*\n/m, ""),
  // The remark is the line above «Row 1w», whatever words it has now.
  "chu-thich": (t) => t.replace(/^.*\n(?= {2}# Row 1w )/m, "  # inputs. Ceiling 150 minutes for each job.\n"),
};
const TEST_BREAKS = {
  "bo-qua-khoi": (t) => t.replace(/^describe\((".*\(AC-5\)")/m, "describe.skip($1"),
  "noi-phep-so": (t) => t.replace("timeout-minutes: ${PART_CEILING}$`", "timeout-minutes: `"),
  "bot-phep-so": (t) => t.replace(/^ {4}expect\(partsOf\(workflow\)\)\.toHaveLength\(11\);\n/m, ""),
  "them-ca-bo-qua": (t) => `${t}it.skip("x", () => {});\n`,
};

/** ci.yml: the ceiling of the parts, the remark about it, and no other line; and no file outside the list. */
function checkCi() {
  const ceiling = (t) => t.split("\n")[ceilingAt(t.split("\n"), PARTS)];
  const v = versions(CI, (t) => ceiling(t) === NEW, NEW);
  const to = broken(v.to, CI_BREAKS);
  const bad = [];
  const [a, b] = [v.from.split("\n"), to.split("\n")];
  const at = ceilingAt(a, PARTS);
  if (a[at] !== OLD) stop(2, `so-sanh: gốc không có hạn 90 ở ${PARTS} mà là «${a[at]}»`);
  if (ceiling(to) !== NEW) bad.push(`${CI}: ${PARTS} phải là 150, đang là «${(ceiling(to) ?? "không khai").trim()}»`);
  // Compared in place: when a line is added or taken out, the first line that no longer fits is the one named.
  const remark = a.indexOf(REMARK);
  const odd = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i).find(
    (i) => a[i] !== b[i] && i !== at && i !== remark,
  );
  const show = (l) => (l === undefined ? "hết tệp" : `«${l.trim()}»`);
  if (odd !== undefined) bad.push(`${CI}:${odd + 1}: dòng ngoài phép: gốc ${show(a[odd])}, nay ${show(b[odd])}`);
  const edited = remark >= 0 && b[remark] !== REMARK;
  if (edited && !/^ {2}# (?=.*\b90\b).*\b150\b/.test(b[remark]))
    bad.push(`${CI}:${remark + 1}: chú thích phải còn 90 và 150: «${b[remark].trim()}»`);
  const files = v.inMain
    ? []
    : [
        ...lines(git("diff", "--name-only", "--no-renames", v.rev)),
        ...lines(git("ls-files", "--others", "--exclude-standard")),
      ];
  if (opt("--them-tep")) files.push(opt("--them-tep"));
  for (const f of files)
    if (f !== CI && f !== TEST && !f.startsWith(`_acceptance/${SLUG}/`) && !f.startsWith("wiki/log/"))
      bad.push(`${f}: tệp ngoài danh sách`);
  const where = `${short(v.rev)}${v.inMain ? " (hàng đã vào main)" : ""}`;
  const said = `ci.yml chỉ đổi hạn của ${PARTS} 90 → 150 so với ${where}; chú thích ${edited ? "đã sửa theo" : "giữ nguyên"}`;
  return { bad, said };
}

/** The test file: the base with the patch agreed at the scope gate, byte for byte. */
function checkTest() {
  const mark = 'const PART_CEILING = "150";';
  const v = versions(TEST, (t) => t.includes(mark), mark);
  const to = broken(v.to, TEST_BREAKS);
  const want = patched(v.from, readFileSync(join(HERE, "bai-kiem.patch"), "utf8"));
  const [x, y] = [want.split("\n"), to.split("\n")];
  const i = Array.from({ length: Math.max(x.length, y.length) }, (_, n) => n).find((n) => x[n] !== y[n]);
  const bad = i === undefined ? [] : [`${TEST}: khác bản đã duyệt ở dòng ${i + 1}: «${(y[i] ?? "").trim()}»`];
  const where = `${short(v.rev)}${v.inMain ? " (hàng đã vào main)" : ""}`;
  return { bad, said: `${TEST} bằng gốc ${where} cộng rang/bai-kiem.patch, giống từng byte` };
}

const checks = { ci: checkCi, bai: checkTest };
if (!checks[mode]) stop(2, "so-sanh: ci | bai");
const { bad, said } = checks[mode]();
if (bad.length > 0) stop(1, bad.map((l) => `ngoài phép: ${l}`).join("\n"));
console.log(`so-sanh: ${said}`);
