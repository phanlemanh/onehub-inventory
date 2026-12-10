// The words of the views button (row IA-3, Hỏi-1), apart from the button itself: plain code, so the browser tests read
// the same rule without loading the client component and its Next.js imports.
import type { SavedView } from "../saved-view";

/** The open view's name on the button is cut after this many characters (row IA-3, Hỏi-1). */
export const VIEW_NAME_ON_BUTTON_MAX = 24;

/** The button's words: the views label, or «<label>: <tên>» while a view is open (Hỏi-1), the name cut with «…». */
export function viewsButtonLabel(view: string, open: Pick<SavedView, "name"> | null): string {
  if (!open) return view;
  const name =
    open.name.length > VIEW_NAME_ON_BUTTON_MAX
      ? `${open.name.slice(0, VIEW_NAME_ON_BUTTON_MAX - 1)}…`
      : open.name;
  return `${view}: ${name}`;
}
