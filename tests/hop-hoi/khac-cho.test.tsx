// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-1: a way back stands until it is taken, put away, or the person leaves the screen.
// Another view or place of the Inventory, and another type of the Contacts, is the same screen drawn anew: the notice
// and the words it brings back are still there.
import { act, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ContactsPage from "@/app/(app)/contacts/page";
import { NoticeRegions } from "@/components/templates/notice-regions";
import { SessionRoles } from "@/modules/identity/ui";
import { InboxDrafts } from "@/modules/messaging/ui";

import * as P from "../support/inventory-page";
import { begin, BOXES, end, give, holds, leave, reopen, saving, wayBack } from "./boxes";
import { inventory } from "./inventory-server";
import { noticesDone } from "./notices-done";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    useRouter: () => ({
      push: (to: string) => window.history.pushState(null, "", to),
      refresh: () => inventory.refresh(),
      replace: () => {},
    }),
    usePathname: () => window.location.pathname,
    useSearchParams: () => new URLSearchParams(window.location.search),
    redirect: () => {},
  };
});
// What only a server gives the Inventory page (P.DATA, and what the case holds in `inventory`).
vi.mock("@/modules/listings/server", async () => {
  const { inventory } = await import("./inventory-server");
  return {
    mySavedViews: async () => inventory.views,
    mySavedView: async () => inventory.open,
  };
});
vi.mock("@/modules/company-config/server", () => ({
  myCompanyLayer: async () => null,
  myFeeSchedule: async () => null,
}));
vi.mock("@/app/(app)/inventory-source", async () => {
  const { DATA } = await import("../support/inventory-page");
  return {
    inventorySource: async () => ({ kind: "ready", data: DATA, live: true }),
    standInRole: () => null,
  };
});
vi.mock("@/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["ListAgent", "TeamLead"] }),
  sessionDoor: async () => "forbidden",
}));
vi.mock("@/modules/sharing/server", () => ({ sentListingIds: async () => [] }));

vi.mock("@/modules/contacts/server", async () => {
  const { buildSampleContacts, sampleContactRows } = await import("@/modules/contacts");
  const { rows } = sampleContactRows({
    data: buildSampleContacts({
      companyId: "company-a",
      listingIds: Array.from({ length: 28 }, (_, i) => `l${i}`),
    }),
    unitOf: (id) => id,
    scope: "company",
    seesOwnerPhones: true,
  });
  const contacts = rows.map(({ ownerOf: _, ...row }) => ({
    ...row,
    ownerListings: [],
    canEdit: true,
  }));
  return { myContacts: async () => ({ kind: "ready", list: { contacts } }) };
});
vi.mock("@/modules/messaging/server", () => ({
  readZaloPeople: async () => null,
  myZaloPeople: async () => null,
}));

beforeEach(begin);
afterEach(end);
afterAll(noticesDone);

/** A notice that is taken away has left the page. */
const later = async () => {
  await act(() => new Promise<void>((ok) => setTimeout(ok, 400)));
  await waitFor(() =>
    expect(document.querySelector('[data-sonner-toast][data-removed="true"]')).toBeNull(),
  );
};
const named = (name: string) => BOXES.find((b) => b.name === name)!;

describe("another view or place of the Inventory", () => {
  it.each(["Góc nhìn: lưu", "Góc nhìn: đổi tên", "Đổi người giữ căn", "Gắn sang căn khác"])(
    "%s",
    async (name) => {
      const at = named(name);
      const typed = await saving(at);
      await leave();
      await give(at.fails.down);
      expect(wayBack()).toHaveLength(1);
      const grid = P.slot("data-region");
      await P.backTo("/inventory?status=Active");
      inventory.refresh();
      await waitFor(() => expect(P.slot("data-region"), "the grid is a new one").not.toBe(grid));
      await later();
      expect(wayBack(), `the words are lost with the view: ${name}`).toHaveLength(1);
      await reopen();
      expect(holds()).toEqual(typed);
    },
  );
});

it("another type of the Contacts", async () => {
  const page = async (query: Record<string, string>) => (
    <>
      <SessionRoles roles={["TeamLead"]}>
        <InboxDrafts owner="u co-a">
          {await ContactsPage({ searchParams: Promise.resolve(query) })}
        </InboxDrafts>
      </SessionRoles>
      <NoticeRegions label="Thông báo" />
    </>
  );
  window.history.replaceState(null, "", "/contacts");
  const view = render(await page({}));
  await P.settle();
  const at = { ...named("Gộp liên hệ"), draw: async () => {} };
  const typed = await saving(at);
  await leave();
  await give({ status: 500, body: {} });
  expect(wayBack()).toHaveLength(1);
  const grid = P.slot("data-region");
  await P.backTo("/contacts?loai=Seller");
  const next = await page({ loai: "Seller" });
  await act(async () => view.rerender(next));
  await P.settle();
  expect(P.slot("data-region"), "the grid is a new one").not.toBe(grid);
  await later();
  expect(wayBack(), "the words are lost with the type").toHaveLength(1);
  await reopen();
  expect(holds()).toEqual(typed);
});
