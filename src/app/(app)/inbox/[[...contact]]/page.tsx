import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { loginHref, PageState } from "@/components/templates/page-state";
import { label, labelOverrides } from "@/modules/company-config";
import { myCompanyLayer } from "@/modules/company-config/server";
import { allowedScope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";
import { SessionRoles } from "@/modules/identity/ui";
import { QUERY_WORD } from "@/modules/listings/ui";
import { InboxScreen } from "@/modules/messaging/ui";

import { inventorySource, standInRole } from "../../inventory-source";
import { keptUnits } from "../../list-units";

export const metadata: Metadata = { title: label("Inbox") };

type Props = {
  params: Promise<{ contact?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * /inbox and /inbox/<contact> (row ZL-2): the conversations of the brokerage's own chat account that this person may read.
 * The screen asks /api/v1/messaging for everything, so the page itself holds no message. On the sample company of a
 * development machine ?role= stands in for a role, as on the inventory; the doors still ask for a real session.
 */
export default async function InboxPage({ params, searchParams }: Props) {
  const { contact = [] } = await params;
  if (contact.length > 1) notFound();
  const { conversation, place, role, [QUERY_WORD.record]: named } = await searchParams;
  const standIn = standInRole(
    await inventorySource(),
    typeof role === "string" ? role : undefined,
    process.env.NODE_ENV,
  );
  const session = await currentSession();
  if (!standIn && !session?.company) {
    const query = new URLSearchParams({
      ...(typeof conversation === "string" && { conversation }),
      ...(typeof place === "string" && { place }),
    }).toString();
    redirect(loginHref(`/inbox${contact[0] ? `/${contact[0]}` : ""}${query ? `?${query}` : ""}`));
  }
  const roles = standIn ? [standIn] : (session?.roles ?? []);
  if (allowedScope(roles, "viewConversations") === null)
    return <PageState kind="forbidden" homeHref="/" />;
  const overrides = labelOverrides((await myCompanyLayer())?.labels ?? []);
  const units = await keptUnits(
    typeof named === "string" ? named : undefined,
    overrides,
    standIn ? [standIn] : null,
  );
  const screen = <InboxScreen me={session?.userId ?? ""} units={units} />;
  // The frame knows the roles of a session only: a role that is stood in for has to reach the buttons too, as on the inventory.
  return standIn ? <SessionRoles roles={[standIn]}>{screen}</SessionRoles> : screen;
}
