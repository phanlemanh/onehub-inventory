import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FRAME_COPY } from "@/components/templates/frame-copy";
import { PageHeader } from "@/components/templates/page-header";
import { loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";

import { APPEARANCE_HREF } from "../routes";

import { AppearanceChoice } from "./appearance-choice";

export const metadata: Metadata = { title: FRAME_COPY.theme.row };

/**
 * The person's own group of the settings entry (row IA-1): the look of the app, for every signed-in person. The page is
 * headed by the entry's own name, as the screen register declares it; the row below names the look.
 */
export default async function Page() {
  const session = await currentSession();
  if (!session) redirect(loginHref(APPEARANCE_HREF));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <AppearanceChoice />
      </div>
    </div>
  );
}
