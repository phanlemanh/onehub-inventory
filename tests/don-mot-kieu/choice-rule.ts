// The rule of decision:one-answer-one-look as a reader of the source: a button that looks or reads as «chosen» is the
// shared answer button, or has a line that says what else it is. It knows no name of this repository; declared.ts hands
// them in.
import ts from "typescript";

import {
  attr,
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

/** The two looks of `variant={a ? "x" : "y"}`, also inside brackets or a longer expression. */
function looksOf(variant: ts.Expression | true | undefined): ts.ConditionalExpression | null {
  if (variant === undefined || variant === true) return null;
  let found: ts.ConditionalExpression | null = null;
  walk(variant, (n) => {
    if (!found && ts.isConditionalExpression(n)) found = n;
  });
  return found;
}

/** What says that the button is chosen: its look hangs on a condition, or it reads as pressed or checked. */
function chosenBy(tag: Tag): { what: string; dark: ts.Expression | null } | null {
  const variant = attr(tag, "variant");
  const looks = looksOf(variant);
  if (looks) return { what: textOf(looks.condition), dark: looks.whenTrue };
  // A name that is no literal hides its condition elsewhere: it is read as one.
  if (variant && variant !== true && !ts.isStringLiteralLike(variant))
    return { what: textOf(variant), dark: null };
  for (const state of ["aria-pressed", "aria-checked"]) {
    const given = attr(tag, state);
    if (given && given !== true) return { what: textOf(given), dark: null };
  }
  return null;
}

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
      if (!d.buttons.includes(name)) return;
      const chosen = chosenBy(n);
      if (!chosen) return;
      const file = pathOf(n);
      const reason = d.reasons.find((r) => r.file === file && r.what === chosen.what);
      if (reason) {
        used.add(reason);
        counts.exempt += 1;
        listed.push(`${file} ${reason.what}: ${reason.why}`);
        return;
      }
      const dark = chosen.dark && ts.isStringLiteralLike(chosen.dark) ? chosen.dark.text : null;
      problems.push(
        dark === d.save
          ? `chosen answer dressed as the save button: ${file}`
          : `choose-one group outside the shared block: ${file}`,
      );
    });
  for (const r of d.reasons)
    if (!used.has(r)) problems.push(`stale exemption: ${r.file} ${r.what}`);
  return { counts, listed, problems };
}
