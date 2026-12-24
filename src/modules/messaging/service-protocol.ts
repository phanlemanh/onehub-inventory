// What the product and the messaging service (services/zalo) say to each other, and the time limits both keep (row ZL-1,
// decision 0093). The service runs this file as it is, with Node's type stripping: no imports here, and only syntax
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

export type ServiceRequest = {
  instance: string;
  /** The key files this instance can open. */
  holds: { companyId: string; generation: number }[];
  channels: ChannelReport[];
  attempts: AttemptReport[];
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
};
