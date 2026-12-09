import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { ADMIN_LOG_COPY, allowedScope, permissionGroups, ROLE_ORDER } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";
import { PermissionTable } from "@/modules/identity/ui";

import { ROLES_HREF } from "../routes";

export const metadata: Metadata = { title: label("PermissionTable") };

/**
 * Which role may do which action, and at which scope (row 19a, AC-1 … AC-3): built on the server from the generated
 * permission table — no request when the page opens, no list of its own. Whoever the table gives viewPermissionTable
 * sees it; anyone else sees «not allowed» and no row of it.
 */
export default async function Page() {
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(ROLES_HREF));
  if (allowedScope(session.roles, "viewPermissionTable") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  return (
    <div className="flex flex-col gap-4" data-state="ready">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <PermissionTable
          groups={permissionGroups()}
          words={{
            roles: ROLE_ORDER.map((role) => ({ role, name: label(role) })),
            scopes: { company: label("ScopeCompany"), own: label("ScopeOwn") },
            none: ADMIN_LOG_COPY.none,
          }}
        />
      </div>
    </div>
  );
}
