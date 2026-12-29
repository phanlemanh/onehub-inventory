// E7 of the record mot-lan-luu-mot-dong: what this row changed in the tests of a call that were there before it.
// Each of the old files is read as it was on the base commit and as it is now, and split in its cases. No file may have fewer
// cases or fewer expectations than on the base; a case that is gone or reads differently must stand in changed-cases.json with
// its old words, its new words and the line of the table «Hành vi đã ký bị đổi» it rests on.
// node old-cases.mjs           compares; exit 1 with one line for each difference that is not listed
// node old-cases.mjs --files   the files, one a line, for vitest
// node old-cases.mjs --changed what differs, as JSON
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE = "d9f1e990d";
const UNIT = [
  "tests/ghi-cuoc-goi-dau-ngan.test.ts",
  "tests/ghi-cuoc-goi-hien-ngay.test.tsx",
  "tests/ghi-cuoc-goi-luat.test.ts",
  "tests/ghi-cuoc-goi-man.test.tsx",
  "tests/ghi-cuoc-goi-mo-hinh.test.ts",
  "tests/ghi-cuoc-goi-moi-trang-thai.test.ts",
  "tests/ghi-cuoc-goi-moi-trang-thai.test.tsx",
  "tests/ghi-cuoc-goi-ra-ngoai.test.ts",
  "tests/ghi-cuoc-goi-tinh-gia.test.ts",
  "tests/ngan-goi-hoi-truoc-khi-bo.test.tsx",
  "tests/nhac-coc-tam-ngung-man.test.tsx",
  "tests/cham-hai-lan-khong-doi-gia.test.tsx",
  "tests/gia-chua-ro-don-vi-man.test.tsx",
  "tests/ap-0312/nut-gui.test.tsx",
  "tests/don-mot-kieu/call.test.tsx",
  "tests/don-mot-kieu/call-memory.test.tsx",
  "tests/don-mot-kieu/call-press.test.tsx",
  "tests/don-mot-kieu/call-today.test.tsx",
  "tests/mot-khoi-mot-kieu/page.test.tsx",
  "tests/hom-nay-dung-khung-chung/leave-saving.test.tsx",
  "tests/hom-nay-dung-khung-chung/today-record.test.tsx",
  "tests/hom-nay-ngan.test.tsx",
];
const DB = [
  "tests/db/ghi-cuoc-goi.db.test.ts",
  "tests/db/ghi-cuoc-goi-moi-trang-thai.db.test.ts",
  "tests/db/don-mot-kieu-goi.db.test.ts",
  "tests/db/nhac-coc-tam-ngung-gia.db.test.ts",
];
/** Compared here, and run by the browser tests of the repository (`make e2e`). */
const WEB = ["tests/e2e/nut-luu-dung-cho.spec.ts"];
const UNTOUCHED = "tests/db/don-mot-kieu-goi.db.test.ts";
/** The part of a file that stands in no case: what the cases share. */
const SHARED = "(shared by the cases)";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });

/** The cases of a file by their whole name, each with its text; and how many expectations the file makes. */
function read(path, text) {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const cases = new Map();
  let expects = 0;
  let shared = text;
  const head = (node) => {
    while (ts.isCallExpression(node) || ts.isPropertyAccessExpression(node) || ts.isTaggedTemplateExpression(node))
      node = node.expression ?? node.tag;
    return ts.isIdentifier(node) ? node.text : "";
  };
  const walk = (node, above) => {
    if (ts.isCallExpression(node)) {
      const what = head(node.expression);
      if (what === "expect" && ts.isIdentifier(node.expression)) expects++;
      const title = node.arguments[0];
      const named = title && (ts.isStringLiteralLike(title) || ts.isTemplateExpression(title));
      if (named && ["describe", "it", "test"].includes(what) && node.arguments.length > 1) {
        const name = [...above, title.getText(file).slice(1, -1)];
        if (what === "describe") return node.arguments.slice(1).forEach((a) => walk(a, name));
        const whole = name.join(" > ");
        // The data of an `it.each` stands before the name and is a part of the case.
        const said = node.getText(file).replace(/\s+/g, " ");
        cases.set(whole, `${cases.get(whole) ?? ""}${said}`);
        shared = shared.replace(node.getText(file), "");
      }
    }
    ts.forEachChild(node, (child) => walk(child, above));
  };
  walk(file, []);
  cases.set(SHARED, shared.replace(/^\s*(\/\/|\*|\/\*).*$/gm, "").replace(/\s+/g, " "));
  return { cases, count: cases.size - 1, expects };
}

if (process.argv.includes("--files")) {
  console.log((process.argv.includes("db") ? DB : UNIT).join("\n"));
  process.exit(0);
}
try {
  git("cat-file", "-e", `${BASE}^{commit}`);
} catch {
  console.error(`the base commit ${BASE} is not in this clone`);
  process.exit(3);
}
const listed = JSON.parse(readFileSync(join(HERE, "changed-cases.json"), "utf8"));
const red = [];
const differs = [];
let cases = 0;
for (const path of [...UNIT, ...DB, ...WEB]) {
  const was = git("show", `${BASE}:${path}`);
  if (!existsSync(path)) {
    red.push(`${path}: gone`);
    continue;
  }
  const is = readFileSync(path, "utf8");
  const [old, now] = [read(path, was), read(path, is)];
  cases += old.count;
  if (now.count < old.count) red.push(`${path}: fewer cases than the base (${now.count}, not ${old.count})`);
  if (now.expects < old.expects)
    red.push(`${path}: fewer expectations than the base (${now.expects}, not ${old.expects})`);
  if (path === UNTOUCHED && was !== is) red.push(`${path}: changed, and it may not be`);
  for (const [name, text] of old.cases) if (now.cases.get(name) !== text) differs.push({ file: path, case: name });
}
const key = (c) => `${c.file} > ${c.case}`;
const said = new Map(listed.map((c) => [key(c), c]));
if (process.argv.includes("--changed")) {
  console.log(JSON.stringify(differs, null, 2));
  process.exit(0);
}
for (const c of differs) {
  const line = said.get(key(c));
  said.delete(key(c));
  if (!line) red.push(`${key(c)}: changed and not listed`);
  else if (![line.was, line.is, line.row].every((x) => typeof x === "string" && x.length > 5))
    red.push(`${key(c)}: listed without its old words, its new words or its line of the table`);
}
for (const name of said.keys()) red.push(`${name}: listed, and not changed`);
console.log(`old cases: ${cases} on the base in ${UNIT.length + DB.length + WEB.length} files, ${differs.length} changed, all listed: ${red.length === 0}`);
for (const line of red) console.error(line);
process.exit(red.length === 0 ? 0 : 1);
