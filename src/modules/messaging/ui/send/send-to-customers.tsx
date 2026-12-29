"use client";

// «Gửi cho khách» on Inventory with the lane of the brokerage's own account in it (row ZL-8). The drawer is the sharing module's and knows
// nothing of who sends; whoever may not send this way, or whose brokerage is not connected, gets it as it was.
import { use, useMemo } from "react";

import { httpContactsDoor } from "@/modules/contacts/ui";
import { usePermitted } from "@/modules/identity/ui";
import { InventorySend, type InventorySendProps } from "@/modules/sharing/ui";

import type { BuyersView } from "../../buyers";
import { DraftsContext, type Drafts } from "../inbox/drafts";
import { askFor } from "../inbox/press";
import { usePeople } from "../person/use-people";
import { useUnitsLane } from "./lane";

type Props = Omit<InventorySendProps, "lane">;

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
  return <InventorySend {...props} lane={connected && permitted("sendListings") ? lane : null} />;
}
