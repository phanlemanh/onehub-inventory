// The reader behind the guard of decision 0024 (tests/behavior-guard.test.ts): it finds every place of the app that opens a panel on
// the right of a screen without the record frame.
import { readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import ts from "typescript";

import { scriptKindOf, sourceFiles } from "./source-files";

/**
 * Decision 0024: what opens on the right of a screen is the record frame (`RecordPanel`, through `DataRegion` or `ListRecord`), one
 * for the whole app. The guard reads every file of the app but the vendor's own and the throw-away prototypes, and finds a panel
 * opened there another way: a shared sheet turned to the right, a component around it that lets its caller turn it, or one pinned
 * by hand.
 */
const NOT_READ = ["src/components/ui/", "src/components/reui/", "src/app/(app)/proto/"];
export const FRAME = "src/components/candidate/record-panel.tsx";
export const USE_FRAME =
  "use the record frame: RecordPanel through DataRegion record, or ListRecord beside a list";

/** The sheets a panel can be made of, and the side each opens on when nothing is said: the kit's own sheet opens on the right. */
const SHEETS: ReadonlyMap<string, string> = new Map([
  ["SheetContent", "right"],
  ["PaneSheet", "right"],
  ["BottomSheet", "bottom"],
]);

/** The side column of the inbox on a narrow window, read only, approved by the owner (design/intake/cot-phu-tren-kho-hep.yaml). */
export const RIGHT_ALLOWED: Readonly<Record<string, string>> = {
  "src/components/candidate/pane-sheet.tsx": "SheetContent",
  "src/modules/messaging/ui/inbox/inbox-screen.tsx": "PaneSheet",
};

const UNREAD = "?";

/** Every side an expression can give; `?` where the file alone does not say. */
function sidesOf(node: ts.Expression | undefined): string[] {
  if (!node) return [UNREAD];
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (
    ts.isParenthesizedExpression(node) ||
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node)
  )
    return sidesOf(node.expression);
  if (ts.isConditionalExpression(node))
    return [...sidesOf(node.whenTrue), ...sidesOf(node.whenFalse)];
  return [UNREAD];
}

/** Whether `{...x}` may bring a `side`: no when every object it can be is written out there and names none. */
function mayBringSide(node: ts.Expression): boolean {
  if (ts.isParenthesizedExpression(node)) return mayBringSide(node.expression);
  if (ts.isConditionalExpression(node))
    return mayBringSide(node.whenTrue) || mayBringSide(node.whenFalse);
  if (!ts.isObjectLiteralExpression(node)) return true;
  return node.properties.some(
    (p) =>
      ts.isSpreadAssignment(p) || !p.name || !ts.isIdentifier(p.name) || p.name.text === "side",
  );
}

/** The sides an element can open on, `null` when it says none. The last word counts, as in React. */
function sidesOfElement(attributes: ts.JsxAttributes): string[] | null {
  let sides: string[] | null = null;
  for (const a of attributes.properties) {
    if (ts.isJsxSpreadAttribute(a)) {
      if (mayBringSide(a.expression)) sides = [UNREAD];
    } else if (a.name.getText() === "side") {
      const value = a.initializer;
      sides =
        value && ts.isJsxExpression(value) ? sidesOf(value.expression) : sidesOf(value as never);
    }
  }
  return sides;
}

/** What each name of a file is called where it comes from: `import { BottomSheet as Panel }` gives Panel → BottomSheet. */
function importedNames(source: ts.SourceFile): Map<string, string> {
  const names = new Map<string, string>();
  for (const s of source.statements) {
    const bindings = ts.isImportDeclaration(s) ? s.importClause?.namedBindings : undefined;
    if (bindings && ts.isNamedImports(bindings))
      for (const e of bindings.elements) names.set(e.name.text, (e.propertyName ?? e.name).text);
  }
  return names;
}

/** The component a piece of JSX stands in: the outermost function or constant of the file. */
function componentAround(node: ts.Node): string | null {
  let name: string | null = null;
  for (let n: ts.Node | undefined = node; n; n = n.parent) {
    if (ts.isFunctionDeclaration(n) && n.name) name = n.name.text;
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) name = n.name.text;
  }
  return name;
}

/** The text of every string inside a node, a template's fixed parts included. */
function stringsIn(node: ts.Node): string {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (ts.isTemplateExpression(node))
    return [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(" ");
  const parts: string[] = [];
  ts.forEachChild(node, (child) => void parts.push(stringsIn(child)));
  return parts.join(" ");
}

/**
 * Whether classes pin a box to the right edge, from top to bottom, leaving the left open. `placed`: the box is a sheet or a dialog
 * of the kit, fixed already and held on the left by its own classes. Variants (`md:`, `data-[side=bottom]:`) are read through.
 */
function pinnedRight(classes: string, placed: boolean): boolean {
  const all = classes
    .split(/\s+/)
    .map((c) =>
      c
        .replace(/^(?:[^\s:[\]()]*(?:\[[^\]]*\]|\([^)]*\))?[^\s:[\]()]*:)+/, "")
        .replace(/^!|!$/g, ""),
    );
  const has = (pattern: RegExp) => all.some((c) => pattern.test(c));
  if (!placed && !has(/^fixed$/)) return false;
  if (has(/^inset-0$/) && has(/^justify-end$/)) return true;
  const freeLeft = has(/^(left|start)-auto$/);
  const right = has(/^(right|end|inset-e)-(?!auto)/) || has(/^inset(-x)?-(?![xyse]-|auto)/);
  const left = has(/^(left|start|inset-s)-(?!auto)/) || has(/^inset(-x)?-(?![xyse]-|auto)/);
  const tall =
    has(/^inset(-y)?-(?![xyse]-|auto)/) ||
    has(/^h-(full|screen|dvh|svh|lvh)$/) ||
    (has(/^top-(?!auto)/) && has(/^bottom-(?!auto)/));
  return tall && (placed ? right || freeLeft : right && (freeLeft || !left));
}

