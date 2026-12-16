import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { currentSession } from "@/modules/identity/server";

import { inventorySource } from "../../inventory-source";
import { APPEARANCE_HREF } from "../routes";

import { AppearanceChoice } from "./appearance-choice";

export const metadata: Metadata = { title: label("Appearance") };

/**
 * The person's own group of the settings entry (row IA-1): the look of the app, for every signed-in person. Its head
 * reads Settings › Appearance like every place of the entry (design/ia.md rule T-3); the row below names what it
 * chooses, ColorMode.
 */
export default async function Page() {
  const session = await currentSession();
  // TRIAL: the sample company of a development machine opens this one place, to see the settings' left column.
  const source = await inventorySource();
  const sample = process.env.NODE_ENV !== "production" && source.kind === "ready" && !source.live;
  if (!session && !sample) redirect(loginHref(APPEARANCE_HREF));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={label("Settings")} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-6">
        <AppearanceChoice />
      </div>
    </div>
  );
}
