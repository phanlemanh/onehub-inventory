import { cookies } from "next/headers";
import { Fragment } from "react";

import { SecondPress } from "@/components/candidate/second-press";
import { AppShell } from "@/components/templates/app-shell";
import { PlaceChangeProvider } from "@/components/templates/app-shell/place-change";
import {
  COLUMN_COOKIE,
  COLUMN_WIDTH_COOKIE,
  columnOpenFromCookie,
  columnWidthFromCookie,
} from "@/components/templates/app-shell/column-cookie";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";
import { SessionRoles } from "@/modules/identity/ui";
import { tabOwner } from "@/modules/messaging";
import { ChannelNotice, InboxDrafts } from "@/modules/messaging/ui";
import { LostCallMemory, UnitJump, geoSections, geoTree } from "@/modules/listings/ui";

import { AccountMenu } from "./account-menu";
import { CompanySwitch } from "./company-switch";
import { inventorySource } from "./inventory-source";
import { placesOf, rowsOf, searchRowsOf } from "./inventory-view";
import { entryRefused, NAV, navFor, searchShownFor } from "./nav";
import { PROFILE_HREF, ZALO_HREF } from "./settings/routes";
import { TabOwnerCalls } from "./tab-owner-calls";
import { WaysBackEnd } from "./ways-back-end";

/** Every internal screen stands in the frame; its error, loading and not-found states too. */
export default async function FrameLayout({ children }: { children: React.ReactNode }) {
  const session = await currentSession();
  const jar = await cookies();
  const columnOpen = columnOpenFromCookie(jar.get(COLUMN_COOKIE)?.value);
  const columnWidth = columnWidthFromCookie(jar.get(COLUMN_WIDTH_COOKIE)?.value);
  // The same read as the inventory page in this render (React cache): the search and the tree show only its rows.
  const source = await inventorySource();
  const data = source.kind === "ready" ? source.data : null;
  const rows = data ? rowsOf(data) : [];
  // The places are shown to a signed-in person, and on the sample company of a development machine (row IA-3: the
  // column holds places only, so the sample must have them to be measured).
  const placesShown = session !== null || (source.kind === "ready" && !source.live);
  const roles = session?.roles ?? [];
  const nav = navFor({
    roles,
    // The inventory by place (row 2d): one group per project, its complexes and buildings, read from the grid's rows.
    geography: placesShown
      ? geoSections(geoTree(rows, data ? placesOf(data) : []), {
          all: FRAME_COPY.secondColumn.all,
          emptyTitle: label("Subdivision"),
          empty: `Chưa có ${label("Unit").toLocaleLowerCase("vi")} nào trên ${label("Inventory")}.`,
        })
      : null,
  });
  const account = session
    ? {
        name: session.name,
        email: session.email,
        company: session.company,
        companies: session.companies,
      }
    : null;
  const owner = session?.company ? tabOwner(session.userId, session.company.id) : "";
  const settingsShortcut = account ? { title: label("Settings"), href: PROFILE_HREF } : undefined;
  const canSearch = searchShownFor(nav, roles);
  // Every action button and the App Shell's entries read the session's roles from here (PermittedAction, row 9e).
  return (
    <SessionRoles roles={roles}>
      <SecondPress />
      <WaysBackEnd owner={owner} />
      <TabOwnerCalls owner={owner} />
      <PlaceChangeProvider>
        <AppShell
          nav={nav}
          roles={roles}
          columnOpen={columnOpen}
          columnWidth={columnWidth}
          search={
            canSearch ? (
              <UnitJump
                rows={searchRowsOf(rows)}
                words={{
                  unit: label("Unit"),
                  building: label("Building"),
                  subdivision: label("Subdivision"),
                  inventory: label("Inventory"),
                }}
              />
            ) : null
          }
          company={
            account ? (
              <CompanySwitch company={account.company} companies={account.companies} />
            ) : null
          }
          account={
            <AccountMenu
              account={account}
              labels={{ signIn: label("SignIn"), signOut: label("SignOut") }}
              settings={settingsShortcut}
            />
          }
          barAccount={
            <AccountMenu
              account={account}
              labels={{ signIn: label("SignIn"), signOut: label("SignOut") }}
              settings={settingsShortcut}
              place="bar"
            />
          }
        >
          {session?.company && !entryRefused(NAV, ZALO_HREF, roles) ? (
            <ChannelNotice href={ZALO_HREF} />
          ) : null}
          {/* What was written to an owner waits here while the person looks at another screen (row ZL-2). */}
          <InboxDrafts owner={owner}>
            {/* And a call to an owner whose answer was lost: the grid is drawn anew at every filter (row NQ-C). */}
            <LostCallMemory owner={owner}>
              {/* Whoever changes company on the page itself gets every screen anew, together with the mark of its writes: a settings
                  screen kept as it was would show the company before and write into the one now (trang-cu-khong-ghi-nham). */}
              <Fragment key={owner}>{children}</Fragment>
            </LostCallMemory>
          </InboxDrafts>
        </AppShell>
      </PlaceChangeProvider>
    </SessionRoles>
  );
}
