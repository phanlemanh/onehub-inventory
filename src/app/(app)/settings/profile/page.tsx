import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SettingsGroup, SettingsRow, SettingsValue } from "@/components/candidate/settings-row";
import { PageHeader } from "@/components/templates/page-header";
import { loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";

import { SETTINGS_COPY as COPY } from "../copy";
import { PROFILE_HREF } from "../routes";

export const metadata: Metadata = { title: label("Profile") };

/**
 * Who the signed-in person is (row IA-2): their name and the email they sign in with, read from the session, to look at
 * only — a name is changed by the company's admin on Members. Its head reads Settings › Profile like every place of the
 * entry (design/ia.md rule T-3).
 */
export default async function Page() {
  const session = await currentSession();
  if (!session) redirect(loginHref(PROFILE_HREF));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <SettingsGroup label={label("Profile")}>
          <SettingsRow title={COPY.profileName} row="name">
            <SettingsValue>{session.name}</SettingsValue>
          </SettingsRow>
          <SettingsRow title={COPY.profileEmail} row="email">
            <SettingsValue>{session.email}</SettingsValue>
          </SettingsRow>
        </SettingsGroup>
      </div>
    </div>
  );
}
