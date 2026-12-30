// What the product and the messaging service (services/zalo) say to each other, and the limits both keep (rows ZL-1 and
// ZL-2, decisions 0093 and 0101). The service runs this file as it is, with Node's type stripping: no imports here, and only syntax
// that can be erased. Times cross between the two machines as ages, never as clock times.

export const TIMES = {
  /** How often the service asks the product, and how often while someone is scanning a code. */
  pollMs: 5_000,
  pollActiveMs: 1_000,
  /** An instance holds a channel this long after its last call; it closes by itself sooner than that. */
  leaseMs: 90_000,
  selfCloseMs: 75_000,
  callTimeoutMs: 10_000,
  /** A login that has not answered by then is given up and tried again. */
  loginTimeoutMs: 20_000,
  /** Only a second refusal at least this long after the first ends a session. */
  refusalGapMs: 15_000,
  codeMs: 100_000,
  /** A code nobody has looked at for this long is cancelled. */
  watchMs: 10_000,
  /** A lost connection is announced on every screen after this long. */
  lostNoticeMs: 600_000,
  /** A call to the product overdue by this much means the loop hangs: the process ends and is started again. */
  stallMs: 60_000,
  /** The wait after the product refused the service's key. */
  refusedDoorMs: 30_000,
} as const;

/** The limits of messages and tasks. */
export const LIMITS = {
  sendChars: 2_000,
  /** A longer text that comes in is cut here and marked. */
  receiveChars: 10_000,
  /** What a row holds of a photo; an address may be longer, then the photo comes without its picture. */
  pictureAddressChars: 2_048,
  captionChars: 2_000,
  messagesPerCall: 20,
  messageCallBytes: 200 * 1024,
  /** A granted task may start only this long after the service asked for it. */
  grantMs: 20_000,
  zaloCallMs: 20_000,
  /** A task nobody took ends after this long; so does a granted one with no result. */
  taskMs: 60_000,
  taskGapMs: 1_000,
  /** The service asks every second for this long after someone was at a screen that needs it. */
  busyMs: 60_000,
  lookupsPerDay: 100,
  invitationsPerDay: 20,
  /** The network's room for the greeting of an invitation, in UTF-16 units. */
  greetingChars: 150,
} as const;

export type ExpiredReason = "refused" | "kicked" | "opened-elsewhere" | "key-missing";

export type ChannelReport = {
  channelId: string;
  generation: number;
  state: "open" | "dropped" | "expired";
  /** Age of the state. */
  sinceMs: number;
  reason?: ExpiredReason;
  /** Age of the newest message of a person; sent once for each message. */
  lastMessageAgoMs?: number;
};

export type AttemptReport = {
  attemptId: string;
  step: "waiting" | "scanned" | "expired" | "declined" | "failed" | "connected";
  /** The code as a base64 PNG, only while it waits to be scanned. */
  image?: string;
  /** The name of the account that scanned. */
  name?: string;
};

export type TaskKind = "send-text" | "find-user" | "read-profile" | "ask-friend";

/** What the network says of a person and us. `asked`: we invited them, no answer yet. `asked-us`: they invited us. */
export type Relation = "friend" | "asked" | "asked-us" | "none" | "unknown";

/** One thing for one person. `account` is the hash of the connected account the ids in it belong to. */
export type TaskWork = {
  taskId: string;
  channelId: string;
  generation: number;
  account: string;
} & (
  | { kind: "send-text"; to: string; text: string }
  | { kind: "find-user"; phone: string; card: boolean }
  | { kind: "read-profile"; user: string }
  | { kind: "ask-friend"; to: string; greeting: string }
);

export type NotDone =
  "refused" | "offline" | "waited" | "wrong-account" | "not-allowed" | "unsupported";

export type TaskResult = { taskId: string } & (
  | { outcome: "done"; kind: "send-text"; messageRef: string }
  | { outcome: "done"; kind: "find-user"; found: false }
  | {
      outcome: "done";
      kind: "find-user";
      found: true;
      user: string;
      name?: string;
      avatarUrl?: string;
      relation: Relation;
    }
  | { outcome: "done"; kind: "read-profile"; phone?: string }
  | { outcome: "done"; kind: "ask-friend"; now: "asked" | "friend" }
  | { outcome: "not-done"; why: NotDone; code?: number }
  | { outcome: "unclear" }
);

/** A photo a person sent: where its two sizes are kept, and the words that came inside the message (row ZL-7). */
export type InboundPicture = {
  small: string;
  large: string;
  caption?: string;
  /** Photos sent together carry one id, and their place among them: they may arrive in another order. */
  set?: { id: string; index: number };
};

export type InboundMessage = {
  channelId: string;
  generation: number;
  account: string;
  messageRef: string;
  from: string;
  agoMs: number;
  body:
    | { kind: "text"; text: string; cut?: true }
    | { kind: "photo"; picture?: InboundPicture }
    | { kind: "file" | "voice" | "sticker" | "other" };
};

export type ServiceRequest = {
  instance: string;
  /** The key files this instance can open. */
  holds: { companyId: string; generation: number }[];
  channels: ChannelReport[];
  attempts: AttemptReport[];
  /** New at every start of the process; `instance` lives through a restart. */
  run?: string;
  /** The account of each connected channel, from the moment it connects. */
  accounts?: { channelId: string; generation: number; account: string }[];
  /** What this version of the service can do. */
  can?: TaskKind[];
  /** Tasks it wants, and has not begun. */
  claims?: string[];
  results?: TaskResult[];
  messages?: InboundMessage[];
};

export type ChannelWork = {
  channelId: string;
  companyId: string;
  generation: number;
  want: "open" | "closed";
};

export type AttemptWork = { attemptId: string; channelId: string; companyId: string };

export type ServiceAnswer = {
  channels: ChannelWork[];
  attempts: AttemptWork[];
  accepted: { attemptId: string; generation: number }[];
  /** This product knows the fields below and their counterparts in the request. */
  accepts?: "tasks-1";
  offers?: TaskWork[];
  /** May be done, once, and only within `forMs` of the moment the service asked. */
  granted?: { taskId: string; forMs: number }[];
  /** Stored or over: the service may forget these tasks. */
  settled?: string[];
  /** Stored: the service may forget these messages. */
  received?: string[];
  /** Someone is at a screen that needs the service: ask every second. */
  busy?: true;
};
