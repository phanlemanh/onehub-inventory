"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

/**
 * The editor of one grid cell (row 4), shaped after the ReUI block data-grid-editing-2 (Hỏi-4): it sits exactly on the
 * selected cell, so the input is where the value was, and what the screen adds below it (a read-back line, a list)
 * hangs right under the cell. The region decides when it opens (Enter on a cell that edits in place, F2, typing,
 * double-click — VP11) and gives focus back to the cell when it closes; the screen gives the content. Esc closes it
 * without a write; clicking away from it saves like Enter (`onAway`, VP11, owner 2026-11-27).
 */
/** Where an editor hands over its «save as Enter», for a press outside the editor (VP11). */
const SaveOnAwayContext = createContext<((save: (() => void) | null) => void) | null>(null);

/**
 * Clicking away from the editor saves like Enter (VP11, owner 2026-11-27): an editor with typed words calls this with
 * its Enter, on each of its renders. A value not understood keeps the editor open, as Enter does. An editor that calls
 * nothing, or null (a list of choices: nothing typed), is closed without a write, as before.
 */
export function useSaveOnAway(save: (() => void) | null): void {
  const hand = useContext(SaveOnAwayContext);
  useEffect(() => {
    hand?.(save);
    return () => hand?.(null);
  });
}

/** What a letter typed through an input method, or a dead key, calls itself on the way down. */
const LETTERS_IN_THE_MAKING = new Set(["Process", "Dead", "Unidentified"]);
/** Enter, F2, ArrowUp: every other key is the text it types, one character or, with marks apart, several. */
const NAMED_KEY = /^[A-Z][A-Za-z0-9]+$/;

const rowsOf = (list: HTMLElement) => [...list.querySelectorAll("button")];

/**
 * The keys of a list of buttons, each saved as it is pressed: the list a cell opens, and the phone's status sheet (row
 * go-chu-khong-chon-nham). Typing never chooses: after a letter Enter takes no row until somebody goes to one, by an arrow
 * or by Tab, and Space takes one only if somebody went to it and typed nothing. The letter that opened the editor over its
 * cell counts, and an Enter still held from opening the list does not choose. Text counts however it comes, pasted too: the
 * list has no field that would show it. The pointer always chooses.
 */
export function useChoiceKeys({ initialText }: { initialText?: string } = {}) {
  const typed = useRef(initialText !== undefined);
  const letters = useRef(initialText !== undefined);
  const went = useRef(false);
  const goes = () => {
    letters.current = false;
    went.current = true;
  };
  const text = () => void (typed.current = letters.current = true);
  const held = ({ key, repeat }: KeyboardEvent) =>
    key === " " ? typed.current || !went.current : key === "Enter" && (letters.current || repeat);
  return {
    onPaste: text,
    onDrop: text,
    onInput: text,
    onCompositionStart: text,
    onFocus: ({ currentTarget, target, relatedTarget }: FocusEvent<HTMLElement>) => {
      // The first row has the keyboard from the start, and a window that comes back gives it back: neither is a move.
      const inside = currentTarget.contains(relatedTarget);
      if (relatedTarget && (inside || target !== rowsOf(currentTarget)[0])) goes();
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (step) {
        const rows = rowsOf(event.currentTarget);
        const at = rows.findIndex((row) => row === event.target);
        rows[Math.min(Math.max(at + step, 0), rows.length - 1)]?.focus();
        goes();
      }
      if (step || held(event)) event.preventDefault();
      else if (event.ctrlKey || event.metaKey || event.altKey) return;
      else if (
        event.key !== " " &&
        (!NAMED_KEY.test(event.key) || LETTERS_IN_THE_MAKING.has(event.key))
      )
        text();
    },
    // Some browsers press a button when Space comes up, whatever became of it on the way down.
    onKeyUp: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === " " && held(event)) event.preventDefault();
    },
  };
}

/** The widest thing an editor hangs below its cell (20rem), in px. */
const HANGING_WIDTH = 320;

export function CellEditor({
  anchor,
  find,
  label,
  onClose,
  children,
}: {
  /** The selected cell the editor sits on, as it was when the editor opened. */
  anchor: Element;
  /**
   * Finds the cell again, live: the grid scrolls the cell into view (and may draw it anew) after the editor opens, so
   * the editor follows the cell, not the place it had at first.
   */
  find?: () => Element | null;
  /** What is being edited, for screen readers: the field and the row. */
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  // A virtual anchor read afresh on every position update; scrolling any parent of the first cell updates it.
  const live = useMemo(
    () => ({
      getBoundingClientRect: () => (find?.() ?? anchor).getBoundingClientRect(),
      contextElement: anchor,
    }),
    [anchor, find],
  );
  const saveRef = useRef<(() => void) | null>(null);
  // Whether a pointer is down anywhere on the page, read when the editor is left.
  const pressing = useRef(false);
  useEffect(() => {
    const down = () => (pressing.current = true);
    const up = () => (pressing.current = false);
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
    };
  }, []);
  const hand = useCallback((save: (() => void) | null) => {
    saveRef.current = save;
  }, []);
  // What hangs below may be up to 20rem wide: near the right edge it lines up with the cell's right side instead.
  const box = anchor.getBoundingClientRect();
  const edge = box.left + HANGING_WIDTH > window.innerWidth ? "end" : "start";
  return (
    <PopoverPrimitive.Root
      open
      onOpenChange={(open, details) => {
        if (open) return;
        const save = saveRef.current;
        // A press outside, or focus leaving for another cell (the grid takes it on mouse down), is «away».
        if ((details.reason !== "outside-press" && details.reason !== "focus-out") || !save)
          return onClose();
        // While the pointer is down on another cell the grid is selecting and does not draw its rows again, so a value
        // saved then would not show: save once the press ends (a grid's own mouse up runs first).
        if (!pressing.current) return save();
        window.addEventListener("pointerup", () => setTimeout(save, 0), { once: true });
      }}
    >
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          anchor={live}
          side="bottom"
          align="start"
          sideOffset={-anchor.getBoundingClientRect().height}
          // The editor is exactly as wide as the cell and never slides off it; what hangs below the cell turns to
          // the side that has room (data-edge), so a cell near the right edge keeps its input on the cell.
          collisionAvoidance={{ side: "none", align: "none" }}
          className="isolate z-50"
        >
          <PopoverPrimitive.Popup
            data-slot="cell-editor"
            aria-label={label}
            data-edge={edge}
            className="group/cell-editor relative flex w-(--anchor-width) flex-col text-sm outline-hidden"
          >
            <SaveOnAwayContext.Provider value={hand}>{children}</SaveOnAwayContext.Provider>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
