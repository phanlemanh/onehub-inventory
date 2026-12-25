// Row NQ-B: every text box of the product and what locks it while its save is on its way, read from the source. It finds
// the class of o-go-dang-luu.md again, and is red when that table misses a box or names one that is gone.
// Boxes a person types in only: choice boxes, choice buttons and keys are held by the cases of E2, not counted here.
// Usage: node _acceptance/canh-mot-khoi-mot-kieu/rang/o-go.mjs [--liet-ke] [--bang <another table>]
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
// The tags of declared.ts (TYPED.fields); its test counts the same boxes by their types and through other names.
const TAGS =
  /^(Input|Textarea|input|textarea|InputGroupInput|InputGroupTextarea|ComboboxInput|ComboboxChipsInput|AutocompleteInput|CommandInput|SidebarInput)$/;
const SKIP = /^src\/(app\/\(app\)\/proto|components\/(ui|reui))\/|\.test\.tsx$/;

const files = readdirSync(join(ROOT, "src"), { recursive: true })
  .map((f) => `src/${f}`)
  .filter((f) => f.endsWith(".tsx") && !SKIP.test(f))
  .sort();
const flat = (node) => node.getText().replace(/\s+/g, " ");
const boxes = [];
for (const file of files) {
  const text = readFileSync(join(ROOT, file), "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const attr = (tag, name) => {
    const at = tag.attributes.properties.find((p) => p.name?.getText() === name);
    if (!at) return undefined;
    if (!at.initializer) return "true";
    return flat(at.initializer.expression ?? at.initializer);
  };
  const see = (node) => {
    if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && TAGS.test(node.tagName.getText())) {
      const type = attr(node, "type");
      if (type !== '"file"' && attr(node, "readOnly") !== "true")
        boxes.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
          what: attr(node, "value") ?? attr(node, "defaultValue") ?? node.tagName.getText(),
          lock: ["readOnly", "disabled"]
            .filter((name) => attr(node, name))
            .map((name) => `${name}={${attr(node, name)}}`)
            .join(" "),
        });
    }
    ts.forEachChild(node, see);
  };
  see(source);
}

if (process.argv.includes("--liet-ke"))
  for (const b of boxes) console.log(`${b.file}:${b.line} | ${b.what} | ${b.lock || "—"}`);

const count = (names) => names.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map());
const found = count(boxes.map((b) => b.file));
const other = process.argv.indexOf("--bang");
const table = readFileSync(other > 0 ? process.argv[other + 1] : join(HERE, "../o-go-dang-luu.md"), "utf8");
const told = new Map();
for (const [, file, n] of table.matchAll(/^\| `(src\/[^`]+)`[^|]*\| (\d+) \|/gm))
  told.set(file, (told.get(file) ?? 0) + Number(n));
const wrong = [...new Set([...found.keys(), ...told.keys()])]
  .filter((file) => found.get(file) !== told.get(file))
  .map((file) => `${file}: ${found.get(file) ?? 0} in the source, ${told.get(file) ?? 0} in the table`);
for (const line of wrong) console.error(line);
console.log(`${boxes.length} text boxes in ${found.size} files; the table is ${wrong.length ? "wrong" : "right"}`);
process.exit(wrong.length ? 1 : 0);
