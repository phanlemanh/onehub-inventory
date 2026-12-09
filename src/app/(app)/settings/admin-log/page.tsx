import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { allowedScope, LOG_QUERY, parseLogFilter } from "@/modules/identity";
import {
  currentSession,
  readAdminLog,
  sessionDoor,
  withCompany,
  type AdminLogBody,
} from "@/modules/identity/server";
import { AdminLogList } from "@/modules/identity/ui";
import { listingUnitCodes } from "@/modules/listings/server";

import { ADMIN_LOG_HREF } from "../routes";

export const metadata: Metadata = { title: label("AdminLog") };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * The company's admin log (row 19a, AC-7, AC-8): the first page read on the server through the same door and query as
 * GET /api/v1/admin-log, the kind from `?kind=`; the next pages come from that API. Whoever the table gives viewAdminLog
 * reads it; anyone else sees «not allowed».
 */
export default async function Page({ searchParams }: Props) {
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(ADMIN_LOG_HREF));
  if (allowedScope(session.roles, "viewAdminLog") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  const raw = (await searchParams)[LOG_QUERY.kind];
  const filter = parseLogFilter(Array.isArray(raw) ? raw[0] : raw) ?? "all";
  let first: AdminLogBody | null = null;
  const door = await sessionDoor("viewAdminLog");
  if (typeof door === "string") {
    if (door === "forbidden") return <PageState kind="forbidden" homeHref="/" />;
    if (door === "unauthenticated") redirect(loginHref(ADMIN_LOG_HREF));
  } else {
    try {
      first = await withCompany(door.pool, door.ctx, (c) =>
        readAdminLog(c, { filter, cursor: null }, listingUnitCodes),
      );
    } catch {
      first = null;
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        {first ? (
          <AdminLogList
            key={filter}
            initial={first.entries}
            next={first.next}
            filter={filter}
            href={ADMIN_LOG_HREF}
          />
        ) : (
          <div data-state="error">
            <PageState kind="error" />
          </div>
        )}
      </div>
    </div>
  );
}
