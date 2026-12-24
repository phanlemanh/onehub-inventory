import type { ChannelView } from "../channel";

export const CHANNEL_API = "/api/v1/messaging/channel";

/** The state of the channel now; throws when it cannot be read. */
export async function readChannel(): Promise<ChannelView> {
  const answer = await fetch(CHANNEL_API, { cache: "no-store" });
  if (!answer.ok) throw new Error(String(answer.status));
  return (await answer.json()) as ChannelView;
}
