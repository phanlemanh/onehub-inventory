"use client";

// From a record to the conversation with an owner (row ZL-5, AC-10). The page is read with it, and draws nothing for an owner who
// has none. It opens that very conversation: two owners may have the same name.
import { cn } from "cn";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { TouchTarget } from "@/components/candidate/touch-target";
import { buttonVariants } from "@/components/ui/button";
import { LABELS } from "@/generated/labels";

import { conversationHref, type Named } from "./inbox/places";

const OPEN_INBOX = `Mở ${LABELS.Inbox.pref}`;

export function OpenInbox({ talk, name }: { talk: Named; name: string }) {
  const router = useRouter();
  const href = conversationHref(talk);
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    // For the trial only: the question of what is typed in the record comes with row NQ-B, and this row waits for it.
    router.push(href);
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
    </span>
  );
}
