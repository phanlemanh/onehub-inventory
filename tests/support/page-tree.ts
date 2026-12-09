// The inventory page returns its parts inside wrappers that only provide context (the role stand-in of row 4, the owner
// door of row 13). Page tests look at the parts, so they go through the wrappers: a wrapper is an element whose
// children is one element, the parts are the first children list met on the way down.
import { isValidElement, type ReactElement } from "react";

type WithChildren = { children?: ReactElement | ReactElement[] };

/** The page's parts, under any wrapper that holds one element. */
export function pageParts(tree: ReactElement): ReactElement[] {
  const children = (tree.props as WithChildren).children;
  if (Array.isArray(children)) return children;
  if (!children) throw new Error("page has no parts");
  return pageParts(children);
}

/** The same tree with its parts replaced by `change(parts)`, wrappers kept. */
export function mapPageParts(
  tree: ReactElement,
  change: (parts: ReactElement[]) => ReactElement[],
): ReactElement {
  const children = (tree.props as WithChildren).children;
  const next = Array.isArray(children)
    ? change(children)
    : children
      ? mapPageParts(children, change)
      : (() => {
          throw new Error("page has no parts");
        })();
  return { ...tree, props: { ...(tree.props as object), children: next } } as ReactElement;
}

/**
 * The first part that matches, looked for in each part and down any wrapper of one element inside it (row 16: the grid
 * stands inside «Gửi cho khách», which gives it the ticked units).
 */
export function findPart(
  parts: readonly ReactElement[],
  match: (el: ReactElement) => boolean,
): ReactElement | undefined {
  for (const part of parts) {
    let cur: ReactElement | undefined = part;
    while (cur) {
      if (match(cur)) return cur;
      const inner: unknown = (cur.props as WithChildren).children;
      cur = isValidElement(inner) ? (inner as ReactElement) : undefined;
    }
  }
  return undefined;
}

/** The same part with the element `match` finds in it, or down its wrappers of one element, replaced by `change`. */
export function mapPart(
  part: ReactElement,
  match: (el: ReactElement) => boolean,
  change: (el: ReactElement) => ReactElement,
): ReactElement {
  if (match(part)) return change(part);
  const inner: unknown = (part.props as WithChildren).children;
  if (!isValidElement(inner)) return part;
  return {
    ...part,
    props: { ...(part.props as object), children: mapPart(inner as ReactElement, match, change) },
  } as ReactElement;
}
