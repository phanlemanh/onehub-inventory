"use client";

// Lends a page's places at a person to the block of the network (row ZL-4): the column of the contacts, the item of a
// person's «…», the button beside the number and the block under it. The pages hold no word of it themselves.
import { use, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

import { PersonSlotsProvider, type PersonSlots, type SlotPerson } from "@/modules/contacts/ui";
import { usePermitted } from "@/modules/identity/ui";

import { fullFor, standing, type ZaloPeople as Read } from "../../relation";
import { DraftsContext, useDrafts } from "../inbox/drafts";
import { OpenInbox } from "../open-inbox";
import { columnValue, zaloColumn } from "./column";
import { FULL, PERSON_COPY } from "./copy";
import { MergedNumber } from "./merged-number";
import { isTheirs, LookButton, TypedNumber, ZaloPerson } from "./person";
import { People, PeopleContext } from "./use-people";

type State = ReturnType<People["snapshot"]>;

/** `everyOwner`: the viewer may look up the owners of every unit, not only of those they keep. */
function slotsOf(people: People, state: State, everyOwner: boolean): PersonSlots {
  const { offer, relations, spots, boxes } = state;
  /** Why this person cannot be looked up now, by anybody of the brokerage or by whoever looks after buyers. */
  const lockedFor = (contactId: string): string | undefined => {
    if (!offer) return undefined;
    if (offer.state === "expired") return PERSON_COPY.expired(offer.admins);
    const full = fullFor(offer, relations?.[contactId], "lookRoom");
    return full ? FULL.lookRoom[full] : undefined;
  };
  /** Theirs to look up, and not being looked up or written to already. */
  const theirs = ({ contactId, hasPhone, kept }: SlotPerson) =>
    offer !== null &&
    relations !== null &&
    hasPhone &&
    (contactId in relations || isTheirs(kept, everyOwner)) &&
    !spots[contactId]?.looking &&
    !boxes[contactId];
  return {
    column: {
      column: zaloColumn(relations),
      valueOf: (contactId) => columnValue(relations, contactId),
    },
    actionsOf: (person) => {
      const locked = lockedFor(person.contactId);
      return theirs(person)
        ? [
            {
              action: "findOwnerOnZalo",
              label: PERSON_COPY.look,
              // Who is in charge of the contact does not matter here: only whose owner they are.
              mine: true,
              ...(locked && { locked }),
              onSelect: () => void people.look(person.contactId),
            },
          ]
        : [];
    },
    beside: (person) => {
      const view = relations?.[person.contactId];
      // The block under the number has its own button to look again.
      const inBlock = view && (standing(view).offers === "look" || spots[person.contactId]?.failed);
      if (lockedFor(person.contactId) || !theirs(person) || inBlock) return null;
      return <LookButton onClick={() => void people.look(person.contactId)} />;
    },
    under: (person) => {
      const id = state.talks[person.contactId];
      const { contactId, name, typed } = person;
      const foot = id ? <OpenInbox talk={{ id, contactId }} name={name} typed={typed} /> : null;
      return <ZaloPerson key={contactId} {...person} foot={foot} />;
    },
    underEdit: ({ contactId }) => {
      const view = relations?.[contactId];
      return view?.buyer && view.merged ? <MergedNumber /> : null;
    },
    underDraft: (draft) => <TypedNumber {...draft} />,
    onSaved: people.saved,
    onList: (beside) => people.list((beside ?? null) as Read | null),
    onDrawn: people.drawn,
  };
}

type Props = { people: Read | null; children: ReactNode };

/**
 * `people` null: this person's page has nothing of the network, and is drawn as if this were not here. For another person or
 * another company the page starts anew, as the drafts do: nothing of the one before stays, and its late answers are nobody's.
 * Whether the drafts are around the page never changes while it is open, so losing `people` for a moment redraws nothing.
 */
export function ZaloPeople(props: Props) {
  const alone = use(DraftsContext) === null && props.people === null;
  return alone ? props.children : <PageOf {...props} />;
}

function PageOf(props: Props) {
  return <Page key={useDrafts().id} {...props} />;
}

function Page({ people, children }: Props) {
  const drafts = useDrafts();
  const everyOwner = usePermitted()("findOwnerOnZalo", false);
  const [held] = useState(() => new People(people, drafts, everyOwner));
  useEffect(() => held.list(people), [held, people]);
  const state = useSyncExternalStore(held.subscribe, held.snapshot, held.snapshot);
  const slots = useMemo(
    () => (state.offer ? slotsOf(held, state, everyOwner) : null),
    [held, state, everyOwner],
  );
  return (
    <PeopleContext value={held}>
      <PersonSlotsProvider slots={slots}>{children}</PersonSlotsProvider>
    </PeopleContext>
  );
}
