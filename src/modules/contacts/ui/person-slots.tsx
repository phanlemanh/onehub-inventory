"use client";

// What another module may place at a person of the contacts (row ZL-4): in the table, in the contact's record and at an owner
// of a unit. The page lends the slots; this module draws them where the design puts them and knows nothing of what is in
// them. Without a provider every screen is as it was.
import { createContext, use, type ReactNode } from "react";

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
  /** Under the number being typed for a new owner of this unit; `onIncomplete` has the field say what is missing. */
  underDraft: (draft: { listingId: string; phone: string; onIncomplete: () => void }) => ReactNode;
  /** The owner typed on this unit was saved as this contact. Called before the box of the draft closes. */
  onSaved: (listingId: string, contactId: string) => void;
  /** The list was read again, with what the page reads beside it. */
  onList: (beside: unknown) => void;
  /** What the page draws of this contact is newer than before; `renumbered` when the number itself is seen to be another. */
  onEdited: (contactId: string, renumbered: boolean) => void;
}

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

/** One contact as a page draws it: enough to see that it was edited, never the number. */
type Drawn = { id: string; version: number | undefined; number: string };

/**
 * Tells the lender of the slots about every contact that is drawn anew after an edit, whoever made it and wherever: what was
 * known of the person behind the old number is not known of the new one.
 */
export function tellEdited(
  slots: PersonSlots | null,
  before: readonly Drawn[],
  after: readonly Drawn[],
): void {
  if (!slots) return;
  const was = new Map(before.map((d) => [d.id, d]));
  for (const now of new Map(after.map((d) => [d.id, d])).values()) {
    const old = was.get(now.id);
    if (old && old.version !== now.version) slots.onEdited(now.id, old.number !== now.number);
  }
}

export const usePersonSlots = (): PersonSlots | null => use(SlotsContext);
