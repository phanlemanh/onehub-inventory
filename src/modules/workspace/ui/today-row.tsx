"use client";

// One row of Today (row 14, hom-nay), the same in both frames: the unit, why it is here, the mark of a number opened today,
// and the place to act at its end.
import { PhoneOutgoingIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ListFace, type FramedListRow } from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";
import type { Listing } from "@/generated/ontology";
import { formatMoney } from "@/lib/format";
import type { AskMark } from "@/modules/messaging";

import { TODAY_COPY as C, askLine, vnTime, type Word } from "./today-copy";

/** «building · unit number» of a listing. */
export function unitNameOf(l: Listing): string {
  return [l.buildingName, l.unitNumber].filter(Boolean).join(" · ") || l.id;
}

function priceLine(l: Listing, w: Word): string {
  const fee =
    l.feeInclusion === "Included"
      ? w("FeeIncluded")
      : l.feeInclusion === "Excluded"
        ? w("FeeExcluded")
        : null;
  return fee ? `${formatMoney(l.listPrice)} · ${fee}` : formatMoney(l.listPrice);
}

/** Row ZL-5: what became of the question, on one line; the whole of it is in the title. */
function AskLine({ mark }: { mark: AskMark }) {
  const { strong, text } = askLine(mark, new Date());
  const failed = mark.kind === "not-sent" || mark.kind === "unclear";
  return (
    <span
      data-part="ask"
      data-ask={mark.kind}
      title={strong ? `${strong} · ${text}` : text}
      className={`min-w-0 basis-full truncate text-xs md:max-w-72 ${
        strong ? "text-foreground" : failed ? "text-destructive" : "text-muted-foreground"
      }`}
    >
      {strong ? (
        <>
          <span className="font-medium text-success-foreground">{strong}</span>
          {" · "}
        </>
      ) : null}
      {text}
    </span>
  );
}

export function todayRow({
  listing: l,
  why,
  tone,
  revealedAt,
  ask,
  phone,
  control,
  w,
}: {
  listing: Listing;
  /** Why the unit is in this frame. */
  why: string;
  tone: "secondary" | "warning-light";
  revealedAt: string | null;
  ask: AskMark | undefined;
  phone: boolean;
  control: ReactNode;
  w: Word;
}): FramedListRow {
  const mark = revealedAt ? (
    <span data-part="revealed" className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <PhoneOutgoingIcon aria-hidden className="size-3.5" />
      {C.revealed(vnTime(revealedAt))}
    </span>
  ) : undefined;
  const asked = ask ? <AskLine mark={ask} /> : undefined;
  const face = (
    <ListFace
      name={unitNameOf(l)}
      sub={phone ? C.phoneSub(why, priceLine(l, w)) : priceLine(l, w)}
      avatar={false}
    />
  );
  return {
    id: l.id,
    data: { "data-listing": l.id },
    // AC-11: the list's secondary part shows only from 56rem, so on a phone the card carries the mark under its face.
    main:
      phone && (mark || asked) ? (
        <span className="flex min-w-0 flex-col gap-1">
          {face}
          {mark}
          {asked}
        </span>
      ) : (
        face
      ),
    secondary: phone ? undefined : mark,
    tags: phone ? undefined : (
      <>
        <Badge variant={tone}>{why}</Badge>
        {asked}
      </>
    ),
    control,
  };
}
