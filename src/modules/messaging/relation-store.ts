// What the block of a person needs beside what is known of them (row ZL-4): the brokerage's connection as this person may see
// it, whether the day still has room, and the greeting the box opens with.
import { sessionCompanyName, type DbClient } from "@/modules/identity/server";

import { openingGreeting } from "./greeting";
import { readInboxState } from "./tasks";

export type ZaloOffer = {
  state: "connected" | "lost" | "expired";
  /** Who can scan the code again, when the session is over. */
  admins?: string[];
  lookRoom: boolean;
  inviteRoom: boolean;
  greeting: string;
};

/** Null: the role may not, or the brokerage never connected, or disconnected. Then the pages show nothing of it. */
export async function readZaloOffer(client: DbClient): Promise<ZaloOffer | null> {
  const inbox = await readInboxState(client);
  if (!inbox || inbox.channel.state === "not-connected") return null;
  const { state, admins } = inbox.channel;
  return {
    state,
    ...(state === "expired" && admins && { admins }),
    lookRoom: inbox.room["find-user"],
    inviteRoom: inbox.room["ask-friend"],
    greeting: openingGreeting((await sessionCompanyName(client)) ?? ""),
  };
}
