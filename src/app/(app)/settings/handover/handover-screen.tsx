"use client";

import { useEffect, useState } from "react";

import { useWayBack } from "@/components/candidate/way-back";
import { PageHeader } from "@/components/templates/page-header";
import { Button } from "@/components/ui/button";
import { PageState } from "@/components/templates/page-state";
import { formatDateTime } from "@/lib/format";
import { HANDOVERS_BASE_PATH } from "@/modules/identity";
import {
  HandoverList,
  canUndoHandover,
  holdsTwoActions,
  waitsForHandover,
  PermittedAction,
  type HandoverListWords,
  type ListedHandover,
} from "@/modules/identity/ui";

import { HANDOVER_COPY as COPY } from "./copy";
import { HandoverDialog, UndoHandoverDialog, type HandoverDraft } from "./handover-dialog";

/**
 * The place of an action this row does not offer, as wide as that action's button and never seen or reached: when one
 * row offers both actions, every row keeps both places, so the control column is one width and the rows line up.
 */
function EmptySlot({ label }: { label: string }) {
  return (
    <span aria-hidden="true" className="invisible" data-slot="empty-action">
      <Button variant="outline" size="sm" tabIndex={-1}>
        {label}
      </Button>
    </span>
  );
}

/** A member a handover may name: every working member; units go only to a list agent. */
export interface Recipient {
  userId: string;
  name: string;
  listAgent: boolean;
}

/** The concept names of the screen, from label() in the page. */
export interface HandoverLabels {
  /** The settings entry's name, the head of every place of it (design/ia.md rule T-3). */
  screen: string;
  /** The screen's own name, on its framed list. */
  title: string;
  handOver: string;
  undo: string;
  /** The two dialogs' submits: words apart from their openers (button guard, rule AC-7). */
  confirmHandOver: string;
  confirmUndo: string;
  locked: string;
  listingsTo: string;
  contactsTo: string;
  listAgent: string;
  /** The company being worked in. */
  company: string;
}

type Load =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "forbidden" }
  | { kind: "ready"; rows: ListedHandover[]; recipients: Recipient[] };

/** Rows of the waiting frame (design/states.md «Chờ tải»): three, in the list's own place. */
const WAITING_ROWS = 3;

export function listWords(labels: HandoverLabels): HandoverListWords {
  return {
    title: labels.title,
    locked: labels.locked,
    count: COPY.count,
    keeps: COPY.keeps,
    handedOver: (last) =>
      COPY.handedOver(
        [...new Set([last.listingsTo, last.contactsTo].filter((n): n is string => !!n))].join(", "),
        formatDateTime(last.at),
      ),
    empty: { title: COPY.emptyTitle, why: COPY.emptyWhy },
  };
}

/**
 * The handover place of the settings entry (row 18a, direction A approved at Gate 1.5): the locked members who still keep units or
 * contacts, or whose last handover can still be undone, on the framed list of the members screen's family. It reads
 * GET /api/v1/handovers. A member still waiting has «hand over» on the row, a member handed over «undo», each a dialog
 * (Hỏi-B and Hỏi-C, kept by the owner).
 */
export function HandoverScreen({ labels }: { labels: HandoverLabels }) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch(HANDOVERS_BASE_PATH, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 403) return { kind: "forbidden" } as const;
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { rows: ListedHandover[]; recipients: Recipient[] };
        return { kind: "ready", rows: body.rows, recipients: body.recipients } as const;
      })
      .then(
        (next) => alive && setLoad(next),
        () => alive && setLoad({ kind: "error" }),
      );
    return () => {
      alive = false;
    };
  }, [tick]);

  const way = useWayBack<HandoverDraft>();
  const { back } = way;
  const words = listWords(labels);
  const reload = () => setTick((t) => t + 1);
  const header = <PageHeader title={labels.screen} />;

  if (load.kind === "forbidden")
    return (
      <div className="flex flex-col gap-6" data-state="forbidden">
        {header}
        <PageState kind="forbidden" homeHref="/" />
      </div>
    );

  if (load.kind === "error")
    return (
      <div className="flex flex-col gap-6" data-state="error">
        {header}
        <PageState
          kind="error"
          onRetry={() => {
            setLoad({ kind: "loading" });
            setTick((t) => t + 1);
          }}
        />
      </div>
    );

  if (load.kind === "loading")
    return (
      <div className="flex flex-col gap-6" data-state="loading">
        {header}
        <div className="onehub-reveal-after-1s" aria-hidden="true">
          <HandoverList rows={[]} words={words} waiting={WAITING_ROWS} />
        </div>
      </div>
    );

  const { recipients } = load;
  const both = holdsTwoActions(load.rows);
  return (
    <div className="flex flex-col gap-6" data-state={load.rows.length ? "ready" : "empty"}>
      {header}
      <HandoverList
        rows={load.rows}
        words={words}
        action={(h) => (
          // A member who keeps something again after a handover that still stands gets both: hand over what they
          // keep now (AC-6), or undo the earlier handover (AC-8).
          <>
            {canUndoHandover(h) ? (
              <PermittedAction action="undoHandover">
                <UndoHandoverDialog row={h} labels={labels} onUndone={reload} />
              </PermittedAction>
            ) : both ? (
              <EmptySlot label={labels.undo} />
            ) : null}
            {waitsForHandover(h) ? (
              <PermittedAction action="handOverMember">
                <HandoverDialog
                  row={h}
                  recipients={recipients}
                  labels={labels}
                  onDone={reload}
                  onLeft={way.offer}
                />
              </PermittedAction>
            ) : both ? (
              <EmptySlot label={labels.handOver} />
            ) : null}
          </>
        )}
      />
      {back ? (
        <PermittedAction action="handOverMember">
          <HandoverDialog
            key={back.n}
            row={load.rows.find((h) => h.userId === back.draft.row.userId) ?? back.draft.row}
            recipients={recipients}
            labels={labels}
            onDone={reload}
            start={back}
            onLeft={way.offer}
            onClose={way.close}
          />
        </PermittedAction>
      ) : null}
    </div>
  );
}
