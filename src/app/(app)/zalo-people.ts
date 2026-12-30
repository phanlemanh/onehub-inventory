// What a page lends to the block of an owner on the network (row ZL-4) on the sample company: `?zalo=<state>` opens one state
// of it, off production only, as `?state=` does for a region. Without it the sample company is not connected. Made on the
// server, as the other samples: the client gets the state alone.
import { buildSampleContacts, CONTACT_TYPE_SEPARATOR } from "@/modules/contacts";
import type { Scope } from "@/modules/identity";
import type { InventoryData } from "@/modules/listings";
import { sampleZaloBuyers, sampleZaloPeople, type ZaloPeople } from "@/modules/messaging";

/**
 * Whom the stand-in viewer may look up, each once: the owners of the units they keep, or with the scope of a company
 * everybody who does not only buy (row ZL-3). In a state of buyers (row ZL-8a) it is those who only buy: all of them for a whole
 * company, else all but the last, who is a colleague's.
 */
export function samplePeople(
  data: InventoryData,
  state: string | undefined,
  scope: Scope,
): ZaloPeople | null {
  if (!state) return null;
  const listingIds = data.current.map((l) => l.id);
  const { contacts, owners } = buildSampleContacts({ companyId: "", listingIds });
  const buyers = contacts.filter((c) => c.contactTypes === "Buyer").map((c) => c.id);
  const ofBuyers = sampleZaloBuyers(state, scope === "company" ? buyers : buyers.slice(0, -1));
  if (ofBuyers) return ofBuyers;
  const theirs =
    scope === "company"
      ? contacts
          .filter((c) => c.contactTypes.split(CONTACT_TYPE_SEPARATOR).some((t) => t !== "Buyer"))
          .map((c) => c.id)
      : owners.filter((o) => data.keepers[o.listingId]?.kind === "viewer").map((o) => o.contactId);
  return sampleZaloPeople(state, [...new Set(theirs)]);
}
