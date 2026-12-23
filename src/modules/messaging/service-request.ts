// What the product accepts from the messaging service before it touches the database (row ZL-1): the key of the caller and
// the shape of its report. The service signs in as no person, so this key is all that opens its door.
import { createHash, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import type { ServiceRequest } from "./service-protocol";

const KEY_MIN = 32;
const BODY_MAX_BYTES = 300 * 1024;
const IMAGE_MAX = 200 * 1024;
const NAME_MAX = 200;

const hash = (text: string) => createHash("sha256").update(text).digest();

/** Compares hashes, so that the time it takes says nothing of the key. A key missing here or too short opens nothing. */
export function serviceKeyAccepted(
  authorization: string | null,
  configured: string | undefined,
): boolean {
  if (!configured || configured.length < KEY_MIN) return false;
  return timingSafeEqual(hash(authorization ?? ""), hash(`Bearer ${configured}`));
}

const Age = z.number().int().nonnegative();
const Generation = z.number().int().nonnegative();

const Report = z.strictObject({
  instance: z.uuid(),
  holds: z.array(z.strictObject({ companyId: z.uuid(), generation: Generation })),
  channels: z.array(
    z.strictObject({
      channelId: z.uuid(),
      generation: Generation,
      state: z.enum(["open", "dropped", "expired"]),
      sinceMs: Age,
      reason: z.enum(["refused", "kicked", "opened-elsewhere", "key-missing"]).optional(),
      lastMessageAgoMs: Age.optional(),
    }),
  ),
  attempts: z.array(
    z.strictObject({
      attemptId: z.uuid(),
      step: z.enum(["waiting", "scanned", "expired", "declined", "failed", "connected"]),
      image: z.base64().max(IMAGE_MAX).optional(),
      // A name comes from outside and is only shown: keep what a row can hold, for a refusal would repeat forever.
      name: z
        .string()
        .transform((name) => [...name.replace(/[\p{Cc}\p{Cs}]/gu, "")].slice(0, NAME_MAX).join(""))
        .optional(),
    }),
  ),
});

/** The body as text, or null once it is longer than a report can be. The length a caller announces is not trusted. */
async function readLimited(req: Request): Promise<string | null> {
  if (!req.body) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks).toString("utf8");
    size += value.byteLength;
    if (size > BODY_MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

/** The report, or null when it is not one. */
export async function readServiceRequest(req: Request): Promise<ServiceRequest | null> {
  try {
    const text = await readLimited(req);
    const parsed = text === null ? null : Report.safeParse(JSON.parse(text));
    return parsed?.success ? (parsed.data as ServiceRequest) : null;
  } catch {
    return null;
  }
}
