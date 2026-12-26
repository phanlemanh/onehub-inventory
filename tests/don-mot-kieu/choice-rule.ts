// The rule of decision:one-answer-one-look as a reader of the source: a button that looks or reads as «chosen» is the
// shared answer button, or has a line that says what else it is. It reads the variant, the classes, the style, the states
// told to a screen reader or to the stylesheet, what is spread onto the button, and a ✓ shown on a condition; what it
// cannot read is a problem, never silence. It knows no name of this repository; declared.ts hands them in.
import ts from "typescript";

import {
  isTag,
  pathOf,
  tagName,
  textOf,
  walk,
  type Reason,
  type Report,
  type Tag,
  type Tree,
} from "../mot-khoi-mot-kieu/reader";

export interface ChoiceNames {
  /** The shared answer button and the file it lives in. */
  block: { tag: string; home: string };
  /** Tags that are buttons. */
  buttons: readonly string[];
  /** The variant only the button that saves carries. */
  save: string;
  reasons: readonly Reason[];
}

/** One thing that says a button is chosen, or that cannot be read. */
interface Sign {
  what: string;
  unread?: true;
  /** The look given when the condition holds, for the variant alone. */
  dark?: ts.Expression;
}
type Given = { name: string; value: ts.Expression | true };

/** A tag that a person presses like a button, by its role. */
const PRESSED_ROLE = /^(button|checkbox|menuitemcheckbox|menuitemradio|option|radio|switch|tab)$/;
const ARIA_STATE = /^aria-(checked|current|pressed|selected)$/;
const DATA_STATE = /^data-(active|checked|chosen|current|on|picked|pressed|selected|state)$/;
const EQUAL = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken]);
const EITHER = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]);

const bare = (e: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e)
    ? bare(e.expression)
    : e;
const isFixed = (e: ts.Expression) =>
  ts.isStringLiteralLike(e) ||
  ts.isNumericLiteral(e) ||
  e.kind === ts.SyntaxKind.FalseKeyword ||
  e.kind === ts.SyntaxKind.NullKeyword ||
  (ts.isIdentifier(e) && e.text === "undefined");
const isEither = (e: ts.Expression): e is ts.BinaryExpression =>
  ts.isBinaryExpression(e) && EITHER.has(e.operatorToken.kind);

/** What a `const` of the tree was given, through its imports. */
function constant(tree: Tree, id: ts.Expression): ts.Expression | undefined {
  if (!ts.isIdentifier(id)) return undefined;
  let symbol = tree.checker.getSymbolAtLocation(id);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = tree.checker.getAliasedSymbol(symbol);
  const at = symbol?.valueDeclaration;
  return at &&
    ts.isVariableDeclaration(at) &&
    ts.getCombinedNodeFlags(at) & ts.NodeFlags.Const &&
    at.initializer
    ? bare(at.initializer)
    : undefined;
}

/** What in a list of classes, or in a style, hangs on a condition. */
function classSigns(tree: Tree, given: ts.Expression): Sign[] {
  const e = bare(given);
  const all = (parts: readonly ts.Expression[]) => parts.flatMap((p) => classSigns(tree, p));
  if (isFixed(e)) return [];
  if (ts.isConditionalExpression(e)) return [{ what: textOf(e.condition) }];
  if (isEither(e)) return [{ what: textOf(e.left) }];
  if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.PlusToken)
    return all([e.left, e.right]);
  if (ts.isTemplateExpression(e)) return all(e.templateSpans.map((s) => s.expression));
  if (ts.isArrayLiteralExpression(e)) return all(e.elements);
  // `cn("…", …)` puts classes together; any other call works them out where this cannot look.
  if (ts.isCallExpression(e) && textOf(e.expression) === "cn") return all(e.arguments);
  if (ts.isObjectLiteralExpression(e))
    return e.properties.flatMap((p): Sign[] => {
      if (!ts.isPropertyAssignment(p)) return [{ what: textOf(p), unread: true }];
      const value = bare(p.initializer);
      if (isFixed(value) || value.kind === ts.SyntaxKind.TrueKeyword) return [];
      return [{ what: textOf(ts.isConditionalExpression(value) ? value.condition : value) }];
    });
  const known = constant(tree, e);
  return known ? classSigns(tree, known) : [{ what: textOf(e), unread: true }];
}

/** What a tag is given, with what is spread onto it opened up. */
function givenTo(tree: Tree, tag: Tag): { given: Given[]; signs: Sign[] } {
  const given: Given[] = [];
  const signs: Sign[] = [];
  const spread = (from: ts.Expression) => {
    const e = bare(from);
    if (ts.isConditionalExpression(e)) signs.push({ what: textOf(e.condition) });
    else if (isEither(e)) signs.push({ what: textOf(e.left) });
    else {
      const object = ts.isObjectLiteralExpression(e) ? e : constant(tree, e);
      if (!object) signs.push({ what: `...${textOf(e)}`, unread: true });
      else if (!ts.isObjectLiteralExpression(object)) spread(object);
      else
        for (const p of object.properties)
          if (ts.isSpreadAssignment(p)) spread(p.expression);
          else if (ts.isPropertyAssignment(p) && !ts.isComputedPropertyName(p.name))
            given.push({
              name: ts.isStringLiteralLike(p.name) ? p.name.text : p.name.getText(),
              value: p.initializer,
            });
          else if (ts.isShorthandPropertyAssignment(p))
            given.push({ name: p.name.text, value: p.name });
          else if (!ts.isMethodDeclaration(p))
            signs.push({ what: `...${textOf(p)}`, unread: true });
    }
  };
  for (const a of tag.attributes.properties)
    if (ts.isJsxSpreadAttribute(a)) spread(a.expression);
    else {
      const value = a.initializer;
      const inner = value && ts.isJsxExpression(value) ? value.expression : value;
      given.push({ name: a.name.getText(), value: inner ?? true });
    }
  return { given, signs };
}

