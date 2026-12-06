// The inventory's two fee columns (row 19, thue-phi): the net to seller worked out from each listing's list price and fee
// inclusion under the signed-in company's fee schedule, and the fee inclusion by its label. Pure; the page reads the
// schedule through company-config's door and hands it in. Internal: the customer page never reads these (SP-4). Row 19b:
// with the company's versions, each listing's net to seller uses the version in force when its price was set.
import type { GridRow } from "@/components/candidate/data-region";
import type { Listing } from "@/generated/ontology";
import {
  feeVersionAt,
  label,
  netToSeller,
  type FeeItemValue,
  type FeeScheduleVersion,
} from "@/modules/company-config";
import { FEE_VERSIONS_COPY as V, includedItemsLine } from "@/modules/company-config/ui";
import { formatDate, formatMoney } from "@/lib/format";
import {
  FEE_INCLUSION_FIELD,
  NET_BASIS_FIELD,
  NET_TO_SELLER_FIELD,
  type InventoryFeeHeaders,
  type NetBasis,
} from "@/modules/listings/ui";

/** Rates and switches of a schedule, item by item: what «mức cũ» compares (a renamed item is the same schedule). */
const ratesOf = (items: readonly FeeItemValue[]) =>
  JSON.stringify(items.map((i) => [i.code, i.rateBasisPoints, i.included]));

/**
 * The line under the summary of the unit record (row 19b, AC-5): the net to seller, the version it used (its start or
 * «from before») and that version's switched-on items,
 * for a fees-included sale, with «mức cũ» when the version it used differs in a rate or a switch from the one in force;
 * the list price for a fees-excluded one; nothing without a price or a fee inclusion, or for a lease. `versions` newest
 * first, as company-config reads them.
 */
export function netBasisOf(
  listing: Pick<Listing, "listPrice" | "feeInclusion" | "priceSetAt">,
  versions: readonly FeeScheduleVersion[],
  transaction: "sale" | "lease" = "sale",
): NetBasis | null {
  if (transaction === "lease" || !listing.listPrice || !listing.feeInclusion) return null;
  if (listing.feeInclusion === "Excluded")
    return { text: V.netExcluded, old: false, oldWord: null };
  const used = feeVersionAt(versions, listing.priceSetAt ?? null);
  const net = netToSeller(listing.listPrice, "Included", used.items);
  if (net === null) return null;
  const oldest = versions.length === 0 || used === versions[versions.length - 1];
  const basis =
    oldest || used.validFrom === null ? V.basisBefore : V.basisSince(formatDate(used.validFrom));
  const current = versions[0];
  const old = current !== undefined && ratesOf(current.items) !== ratesOf(used.items);
  return {
    text: V.netLine(formatMoney(net), basis, includedItemsLine(used.items)),
    old,
    oldWord: old ? V.oldRate : null,
  };
}

/** Headers of the two fee columns, from the label table. */
export function feeHeaders(): InventoryFeeHeaders {
  return { netToSeller: label("NetToSeller"), feeInclusion: label("FeeInclusion") };
}

/**
 * The rows with net to seller and the fee inclusion's label added, matched to their listing by id. Without a schedule the
 * company could read, net to seller stays empty — never worked out with another company's or a guessed rate. Given the
 * company's versions (row 19b), a listing's net to seller is worked out under the version in force at its priceSetAt.
 */
export function withFees(
  rows: readonly GridRow[],
  listings: readonly Pick<Listing, "id" | "listPrice" | "feeInclusion" | "priceSetAt">[],
  items: readonly Pick<FeeItemValue, "rateBasisPoints" | "included">[] | null,
  versions?: readonly FeeScheduleVersion[],
): GridRow[] {
  const byId = new Map(listings.map((l) => [l.id, l]));
  const words = { Included: label("FeeIncluded"), Excluded: label("FeeExcluded") } as const;
  return rows.map((row) => {
    const l = byId.get(row.id);
    const inclusion = l?.feeInclusion ?? null;
    return {
      ...row,
      [FEE_INCLUSION_FIELD]: inclusion ? words[inclusion] : null,
      [NET_BASIS_FIELD]: versions && l ? netBasisOf(l, versions, row.transaction ?? "sale") : null,
      [NET_TO_SELLER_FIELD]:
        items && l
          ? netToSeller(
              l.listPrice,
              inclusion,
              versions ? feeVersionAt(versions, l.priceSetAt ?? null).items : items,
            )
          : null,
    };
  });
}
