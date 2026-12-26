"use client";

// Inviting an owner nobody spoke with, from the inbox (row ZL-4). The list asks all the time how they stand; the block of a
// person says it in their row and in their conversation, where the box to write in is then the box of the greeting.
import { useMemo, type ReactNode } from "react";

import { usePermitted } from "@/modules/identity/ui";

import type { ConversationView, InboxView } from "../../conversation";
import { standing, type RelationView } from "../../relation";
import { relationSentence } from "../person/copy";
import { ZaloPeople } from "../person/people";
import { ZaloPerson } from "../person/person";
import { usePeople } from "../person/use-people";
import { useDraft, useLeftDrafts } from "./drafts";

export function InvitableOwners({
  inbox,
  children,
}: {
  inbox: InboxView | null;
  children: ReactNode;
}) {
  const people = useMemo(
    () =>
      inbox?.offer
        ? {
            offer: inbox.offer,
            relations: Object.fromEntries(
              inbox.owners.flatMap(({ contactId, relation }) =>
                relation ? [[contactId, relation]] : [],
              ),
            ),
          }
        : null,
    [inbox],
  );
  return <ZaloPeople people={people}>{children}</ZaloPeople>;
}

/** Looked up somewhere else already, and nobody of theirs to speak of: the sentence, without looking again. */
export function useKnownSentence(contactId: string): string | undefined {
  const view = usePeople()?.[1].relations?.[contactId];
  const mayMerge = usePermitted()("mergeContacts");
  if (view?.known !== "not-found" && view?.known !== "attached") return undefined;
  return relationSentence(standing(view).says!, view, new Date(), { mayMerge });
}

/** The block of the owner has its own button to look again: a second one beside it would say the same and ask another door. */
export const useLooksAgain = (contactId: string) => {
  const view = usePeople()?.[1].relations?.[contactId];
  return view !== undefined && standing(view).offers === "look";
};

const isPerson = (view: RelationView | undefined) => view?.known === "person";
/** There is a person of this owner to speak of, whom nobody spoke with. */
export const useIsPerson = (contactId: string) => isPerson(usePeople()?.[1].relations?.[contactId]);

/** In the row of the list: the greeting opens in the conversation. */
export function InviteRow({
  owner,
  onInvite,
}: {
  owner: InboxView["owners"][number];
  onInvite: (conversationId: string) => void;
}) {
  return (
    <ZaloPerson
      contactId={owner.contactId}
      name={owner.name}
      hasPhone={owner.phones > 0}
      photo={false}
      live
      later
      onInvite={onInvite}
    />
  );
}

/** What the foot of a conversation has of an invitation. */
export type Inviting = {
  /** No message was exchanged, and the block speaks of the very person of this conversation. */
  here: boolean;
  /** The box to write in is the box of the greeting. */
  greeting: boolean;
  /** A message came while the greeting was written: the person's own words, to copy. */
  left: string;
  /** Those words were sent, and nobody knows whether they went. */
  unsure: boolean;
};
export function useInviting(view: ConversationView): Inviting {
  const [, state] = usePeople() ?? [];
  const [words] = useDraft(view.id, "greeting");
  const unsure = useLeftDrafts().some((one) => one.key === `greeting ${view.id}` && one.unsure);
  // Somebody unknown (row ZL-3) stands at no contact: there is nobody to invite.
  const contact = view.contactId ?? "";
  const box = state?.boxes[contact];
  const about = (box ?? state?.relations?.[contact])?.conversationId === view.id;
  const silent = view.entries.every((entry) => entry.kind !== "in" && entry.kind !== "out");
  const mine = about && box !== undefined;
  return {
    here: about && silent,
    greeting: mine && silent,
    left: mine && !silent && !box.sending && (unsure || words !== box.opened) ? words : "",
    unsure,
  };
}

export function InviteFoot({ view, phones }: { view: ConversationView; phones: number }) {
  if (!view.contactId || !view.name) return null;
  return (
    <ZaloPerson
      contactId={view.contactId}
      name={view.name}
      hasPhone={phones > 0}
      photo={false}
      live
    />
  );
}
