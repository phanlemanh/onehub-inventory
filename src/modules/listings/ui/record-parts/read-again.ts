"use client";
// The page's «read again», for the parts of a record. Beside a list the open record comes along with the new reading, though
// its unit left the list (row hom-nay-dung-khung-chung): the join of the list says how, and a part never calls the router itself.
import { useRouter } from "next/navigation";
import { createContext, useContext } from "react";

/** How the page around the record reads itself again; null where the router's own refresh does it, as on the inventory. */
export const ReadAgainContext = createContext<(() => void) | null>(null);

/**
 * The app router's refresh. A record drawn outside the app router (a check that renders the inventory record alone) has
 * none, and reads the whole page again instead.
 */
function usePageReading(): () => void {
  try {
    const router = useRouter();
    return () => router.refresh();
  } catch {
    return () => window.location.reload();
  }
}

/** Reads the page again, the open record with it. */
export function useReadAgain(): () => void {
  const around = useContext(ReadAgainContext);
  const page = usePageReading();
  return around ?? page;
}
