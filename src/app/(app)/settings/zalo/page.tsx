import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { allowedScope } from "@/modules/identity";
import { currentSession, sessionDoor, withCompany } from "@/modules/identity/server";
import { tabOwner, type ChannelView, type ReadingView } from "@/modules/messaging";
import { readChannel, readReplyReading } from "@/modules/messaging/server";
import { ChannelSettings, ReadingSwitch } from "@/modules/messaging/ui";

import { ZALO_HREF } from "../routes";

export const metadata: Metadata = { title: label("MessagingChannel") };

/**
 * The brokerage's own messaging channel (row ZL-1): connected by scanning a code, seen alive or lost, and disconnected. The
 * first state is read on the server through the same door and query as GET /api/v1/messaging/channel; the page asks that
 * API from then on. Under it the switch for reading what owners reply (row ZL-6). Company admins only.
 */
export default async function Page() {
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(ZALO_HREF));
  if (allowedScope(session.roles, "viewMessagingChannel") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  let view: { owner: string; channel: ChannelView; reading: ReadingView } | null = null;
  const door = await sessionDoor("viewMessagingChannel");
  if (typeof door === "string") {
    if (door === "forbidden") return <PageState kind="forbidden" homeHref="/" />;
    if (door === "unauthenticated") redirect(loginHref(ZALO_HREF));
  } else {
    try {
      view = await withCompany(door.pool, door.ctx, async (client) => ({
        // Of the very session it is read under: the page asks for the session twice, and it may have moved in between.
        owner: tabOwner(door.ctx.userId, door.ctx.companyId),
        channel: await readChannel(client),
        reading: await readReplyReading(client),
      }));
    } catch (err) {
      // The error's code or kind, never its message: a message may carry what was read.
      const { code, name } = err as { code?: string; name?: string };
      console.error("[messaging] channel page failed:", code ?? name ?? "unknown");
      view = null;
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="pb-6">
        {view ? (
          <div className="flex flex-col gap-8">
            <ChannelSettings
              initial={view.channel}
              now={new Date().toISOString()}
              name={label("MessagingChannel")}
            />
            <ReadingSwitch key={view.owner} initial={view.reading} />
          </div>
        ) : (
          <div data-state="error">
            <PageState kind="error" />
          </div>
        )}
      </div>
    </div>
  );
}
