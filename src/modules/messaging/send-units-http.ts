// The doors of sending units to a buyer (row ZL-8, decision 0108). A body carries ids, the person's own words and the digest of the
// text they were shown; the text of a unit is refused like any field that is not asked for.
import { z } from "zod";

import { MAX_UNITS_IN_MESSAGE, type PublicWords } from "@/modules/sharing";

import { readBuyers } from "./buyer-list";
import { Id, json, nothing, Nothing, personDoor, storable, type InboxDeps } from "./inbox-http";
import { sendUnits, sendUnitsAgain } from "./send-units";
import { readSent, readSentRecord } from "./sent-store";

/** The person's own words in front of the units. */
const MAX_WORDS = 1_000;
const Pressed = z.union([
  z.strictObject({
    requestId: Id,
    listingIds: z
      .array(Id)
      .min(1)
      .max(MAX_UNITS_IN_MESSAGE)
      .refine((ids) => new Set(ids).size === ids.length),
    words: z
      .string()
      .max(MAX_WORDS)
      .refine((words) => !words.includes("\u0000"))
      .transform(storable),
    digest: z.string().regex(/^[0-9a-f]{64}$/),
  }),
  z.strictObject({ requestId: Id, again: Id }),
]);
const Asked = z.union([
  z.strictObject({ contactId: Id }),
  z.strictObject({ words: z.string().max(200).default("") }),
]);

export type SendUnitsHandlers = {
  /** `words`: how the text of a unit names things. */
  send(req: Request, conversationId: string, words: PublicWords): Promise<Response>;
  buyers(req: Request): Promise<Response>;
  sent(req: Request): Promise<Response>;
  one(req: Request, entryId: string): Promise<Response>;
};

export function createSendUnitsHandlers(deps: InboxDeps): SendUnitsHandlers {
  const door = personDoor(deps, "units");
  const buyers = door("sendListings", json, Asked, (client, _id, asked) =>
    readBuyers(client, asked),
  );
  const sent = door("listSentListings", nothing, Nothing, readSent);
  return {
    send: (req, id, words) =>
      door("sendListings", json, Pressed, (client, talk, body, who) =>
        "again" in body
          ? sendUnitsAgain(client, who, talk, body, words)
          : sendUnits(client, who, talk, body, words),
      )(req, id),
    buyers: (req) => buyers(req, null),
    sent: (req) => sent(req, null),
    one: door("listSentListings", nothing, Nothing, readSentRecord),
  };
}
