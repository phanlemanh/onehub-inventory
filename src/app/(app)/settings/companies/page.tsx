import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";

import { MY_COMPANIES_HREF } from "../routes";

import { MyCompaniesList } from "./my-companies-list";

export const metadata: Metadata = { title: label("MyCompanies") };

/**
 * The companies the signed-in person belongs to (row IA-2), read from the session in the order of the top bar's
 * switch; the person moves to another one from here. Its head reads Settings › My companies (design/ia.md rule T-3).
 */
export default async function Page() {
  const session = await currentSession();
  if (!session) redirect(loginHref(MY_COMPANIES_HREF));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <MyCompaniesList
          companies={session.companies}
          currentId={session.company?.id ?? null}
          title={label("MyCompanies")}
        />
      </div>
    </div>
  );
}
