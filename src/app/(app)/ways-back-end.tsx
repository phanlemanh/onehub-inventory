"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { dropWaysBack } from "@/components/candidate/way-back";
import { onSessionChanged } from "@/modules/identity";

/**
 * What was typed in a box that was left while it saved waits for its person on its own screen only (row
 * hop-hoi-mot-cach-tra-loi, AC-6): another screen, another company or person, and a sign-out, here or in another tab, end it.
 */
export function WaysBackEnd({ owner }: { owner: string }) {
  const pathname = usePathname();
  useEffect(() => dropWaysBack, [pathname, owner]);
  useEffect(() => onSessionChanged(dropWaysBack), []);
  return null;
}
