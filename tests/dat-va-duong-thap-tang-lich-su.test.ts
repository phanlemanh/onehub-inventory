// Row DT-8 (dat-va-duong-thap-tang), E4: a saved land or road value enters the unit's history like the five values of
// row 3h — one trace with its source, under the field's own name — never a second trace of its source, and never the
// name of the listing in place of the field's.
import { describe, expect, it } from "vitest";

import type { Listing } from "../src/generated/ontology";
import { label } from "../src/modules/company-config";
import { eventsOf } from "../src/modules/listings/events";
import {
  LAND_ROAD_FIELDS,
  LAND_SOURCE_OF,
  type LandRoadField,
} from "../src/modules/listings/land-road";
import { HISTORY_COPY } from "../src/modules/listings/ui/history-copy";
import { detailOf } from "../src/modules/listings/ui/record-parts/history";

const LISTING = { id: "l-1", standardStatus: "Active", version: 1 } as unknown as Listing;
const NEW: Readonly<Record<LandRoadField, number | string>> = {
  lotSizeArea: 72.5,
  buildingAreaTotal: 240.5,
  lotWidth: 5.5,
  lotDepth: 16,
  lotShape: "Irregular",
  roadFrontageType: "Car Alley",
  roadWidth: 4,
  openSides: 2,
};
/** The word each field has on the record, written before the code. */
const WORD: Readonly<Record<LandRoadField, string>> = {
  lotSizeArea: "Diện tích đất",
  buildingAreaTotal: "Diện tích sàn",
  lotWidth: "Mặt tiền",
  lotDepth: "Chiều sâu",
  lotShape: "Hình dạng lô",
  roadFrontageType: "Loại đường",
  roadWidth: "Độ rộng đường",
  openSides: "Số mặt thoáng",
};
const w = (code: Parameters<typeof label>[0]) => label(code);

describe("E4 · AC-3 · a land or road value in the unit's history", () => {
  it.each(LAND_ROAD_FIELDS)("%s: one trace with its source, named by its own word", (field) => {
    const after = { ...LISTING, [field]: NEW[field], [LAND_SOURCE_OF[field]]: "Typed" } as Listing;
    const events = eventsOf(LISTING, after, {
      field: "unitAttributes",
      [field]: NEW[field],
    } as never);
    expect(events).toEqual([
      {
        kind: "DetailsChanged",
        change: { [field]: { from: null, to: NEW[field], sourceFrom: null, sourceTo: "Typed" } },
      },
    ]);
    const view = { ...events[0]!, actorRoles: [], isMe: true } as never;
    expect(detailOf(view, w), `history names ${field}`).toBe(
      HISTORY_COPY.changedFields([WORD[field]]),
    );
  });

  it("the same value typed over a file's is a change of its source", () => {
    const before = { ...LISTING, lotWidth: 5.5, lotWidthSource: "File" } as Listing;
    const after = { ...before, lotWidthSource: "Typed" } as Listing;
    expect(eventsOf(before, after, { field: "unitAttributes", lotWidth: 5.5 } as never)).toEqual([
      {
        kind: "DetailsChanged",
        change: { lotWidth: { from: 5.5, to: 5.5, sourceFrom: "File", sourceTo: "Typed" } },
      },
    ]);
  });
});
