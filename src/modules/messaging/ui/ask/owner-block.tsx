"use client";

// An owner nobody can write to yet, in the drawer (row ZL-5): how they stand with the brokerage's account and the ways on, which are
// the block of row ZL-4 and its button to look again. The network does not tell when an invitation is accepted: only another look does.
import { standing } from "../../relation";
import { noFindSentence } from "../inbox/copy";
import { Locked } from "../person/locked";
import { LookButton, ZaloPerson } from "../person/person";
import { usePeople } from "../person/use-people";
import { ASK_COPY } from "./copy";

/** Draws nothing where nothing is known of them: the drawer says then why it has no box. */
export function OwnerBlock({ contactId, name }: { contactId: string; name: string }) {
  const [people, state] = usePeople() ?? [];
  const view = state?.relations?.[contactId];
  if (!people || !state?.offer || !view) return null;
  const { offer } = state;
  const { says, offers } = standing(view);
  const spot = state.spots[contactId];
  const box = state.boxes[contactId];
  // Nobody is there to be found, or somebody else's; or the block above has the button, or an answer is still to come.
  const settled = view.known === "not-found" || view.known === "attached" || says === "going";
  const beside = !settled && !box && !spot?.looking && !spot?.failed && offers !== "look";
  const off = offer.state !== "connected";
  // One sentence about the connection is enough: the block says it where its own button would be.
  const why = off && offers === "invite" ? null : noFindSentence(offer, offer.lookRoom);
  return (
    <>
      <ZaloPerson contactId={contactId} name={name} kept live />
      {(says === "asked" || says === "pending") && !spot?.looking ? (
        <p className="text-sm text-muted-foreground">{ASK_COPY.lookAgain}</p>
      ) : null}
      {!beside ? null : why ? (
        <Locked>{why}</Locked>
      ) : off ? null : (
        <div className="flex">
          <LookButton onClick={() => void people.look(contactId)} />
        </div>
      )}
    </>
  );
}
