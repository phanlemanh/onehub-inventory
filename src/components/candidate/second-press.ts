"use client";
// The second press of a double click or a double tap belongs to what the first one landed on (row ZL-3). What the first one
// opened, closed or put away can leave another button under the finger: a row of the list opens a conversation, and «Gửi»
// comes up where the row was; the search is closed by pressing beside it, and the button of an invitation was behind it. It sees two
// presses close together in time and place; a button that comes up long after the press is `own-press.ts`.
// The first one is heard anywhere on the page, for it may land on what no screen holds: the search, a menu, a notice. The
// second is dropped only inside `data-sends-out`, which goes around every button that sends something to somebody outside the
// company (SP-3). Elsewhere two presses are two presses: several things put away one after the other at one place.
// One more place: what the first one closed. A question put away by its backdrop or by its own button, a form, a menu uncovers
// what was under it, «Lưu» as often as not, and nobody presses that without seeing it: the second is dropped wherever it lands
// (row NQ-B). What stays open drops nothing, so quick presses inside a box count as before. Nor does an option picked in a
// list, or what hangs beside its button and covers nothing: who fills a form fast picks, and presses what is there at once.
import { useEffect } from "react";

import { OWN_PRESS_MS, pressTime } from "./own-press";

/** How far a finger strays between the two. */
const SAME_SPOT_PX = 24;
const CONTROL =
  "a, button, input, textarea, [role=option], [role=tab], [role=radio], [role=menuitem], [role=menuitemradio], [role=menuitemcheckbox]";
/** What a dialog or a menu is closed by pressing: going, it leaves what was behind it under the finger. */
const BACKDROP = "[data-slot$=overlay], [data-slot$=backdrop], [data-base-ui-inert]";
const SENDS_OUT = "[data-sends-out]";
/** The library draws each box, menu and list, with its backdrop, in a portal of its own. */
const PORTAL = "[data-base-ui-portal]";
const SEE_THROUGH = "[data-base-ui-inert]";
const OPTION = "[role=option]";
const BOX = "[role=dialog], [role=alertdialog]";

type Press = { at: number; x: number; y: number; on: Element; layer: Element | null };

/** What a press here presses. The empty edge of a `TouchTarget` presses the control inside it. */
function pressedBy(target: Element): Element | null {
  const edge = target.closest('[data-slot="touch-target"]');
  return target.closest(CONTROL) ?? edge?.querySelector("a, button") ?? null;
}

/** The first of the two pressed something: a control, what closes a dialog, or anything that is no longer there. */
const pressedSomething = (on: Element) => on.matches(`${CONTROL}, ${BACKDROP}`) || !on.isConnected;

/**
 * What covers the page and holds what is pressed, itself or its backdrop. Read as the press goes down: it is gone after. The
 * library lays a backdrop, drawn or see-through, under whatever covers the page, and none under what only hangs beside its button.
 * A press beside a menu or a list lands on the library's see-through layer: what stands there was in sight, so nothing is
 * uncovered and the next press is meant for it. A box is a box even where no backdrop is drawn.
 */
function layerOf(target: Element): Element | null {
  const portal = target.closest(PORTAL);
  if (target.closest(OPTION) || !portal?.querySelector(BACKDROP)) return null;
  if (target.matches(SEE_THROUGH) && !portal.querySelector(BOX)) return null;
  return portal.querySelector("[data-open]");
}
/** Closed, or on its way out. */
const isGone = (layer: Element) => !layer.isConnected || layer.hasAttribute("data-closed");

function listen(): () => void {
  let last: Press | null = null;
  /**
   * A press is down: `own` goes on to what it landed on, `stray` belongs to the one before it, and so does `uncovered`, on what
   * that one uncovered.
   */
  let down: "own" | "stray" | "uncovered" | null = null;
  const heard = new AbortController();
  // On the window: React listens on the document, and would hear a press before what stands there.
  const on = <K extends keyof WindowEventMap>(type: K, hear: (event: WindowEventMap[K]) => void) =>
    window.addEventListener(type, hear, { capture: true, signal: heard.signal });
  on("pointerdown", (press) => {
    const { target, clientX: x, clientY: y } = press;
    const at = pressTime(press);
    down = "own";
    if (!(target instanceof Element)) return void (last = null);
    const control = pressedBy(target);
    const isSecond =
      last !== null &&
      at - last.at < OWN_PRESS_MS &&
      Math.abs(x - last.x) <= SAME_SPOT_PX &&
      Math.abs(y - last.y) <= SAME_SPOT_PX;
    const uncovered = isSecond && last!.layer !== null && isGone(last!.layer);
    const stray =
      uncovered ||
      (isSecond &&
        control !== null &&
        control !== last!.on &&
        control.closest(SENDS_OUT) !== null &&
        pressedSomething(last!.on));
    if (stray) down = uncovered ? "uncovered" : "stray";
    // A third one still belongs to the first.
    last = stray
      ? { ...last!, at }
      : { at, x, y, on: control ?? target.closest(BACKDROP) ?? target, layer: layerOf(target) };
    if (uncovered) press.stopImmediatePropagation();
  });
  // Some things act as the press goes down and wait for no click: a grid picks the cell, its open record follows, and the
  // question just put away would come up again. The focus stays where putting the question away left it.
  on("mousedown", (event) => {
    if (down !== "uncovered") return;
    event.preventDefault();
    event.stopImmediatePropagation();
  });
  // Words came in between, by a key, an input method or a paste: nobody types in the middle of a double click, so what the first
  // press uncovered is known by now. What sends out of the company still waits: an input method may put its word in while the
  // first press is down. A box that is ticked says `input` too, by the press itself, and is no typing.
  const typed = (event: Event) => {
    if (event instanceof InputEvent && last) last = { ...last, layer: null };
  };
  on("beforeinput", typed);
  on("input", typed);
  // The finger went on to scroll: nothing was pressed, and the next one is a new press.
  on("pointercancel", () => void (last = down = null));
  // A press that never became a click says nothing of the next one, which may be the keyboard's.
  on("keydown", () => void (down = null));
  on("click", (event) => {
    const was = down;
    down = null;
    if (was === "stray" || was === "uncovered") {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    // The time to the next one counts from when this one was let go.
    else if (was === "own" && last) last.at = pressTime(event);
  });
  return () => heard.abort();
}

/** Once, in the frame of every internal screen. */
export function SecondPress() {
  useEffect(listen, []);
  return null;
}
