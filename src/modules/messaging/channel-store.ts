// What a person does to the brokerage's channel (row ZL-1), under the row rules of the company of the session. Every write
// locks the channel's row before the row of its scan, the order the service's functions keep too. The clock is the
// database's, the one the stored times come from.
import type { DbClient } from "@/modules/identity/server";

import { channelView, type ChannelRow, type ChannelView, type CodeView } from "./channel";

const OPEN_STEPS = "('asking', 'waiting', 'scanned')";

type CodeRow = {
  id: string;
  step: CodeView["step"];
  image: string | null;
  name: string | null;
  expiresAt: Date | null;
};

export function codeView(row: CodeRow, now: Date): CodeView {
  const { id: attemptId, step } = row;
  if (step === "waiting") {
    const leftMs = row.expiresAt ? row.expiresAt.getTime() - now.getTime() : 0;
    if (!row.image || leftMs <= 0) return { attemptId, step: "expired" };
    return { attemptId, step, image: row.image, leftMs };
  }
  return step === "scanned" && row.name ? { attemptId, step, name: row.name } : { attemptId, step };
}

/** Ends the scans nobody watches and the codes past their time, so that no image outlives its use. */
const endStaleScans = (client: DbClient) => client.query("select app.messaging_clean_codes()");

async function view(client: DbClient): Promise<ChannelView> {
  // Someone who has left the company has no name here; the page then shows the time alone.
  const { rows } = await client.query(
    `with people as materialized (select user_id, name from app.member_list())
     select c.state, c.expired_reason as "expiredReason", c.account_name as "accountName",
            a.name as "connectedBy", c.connected_at as "connectedAt",
            b.name as "disconnectedBy", c.disconnected_at as "disconnectedAt",
            c.state_at as "stateAt", c.last_message_at as "lastMessageAt", c.service_seen_at as "serviceSeenAt",
            now() as now
       from messaging_channels c
       left join people a on a.user_id = c.connected_by
       left join people b on b.user_id = c.disconnected_by`,
  );
  const row = rows[0] as (ChannelRow & { now: Date }) | undefined;
  return channelView(row ?? null, row?.now ?? new Date());
}

export async function readChannel(client: DbClient): Promise<ChannelView> {
  await endStaleScans(client);
  return view(client);
}

/** The channel of the company, locked until the transaction ends; null when it was never connected. */
async function lockChannel(client: DbClient) {
  const { rows } = await client.query("select id, state from messaging_channels for update");
  return (rows[0] as { id: string; state: ChannelRow["state"] } | undefined) ?? null;
}

async function currentCode(client: DbClient, channelId: string): Promise<CodeView | null> {
  const { rows } = await client.query(
    `select id, step, image, name, expires_at as "expiresAt", now() as now
       from messaging_channel_codes where channel_id = $1`,
    [channelId],
  );
  const row = rows[0] as (CodeRow & { now: Date }) | undefined;
  return row ? codeView(row, row.now) : null;
}

/** Joins the scan in progress, or starts one when there is none or the person wants a new code. */
export async function askCode(
  client: DbClient,
  who: { userId: string; companyId: string },
  fresh: boolean,
): Promise<CodeView | "conflict"> {
  await client.query(
    "insert into messaging_channels (company_id) values ($1) on conflict (company_id) do nothing",
    [who.companyId],
  );
  const channel = (await lockChannel(client))!;
  if (channel.state === "connected" || channel.state === "dropped") return "conflict";
  await endStaleScans(client);
  const joined = fresh
    ? 0
    : (
        await client.query(
          `update messaging_channel_codes set watched_at = now()
            where channel_id = $1 and step in ${OPEN_STEPS}`,
          [channel.id],
        )
      ).rowCount;
  if (!joined)
    // A new id, so that a code or a sign-in of the scan it replaces no longer finds this one.
    await client.query(
      `insert into messaging_channel_codes (company_id, channel_id, requested_by) values ($1, $2, $3)
       on conflict (channel_id) do update
         set id = gen_random_uuid(), step = 'asking', image = null, name = null, expires_at = null,
             requested_by = excluded.requested_by, requested_at = now(), watched_at = now()`,
      [who.companyId, channel.id, who.userId],
    );
  return (await currentCode(client, channel.id))!;
}

/** Keeps the scan `attemptId` alive and gives the channel's scan of now: another admin may have replaced it. */
export async function watchCode(
  client: DbClient,
  attemptId: string,
): Promise<CodeView | "not-found"> {
  const channel = await lockChannel(client);
  if (!channel) return "not-found";
  await client.query(
    `update messaging_channel_codes set watched_at = now() where id = $1 and step in ${OPEN_STEPS}`,
    [attemptId],
  );
  await endStaleScans(client);
  return (await currentCode(client, channel.id)) ?? "not-found";
}

/** Disconnects, and ends the scan in progress with it. A channel with no connection to end stays as it is. */
export async function disconnectChannel(client: DbClient, userId: string): Promise<ChannelView> {
  const channel = await lockChannel(client);
  if (channel && channel.state !== "new" && channel.state !== "disconnected") {
    await client.query(
      `update messaging_channel_codes set step = 'cancelled', image = null, name = null
        where channel_id = $1 and step in ${OPEN_STEPS}`,
      [channel.id],
    );
    await client.query(
      `update messaging_channels
          set state = 'disconnected', state_at = now(), expired_reason = null, account_name = null,
              disconnected_by = $2, disconnected_at = now()
        where id = $1`,
      [channel.id, userId],
    );
  }
  return view(client);
}
