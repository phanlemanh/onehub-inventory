// What the brokerage's messaging channel looks like at a moment. The row keeps what the service said last; that the service has gone
// silent can only be told from the clock, so it is worked out here and never stored.
import { TIMES, type ExpiredReason } from "./service-protocol";

export type ChannelRow = {
  state: "new" | "connected" | "dropped" | "expired" | "disconnected";
  expiredReason: ExpiredReason | null;
  accountName: string | null;
  /** Names of people, empty when the person is no longer a member. */
  connectedBy: string | null;
  connectedAt: Date | null;
  disconnectedBy: string | null;
  disconnectedAt: Date | null;
  stateAt: Date;
  lastMessageAt: Date | null;
  serviceSeenAt: Date | null;
};

export type ChannelView = {
  state: "new" | "connected" | "lost" | "expired" | "disconnected";
  lostBy?: "zalo" | "service";
  since?: string;
  reason?: ExpiredReason;
  accountName?: string;
  connectedBy?: string;
  connectedAt?: string;
  disconnectedBy?: string;
  disconnectedAt?: string;
  lastMessageAt?: string;
  /** What every screen of a company admin announces. */
  notice: "expired" | "lost" | null;
};

/** One scan of a code, as the page sees it. */
export type CodeView = {
  attemptId: string;
  step:
    | "asking"
    | "waiting"
    | "scanned"
    | "expired"
    | "declined"
    | "failed"
    | "cancelled"
    | "connected";
  /** The code as a base64 PNG, only while it can be scanned. */
  image?: string;
  /** The name of the account that scanned. */
  name?: string;
  /** How long the code can still be scanned. An age, not a time: the clock of the reader may be wrong. */
  leftMs?: number;
};

const iso = (date: Date | null) => date?.toISOString();

/** Leaves out the fields that have no value. */
function filled(view: ChannelView): ChannelView {
  return Object.fromEntries(
    Object.entries(view).filter(([, value]) => value !== undefined),
  ) as ChannelView;
}

export function channelView(row: ChannelRow | null, now: Date): ChannelView {
  if (!row || row.state === "new") return { state: "new", notice: null };
  if (row.state === "disconnected")
    return filled({
      state: "disconnected",
      disconnectedBy: row.disconnectedBy ?? undefined,
      disconnectedAt: iso(row.disconnectedAt),
      notice: null,
    });

  const account = {
    accountName: row.accountName ?? undefined,
    connectedBy: row.connectedBy ?? undefined,
    connectedAt: iso(row.connectedAt),
    lastMessageAt: iso(row.lastMessageAt),
  };
  if (row.state === "expired")
    return filled({
      ...account,
      state: "expired",
      reason: row.expiredReason ?? undefined,
      since: iso(row.stateAt),
      notice: "expired",
    });

  const age = (date: Date) => now.getTime() - date.getTime();
  const seenAt = row.serviceSeenAt ?? row.stateAt;
  const silent = age(seenAt) > TIMES.leaseMs;
  if (!silent && row.state === "connected")
    return filled({ ...account, state: "connected", notice: null });

  // A dropped connection the service no longer works on will not come back by itself: say that, not the drop.
  const since = silent ? seenAt : row.stateAt;
  const lostAt = row.state === "dropped" && row.stateAt < since ? row.stateAt : since;
  return filled({
    ...account,
    state: "lost",
    lostBy: silent ? "service" : "zalo",
    since: iso(since),
    notice: age(lostAt) >= TIMES.lostNoticeMs ? "lost" : null,
  });
}
