import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { loginHref, PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import { LABELABLE_CONCEPTS } from "@/modules/company-config/server";
import {
  CompanyLayerScreen,
  FeePart,
  forcedStateFrom,
  layerPartFrom,
  PART_TITLE,
  PendingProjectsPart,
} from "@/modules/company-config/ui";
import { allowedScope } from "@/modules/identity";
import { currentSession } from "@/modules/identity/server";

import { settingsPartHref } from "../routes";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The tab names the part open, as the second column and the head do (row IA-1, design/ia.md rule T-3). */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { title: label(PART_TITLE[layerPartFrom(await searchParams)]) };
}

/**
 * the company layer screen (row 7e): whoever the permission table gives readCompanyLayer sees the company's own layer, one
 * part at a time at its own address of the settings entry (row IA-1, `/settings/<part>`); anyone else sees «not
 * allowed». People never see this file's own address: next.config.ts rewrites `/settings/<part>` here with `?part=`,
 * and an address naming no part matches no rewrite, so it is not found. The screen register and the browser suites
 * open the file's address, which draws the first part.
 */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const part = layerPartFrom(query);
  const session = await currentSession();
  if (!session?.company) redirect(loginHref(settingsPartHref(part)));
  if (allowedScope(session.roles, "readCompanyLayer") === null) {
    return <PageState kind="forbidden" homeHref="/" />;
  }
  // The fee part (row 19) is a framed list, not a grid; its API answers by readFeeSchedule, which every role that
  // opens this screen holds.
  if (part === "fee-schedule") return <FeePart screenTitle={label("Settings")} />;
  // The projects the company made (row DT-11): a grid of its own, since its rows are linked and never retired by hand.
  if (part === "pending-projects")
    return <PendingProjectsPart forced={forcedStateFrom(query.state, process.env.NODE_ENV)} />;
  return (
    <CompanyLayerScreen
      key={part}
      part={part}
      concepts={LABELABLE_CONCEPTS}
      forced={forcedStateFrom(query.state, process.env.NODE_ENV)}
      match={Array.isArray(query.match) ? query.match[0] : query.match}
    />
  );
}
