"use client";

import type { ReactNode } from "react";

import { FramedList, ListFace } from "@/components/candidate/framed-list";
import { Badge } from "@/components/reui/badge";

/** What one row of the handover screen shows (row 18a): a locked member, what they keep, their last handover. */
export interface ListedHandover {
  userId: string;
  name: string;
  listings: number;
  contacts: number;
  last: {
    id: string;
    at: string;
    listingsTo: string | null;
    contactsTo: string | null;
    undone: boolean;
  } | null;
}

/** The sentences the list says, from the screen's copy and label() in the page. */
export interface HandoverListWords {
  title: string;
  locked: string;
  count: (waiting: number) => string;
  /** «3 căn · 4 khách»: what a member still keeps. */
  keeps: (listings: number, contacts: number) => string;
  /** Whom the last handover went to and when: a handover not undone. */
  handedOver: (last: NonNullable<ListedHandover["last"]>) => string;
  empty: { title: string; why: string };
}

/**
 * A row waits for a handover while the member keeps a unit or a contact (AC-6): before any handover, after an undo
 * gave things back, and after a later lock when the member took more in between. What they keep decides it, never
 * whether a handover once happened.
 */
export const waitsForHandover = (h: ListedHandover): boolean => h.listings > 0 || h.contacts > 0;

/** The member's last handover still stands, so it can be undone (AC-8), whether or not they keep something again. */
export const canUndoHandover = (h: ListedHandover): boolean => h.last !== null && !h.last.undone;
/** Some row offers both actions: then every row keeps a place for both, so the actions line up from row to row. */
export const holdsTwoActions = (rows: readonly ListedHandover[]): boolean =>
  rows.some((h) => waitsForHandover(h) && canUndoHandover(h));

/**
 * The locked members of the company on the shared framed list (row 18a, family list-frame, reference screen
 * `members`): name, what they keep or whom it went to, the locked tag, and the row's action at the end. `waiting` draws
 * the grey rows of design/states.md «Chờ tải» in the same frame.
 */
export function HandoverList<H extends ListedHandover>({
  rows,
  words,
  waiting,
  action,
}: {
  rows: readonly H[];
  words: HandoverListWords;
  waiting?: number;
  /** The row's action, at the end of the row; none while where it sits waits on the owner. */
  action?: (h: H) => ReactNode;
}) {
  return (
    <FramedList
      slot="handover-frame"
      // A row may hold two actions (undo the old handover, hand over what is kept again): only then does the column fit
      // them, and the screen keeps an empty place in every row for the action it lacks, so the column is one width;
      // otherwise it keeps the family's fixed width.
      controlWidth={holdsTwoActions(rows) ? "fit" : "fixed"}
      title={words.title}
      count={waiting ? undefined : words.count(rows.filter(waitsForHandover).length)}
      waiting={waiting}
      empty={words.empty}
      rows={rows.map((h) => ({
        id: h.userId,
        data: { "data-handover": h.name, ...(waitsForHandover(h) ? {} : { "data-done": "" }) },
        main: (
          <ListFace
            name={h.name}
            sub={
              waitsForHandover(h) || !h.last
                ? words.keeps(h.listings, h.contacts)
                : words.handedOver(h.last)
            }
          />
        ),
        tags: (
          <Badge variant="outline" data-slot="member-locked">
            {words.locked}
          </Badge>
        ),
        control: action ? action(h) : undefined,
      }))}
    />
  );
}
