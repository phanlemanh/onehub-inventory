// The two doors on somebody unknown (row ZL-3, AC-7): keep them as a contact, and correct the number they gave of themselves.
import { z } from "zod";

import { CONTACT_TYPES, contactInputProblems, readPhone } from "@/modules/contacts";

import { Id, json, personDoor, storable, type InboxDeps, type OfOne } from "./inbox-http";
import { correctNumber, saveSender } from "./sender-store";

export type SenderHandlers = { save: OfOne; correct: OfOne };

/** One number as people type it, kept as its digits. */
const Phone = z
  .string()
  .max(40)
  .transform((typed, ctx) => {
    const read = readPhone(typed);
    if (read.ok) return read.digits;
    ctx.addIssue({ code: "custom", message: "not a number" });
    return z.NEVER;
  });
const Sender = z
  .strictObject({
    requestId: Id,
    name: z.string().transform(storable),
    phone: Phone.optional(),
    contactType: z.enum(CONTACT_TYPES),
  })
  .transform(({ name, phone, contactType }) => ({
    fullName: name,
    phone,
    contactTypes: [contactType],
  }))
  .refine((typed) =>
    contactInputProblems({ ...typed, phones: [] }).every(({ field }) => field === "phones"),
  );
const Corrected = z.strictObject({ phone: Phone });

export function createSenderHandlers(deps: InboxDeps): SenderHandlers {
  const handler = personDoor(deps, "sender");
  return {
    save: handler("saveSenderAsContact", json, Sender, (client, id, typed, who) =>
      saveSender(client, who, id, typed),
    ),
    correct: handler("saveSenderAsContact", json, Corrected, (client, id, { phone }) =>
      correctNumber(client, id, phone),
    ),
  };
}
