// Row hom-nay-dung-khung-chung: what Today's page gives the screen beside its list, for the tests that stood before the record frame came
// to Today. Beside a list a call is recorded in the unit's record, so a screen drawn without its units has none to open. A file
// that uses this mocks what only a server gives (vi.mock is hoisted per file): `server-only`, the doors of company-config,
// identity and sharing, and the page's reading of the inventory.
import { vi } from "vitest";

import type { InventoryData, TodayQueue } from "@/modules/listings";
import type { ListRecordUnits } from "@/modules/listings/ui";
import { leaveCallMode } from "@/modules/listings/ui/record-parts/call-mode-store";

import { listedOn, unitsOf } from "../../src/app/(app)/list-units";

/** The units of `queue`, each with its record, as the page read them for the person who keeps them. */
export function unitsFor(queue: TodayQueue): ListRecordUnits {
  const listed = listedOn(queue);
  const read: InventoryData = {
    current: listed,
    earlier: [],
    listingUnits: listed.map((l) => ({ listingId: l.id, upi: l.id })),
    units: listed.map(({ id, unitNumber, buildingName }) => ({
      upi: id,
      unitNumber: unitNumber ?? "",
      ...(buildingName ? { buildingName } : {}),
    })),
    keepers: Object.fromEntries(listed.map((l) => [l.id, { kind: "viewer" as const }])),
  };
  return unitsOf(read, listed, {
    owner: "u co-a",
    viewer: "agent-a",
    overrides: {},
    fees: null,
    sent: [],
    activate: "own",
    live: true,
    now: new Date(),
  });
}

/** The one frame of the app beside a list, with the record of unit `id` in its call mode. */
export const callIn = (id: string): string =>
  `[data-slot="record-panel"][data-record-id="${id}"] [data-record-mode="call"]`;

/**
 * After a case: its record is nobody's in the next one. The call mode and the address that names the record live outside what a
 * screen draws, and the browser may still be on its way back from it, so the next screen would open it again.
 */
export function leaveRecord(): void {
  leaveCallMode();
  window.history.replaceState(null, "", "/");
}

/** What the parts of a record are told when they ask: nothing is kept of the unit yet. */
export const emptyRecord = (): Response =>
  Response.json({
    events: [],
    calls: [],
    owners: [],
    photos: [],
    items: [],
    startedOn: null,
    truncated: false,
  });

/** Every question of a record is answered so, and nothing else is there to answer. */
export const quietServer = () =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => emptyRecord()),
  );
