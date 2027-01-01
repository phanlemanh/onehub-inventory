import type { Metadata } from "next";
import { PageHeader } from "@/components/templates/page-header";
import { PageState } from "@/components/templates/page-state";
import { label, labelOverrides } from "@/modules/company-config";
import { OwnerDoorProvider, type OwnerWords } from "@/modules/contacts/ui";
import { myCompanyLayer } from "@/modules/company-config/server";
import { SessionRoles } from "@/modules/identity/ui";
import { QUERY_WORD } from "@/modules/listings/ui";
import { ZaloPeople } from "@/modules/messaging/ui";
import { TodayScreen, type TodayState } from "@/modules/workspace/ui";

import { listedOn, listUnits } from "./list-units";
import { todaySource } from "./today/source";

export const metadata: Metadata = { title: label("Today") };

/** Words of row 13's owner door, which «Gọi» reveals through (AC-7); the same labels as the inventory gives it. */
const OWNER_WORDS: OwnerWords = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  landlord: label("Landlord"),
  erased: label("ErasedOnRequest"),
  edit: label("Edit"),
  unit: label("Unit"),
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

/**
 * Today (row 14, hom-nay): the list agent's «Gọi chỉnh giá» list under the fresh-stock line, and the record of its units beside
 * it (row hom-nay-dung-khung-chung). «Gọi» and the record reveal an owner through row 13's door, in the inventory's words.
 */
export default async function Page({ searchParams }: Props) {
  const query = await searchParams;
  const { source, standIn, owners, asks, company, people } = await todaySource(query);
  // Signed out, «/» stays in the app frame with its title only, as before row 14: signing in sits in the account menu
  // at the foot of the rail (app-shell-khuon-dau-trang, tests/e2e-db/login.spec.ts «dang-xuat»). No list is read.
  if (source.kind === "signed-out") return <PageHeader title={label("Today")} />;
  if (source.kind === "forbidden")
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={label("Today")} />
        <PageState kind="forbidden" homeHref="/inventory" />
      </div>
    );
  const overrides = labelOverrides((await myCompanyLayer())?.labels ?? []);
  const state: TodayState = source;
  const units =
    source.kind === "ready"
      ? await listUnits(
          listedOn(source.data.queue),
          first(query[QUERY_WORD.record]),
          overrides,
          standIn,
        )
      : undefined;
  const today = (
    <ZaloPeople people={people ?? null}>
      <TodayScreen
        state={state}
        units={units}
        asks={asks}
        company={company}
        overrides={overrides}
      />
    </ZaloPeople>
  );
  const screen = owners ? (
    <OwnerDoorProvider
      live={owners.live}
      sample={owners.live ? undefined : owners.sample}
      words={OWNER_WORDS}
    >
      {today}
    </OwnerDoorProvider>
  ) : (
    today
  );
  // On the sample company the stand-in role decides the buttons, as on the inventory (row 10).
  return standIn ? <SessionRoles roles={standIn}>{screen}</SessionRoles> : screen;
}
