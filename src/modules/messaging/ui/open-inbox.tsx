"use client";

// From a record to the conversation with an owner (row ZL-5, AC-10). The page is read with it, and draws nothing for an owner who
// has none. It opens that very conversation: two owners may have the same name.
import { cn } from "cn";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { useRecordAsk } from "@/components/candidate/data-region";
import { TouchTarget } from "@/components/candidate/touch-target";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { buttonVariants } from "@/components/ui/button";
import { LABELS } from "@/generated/labels";

import { conversationHref, type Named } from "./inbox/places";

const OPEN_INBOX = `Mở ${LABELS.Inbox.pref}`;

/** The app's own question before typed words are dropped. */
const { title, why, discard, stay } = FRAME_COPY.discard;
const TYPED = { dirty: true, question: title, why, confirm: discard, stay, settle: true };

export function OpenInbox({
  talk,
  name,
  typed = false,
}: {
  talk: Named;
  name: string;
  /** Something is typed in the owner part. The record around it is told as well; it is asked about once. */
  typed?: boolean | undefined;
}) {
  const router = useRouter();
  const { ask, dialog } = useRecordAsk();
  const href = conversationHref(talk);
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // One question for the page: whatever part of the record holds the words, leaving drops them all.
    ask(() => router.push(href), typed ? TYPED : undefined);
  };
  return (
    <span className="flex">
      <TouchTarget phoneOnly>
        <Link
          href={href}
          prefetch={false}
          data-slot="open-inbox"
          aria-label={`${OPEN_INBOX} · ${name}`}
          onClick={open}
          // Merged: the transparent edge every button starts from would otherwise win over the outline.
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          {OPEN_INBOX}
        </Link>
      </TouchTarget>
      {dialog}
    </span>
  );
}
