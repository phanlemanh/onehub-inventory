import type { Metadata } from "next";

import Link from "next/link";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState, loginHref } from "@/components/templates/page-state";
import { Button } from "@/components/ui/button";
import type { Role } from "@/generated/ontology";
import { sampleUnits, subdivisionNameOf } from "@/modules/catalog";
import { label } from "@/modules/company-config";
import { actionVisibility, allowedScope } from "@/modules/identity";
import { currentSession, databaseConfigured } from "@/modules/identity/server";
import { SessionRoles } from "@/modules/identity/ui";
import { SAMPLE_COMPANY, buildSampleListings } from "@/modules/listings";
import { QUERY_WORD, inventoryStateFrom } from "@/modules/listings/ui";
import { buildSampleSent } from "@/modules/messaging";
import { mySentUnits } from "@/modules/messaging/server";
import { SentScreen } from "@/modules/messaging/ui";
import { customerCopies } from "@/modules/sharing";
import { SEND_COPY } from "@/modules/sharing/ui";

import { inventorySource, sourceKind, standInRole } from "../inventory-source";
import { PUBLIC_UNIT_WORDS } from "../public-unit-words";

export const metadata: Metadata = { title: label("Sent") };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/** What the sample company sent, with its own units and the text the redaction rule writes of each. */
function sampleSent() {
  const units = sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) }));
  const { listings } = buildSampleListings({ companyId: SAMPLE_COMPANY.id, units });
  const codeOf = new Map(listings.map((l) => [l.id, l.unitNumber ?? ""]));
  return buildSampleSent(
    customerCopies(listings, PUBLIC_UNIT_WORDS).map(({ id, copyText }) => ({
      ...{ listingId: id, code: codeOf.get(id) ?? "", copyText },
    })),
  );
}

/**
 * Sent: what went to buyers from the brokerage's own chat account, on the same shared grid as Inventory (row ZL-8, AC-7). A real
 * company reads the messages the row rules let the person read; a role without listSentListings sees «not allowed». Where no
 * database is configured, off production only, the sample company's made-up messages. `?state=` opens a state of the shared
 * grid, off production only and on either of them, as on the other grids: the register-driven suite measures it there.
 * «Gửi căn» leads to Inventory, where units are picked (row 16, lối C2, AC-8).
 */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const kind = sourceKind({
    database: databaseConfigured(),
    production: process.env.NODE_ENV === "production",
  });
  if (kind === "none") return <PageState kind="error" homeHref="/" />;

  let roles: readonly Role[] | null;
  let standIn: readonly Role[] | null = null;
  let list: Pick<Parameters<typeof SentScreen>[0], "rows" | "sample">;
  if (kind === "database") {
    const session = await currentSession();
    if (!session) redirect(loginHref("/sent"));
    const rows = await mySentUnits();
    if (rows === "denied") return <PageState kind="forbidden" homeHref="/" />;
    roles = session.roles;
    list = { rows };
  } else {
    // The sample company's stand-in role (?role=, as on Inventory); without one, nobody is kept from sending.
    const source = await inventorySource();
    const role = standInRole(source, first(query[QUERY_WORD.role]), process.env.NODE_ENV);
    roles = standIn = role ? [role] : null;
    // Whoever neither lists nor sends is refused, as in a real company. A list agent, whom a real one refuses too, still opens the
    // sample: earlier rows measure the frame of this grid with that role.
    const sends = !roles || actionVisibility(roles, "createShareLink") !== "hide";
    if (roles && !sends && allowedScope(roles, "listSentListings") === null)
      return <PageState kind="forbidden" homeHref="/" />;
    const sample = sampleSent();
    list = { sample, rows: sample };
  }
  const asked = inventoryStateFrom(first(query.state), process.env.NODE_ENV);
  const opened = asked === "empty" ? { ...list, rows: [] } : { ...list, asked };
  // One button, in the page head and, in full screen, on the grid's toolbar (row BH-7).
  const canSend = roles === null || actionVisibility(roles, "createShareLink") !== "hide";
  const sendAction = canSend ? (
    <Button size="sm" nativeButton={false} render={<Link href="/inventory" />}>
      {SEND_COPY.title(label("Unit").toLocaleLowerCase("vi"))}
    </Button>
  ) : undefined;
  const screen = (
    <>
      <PageHeader title={label("Sent")} action={sendAction} />
      <SentScreen {...opened} headAction={sendAction} />
    </>
  );
  // The frame knows the roles of a session only: a role that is stood in for has to reach the buttons too, as on the inbox.
  return standIn ? <SessionRoles roles={standIn}>{screen}</SessionRoles> : screen;
}
