// Row hop-hoi-mot-cach-tra-loi, AC-9: every box of the product says how it keeps what is typed and how it takes an
// answer. `box="typed"`: left while it saves, its words go to the screen (`onLeft`). `box="answer"`: its button waits
// (`irreversible`). `box={{ exempt: "why" }}`: neither, with the reason. The source is read, not run.
import ts from "typescript";

import { pathOf, textOf, type Tree } from "../mot-khoi-mot-kieu/reader";

/** The shared boxes, by the file that makes each. One may stand inside another and hands `box` on. */
const SHARED: Record<string, string> = {
  FormDialog: "src/components/candidate/form-dialog.tsx",
  LayerForm: "src/modules/company-config/ui/layer-dialogs.tsx",
};
const LIBRARY =
  /^(@\/components\/ui\/(dialog|sheet|alert-dialog|drawer)|@base-ui\/react(\/(dialog|alert-dialog|drawer))?)$/;
const CONTENT = /^(Dialog|Sheet|AlertDialog|Drawer)Content$|\.Popup$/;

interface Line {
  file: string;
  boxes: number;
  why: string;
}
export interface BoxReport {
  problems: string[];
  counts: {
    shared: number;
    typed: number;
    answer: number;
    exempt: number;
    waiting: number;
    byHand: number;
  };
  listed: string[];
}

/** What each name of the file stands for at its source: `import { FormDialog as Box }` is still the shared box. */
function namesOf(file: ts.SourceFile): Map<string, { name: string; from: string }> {
  const names = new Map<string, { name: string; from: string }>();
  for (const s of file.statements) {
    if (!ts.isImportDeclaration(s) || !ts.isStringLiteral(s.moduleSpecifier)) continue;
    const from = s.moduleSpecifier.text;
    const given = s.importClause?.namedBindings;
    if (given && ts.isNamedImports(given))
      for (const e of given.elements)
        names.set(e.name.text, { name: (e.propertyName ?? e.name).text, from });
    if (given && ts.isNamespaceImport(given)) names.set(given.name.text, { name: "*", from });
  }
  return names;
}

/** The words go to the screen: through the form's own `onLeft`, or through what the unit grid keeps for its record. */
const KEEPERS = new Set(["onLeft", "useInventoryWaysBack"]);
const handsOver = (node: ts.Node): boolean =>
  (ts.isIdentifier(node) && KEEPERS.has(node.text) && !ts.isBindingElement(node.parent)) ||
  ts.forEachChild(node, (child) => handsOver(child) || undefined) === true;

const topOf = (node: ts.Node): ts.Node =>
  node.parent && !ts.isSourceFile(node.parent) ? topOf(node.parent) : node;

export function checkBoxes(
  tree: Tree,
  byHand: readonly Line[],
  waiting: readonly Line[],
): BoxReport {
  const problems: string[] = [];
  const listed: string[] = [];
  const counts = { shared: 0, typed: 0, answer: 0, exempt: 0, waiting: 0, byHand: 0 };
  const seen = { hand: new Map<string, number>(), silent: new Map<string, number>() };
  const more = (of: Map<string, number>, file: string) => of.set(file, (of.get(file) ?? 0) + 1);

  for (const file of tree.files.values()) {
    const path = pathOf(file);
    const names = namesOf(file);
    const visit = (node: ts.Node): void => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText();
        const known = names.get(tag.split(".")[0]!);
        const name = tag.includes(".") ? tag.slice(tag.indexOf(".")) : (known?.name ?? tag);
        if (known && LIBRARY.test(known.from) && CONTENT.test(name)) more(seen.hand, path);
        else if (name in SHARED && (known || SHARED[name] === path)) shared(node, path, name);
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }

  function shared(node: ts.JsxOpeningLikeElement, path: string, name: string) {
    counts.shared += 1;
    const attr = (of: string) =>
      node.attributes.properties.find(
        (p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === of,
      );
    const at = `${path}: <${name}> ${attr("slot")?.initializer?.getText() ?? attr("title")?.initializer?.getText() ?? ""}`;
    const given = attr("box")?.initializer;
    const value = given && ts.isJsxExpression(given) ? given.expression : given;
    if (!value) return void more(seen.silent, path);
    const inside = topOf(node);
    if (ts.isStringLiteral(value) && value.text === "typed") {
      counts.typed += 1;
      if (!handsOver(inside))
        problems.push(`says it keeps what is typed, and hands it to nobody (onLeft): ${at}`);
    } else if (ts.isStringLiteral(value) && value.text === "answer") {
      counts.answer += 1;
      if (!attr("irreversible"))
        problems.push(
          `says it takes an answer, and does not wait for it to be read (irreversible): ${at}`,
        );
    } else if (ts.isObjectLiteralExpression(value)) {
      counts.exempt += 1;
      const why = value.properties.find(
        (p): p is ts.PropertyAssignment =>
          ts.isPropertyAssignment(p) && p.name.getText() === "exempt",
      )?.initializer;
      const said = why && ts.isStringLiteralLike(why) ? why.text.trim() : "";
      if (said.length < 10) problems.push(`exempt without a reason: ${at}`);
      listed.push(`${at} — ${said}`);
    } else if (textOf(value) === "box" && Object.values(SHARED).includes(path)) counts.shared -= 1;
    else problems.push(`cannot be read, write the word itself: ${at}`);
  }

  const settle = (of: Map<string, number>, lines: readonly Line[], says: string) => {
    let n = 0;
    for (const [file, boxes] of of) {
      const line = lines.find((l) => l.file === file);
      if (line?.boxes === boxes) n += boxes;
      else problems.push(`${says}: ${file} (${boxes}, ${line?.boxes ?? 0} declared)`);
    }
    for (const line of lines) {
      if (!of.has(line.file)) problems.push(`declared, and no longer there: ${line.file}`);
      if (line.why.trim().length < 10) problems.push(`declared without a reason: ${line.file}`);
      listed.push(`${line.file} (${line.boxes}) — ${line.why}`);
    }
    return n;
  };
  counts.waiting = settle(
    seen.silent,
    waiting,
    "does not say how it keeps words or takes an answer (box)",
  );
  counts.byHand = settle(seen.hand, byHand, "a box built straight from the library");
  return { problems, counts, listed };
}
