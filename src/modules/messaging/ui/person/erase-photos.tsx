"use client";

// Lends the box that erases a person the photos they sent over the network (row ZL-7): asked of the inbox's door as the tab was
// drawn, so another person's session answers nothing. Whatever is not a list counts as not read, and then nothing is erased.
import { useCallback, type ReactNode } from "react";

import type { SentPhotos } from "@/modules/contacts";
import { SentPhotosProvider, type ReadSentPhotos } from "@/modules/contacts/ui";

import { useDrafts } from "../inbox/drafts";
import { ask } from "../inbox/inbox-api";

export function PhotosBeforeErase({ children }: { children: ReactNode }) {
  const { owner } = useDrafts();
  const read = useCallback<ReadSentPhotos>(
    async (contactId) => {
      const said = await ask<SentPhotos>(owner, `/contacts/${contactId}/photos`);
      if (!said.ok && said.why === "signed-out") return "expired";
      const isList =
        said.ok && typeof said.body.internal === "number" && Array.isArray(said.body.kept);
      return isList ? said.body : null;
    },
    [owner],
  );
  return <SentPhotosProvider read={read}>{children}</SentPhotosProvider>;
}
