"use client";

import { useState } from "react";

import { savedViewCopy, type SavedViewLabels } from "./saved-view-copy";

/**
 * The id of the saved view the grid stands on, null for none. A view removed while it was open still counts until the
 * address leaves it: the page read again keeps the grid as it is, with the record open over it and what is typed there
 * (row NQ-B). A view gone before the page opened never stood here.
 *
 * `openId`: the view the page read, null when there is none. `askedId`: the view the address asks for.
 */
export function useViewHere(openId: string | null, askedId: string | null): string | null {
  const [stood, setStood] = useState(openId);
  const here = openId ?? (askedId === stood ? stood : null);
  if (stood !== here) setStood(here);
  return here;
}

/**
 * Says that the view the address asks for is gone (row 2c). Always present, so the sentence is read out when it appears.
 * It says every unit is shown only when the page opened without the view; removed while it was open, the grid keeps the
 * view's arrangement.
 */
export function MissingViewNote({
  openId,
  askedId,
  labels,
}: {
  openId: string | null;
  askedId: string | null;
  labels: SavedViewLabels;
}) {
  const here = useViewHere(openId, askedId);
  const copy = savedViewCopy(labels);
  return (
    <p
      role="status"
      data-slot="saved-view-missing"
      className="rounded-md border px-3 py-2 text-sm empty:hidden"
    >
      {askedId !== null && openId === null ? (
        <>
          <span className="font-medium">{copy.missing}.</span>{" "}
          <span className="text-muted-foreground">
            {here === null ? `${copy.missingWhy} ${copy.everyUnit}` : copy.missingWhy}
          </span>
        </>
      ) : null}
    </p>
  );
}
