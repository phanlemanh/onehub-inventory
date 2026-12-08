// The inventory page returns its parts inside wrappers that only provide context (the role stand-in of row 4, the owner
// door of row 13). Page tests look at the parts, so they go through the wrappers: a wrapper is an element whose
// children is one element, the parts are the first children list met on the way down.
import type { ReactElement } from "react";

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
