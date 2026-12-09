import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PageHeader } from "@/components/templates/page-header";
import { PageState, loginHref } from "@/components/templates/page-state";
import { label, labelOverrides } from "@/modules/company-config";
import { myCompanyLayer } from "@/modules/company-config/server";
import { SessionRoles } from "@/modules/identity/ui";
import { TodayScreen, type TodayState } from "@/modules/workspace/ui";

import { todaySource } from "./today/source";

export const metadata: Metadata = { title: label("Today") };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Today (row 14, hom-nay): the list agent's «Gọi chỉnh giá» list under the fresh-stock line. */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const { source, standIn } = await todaySource(query);
  if (source.kind === "signed-out") redirect(loginHref("/"));
  if (source.kind === "forbidden")
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={label("Today")} />
        <PageState kind="forbidden" homeHref="/inventory" />
      </div>
    );
  const layer = await myCompanyLayer();
  const state: TodayState = source;
  const screen = <TodayScreen state={state} overrides={labelOverrides(layer?.labels ?? [])} />;
  // On the sample company the stand-in role decides the buttons, as on the inventory (row 10).
  return standIn ? <SessionRoles roles={standIn}>{screen}</SessionRoles> : screen;
}
