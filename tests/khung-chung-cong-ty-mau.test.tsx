// @vitest-environment jsdom
// The shared record frame beside a list (decision 0024) on the sample company of a development machine: a unit the page is given
// after it was first drawn opens there as it does with a database.
import { createRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionRoles } from "@/modules/identity/ui";
import { ListingListRecord, useLastCalls, type ListingRecordDoor } from "@/modules/listings/ui";
import { unitsOf } from "../src/app/(app)/list-units";
import { formatMoney } from "@/lib/format";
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
/** Under the price the unit has, and not so far under it that the save asks once more. */
const PRICE = formatMoney(Math.round((P.DATA.current[1]!.listPrice! * 0.95) / 1e7) * 1e7);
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

  it("on the sample company: a call saved there wins over what the page is given again", async () => {
    P.pageBrowser();
    const server = P.keepServer();
    const { rerender } = render(<Page units={of(false, TWO)} />);
    await act(async () => door.current!.call(TWO));
    await P.press(document.querySelector('[data-call-choice="lower"]'), "«Hạ giá»");
    await P.typeIn(document.querySelector<HTMLElement>('[data-call-field="price"]'), PRICE);
    await P.press(P.slot("call-save"), "«Lưu cuộc gọi»");
    await server.answer();
    rerender(<Page units={of(false, ONE, TWO)} />);
    await act(async () => door.current!.call(TWO));
    expect(P.slot("call-head")?.textContent, "the price before the call is back").toContain(PRICE);
  });
});
