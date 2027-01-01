// E5 of the record mot-cho-luu-lien-he-va-chu-nha: what this row changed in the tests that were there before it.
// Each of the old files is read as it was on the base commit and as it is now, and split in its cases. A file with fewer cases
// or expectations than on the base says so in ca-doi.json («fewer»), with the exact numbers and the cases that hold it now; a case that is gone or reads differently must stand in ca-doi.json with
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
// The commit of main this branch last took in: moved with every merge of main, or what other rows changed reads as ours.
const BASE = "96f796218";
const UNIT = [
  "src/modules/contacts/ui/contacts-copy.test.ts",
  "src/modules/contacts/ui/contacts-door.test.ts",
  "src/modules/contacts/ui/dong-hop-xoa.test.tsx",
  "src/modules/contacts/ui/erase-dialog.test.tsx",
  "src/modules/contacts/ui/erase-item.test.tsx",
  "src/modules/contacts/ui/erase-paths.test.tsx",
  "src/modules/contacts/ui/erase-photos.test.tsx",
  "src/modules/contacts/ui/owner-door.test.ts",
  "src/modules/contacts/ui/owner-part.test.tsx",
  "src/modules/contacts/ui/person-slots.test.tsx",
  "src/modules/messaging/ui/person/buyer.test.tsx",
  "src/modules/messaging/ui/person/erase-photos.test.tsx",
  "src/modules/messaging/ui/person/people.test.tsx",
  "src/modules/messaging/ui/person/person.test.tsx",
  "src/modules/messaging/ui/person/tab-owner.test.tsx",
  "src/modules/messaging/ui/person/use-people.test.tsx",
  "tests/contacts-remove-refused.test.tsx",
  "tests/contacts-screen-ui.test.tsx",
  "tests/contacts-screen.test.ts",
  "tests/hom-nay-dung-khung-chung/leave-by-menu.test.tsx",
  "tests/hom-nay-dung-khung-chung/leave-page.test.tsx",
  "tests/hom-nay-dung-khung-chung/leave-saving.test.tsx",
  "tests/hom-nay-dung-khung-chung/left-while-saving.test.tsx",
  "tests/hom-nay-dung-khung-chung/list-record.test.tsx",
  "tests/hom-nay-dung-khung-chung/narrow-call.test.tsx",
  "tests/hom-nay-dung-khung-chung/record-stays.test.tsx",
  "tests/hom-nay-dung-khung-chung/record-unread.test.tsx",
  "tests/hom-nay-dung-khung-chung/size-observer.test.tsx",
  "tests/hom-nay-dung-khung-chung/today-768.test.tsx",
  "tests/hom-nay-dung-khung-chung/today-data.test.ts",
  "tests/hom-nay-dung-khung-chung/today-message.test.tsx",
  "tests/hom-nay-dung-khung-chung/today-page.test.tsx",
  "tests/hom-nay-dung-khung-chung/today-record.test.tsx",
  "tests/hom-nay-dung-khung-chung/words-left.test.tsx",
  "tests/mot-khoi-mot-kieu/cells.test.tsx",
  "tests/mot-khoi-mot-kieu/chay.test.ts",
  "tests/mot-khoi-mot-kieu/contacts.test.tsx",
  "tests/mot-khoi-mot-kieu/dates.test.ts",
  "tests/mot-khoi-mot-kieu/debt.test.ts",
  "tests/mot-khoi-mot-kieu/frame.test.tsx",
  "tests/mot-khoi-mot-kieu/free.test.ts",
  "tests/mot-khoi-mot-kieu/head.test.ts",
  "tests/mot-khoi-mot-kieu/layer-press.test.tsx",
  "tests/mot-khoi-mot-kieu/locked.test.ts",
  "tests/mot-khoi-mot-kieu/message.test.tsx",
  "tests/mot-khoi-mot-kieu/nested.test.tsx",
  "tests/mot-khoi-mot-kieu/owner.test.tsx",
  "tests/mot-khoi-mot-kieu/page.test.tsx",
  "tests/mot-khoi-mot-kieu/press.test.tsx",
  "tests/mot-khoi-mot-kieu/price.test.tsx",
  "tests/mot-khoi-mot-kieu/renumbered.test.tsx",
  "tests/mot-khoi-mot-kieu/saving.test.tsx",
  "tests/mot-khoi-mot-kieu/today.test.tsx",
  "tests/mot-khoi-mot-kieu/typed.test.ts",
  "tests/mot-khoi-mot-kieu/undo.test.tsx",
];
const DB = [];
/** Compared here, and run by the browser tests of the repository (`make e2e`, `make e2e-db`). */
const WEB = [
  "tests/e2e/mot-khoi-mot-kieu.spec.ts",
  "tests/e2e/lien-he.spec.ts",
  "tests/e2e/sua-go-xoa-du-lieu.spec.ts",
  "tests/e2e/so-chu-nha.spec.ts",
  "tests/e2e-db/sua-go-xoa-du-lieu.spec.ts",
];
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
const { changed: listed, fewer } = JSON.parse(readFileSync(join(HERE, "ca-doi.json"), "utf8"));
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
  if (now.count < old.count || now.expects < old.expects) {
    const said = fewer.find((f) => f.file === path);
    const held = said?.now_in?.length > 0 && said.now_in.every(([f, name]) => existsSync(f) && read(f, readFileSync(f, "utf8")).cases.has(name));
    if (said?.cases !== now.count || said?.expects !== now.expects || !held)
      red.push(`${path}: fewer cases or expectations than the base (${now.count} and ${now.expects}, not ${old.count} and ${old.expects}), not declared as they are`);
  }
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
  if (!line) red.push(`${key(c)}: an old case changed without being declared`);
  else if (![line.was, line.is, line.row].every((x) => typeof x === "string" && x.length > 5))
    red.push(`${key(c)}: listed without its old words, its new words or its line of the table`);
}
for (const name of said.keys()) red.push(`${name}: listed, and not changed`);
console.log(`old cases: ${cases} on the base in ${UNIT.length + DB.length + WEB.length} files, ${differs.length} changed, all listed: ${red.length === 0}`);
for (const line of red) console.error(line);
process.exit(red.length === 0 ? 0 : 1);
