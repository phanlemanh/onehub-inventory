// @vitest-environment node
// Row BL-1, AC-10 (decision 0108): the inventory page as the server draws it, where the router tells none of the words the
// proxy held back. The list comes filtered at once: nobody sees every unit first.
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PlaceChangeProvider } from "@/components/templates/app-shell/place-change";
import { HELD_HEADER, holdBack } from "@/modules/listings";

import Page from "../../src/app/(app)/inventory/page";
import { sampleInventoryData } from "../../src/app/(app)/inventory-sample-data";

vi.mock("server-only", () => ({}));
const site = vi.hoisted(() => ({ held: null as string | null, told: "", data: null as unknown }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(site.held === null ? {} : { [HELD_HEADER]: site.held }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {}, replace: () => {} }),
  usePathname: () => "/inventory",
  useSearchParams: () => new URLSearchParams(site.told),
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));
vi.mock("../../src/modules/listings/server", () => ({
  mySavedViews: async () => [],
  mySavedView: async () => null,
}));
vi.mock("../../src/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("../../src/app/(app)/inventory-source", () => ({
  inventorySource: async () => ({ kind: "ready", data: site.data, live: true }),
  standInRole: () => null,
}));
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "BuyerAgent"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("../../src/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

const DATA = sampleInventoryData();
/** A unit the first filter keeps: its record is open beside the list. */
const OPEN = DATA.current.find((unit) => unit.standardStatus === "Active")!.id;
beforeEach(() => void (site.data = DATA));

/** The words Next gives the page, and the header, as the proxy leaves them. */
async function draw(search: string, proxied = true): Promise<string> {
  const parts = proxied ? holdBack(new URLSearchParams(search)) : null;
  site.told = parts ? parts.told.toString() : search;
  site.held = parts?.held ?? null;
  const told = new URLSearchParams(site.told);
  const query = Object.fromEntries([...told.keys()].map((word) => [word, told.getAll(word)]));
  const tree = await Page({ searchParams: Promise.resolve(query) } as never);
  return renderToString(<PlaceChangeProvider>{tree}</PlaceChangeProvider>);
}
/** The status the menu tells, and how many units are drawn. */
const lit = (html: string) => /data-slot="status-menu" data-lit="([^"]*)"/.exec(html)?.[1];
const units = (html: string) => html.match(/data-record-open/g)?.length ?? 0;

describe("the first draw, on the server", () => {
  it("control: without a filter every unit is there", async () => {
    const html = await draw("");
    expect(lit(html)).toBe("all");
    expect(units(html)).toBeGreaterThan(units(await draw("status=Hold")));
  });
  it.each([
    "status=Hold",
    "status=Active",
    "status=Active&record=khong-con",
    `status=Active&record=${OPEN}`,
  ])("%s: the same as where nothing is held back", async (search) => {
    const html = await draw(search);
    expect(lit(html), "the first draw shows every unit").toBe(
      new URLSearchParams(search).get("status"),
    );
    expect(html === (await draw(search, false)), "the first draw is another one").toBe(true);
  });
  it("an older link is sent on with every word", async () => {
    await expect(draw("vung=X&status=Active")).rejects.toThrow(
      "to /inventory?place=X&status=Active",
    );
  });
});
