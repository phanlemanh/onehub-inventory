// @vitest-environment jsdom
// The shared record frame beside a list (decision 0024) on the sample company of a development machine: a unit the page is given
// after it was first drawn opens there as it does with a database.
import { createRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionRoles } from "@/modules/identity/ui";
import { ListingListRecord, useLastCalls, type ListingRecordDoor } from "@/modules/listings/ui";
import { unitsOf } from "../src/app/(app)/list-units";
import * as P from "./support/inventory-page";
import { leaveRecord } from "./support/today-units";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push: vi.fn() }),
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("next/cache", () => ({ refresh: vi.fn(), revalidatePath: vi.fn() }));
vi.mock("@/components/templates/notify", () => ({ notify: vi.fn(), notifyResult: vi.fn() }));
vi.mock("../src/modules/company-config/server", () => ({ myFeeSchedule: async () => null }));
vi.mock("../src/modules/identity/server", () => ({ currentSession: async () => null }));
vi.mock("../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));
vi.mock("../src/app/(app)/inventory-source", () => ({ inventorySource: async () => null }));
afterEach(() => (cleanup(), leaveRecord()));
const [ONE, TWO] = P.DATA.current.map((l) => l.id) as [string, string];
const of = (live: boolean, ...ids: string[]) =>
  unitsOf(
    P.DATA,
    P.DATA.current.filter((l) => ids.includes(l.id)),
    {
      ...{
        owner: "",
        viewer: "la",
        overrides: {},
        fees: null,
        sent: [],
        activate: "own" as const,
        live,
      },
      now: new Date("2026-12-25T10:00:00+07:00"),
    },
  );

const door = createRef<ListingRecordDoor>();
function Page({ units }: { units: ReturnType<typeof of> }) {
  return (
    <SessionRoles roles={["ListAgent"]}>
      <ListingListRecord
        units={units}
        door={door}
        ids={[]}
        calls={useLastCalls()}
        onCallSaved={() => {}}
        returnFocus={() => true}
      >
        <p>list</p>
      </ListingListRecord>
    </SessionRoles>
  );
}
const slots = (name: string) => document.querySelectorAll(`[data-slot="${name}"]`);

describe("a unit the page is given after it was first drawn", () => {
  it.each([
    ["with a database", true],
    ["on the sample company", false],
  ])("%s: its call opens in the frame", async (_where, live) => {
    P.pageBrowser();
    const { rerender } = render(<Page units={of(live, TWO)} />);
    rerender(<Page units={of(live, ONE, TWO)} />);
    await act(async () => door.current!.call(ONE));
    expect(slots("record-panel"), "no frame").toHaveLength(1);
    expect(slots("call-mode"), "no call mode").toHaveLength(1);
  });
});