/** `style={{ position: "fixed", right: 0 }}`, with nothing said of the left. */
function pinnedByStyle(node: ts.ObjectLiteralExpression): boolean {
  const given = new Map(
    node.properties
      .filter(ts.isPropertyAssignment)
      .map((p) => [p.name.getText().replace(/["']/g, ""), p.initializer] as const),
  );
  const position = given.get("position");
  return (
    position !== undefined &&
    sidesOf(position).includes("fixed") &&
    (given.has("right") || given.has("insetInlineEnd")) &&
    !given.has("left") &&
    !given.has("insetInlineStart")
  );
}

const PLACED_BY_KIT = new Set(["SheetContent", "DialogContent"]);

/** Whether the name of a sheet stands where the guard can follow it: brought in, declared, or the tag of an element. */
function followed(node: ts.Identifier): boolean {
  const p = node.parent;
  const isTag = (n: ts.Node) => ts.isJsxOpeningLikeElement(n) || ts.isJsxClosingElement(n);
  if (ts.isImportSpecifier(p) || isTag(p)) return true;
  if (ts.isPropertyAccessExpression(p)) return isTag(p.parent);
  if (ts.isBindingElement(p)) return !p.propertyName;
  return (ts.isFunctionDeclaration(p) || ts.isVariableDeclaration(p)) && p.name === node;
}

interface AppFile {
  file: string;
  text: string;
  source: ts.SourceFile;
  names: Map<string, string>;
}

/** Every file the guard reads that has one of `words` in it: the others cannot open a panel, and are not parsed. */
function appFiles(root: string): (words: Iterable<string>) => AppFile[] {
  const texts = sourceFiles(join(root, "src"))
    .map((path) => [relative(root, path).split(sep).join("/"), path] as const)
    .filter(([f]) => !/\.test\.tsx?$/.test(f) && !NOT_READ.some((dir) => f.startsWith(dir)))
    .map(([file, path]) => ({ file, text: readFileSync(path, "utf8") }));
  const parsed = new Map<string, AppFile>();
  return (words) =>
    texts
      .filter(({ text }) => [...words].some((word) => text.includes(word)))
      .map(({ file, text }) => {
        const known = parsed.get(file);
        if (known) return known;
        const source = ts.createSourceFile(
          file,
          text,
          ts.ScriptTarget.Latest,
          true,
          scriptKindOf(file),
        );
        const read = { file, text, source, names: importedNames(source) };
        parsed.set(file, read);
        return read;
      });
}

function walk(node: ts.Node, visit: (node: ts.Node) => void): void {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/** What an element is called where it comes from: `<Panel>`, `<Kit.BottomSheet>` and `<BottomSheet>` alike. */
function tagOf(node: ts.JsxOpeningLikeElement, names: Map<string, string>): string {
  const last = node.tagName.getText().split(".").at(-1)!;
  return names.get(last) ?? last;
}

/** The panels pinned by hand in one file, by classes or by a style. */
function pinnedByHand({ file, source, names }: AppFile): string[] {
  const found: string[] = [];
  const say = (what: string) => found.push(`${file}: ${what} to the right by hand — ${USE_FRAME}`);
  walk(source, (node) => {
    if (ts.isJsxAttribute(node) && node.name.getText() === "className") {
      const tag = tagOf(node.parent.parent, names);
      if (pinnedRight(stringsIn(node), PLACED_BY_KIT.has(tag))) say(`<${tag}> is pinned`);
    } else if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) {
      if (pinnedRight(stringsIn(node), false) && !ts.findAncestor(node, ts.isJsxAttribute))
        say("classes pin a panel");
    } else if (ts.isObjectLiteralExpression(node) && pinnedByStyle(node)) {
      say("a style pins a panel");
    }
  });
  return found;
}

/** One line per place of the app that opens a panel on the right without the record frame. */
export function panelsOnTheRight(root: string): string[] {
  const filesWith = appFiles(root);
  const problems = new Set(
    filesWith(["fixed", ...PLACED_BY_KIT]).flatMap((f) =>
      f.file === FRAME ? [] : pinnedByHand(f),
    ),
  );
  // A component that hands a side it was given to one of these is one itself: its callers are read in the next pass.
  const around = new Set<string>();
  for (let known = -1; known !== around.size;) {
    known = around.size;
    for (const { file, source, names } of filesWith([...SHEETS.keys(), ...around])) {
      walk(source, (node) => {
        if (ts.isIdentifier(node)) {
          const name = names.get(node.text) ?? node.text;
          if (SHEETS.has(name) && !followed(node))
            problems.add(
              `${file}: ${name} is passed on, so the side it opens on cannot be read — ${USE_FRAME}`,
            );
          return;
        }
        if (!ts.isJsxOpeningLikeElement(node)) return;
        const tag = tagOf(node, names);
        if ((!SHEETS.has(tag) && !around.has(tag)) || RIGHT_ALLOWED[file] === tag) return;
        const sides = sidesOfElement(node.attributes) ?? [SHEETS.get(tag) ?? "bottom"];
        const name = sides.includes(UNREAD) ? componentAround(node) : null;
        if (name) around.add(name);
        if (sides.includes("right") || sides.includes(UNREAD))
          problems.add(`${file}: <${tag}> can open on the right — ${USE_FRAME}`);
      });
    }
  }
  return [...problems].sort();
}