/** What a state hangs on: `chosen === v` of `chosen === v ? "on" : "off"` too. */
function stateSigns(name: string, value: ts.Expression): Sign[] {
  const e = bare(value);
  if (e.kind === ts.SyntaxKind.FalseKeyword) return [];
  if (ts.isStringLiteralLike(e) && !/^aria-(checked|pressed)$/.test(name)) return [];
  if (ts.isConditionalExpression(e) && isFixed(bare(e.whenTrue)) && isFixed(bare(e.whenFalse)))
    return [{ what: textOf(e.condition) }];
  return [{ what: textOf(e) }];
}

function variantSigns(value: ts.Expression): Sign[] {
  if (ts.isStringLiteralLike(value)) return [];
  let looks: ts.ConditionalExpression | null = null;
  walk(value, (n) => {
    if (!looks && ts.isConditionalExpression(n)) looks = n;
  });
  const found = looks as ts.ConditionalExpression | null;
  // A name that is no literal hides its condition elsewhere: it is read as one.
  return [
    found ? { what: textOf(found.condition), dark: found.whenTrue } : { what: textOf(value) },
  ];
}

/** A ✓ drawn on a condition between the tags of a button. */
function tickSigns(tree: Tree, tag: Tag): Sign[] {
  const signs: Sign[] = [];
  if (ts.isJsxOpeningElement(tag))
    for (const child of tag.parent.children)
      walk(child, (n) => {
        if (!ts.isConditionalExpression(n) && !(ts.isBinaryExpression(n) && isEither(n))) return;
        let ticks = false;
        walk(n, (m) => {
          if (isTag(m) && /^(Lucide)?Check/.test(tagName(tree, m))) ticks = true;
        });
        if (ticks)
          signs.push({ what: textOf(ts.isConditionalExpression(n) ? n.condition : n.left) });
      });
  return signs;
}

/** Everything that says that this tag is chosen, once each. */
function signsOf(tree: Tree, tag: Tag): Sign[] {
  const { given, signs } = givenTo(tree, tag);
  for (const { name, value } of given) {
    if (value === true) continue;
    if (name === "variant") signs.unshift(...variantSigns(value));
    else if (name === "className" || name === "style") signs.push(...classSigns(tree, value));
    else if (ARIA_STATE.test(name) || DATA_STATE.test(name)) signs.push(...stateSigns(name, value));
    // Other data is read for a comparison alone: a flag under a name of its own (`data-mine={mine}`) looks like any value.
    else if (name.startsWith("data-"))
      walk(value, (n) => {
        if (ts.isBinaryExpression(n) && EQUAL.has(n.operatorToken.kind))
          signs.push({ what: textOf(n) });
      });
  }
  signs.push(...tickSigns(tree, tag));
  return signs.filter((s, i) => signs.findIndex((o) => o.what === s.what) === i);
}

const roleOf = (tree: Tree, tag: Tag) => {
  const role = givenTo(tree, tag).given.find((g) => g.name === "role")?.value;
  return role && role !== true && ts.isStringLiteralLike(role) ? role.text : "";
};

export function checkChoices(tree: Tree, d: ChoiceNames): Report {
  const problems: string[] = [];
  const listed: string[] = [];
  const used = new Set<Reason>();
  const counts = { files: tree.files.size, shared: 0, exempt: 0 };
  for (const source of tree.files.values())
    walk(source, (n) => {
      if (!isTag(n) || pathOf(n) === d.block.home) return;
      const name = tagName(tree, n);
      if (name === d.block.tag) {
        counts.shared += 1;
        listed.push(`${pathOf(n)}: shared`);
        return;
      }
      if (!d.buttons.includes(name) && !PRESSED_ROLE.test(roleOf(tree, n))) return;
      const file = pathOf(n);
      const open: Sign[] = [];
      for (const sign of signsOf(tree, n)) {
        const reason = d.reasons.find((r) => r.file === file && r.what === sign.what);
        if (!reason) {
          open.push(sign);
          continue;
        }
        used.add(reason);
        counts.exempt += 1;
        listed.push(`${file} ${reason.what}: ${reason.why}`);
      }
      const chosen = open.filter((sign) => !sign.unread);
      for (const sign of open)
        if (sign.unread) problems.push(`cannot tell whether it is chosen: ${file} ${sign.what}`);
      if (chosen.length === 0) return;
      const saves = chosen.some(
        ({ dark }) => dark && ts.isStringLiteralLike(dark) && dark.text === d.save,
      );
      problems.push(
        saves
          ? `chosen answer dressed as the save button: ${file}`
          : `choose-one group outside the shared block: ${file}`,
      );
    });
  for (const r of d.reasons)
    if (!used.has(r)) problems.push(`stale exemption: ${r.file} ${r.what}`);
  return { counts, listed, problems };
}
