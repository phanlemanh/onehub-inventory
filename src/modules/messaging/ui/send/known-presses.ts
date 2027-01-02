// Seeing a message where what was sent is listed is knowing what became of its press (row ZL-8): whoever sends the same again means
// another message.
import { useEffect } from "react";

import { forgetPresses } from "../inbox/kept-press";

export function useKnownPresses(sent: readonly { press?: string | undefined }[]): void {
  const ids = sent.flatMap(({ press }) => press ?? []).join(" ");
  useEffect(() => {
    if (ids) forgetPresses(new Set(ids.split(" ")));
  }, [ids]);
}
