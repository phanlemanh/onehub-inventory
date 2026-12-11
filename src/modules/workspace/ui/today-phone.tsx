"use client";
// Row 14 (hom-nay), AC-7: «Gọi» on a phone. One tap reads the unit's owners, reveals the first one's number through
// row 13's reveal door (the reveal is written as every reveal is), dials it with a tel: link, and the screen opens the
// result panel of that unit. The number goes from the server's answer straight into the link: nothing keeps it.
import { useSyncExternalStore } from "react";

import type { OwnerDoor } from "@/modules/contacts/ui";

/** What one tap on «Gọi» came to. */
export type CallStart =
  /** The number was revealed and dialled. */
  | { kind: "dialled"; at: string }
  /** The unit has no owner's number: nothing dialled, the panel still opens. */
  | { kind: "no-phone" }
  /** Offline: nothing was asked (a number is only given out with its reveal written). */
  | { kind: "offline" }
  /** The read or the reveal failed or was refused: nothing dialled, the panel still opens. */
  | { kind: "failed" };

export interface CallDeps {
  door: OwnerDoor | null;
  online: () => boolean;
  /** Where the tel: link goes; the page's location unless a test gives another. */
  dial: (href: string) => void;
  now: () => Date;
}

/** The browser's own dial: a tel: link, followed as a tap on one would be, then taken away. */
export function dialInBrowser(href: string): void {
  const link = document.createElement("a");
  link.href = href;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
}

/** One tap on «Gọi» for a listing: read its owners, reveal the first, dial the first number. */
export async function startCall(listingId: string, deps: CallDeps): Promise<CallStart> {
  if (!deps.online()) return { kind: "offline" };
  if (deps.door === null) return { kind: "no-phone" };
  const read = await deps.door.list(listingId);
  if (read === null || read === "forbidden") return { kind: "failed" };
  const first = read.owners[0];
  if (first === undefined) return { kind: "no-phone" };
  const shown = await deps.door.reveal(listingId, first.id);
  if (shown.kind !== "shown") return { kind: "failed" };
  const phone = shown.phones[0];
  if (phone === undefined) return { kind: "no-phone" };
  deps.dial(`tel:${phone.replace(/[^\d+]/g, "")}`);
  return { kind: "dialled", at: deps.now().toISOString() };
}

function subscribeOnline(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** Whether the browser is online; true on the server and while the page hydrates. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}
