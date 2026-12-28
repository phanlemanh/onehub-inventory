// A unit whose owner wrote, on a page that has not read its record (row ZL-6): it came to the person after the page did, or
// the inventory could not be read. What the message offers says enough to record a call on, so the frame opens all the
// same, and its record says that the rest was not read (row hom-nay-dung-khung-chung).
import type { GridRow } from "@/components/candidate/data-region";

import type { FullRecordInput } from "../listing-record";
import type { MessageCall } from "./call-mode-store";

interface Read {
  rows: readonly GridRow[];
  fullRecord: FullRecordInput;
}

/** What the page read, and this unit with it where that lacks it. */
export function withCalled<Units extends Read>(
  units: Units,
  id: string,
  { unit: { unitCode, transaction }, standing }: MessageCall,
): Units {
  if (units.rows.some((row) => row.id === id) && units.fullRecord.records[id]) return units;
  const { standardStatus, listPrice, version } = standing;
  const row: GridRow = {
    id,
    "Listing.unitNumber": unitCode,
    "Listing.standardStatus": standardStatus,
    "Listing.listPrice": listPrice ?? null,
    ...(transaction ? { transaction } : {}),
  };
  const listing = { id, number: 1, standardStatus, listPrice, transaction, version };
  return {
    ...units,
    rows: [...units.rows.filter((r) => r.id !== id), row],
    fullRecord: {
      ...units.fullRecord,
      records: {
        ...units.fullRecord.records,
        [id]: {
          unit: {
            unitNumber: unitCode,
            bedroomsTotal: null,
            livingArea: null,
            floor: null,
            directionFaces: null,
            buildingName: "",
            subdivisionName: null,
            propertySubType: null,
          },
          listings: [{ ...listing, createdOn: "", confirmedDays: null }],
          unread: true,
        },
      },
      // Only who keeps the unit is offered its owner's answer.
      keepers: { ...units.fullRecord.keepers, [id]: { kind: "viewer" } },
    },
  };
}
