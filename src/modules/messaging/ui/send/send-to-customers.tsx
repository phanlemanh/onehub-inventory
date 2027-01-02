"use client";

// «Gửi cho khách» on Inventory with the lane of the brokerage's own account in it (row ZL-8). The drawer is the sharing module's and knows
// nothing of who sends; whoever may not send this way, or whose brokerage is not connected, gets it as it was.
import { useSearchParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";

import { httpContactsDoor } from "@/modules/contacts/ui";
import { usePermitted } from "@/modules/identity/ui";
import { QUERY_WORD } from "@/modules/listings/ui";
import { InventorySend, type InventorySendProps, type StartWith } from "@/modules/sharing/ui";

import type { BuyersView } from "../../buyers";
import type { SentRecord } from "../../sent";
import { DraftsContext, type Drafts } from "../inbox/drafts";
import { askFor } from "../inbox/press";
import { usePeople } from "../person/use-people";
import { SENT_COPY } from "../sent/sent-copy";
import { useUnitsLane } from "./lane";

type Props = Omit<InventorySendProps, "lane" | "startWith">;

/** For a page with `ZaloPeople` around it. */
export function SendToCustomers(props: Props) {
  const drafts = use(DraftsContext);
  return drafts ? <WithLane {...props} drafts={drafts} /> : <InventorySend {...props} />;
}

function WithLane({ drafts, ...props }: Props & { drafts: Drafts }) {
  const permitted = usePermitted();
  const ask = useMemo(() => askFor(drafts, () => {}), [drafts]);
  // It adds and nothing else: the list of the contacts is not this page's.
  const contacts = useMemo(() => httpContactsDoor([], () => ""), []);
  const lane = useUnitsLane({
    ask,
    presses: drafts.units,
    contacts,
    everybody: permitted("sendListings", false),
    find: async (of) => {
      const answer = await ask<BuyersView>("/buyers", "POST", of);
      return answer.ok ? answer.body : null;
    },
  });
  const connected = Boolean(usePeople()?.[1].offer);
  const may = connected && permitted("sendListings");
  const { again } = lane;

  // «Soạn lại»: the address names a message, and the drawer opens on its buyer and its units as this page has them now. The address
  // forgets it first, so that neither a reload nor coming back opens it again. One that cannot be read leaves the page as it is.
  const [startWith, setStartWith] = useState<StartWith | null>(null);
  // The router writes the address it holds over the one of the drawer, so the drawer waits until the router has forgotten it too.
  const forgotten = !useSearchParams()?.has(QUERY_WORD.compose);
  const page = useRef(props);
  useEffect(() => void (page.current = props));
  useEffect(() => {
    const entryId = may ? askedAgain() : null;
    if (!entryId) return;
    let here = true;
    void ask<SentRecord>(`/sent/${encodeURIComponent(entryId)}`).then((answer) => {
      if (!here) return;
      forgetAsked();
      if (!answer.ok) return;
      const { contactId, buyer, conversationId, cards } = answer.body;
      const { units, notSendable } = page.current;
      const kept = cards.filter(({ listingId }) => units[listingId]).map((card) => card.listingId);
      const onStart = () =>
        again({
          buyer: { contactId, name: buyer },
          conversationId,
          listingIds: kept.filter((id) => !notSendable[id]),
          // A unit with a code and not on this page is offered no more under that listing; one without a code is there no longer.
          gone: cards
            .filter(({ listingId }) => !units[listingId])
            .map(({ code, position }) =>
              code
                ? { code, gone: "not-active" as const }
                : { code: SENT_COPY.noCode(position), gone: "removed" as const },
            ),
        });
      setStartWith({ listingIds: kept, onStart });
    });
    return () => void (here = false);
  }, [may, ask, again]);

  return (
    <InventorySend {...props} lane={may ? lane : null} startWith={forgotten ? startWith : null} />
  );
}

const askedAgain = () => new URLSearchParams(window.location.search).get(QUERY_WORD.compose);
/** Without a state of its own: with the one that stands there the router does not hear of it, and brings the word back at the next read. */
function forgetAsked() {
  const { pathname, search, hash } = window.location;
  const query = new URLSearchParams(search);
  query.delete(QUERY_WORD.compose);
  window.history.replaceState(null, "", `${pathname}${query.size > 0 ? `?${query}` : ""}${hash}`);
}
