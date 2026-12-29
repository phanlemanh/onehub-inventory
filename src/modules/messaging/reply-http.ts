import "server-only";

// The doors of row ZL-6 (decision 0107): the reading of an owner's last reply, what a person does with what it offers, and the
// brokerage's switch. A body names a suggestion and a unit, never the words of a message.
import { z } from "zod";

import { ReplyCallBody } from "@/modules/listings/server";

import {
  Id,
  json,
  nothing,
  Nothing,
  personDoor,
  personDoorApart,
  type InboxDeps,
} from "./inbox-http";
import { type AskDeps, defaultReplyDeps, readingModel } from "./reply/ask";
import type { SuggestedOutcome } from "./reply/judge";
import { type Press, recordPress } from "./reply/record";
import { marksOf, shutBy } from "./reply/release";
import { dismiss, openReply } from "./reply/store";
import { type ReadingLimits, readReading, setReading } from "./reply/switch";

export interface ReplyDeps extends InboxDeps {
  limits(): ReadingLimits;
  ask: AskDeps;
  now(): Date;
}

type OfOne = (req: Request, id: string) => Promise<Response>;
export type ReplyHandlers = {
  open: OfOne;
  dismiss: OfOne;
  record: OfOne;
  reading(req: Request): Promise<Response>;
  setReading(req: Request): Promise<Response>;
};

const DEFAULT_CALLS_PER_DAY = 200;
/** The largest number the counter of the day can hold (a Postgres integer). */
const LARGEST = 2_147_483_647;

/** Asked at every call, so that a mark or a key taken away stops every company at once. */
export function readingLimits(
  env: Readonly<Record<string, string | undefined>> = process.env,
): ReadingLimits {
  // Anything but a whole number means the default: no slip of the pen means no limit.
  const said = env["OWNER_REPLY_CALLS_PER_DAY"]?.trim() ?? "";
  const perDay = /^\d+$/.test(said) && Number(said) <= LARGEST ? Number(said) : null;
  return {
    shut: shutBy({
      hasKey: Boolean(env["ANTHROPIC_API_KEY"]),
      model: readingModel(),
      ...marksOf(env),
    }),
    perDay: perDay ?? DEFAULT_CALLS_PER_DAY,
  };
}

export const replyDefaults = (): Pick<ReplyDeps, "limits" | "ask" | "now"> => ({
  limits: () => readingLimits(),
  ask: defaultReplyDeps(),
  now: () => new Date(),
});

const SUGGESTED = [
  "PriceKept",
  "PriceLowered",
  "PriceRaised",
  "Deposited",
  "SoldElsewhere",
  "OwnerPaused",
  "OwnerChangedMind",
  "DepositFell",
  "OwnerResumed",
  "StillPaused",
] as const satisfies readonly SuggestedOutcome[];

const Open = z.strictObject({ about: Id.nullable() });
const Dismissed = z.strictObject({ suggestionId: Id });
const PRESSED = {
  requestId: Id,
  suggestionId: Id,
  listingId: Id,
  version: z.number().int().min(1),
};
const Pressed = z.discriminatedUnion("as", [
  z.strictObject({
    ...PRESSED,
    as: z.literal("offered"),
    outcome: z.enum(SUGGESTED),
    price: z.number().int().positive().nullable(),
  }),
  // Read at the first press, not on loading: a page takes this module for other things, and needs nothing of the units then.
  z.strictObject({ ...PRESSED, as: z.literal("edited"), change: z.lazy(() => ReplyCallBody) }),
]);
const Switched = z.strictObject({ on: z.boolean() });

/** Our own fault, by its name: it says that nothing was done. An answer without one leaves that open. */
async function named(answer: Response): Promise<Response> {
  if (answer.status !== 400 && answer.status !== 500) return answer;
  const { error } = (await answer.json()) as { error: string };
  return Response.json({ error, why: error }, { status: answer.status });
}

export function createReplyHandlers(deps: ReplyDeps): ReplyHandlers {
  const door = personDoor(deps, "reply");
  const apart = personDoorApart(deps, "reply");
  const { ask, now } = deps;
  const reading = door("viewMessagingChannel", nothing, Nothing, (client) =>
    readReading(client, deps.limits(), now()),
  );
  const set = door("setReplyReading", json, Switched, (client, _id, { on }, who) =>
    setReading(client, who, on, deps.limits(), now()),
  );
  const record = async (req: Request, id: string): Promise<Response> => {
    // Of this press alone. From here on a connection that falls may fall after the database kept it: that fault has no name.
    let mayBeKept = false;
    const press = apart("recordOwnerReply", json, Pressed, (within, talkId, body, who) => {
      const kept: typeof within = (run) =>
        within(async (client) => {
          const got = await run(client);
          mayBeKept = true;
          return got;
        });
      return recordPress(kept, who, talkId, body as Press);
    });
    const answer = await press(req, id);
    return mayBeKept ? answer : named(answer);
  };
  return {
    open: apart("readOwnerReply", json, Open, (within, id, { about }) =>
      openReply(within, id, about, { limits: deps.limits(), ask, now }),
    ),
    dismiss: door("readOwnerReply", json, Dismissed, (client, id, { suggestionId }, who) =>
      dismiss(client, who, id, suggestionId),
    ),
    record,
    reading: (req) => reading(req, null),
    setReading: (req) => set(req, null),
  };
}
