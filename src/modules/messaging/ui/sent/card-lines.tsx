"use client";

// The units of one message by the number the buyer saw in front of each (row ZL-8, AC-7), so that «căn 2» in an answer is found at once:
// under the message in the inbox, and in the record of what was sent.
import Link from "next/link";

import { TouchTarget } from "@/components/candidate/touch-target";
import { buttonVariants } from "@/components/ui/button";
import { usePermitted } from "@/modules/identity/ui";
import { recordPath } from "@/modules/listings";

import type { SentCard } from "../../sent";
import { SENT_COPY as C } from "./sent-copy";

const inOrder = (cards: readonly SentCard[]) => [...cards].sort((a, b) => a.position - b.position);

/** The units that kept a message from going, by their code; one without a code by the number the buyer saw. */
export const movedCodes = (cards: readonly SentCard[]) =>
  inOrder(cards)
    .filter((card) => card.moved)
    .map((card) => card.code || C.noCode(card.position));

export function CardLines({
  cards,
  className,
}: {
  cards: readonly SentCard[];
  className?: string;
}) {
  return (
    <ul data-slot="sent-units" className={className}>
      {inOrder(cards).map((card) => (
        <li key={card.position}>
          <TouchTarget phoneOnly>
            <Link
              href={recordPath(card.listingId)}
              className="tabular-nums underline underline-offset-4"
            >
              {C.card(card.position, card.code)}
            </Link>
          </TouchTarget>
        </li>
      ))}
    </ul>
  );
}

/** Composing it again starts from the message, so its address names the message and none of its words. */
const composeAgainHref = (entryId: string) =>
  `/inventory?${new URLSearchParams({ "soan-lai": entryId })}`;

/** Opens the drawer that sends units, so it stands for whoever may open that; everybody else who reads the message has no use for it. */
export function ComposeAgain({ entryId, size }: { entryId: string; size: "xs" | "sm" }) {
  if (!usePermitted()("createShareLink")) return null;
  return (
    <TouchTarget phoneOnly>
      <Link
        href={composeAgainHref(entryId)}
        className={buttonVariants({ variant: "outline", size })}
      >
        {C.compose}
      </Link>
    </TouchTarget>
  );
}
