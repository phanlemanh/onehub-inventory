// @vitest-environment jsdom
// Row BL-1 (_acceptance/bam-quay-lai-giu-bo-loc), AC-5: with three kinds of filter on, the address holds `filter=` twice
// with `status=` between. The server hands the page its address with repeated names gathered, the browser keeps the order
// of the address bar, so the add button of a screen, whose link keeps the address, must read the same from both. Until
// it did, React told the two apart on a page loaded whole, and the hydration guard of row 1u turned the run red.
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { CONTACTS_WORDS } from "../../src/app/(app)/contacts/contacts-words";
import { draftHref } from "../../src/components/candidate/data-region";
import { label } from "../../src/modules/company-config";
import { buildSampleContacts, sampleContactRows } from "../../src/modules/contacts";
import { SampleContactsScreen } from "../../src/modules/contacts/ui";
import { SessionRoles } from "../../src/modules/identity/ui";
import { InventoryHeadAction } from "../../src/modules/listings/ui";
import { tallGridViewport } from "../virtual-viewport";

const PRICE = "filter=Listing.listPrice%3A%3C%3D5";
const UNIT = "filter=Listing.unitNumber%3AS1.01";
const IN_THE_PAGE = `${UNIT}&status=Active&${PRICE}`;
const ON_THE_SERVER = `${UNIT}&${PRICE}&status=Active`;

const LISTINGS = Array.from({ length: 40 }, (_, i) => `listing-${i + 1}`);

let search = "";
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/screen",
  useSearchParams: () => new URLSearchParams(search),
  useRouter: () => ({ refresh: () => {}, push: () => {}, replace: () => {} }),
}));

beforeAll(() => {
  tallGridViewport();
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.getAnimations ??= () => [];
  window.matchMedia ??= ((media: string) => ({
    matches: false,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

const SCREENS = {
  "the inventory": {
    slot: "create-listing",
    draw: () => (
      <SessionRoles roles={["ListAgent"]}>
        <InventoryHeadAction
          importHref="/nhap-tep"
          importWord={label("ImportScreen")}
          createWord={label("CreateListing")}
        />
      </SessionRoles>
    ),
  },
  // No screen of the contacts repeats a name in its address yet: the case holds the button for the day one does.
  "the contacts": {
    slot: "create-contact",
    draw: () => (
      <SampleContactsScreen
        seed={sampleContactRows({
          data: buildSampleContacts({
            companyId: "company-a",
            listingIds: LISTINGS,
          }),
          unitOf: (id) => id,
          scope: "own",
          seesOwnerPhones: false,
        })}
        words={CONTACTS_WORDS}
        state="empty"
        title={label("Contact")}
        pageTitle={label("Contact")}
        roles={["ListAgent"]}
      />
    ),
  },
};

/** The link of the add button, drawn on this address. */
function linkOn(address: string, { slot, draw }: (typeof SCREENS)["the inventory"]): string {
  search = address;
  const view = render(draw());
  const link = view.container.querySelector(`[data-slot="${slot}"]`)?.getAttribute("href");
  view.unmount();
  if (!link) throw new Error(`no ${slot} link`);
  return link;
}

describe("the add button's link, on an address that holds one name twice", () => {
  for (const [name, screen] of Object.entries(SCREENS))
    it(`${name}: the same on the server and in the page`, () => {
      const page = linkOn(IN_THE_PAGE, screen);
      expect(page, "the server and the page link apart").toBe(linkOn(ON_THE_SERVER, screen));
      // Nothing of the address is lost on the way.
      const kept = new URL(page, "http://x").searchParams;
      expect(kept.getAll("filter")).toEqual(["Listing.unitNumber:S1.01", "Listing.listPrice:<=5"]);
      expect(kept.get("status")).toBe("Active");
      expect(kept.get("them")).toBe("1");
    });

  it("an address with no name twice keeps its order", () => {
    expect(draftHref("/screen", "?status=Active&place=b1")).toBe(
      "/screen?status=Active&place=b1&them=1",
    );
  });
});
