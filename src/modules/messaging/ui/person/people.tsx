"use client";

// Lends a page's places at a person to the block of the network (row ZL-4): the column of the contacts, the item of a
// person's «…», the button beside the number and the block under it. The pages hold no word of it themselves.
import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { PersonSlotsProvider, type PersonSlots, type SlotPerson } from "@/modules/contacts/ui";

import { standing, type ZaloPeople as Read } from "../../relation";
import { columnValue, zaloColumn } from "./column";
import { PERSON_COPY } from "./copy";
import { LookButton, TypedNumber, ZaloPerson } from "./person";
import { People, PeopleContext } from "./use-people";

type State = ReturnType<People["snapshot"]>;

function slotsOf(people: People, state: State): PersonSlots {
  const { offer, relations, spots, boxes } = state;
  /** Whether a press may look this person up now. */
  const mayLook = ({ contactId, hasPhone, kept }: SlotPerson) =>
    Boolean(offer?.lookRoom) &&
    offer?.state !== "expired" &&
    relations !== null &&
    hasPhone &&
    (contactId in relations || kept === true) &&
    !spots[contactId]?.looking &&
    !boxes[contactId];
  return {
    column: {
      column: zaloColumn(relations),
      valueOf: (contactId) => columnValue(relations, contactId),
    },
    actionsOf: (person) =>
      mayLook(person)
        ? [
            {
              action: "findOwnerOnZalo",
              label: PERSON_COPY.look,
              // Who is in charge of the contact does not matter here: only who keeps a unit of theirs.
              mine: true,
              onSelect: () => void people.look(person.contactId),
            },
          ]
        : [],
    beside: (person) => {
      const view = relations?.[person.contactId];
      // The block under the number has its own button to look again.
      const inBlock = view && (standing(view).offers === "look" || spots[person.contactId]?.failed);
      if (!mayLook(person) || inBlock) return null;
      return <LookButton onClick={() => void people.look(person.contactId)} />;
    },
    under: (person) => <ZaloPerson key={person.contactId} {...person} />,
    underDraft: (draft) => <TypedNumber {...draft} />,
    onSaved: people.saved,
    onList: (beside) => people.list((beside ?? null) as Read | null),
  };
}

/** `people` null: this person's page has nothing of the network, and is drawn as if this were not here. */
export function ZaloPeople({ people, children }: { people: Read | null; children: ReactNode }) {
  const [held] = useState(() => new People(people));
  useEffect(() => held.list(people), [held, people]);
  const state = useSyncExternalStore(held.subscribe, held.snapshot, held.snapshot);
  const slots = useMemo(() => (state.offer ? slotsOf(held, state) : null), [held, state]);
  return (
    <PeopleContext value={held}>
      <PersonSlotsProvider slots={slots}>{children}</PersonSlotsProvider>
    </PeopleContext>
  );
}
