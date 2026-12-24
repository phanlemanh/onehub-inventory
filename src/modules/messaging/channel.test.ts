import { describe, expect, it } from "vitest";

import { channelView, type ChannelRow } from "./channel";

const NOW = new Date("2026-12-22T03:00:00.000Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const iso = (ms: number) => ago(ms).toISOString();
const S = 1_000;
const MIN = 60 * S;
const HOUR = 60 * MIN;

const row = (changes: Partial<ChannelRow> = {}): ChannelRow => ({
  state: "connected",
  expiredReason: null,
  accountName: "[Tên]",
  connectedBy: "[Quản trị]",
  connectedAt: ago(5 * HOUR),
  disconnectedBy: null,
  disconnectedAt: null,
  stateAt: ago(HOUR),
  lastMessageAt: ago(2 * MIN),
  serviceSeenAt: ago(5 * S),
  ...changes,
});
const view = (changes: Partial<ChannelRow> = {}) => channelView(row(changes), NOW);

describe("what the page shows of the brokerage's channel", () => {
  it("is new when nobody ever connected", () => {
    const wanted = { state: "new", notice: null };
    expect(channelView(null, NOW)).toEqual(wanted);
    expect(view({ state: "new", accountName: null, connectedBy: null, connectedAt: null })).toEqual(
      wanted,
    );
  });

  it("is connected with the account, who connected it and the last message", () => {
    expect(view()).toEqual({
      state: "connected",
      accountName: "[Tên]",
      connectedBy: "[Quản trị]",
      connectedAt: iso(5 * HOUR),
      lastMessageAt: iso(2 * MIN),
      notice: null,
    });
  });

  it("is lost by the service once it was silent for 90 s, since its last report", () => {
    expect(view({ serviceSeenAt: ago(89 * S) }).state).toBe("connected");
    expect(view({ serviceSeenAt: ago(91 * S) })).toMatchObject({
      state: "lost",
      lostBy: "service",
      since: iso(91 * S),
      accountName: "[Tên]",
    });
    expect(view({ serviceSeenAt: null })).toMatchObject({
      state: "lost",
      lostBy: "service",
      since: iso(HOUR),
    });
  });

  it("is lost by the network since the drop, however often the service reports after it", () => {
    for (const seen of [80 * S, 1 * S])
      expect(
        view({ state: "dropped", stateAt: ago(3 * MIN), serviceSeenAt: ago(seen) }),
      ).toMatchObject({ state: "lost", lostBy: "zalo", since: iso(3 * MIN), notice: null });
  });

  it("does not promise a reconnection when the service went silent after the drop", () => {
    expect(
      view({ state: "dropped", stateAt: ago(11 * MIN), serviceSeenAt: ago(9 * MIN) }),
    ).toMatchObject({ state: "lost", lostBy: "service", since: iso(9 * MIN), notice: "lost" });
  });

  it("raises the notice of a lost connection after 10 minutes", () => {
    const lost = (ms: number) => view({ state: "dropped", stateAt: ago(ms) }).notice;
    expect([lost(9 * MIN), lost(10 * MIN), lost(11 * MIN)]).toEqual([null, "lost", "lost"]);
    const silent = (ms: number) => view({ serviceSeenAt: ago(ms) }).notice;
    expect([silent(9 * MIN), silent(11 * MIN)]).toEqual([null, "lost"]);
  });

  it("stays expired, with its reason and notice, however long the service is silent", () => {
    for (const seen of [S, 100 * HOUR])
      expect(
        view({ state: "expired", expiredReason: "kicked", serviceSeenAt: ago(seen) }),
      ).toMatchObject({ state: "expired", reason: "kicked", since: iso(HOUR), notice: "expired" });
  });

  it("stays disconnected, with who did it and nothing of the account", () => {
    expect(
      view({
        state: "disconnected",
        disconnectedBy: "[Quản trị]",
        disconnectedAt: ago(HOUR),
        serviceSeenAt: ago(100 * HOUR),
      }),
    ).toEqual({
      state: "disconnected",
      disconnectedBy: "[Quản trị]",
      disconnectedAt: iso(HOUR),
      notice: null,
    });
  });
});
