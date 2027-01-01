"use client";

import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";

import { CompanyLayerScreen } from "./layer-screen";

/**
 * The layer screen as its page opens it (row NQ-C, AC-5): the state to filter on is read from the address on show. The
 * page's own copy of the address is the one it was first read with, and the browser's Back brings that copy again, so a
 * filter picked since would be lost, and then taken out of the address too.
 */
export function AddressedLayerScreen(
  props: Omit<ComponentProps<typeof CompanyLayerScreen>, "match">,
) {
  const match = useSearchParams().get("match") ?? undefined;
  return <CompanyLayerScreen {...props} match={match} />;
}
