// The keys that save an owner and a contact (row NQ-F). In the owner part (`so-chu-nha` design §4) Enter in a field is «Lưu»
// and Esc is «Thôi»; a key taken there goes no further, so the unit's own edit does not save with it and the record around it
// does not close. A contact has many fields for one «Lưu»: Ctrl or Cmd+Enter saves it, as it saves the unit.
import { useEffect, type KeyboardEvent } from "react";

/** What another module places in either form keeps its own Enter: a greeting has lines and buttons of its own. */
export const LENT_PLACE = "owner-lent";

let letGo: (() => void) | null = null;
/**
 * Once the key has done its work, the focus stands on another button, or outside the box: held down, it would press that
 * button or close the record. Its repeats go nowhere until it is let go, or another press begins.
 */
function onceUntilLetGo(key: string): void {
  letGo?.();
  const down = (event: globalThis.KeyboardEvent) => {
    if (!event.repeat) return letGo?.();
    if (event.key !== key) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const up = (event: globalThis.KeyboardEvent) => {
    if (event.key === key) letGo?.();
  };
  window.addEventListener("keydown", down, true);
  window.addEventListener("keyup", up, true);
  letGo = () => {
    window.removeEventListener("keydown", down, true);
    window.removeEventListener("keyup", up, true);
    letGo = null;
  };
}

// Enter or Esc that ends a word being composed (Telex, VNI) is the word's. Safari says so by the number alone.
const composing = (event: KeyboardEvent) => event.nativeEvent.isComposing || event.keyCode === 229;
const lent = (from: Element) => from.closest(`[data-slot="${LENT_PLACE}"]`) !== null;

/**
 * Enter on a button or a menu item of the owner part (row NQ-R): the browser presses it, once. Left alone, the repeats would
 * press whatever button has the focus next: show a number nobody asked for, open the box again. A text field is not a button:
 * a greeting another module placed under an owner keeps its lines.
 */
export function pressOnce(event: KeyboardEvent<HTMLElement>): void {
  if (event.key !== "Enter" || event.repeat || composing(event)) return;
  if ((event.target as Element).closest('button, [role="menuitem"]')) onceUntilLetGo("Enter");
}

/**
 * The same for the question before typed words are dropped, which the record's frame draws: its keys do not come through the
 * owner part. Heard as the key goes down, not as the box closes: Esc closes the box too, and its own hold must stay.
 */
export function useQuestionPressOnce(asked: boolean): void {
  useEffect(() => {
    if (!asked) return;
    const down = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Enter" || event.repeat || !(event.target instanceof Element)) return;
      if (event.target.closest('[data-slot="record-leave"] button')) onceUntilLetGo("Enter");
    };
    window.addEventListener("keydown", down, true);
    return () => window.removeEventListener("keydown", down, true);
  }, [asked]);
}

/** `null`: the button is not there, or it is off. The key is taken all the same, and does nothing. */
export function ownerKey(
  event: KeyboardEvent<HTMLElement>,
  { save, cancel }: { save: (() => void) | null; cancel: (() => void) | null },
): void {
  const from = event.target as HTMLElement;
  // A list opened from here is drawn elsewhere on the page and answers its own keys; its Enter is not the unit's either.
  if (!event.currentTarget.contains(from)) {
    if (event.key !== "Enter") return;
    event.stopPropagation();
    if (!event.repeat) onceUntilLetGo("Enter");
    return;
  }
  if (composing(event)) return event.stopPropagation();
  if (event.key === "Escape") {
    event.stopPropagation();
    if (event.repeat) return;
    onceUntilLetGo("Escape");
    cancel?.();
  } else if (event.key === "Enter") {
    event.stopPropagation();
    if (lent(from)) return;
    // Alone, Enter saves from a field; on a button or on the list of roles it does what it does there, once.
    if (!(event.ctrlKey || event.metaKey || from.matches("input"))) {
      if (!event.repeat) onceUntilLetGo("Enter");
      return;
    }
    event.preventDefault();
    if (event.repeat) return;
    onceUntilLetGo("Enter");
    save?.();
  }
}

/** Ctrl or Cmd+Enter in a contact's form; `null` while it is being saved. */
export function saveKey(event: KeyboardEvent<HTMLElement>, save: (() => void) | null): void {
  const from = event.target as HTMLElement;
  if (event.key !== "Enter" || !(event.ctrlKey || event.metaKey)) return;
  // The question about leaving is drawn elsewhere on the page: nothing is saved under it.
  if (!event.currentTarget.contains(from) || composing(event) || lent(from)) return;
  event.preventDefault();
  if (event.repeat) return;
  onceUntilLetGo("Enter");
  save?.();
}
