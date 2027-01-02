// The old Postgres tests that reach an import, one path per line: those that say so in their own text, and those that reach it through
// a declaration of a helper file they use, however many files away. A helper that only stands in the same file does not count.
//   node _acceptance/nap-tep-xoa-chu-goc/rang/bai-cu.mjs [--via] [--also <text>]
//   --via: only the ones found through a helper · --also: a text that counts as well, for a row that stands on this one
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import ts from "typescript";

const at = process.argv.indexOf("--also");
const also = at > 0 ? `|${process.argv[at + 1]}` : "";
const REACHES = new RegExp(`import_runs|createImportsHandlers|erase_contact|/erase\\b${also}`);
const OWN = "tests/db/nap-tep-xoa-chu-goc.db.test.ts";
/** Named in the ledger of the record (d-20270101T223917Z-18) among the 25 the first list left out; it reaches no import. */
const NAMED = ["tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts"];
const isTest = (f) => f.endsWith(".db.test.ts");
const files = readdirSync("tests/db", { recursive: true })
  .map((f) => join("tests/db", f))
  .filter((f) => f.endsWith(".ts"));

/** Of a file: what each name it declares at the top says and uses, and where each name it imports comes from. */
function read(file) {
  const text = readFileSync(file, "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const from = new Map();
  const declared = new Map();
  const used = (node, into = new Set()) => {
    if (ts.isIdentifier(node)) into.add(node.text);
    node.forEachChild((child) => void used(child, into));
    return into;
  };
  for (const s of source.statements) {
    const path = s.moduleSpecifier?.text;
    if (path?.startsWith(".")) {
      const target = `${normalize(join(dirname(file), path))}.ts`;
      const names = s.importClause?.namedBindings?.elements ?? s.exportClause?.elements ?? [];
      for (const e of names) from.set(e.name.text, [target, (e.propertyName ?? e.name).text]);
    } else if (!path) {
      const names = s.name ? [s.name] : (s.declarationList?.declarations ?? []).map((d) => d.name);
      const here = { says: REACHES.test(s.getText()), uses: used(s) };
      for (const n of names) for (const name of used(n)) declared.set(name, here);
    }
  }
  return { text, from, declared, uses: used(source) };
}
const all = new Map(files.map((f) => [f, read(f)]));

function reaches(file, name, seen = new Set()) {
  const at = `${file} ${name}`;
  const f = all.get(file);
  if (!f || seen.has(at)) return false;
  seen.add(at);
  const moved = f.from.get(name);
  if (moved) return reaches(moved[0], moved[1], seen);
  const d = f.declared.get(name);
  return !!d && (d.says || [...d.uses].some((n) => n !== name && reaches(file, n, seen)));
}

const tests = files.filter((f) => isTest(f) && f !== OWN).sort();
const isOwnWord = (f) => REACHES.test(all.get(f).text);
const via = tests.filter((f) => !isOwnWord(f) && [...all.get(f).from.keys()].some((n) => all.get(f).uses.has(n) && reaches(f, n)));
const out = process.argv.includes("--via") ? via : [...new Set([...tests.filter(isOwnWord), ...via, ...NAMED])].sort();
console.log(out.join("\n"));
