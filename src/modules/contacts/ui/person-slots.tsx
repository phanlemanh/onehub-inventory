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
};

export interface PersonSlots {
  /** A column right after the number. An empty text is an empty cell; null, a value there cannot be. */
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

export const usePersonSlots = (): PersonSlots | null => use(SlotsContext);
