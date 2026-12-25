// What the product accepts from the messaging service before it touches the database (row ZL-1): the key of the caller and
// the shape of its report. The service signs in as no person, so this key is all that opens its door.
import { createHash, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import {
  LIMITS,
  type InboundMessage,
  type ServiceRequest,
  type TaskKind,
  type TaskResult,
} from "./service-protocol";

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

// A name comes from outside and is only shown: keep what a row can hold, for a refusal would repeat forever.
const Name = z
  .string()
  .transform((name) => [...name.replace(/[\p{Cc}\p{Cs}]/gu, "")].slice(0, NAME_MAX).join(""));
const Kind = z.enum(["send-text", "find-user", "read-profile", "ask-friend"] satisfies TaskKind[]);
// An id of the provider comes from outside too. One longer than its column ends what it stands in and nothing else: refused
// or left to the database, the whole report would come back forever.
/** The id of a message, which goes back to the service as it came. */
const Ref = z.string().regex(/^[^\p{Cc}\p{Cs}]+$/u);
const ref = (max: number) => Ref.max(max);
const MessageRef = ref(200);
/** A person, or the hash of the brokerage's own account. */
const User = ref(100);
const Account = ref(100);

const Done = { taskId: z.uuid(), outcome: z.literal("done") };
const Found = {
  ...Done,
  kind: z.literal("find-user"),
  found: z.literal(true),
  name: Name.optional(),
  avatarUrl: z
    .url({ protocol: /^https$/ })
    .optional()
    .catch(undefined),
  relation: z.enum(["friend", "asked", "asked-us", "none", "unknown"]),
};
const Result = z.union([
  z.strictObject({
    ...Done,
    kind: z.literal("send-text"),
    // The message went, whatever its id.
    messageRef: MessageRef.or(z.string().transform(() => undefined)),
  }),
  z.strictObject({ ...Done, kind: z.literal("find-user"), found: z.literal(false) }),
  z.strictObject({ ...Found, user: User }),
  // The provider was asked, so it counts for the day; whom it found cannot be kept.
  z
    .strictObject({ ...Found, user: z.string() })
    .transform(({ taskId }) => ({ taskId, outcome: "unclear", why: "unsupported" })),
  z.strictObject({
    ...Done,
    kind: z.literal("read-profile"),
    phone: z
      .string()
      .regex(/^0\d{9}$/)
      .optional()
      .catch(undefined),
  }),
  z.strictObject({ ...Done, kind: z.literal("ask-friend"), now: z.enum(["asked", "friend"]) }),
  z.strictObject({
    taskId: z.uuid(),
    outcome: z.literal("not-done"),
    why: z.enum(["refused", "offline", "waited", "wrong-account", "not-allowed", "unsupported"]),
    // Only for whoever reads the log: one that no row can hold is left out.
    code: z
      .int32()
      .or(
        z
          .number()
          .nullable()
          .transform(() => undefined),
      )
      .optional(),
  }),
  z.strictObject({ taskId: z.uuid(), outcome: z.literal("unclear") }),
]);

// The database holds neither a zero character nor half an emoji.
const Text = z
  .string()
  .transform((text) => text.replaceAll("\u0000", "").replace(/\p{Cs}/gu, "\ufffd"));
/** Only its shape: which hosts a picture is read from is asked when it is read. */
const Address = Ref.max(LIMITS.pictureAddressChars).pipe(z.url({ protocol: /^https$/ }));
/** One that is not as we know it is left out alone: the message is still a photo, and the report is still taken. */
const Picture = z.strictObject({
  small: Address,
  large: Address,
  caption: Text.pipe(z.string().min(1).max(LIMITS.captionChars)).optional().catch(undefined),
  set: z
    .strictObject({ id: ref(100), index: z.number().int().min(0).max(999) })
    .optional()
    .catch(undefined),
});
const Body = z.union([
  z.strictObject({ kind: z.literal("text"), text: Text, cut: z.literal(true).optional() }),
  z.strictObject({ kind: z.literal("photo"), picture: Picture.optional().catch(undefined) }),
  z.strictObject({ kind: z.enum(["file", "voice", "sticker", "other"]) }),
]);
const Message = z.strictObject({
  channelId: z.uuid(),
  generation: Generation,
  account: Account,
  messageRef: MessageRef,
  from: User,
  agoMs: Age,
  body: Body.or(z.unknown().transform(() => ({ kind: "unreadable" as const }))),
});
/** Each message is judged alone. One that says neither where nor from whom keeps its ref, so that it is not sent again. */
const Messages = z
  .array(z.looseObject({ messageRef: Ref }))
  .max(LIMITS.messagesPerCall)
  .refine((some) => Buffer.byteLength(JSON.stringify(some)) <= LIMITS.messageCallBytes)
  .transform((some) =>
    some.map((one) => Message.safeParse(one).data ?? { messageRef: one.messageRef }),
  );

const Report = z
  .strictObject({
    run: z.uuid().optional(),
    accounts: z
      .array(z.strictObject({ channelId: z.uuid(), generation: Generation, account: Account }))
      .optional(),
    can: z.array(Kind).optional(),
    claims: z.array(z.uuid()).optional(),
    results: z.array(Result).optional(),
    messages: Messages.optional(),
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
        name: Name.optional(),
      }),
    ),
  })
  // Tasks and messages belong to one start of the service.
  .refine(
    ({ run, accounts, can, claims, results, messages }) =>
      run || !(accounts || can || claims || results || messages),
  );

/** A report as the database takes it: a message may be unreadable, or no more than a ref; a lookup may have found someone
 *  who cannot be kept. */
export type AcceptedRequest = Omit<ServiceRequest, "messages" | "results"> & {
  results?: (TaskResult | { taskId: string; outcome: "unclear"; why: "unsupported" })[];
  messages?: (
    | (Omit<InboundMessage, "body"> & { body: InboundMessage["body"] | { kind: "unreadable" } })
    | { messageRef: string }
  )[];
};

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
export async function readServiceRequest(req: Request): Promise<AcceptedRequest | null> {
  try {
    const text = await readLimited(req);
    const parsed = text === null ? null : Report.safeParse(JSON.parse(text));
    return parsed?.success ? (parsed.data as AcceptedRequest) : null;
  } catch {
    return null;
  }
}
