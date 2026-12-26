"use client";
// A person presses send (SP-3): not the second press of a double one that was meant for the button before it. A conversation
// or a greeting opens where the finger still is, and send comes back there when it did not go.
import { useEffect, useEffectEvent } from "react";

import { useOwnPress, type OwnPress } from "@/components/candidate/own-press";

/**
 * `busy`: it is being sent, and nothing can be pressed. `ready`: there is nothing for the person to read first, for they wrote it
 * just now or nothing would go.
 */
export function useSendPress(busy: boolean, ready = false): OwnPress {
  const press = useOwnPress(!ready);
  const comesUp = useEffectEvent(() => {
    if (!ready) press.shown();
  });
  useEffect(() => {
    if (!busy) comesUp();
  }, [busy]);
  return press;
}
