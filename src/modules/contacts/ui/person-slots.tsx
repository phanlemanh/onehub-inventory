"use client";

// What another module may place at a person of the contacts (row ZL-4): in the table, in the contact's record and at an owner
// of a unit. The page lends the slots; this module draws them where the design puts them and knows nothing of what is in
// them. Without a provider every screen is as it was.
import { createContext, use, useLayoutEffect, type ReactNode } from "react";

import type { TypedColumn } from "@/components/candidate/column-kind";
import type { RecordAction } from "@/components/candidate/row-actions";

export type SlotPerson = {
  contactId: string;
  name: string;
  hasPhone: boolean;
  /** The unit in view is the viewer's and this is its owner, whatever the page read before they were written there. */
  kept?: boolean;
  /** Not the first person of the record: what is so for the whole record is said once, at the first. */
  later?: boolean;
  /** Something is typed in the owner part around this person, which leaving the page would drop. */
  typed?: boolean;
};

export interface PersonSlots {
  /** A column right after the number; null draws the dash of a value that is not there. */
  column?: { column: TypedColumn; valueOf: (contactId: string) => string | null };
  /** After the edit item of the person's «…». */
  actionsOf: (person: SlotPerson) => RecordAction[];
  /** Beside the number. */
  beside: (person: SlotPerson) => ReactNode;
  /** Right under the number. */
  under: (person: SlotPerson) => ReactNode;
  /** Under the numbers of a contact while they are edited (row ZL-8a). */
  underEdit?: (person: SlotPerson) => ReactNode;
  /** Under the number being typed for a new owner of this unit; `onIncomplete` has the field say what is missing. */
  underDraft: (draft: { listingId: string; phone: string; onIncomplete: () => void }) => ReactNode;
  /** The owner typed on this unit was saved as this contact. Called before the box of the draft closes. */
  onSaved: (listingId: string, contactId: string) => void;
  /** The list was read again, with what the page reads beside it. */
  onList: (beside: unknown) => void;
  /** The page draws these contacts now; `withPage` when it read them together with what the lender knows of them. */
  onDrawn: (contacts: readonly DrawnPerson[], withPage: boolean) => void;
}

/** One contact as a page draws it: enough to see that it was edited, never the number. */
export type DrawnPerson = { id: string; version: number | undefined; number: string };

const SlotsContext = createContext<PersonSlots | null>(null);

export function PersonSlotsProvider({
  slots,
  children,
}: {
  slots: PersonSlots | null;
  children: ReactNode;
}) {
  return <SlotsContext value={slots}>{children}</SlotsContext>;
}

export const usePersonSlots = (): PersonSlots | null => use(SlotsContext);

/**
 * Tells the lender of the slots who is drawn, each time that changes and before the browser shows it. The lender remembers how
 * each was drawn last, wherever that was: a place that draws people keeps nothing and has no moment to forget (row ZL-4, AC-2).
 */
export function useTellDrawn<T>(
  rows: readonly T[] | null,
  drawnOf: (row: T) => DrawnPerson,
  withPage: boolean,
): void {
  const tell = usePersonSlots()?.onDrawn;
  useLayoutEffect(() => {
    if (tell && rows) tell(rows.map(drawnOf), withPage);
  }, [tell, rows, drawnOf, withPage]);
}
