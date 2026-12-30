"use client";

// One message with units, opened from the list (row ZL-8, AC-7): the very words that went, which unit the buyer saw under which number, and
// the way to the conversation. It is read when it is opened: the list carries no message.
import { TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { TypedColumn } from "@/components/candidate/column-kind";
import { RecordFoot, type GridRow } from "@/components/candidate/data-region";
import { GRID_COPY } from "@/components/candidate/grid-copy";
import { PaneState, PaneWaiting } from "@/components/candidate/pane-state";
import { RecordField } from "@/components/candidate/record-field";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button, buttonVariants } from "@/components/ui/button";
import { EMPTY, formatByKind } from "@/lib/format";

import type { SentRecord } from "../../sent";
import { notSentSentence } from "../inbox/copy";
import { inboxHref } from "../inbox/places";
import { CardLines, ComposeAgain, movedCodes } from "./card-lines";
import { SENT_COPY as C } from "./sent-copy";

/** `gone`: they may no longer read it, or it is not there. Null: it could not be read. */
export type ReadSent = (entryId: string) => Promise<SentRecord | "gone" | null>;
type Came = SentRecord | "gone" | "failed";

export function SentRecordBody({
  row,
  columns,
  read,
}: {
  row: GridRow;
  columns: readonly TypedColumn[];
  read: ReadSent;
}) {
  // An answer is kept with the message it is about, so one that comes late is never drawn under another row.
  const [answered, setAnswered] = useState<Readonly<Record<string, Came>>>({});
  const id = row.id;
  const came = answered[id] ?? null;
  const waits = came === null;
  useEffect(() => {
    if (!waits) return;
    void read(id).then((answer) => setAnswered((now) => ({ ...now, [id]: answer ?? "failed" })));
  }, [read, id, waits]);

  if (came === "gone") return <p className="text-sm text-muted-foreground">{C.gone}</p>;
  return (
    <div data-slot="sent-units-record" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {columns.map((column) => (
          <RecordField
            key={column.field}
            label={column.header}
            mode="read"
            field={column.field as never}
          >
            <span className="tabular-nums">{shown(column, row[column.field])}</span>
          </RecordField>
        ))}
      </div>
      {came === null ? <PaneWaiting rows={3} /> : null}
      {came === "failed" ? (
        <PaneState
          icon={TriangleAlertIcon}
          title={GRID_COPY.error.title}
          action={
            <TouchTarget phoneOnly>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAnswered(({ [id]: _, ...others }) => others)}
              >
                {GRID_COPY.retry}
              </Button>
            </TouchTarget>
          }
        >
          {GRID_COPY.error.why} {GRID_COPY.error.next}
        </PaneState>
      ) : null}
      {came !== null && came !== "failed" ? <Message sent={came} /> : null}
    </div>
  );
}

function shown(column: TypedColumn, value: unknown): string {
  if (value === null || value === undefined || value === "") return EMPTY;
  return column.valueLabels?.[String(value)] ?? formatByKind(column.kind, value);
}

function Message({ sent }: { sent: SentRecord }) {
  const went = sent.outcome !== "not-sent";
  return (
    <>
      <Why sent={sent} moved={movedCodes(sent.cards)} />
      <section className="flex flex-col gap-2 border-t pt-4">
        <h3 className="text-sm font-medium">{went ? C.text : C.textNotSent}</h3>
        <p data-slot="sent-text" className="text-sm break-words whitespace-pre-wrap">
          {sent.text}
        </p>
      </section>
      <section className="flex flex-col gap-2 border-t pt-4">
        <h3 className="text-sm font-medium">{C.cards}</h3>
        <CardLines cards={sent.cards} className="flex flex-col gap-1 text-sm" />
      </section>
      {/* At the foot, as in the approved picture: a message of ten units is longer than the screen. */}
      <RecordFoot>
        <div className="border-t bg-background p-4">
          <Link
            href={inboxHref(sent.contactId, sent.conversationId, null)}
            className={buttonVariants({ className: "w-full max-md:min-h-11" })}
          >
            {C.openTalk}
          </Link>
        </div>
      </RecordFoot>
    </>
  );
}

/** Why it did not go, or that nobody knows whether it did; nothing about one that went. */
function Why({ sent, moved }: { sent: SentRecord; moved: readonly string[] }) {
  if (sent.outcome === "unclear")
    return (
      <p data-slot="sent-why" className="text-sm font-medium">
        {C.unclear}
      </p>
    );
  if (sent.outcome !== "not-sent") return null;
  if (moved.length === 0)
    return (
      <p data-slot="sent-why" className="text-sm font-medium">
        {notSentSentence(sent.why)}
      </p>
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p data-slot="sent-why" className="text-sm font-medium">
        {C.moved(moved)}
      </p>
      <ComposeAgain entryId={sent.entryId} size="sm" />
    </div>
  );
}
