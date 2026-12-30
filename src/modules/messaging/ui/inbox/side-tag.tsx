"use client";

// A line of somebody who sells and buys at once, when nobody could tell which of the two it is about (row ZL-8a, AC-12).
// Only a team lead has it. The buttons stay once the line is placed, so a wrong choice is put right by the other one.
import { CircleHelpIcon, EllipsisIcon } from "lucide-react";
import { useRef, useState } from "react";

import { ChoiceButton } from "@/components/candidate/choice-button";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LABELS } from "@/generated/labels";
import { formatTime } from "@/lib/format";

import type { EntrySide } from "../../entry-side";
import { INBOX_COPY } from "./copy";

export type Placed = Extract<EntrySide, "list" | "buyer">;
const CHOICES: readonly { side: Placed; words: string }[] = [
  { side: "list", words: LABELS.EntryAboutOwnUnit.pref },
  { side: "buyer", words: LABELS.EntryAboutBuying.pref },
];
const UNCLEAR = LABELS.EntrySideUnclear.pref;

export function SideTag({
  side,
  at,
  onTag,
}: {
  /** `list` and `buyer`: where a team lead placed it. */
  side: Placed | "unclear";
  /** When the line was written: two of them side by side are told apart by it. */
  at: string;
  /** Settles when the answer is in; the inbox says it when the line could not be placed. */
  onTag: (side: Placed) => Promise<unknown>;
}) {
  const pressed = useRef(false);
  const [busy, setBusy] = useState(false);
  const press = async (to: Placed) => {
    if (pressed.current || to === side) return;
    pressed.current = true;
    setBusy(true);
    try {
      await onTag(to);
    } finally {
      pressed.current = false;
      setBusy(false);
    }
  };
  return (
    <div
      role="group"
      aria-label={`${UNCLEAR}, tin lúc ${formatTime(at)}`}
      className="flex flex-wrap items-center gap-2 px-3"
    >
      {/* It keeps its room once the line is placed: with it gone the two buttons move, and the second click of a double press lands on
          the other one, which gives a line of the owner to whoever looks after the buyers. */}
      <Badge
        variant="outline"
        aria-hidden={side !== "unclear"}
        className={side === "unclear" ? undefined : "invisible"}
      >
        <CircleHelpIcon aria-hidden />
        {UNCLEAR}
      </Badge>
      <div data-slot="side-choices" className="flex items-center gap-2">
        {CHOICES.map((choice) => (
          <TouchTarget key={choice.side} phoneOnly>
            <ChoiceButton
              size="xs"
              chosen={side === choice.side}
              wraps
              aria-pressed={side === choice.side}
              disabled={busy}
              focusableWhenDisabled
              onClick={() => void press(choice.side)}
            >
              {choice.words}
            </ChoiceButton>
          </TouchTarget>
        ))}
      </div>
    </div>
  );
}

/** The same two choices for a line that has a side already, small enough to stand under every line of the conversation. */
export function SideMenu({
  side,
  at,
  onTag,
}: {
  side: Placed;
  at: string;
  onTag: (side: Placed) => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  const press = async (to: Placed) => {
    if (busy || to === side) return;
    setBusy(true);
    try {
      await onTag(to);
    } finally {
      setBusy(false);
    }
  };
  const name = INBOX_COPY.moveSide(formatTime(at));
  return (
    <DropdownMenu>
      <TouchTarget spill>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-xs" aria-label={name} title={name} />}
        >
          <EllipsisIcon aria-hidden />
        </DropdownMenuTrigger>
      </TouchTarget>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuRadioGroup value={side} onValueChange={(to) => void press(to as Placed)}>
          {CHOICES.map((choice) => (
            <DropdownMenuRadioItem key={choice.side} value={choice.side} closeOnClick>
              {choice.words}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
