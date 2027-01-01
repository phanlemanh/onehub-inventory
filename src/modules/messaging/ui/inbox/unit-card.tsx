"use client";

// The card of a unit beside what a person writes to its owner (row ZL-7, AC-1 to AC-3). The text of a card always comes from
// the server, which builds it by the one redaction rule; this browser shows it and never sends it back.
import { Building2Icon, LockIcon, PaperclipIcon, XIcon } from "lucide-react";
import type { Ref } from "react";

import { Working } from "@/components/candidate/pane-state";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatMoney } from "@/lib/format";
import type { PublicUnitField } from "@/modules/sharing";
import { HeldBackNote } from "@/modules/sharing/ui";

import { CARD_WORDS, reasonOf, type GoneWhy } from "./card-copy";
import { INBOX_COPY } from "./copy";
import type { PhotoUnit } from "./photo-parts";

/** A unit of this owner that the person keeps, and why its card may not go. */
export type CardUnit = PhotoUnit & { notSendable?: Extract<GoneWhy, "not-active" | "not-ready"> };
/** The card a person chose, as the server gave it. `code` and `heldBack` are for the person alone. */
export type ChosenCard = {
  listingId: string;
  code: string;
  text: string;
  digest: string;
  heldBack?: readonly PublicUnitField[];
};

export function AttachUnit({
  units,
  button,
  onPick,
}: {
  units: CardUnit[];
  button?: Ref<HTMLButtonElement>;
  onPick: (listingId: string) => void;
}) {
  if (units.length === 0) return null;
  const open = units.filter((unit) => !unit.notSendable);
  const locked = units.filter((unit) => unit.notSendable);
  return (
    <DropdownMenu>
      <TouchTarget phoneOnly>
        <DropdownMenuTrigger ref={button} render={<Button variant="ghost" size="sm" />}>
          <PaperclipIcon aria-hidden />
          {CARD_WORDS.attach}
        </DropdownMenuTrigger>
      </TouchTarget>
      <DropdownMenuContent align="end" side="top" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{CARD_WORDS.only}</DropdownMenuLabel>
          {open.map((unit) => (
            <DropdownMenuItem key={unit.listingId} onClick={() => onPick(unit.listingId)}>
              <Building2Icon aria-hidden />
              <span className="tabular-nums">
                {unit.unitCode || INBOX_COPY.noCode} ·{" "}
                {unit.listPrice === null ? INBOX_COPY.noPrice : formatMoney(unit.listPrice)}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {locked.map((unit) => (
          <div
            key={unit.listingId}
            className="flex gap-2 px-2 py-1.5 text-sm text-muted-foreground"
          >
            <LockIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span className="flex min-w-0 flex-col">
              <span className="tabular-nums">{unit.unitCode || INBOX_COPY.noCode}</span>
              <span className="text-xs">{reasonOf(unit.notSendable!)}</span>
            </span>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Over the words, inside the box: what goes after them in the same message. `coming`: the code of a unit whose card is still
 * asked for, in the same place, so that the way to drop it stays under the finger and keeps the focus.
 */
export function CardOnBox({
  onDrop,
  row,
  ...what
}: ({ card: ChosenCard; coming?: never } | { card?: never; coming: string }) & {
  onDrop: () => void;
  row?: Ref<HTMLDivElement>;
}) {
  const { card, coming } = what;
  return (
    <div
      ref={row}
      data-slot={card ? "card-on-box" : "card-coming"}
      className="w-full border-b text-sm"
    >
      <div className="flex max-h-48 items-start gap-3 overflow-y-auto p-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">{card?.code ?? coming}</span>
            {card ? ` · ${CARD_WORDS.notSentAlong}` : null}
          </p>
          {card ? (
            <p className="whitespace-pre-wrap">{card.text}</p>
          ) : (
            <p role="status">
              <Working>{CARD_WORDS.coming}</Working>
            </p>
          )}
        </div>
        <TouchTarget phoneOnly>
          <Button variant="ghost" size="icon-sm" aria-label={CARD_WORDS.drop} onClick={onDrop}>
            <XIcon aria-hidden />
          </Button>
        </TouchTarget>
      </div>
      {/* Under the text and outside what scrolls: a long text never hides what was left out of it while «Gửi» can be pressed. */}
      {card?.heldBack?.length ? (
        <div className="px-3 pb-3">
          <HeldBackNote heldBack={card.heldBack} />
        </div>
      ) : null}
    </div>
  );
}
