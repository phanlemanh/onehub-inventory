// What a page lends to the block of an owner on the network (row ZL-4) on the sample company: `?zalo=<state>` opens one state
// of it, off production only, as `?state=` does for a region. Without it the sample company is not connected. Made on the
// server, as the other samples: the client gets the state alone.
import { buildSampleContacts } from "@/modules/contacts";
import type { InventoryData } from "@/modules/listings";
import { sampleZaloPeople, type ZaloPeople } from "@/modules/messaging";

/** The owners of the units the stand-in viewer keeps, each once: nobody else may be looked up. */
export function samplePeople(data: InventoryData, state: string | undefined): ZaloPeople | null {
  if (!state) return null;
  const listingIds = data.current.map((l) => l.id);
  const { owners } = buildSampleContacts({ companyId: "", listingIds });
  const kept = owners.filter((o) => data.keepers[o.listingId]?.kind === "viewer");
  return sampleZaloPeople(state, [...new Set(kept.map((o) => o.contactId))]);
}
