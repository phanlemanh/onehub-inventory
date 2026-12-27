// The two doors of the call that opens a locked conversation (row ZL-3): what to call, and that it was done.
import { z } from "zod";

import { Id, json, nothing, Nothing, personDoor, type InboxDeps, type OfOne } from "./inbox-http";
import { confirmCall, readCallCard } from "./unlock-store";

export type UnlockHandlers = { card: OfOne; confirm: OfOne };

const Called = z.strictObject({ requestId: Id, number: Id });

export function createUnlockHandlers(deps: InboxDeps): UnlockHandlers {
  const handler = personDoor(deps, "unlock");
  return {
    card: handler("unlockConversation", nothing, Nothing, readCallCard),
    confirm: handler("unlockConversation", json, Called, confirmCall),
  };
}
