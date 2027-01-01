// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, E2: how long «Mở lại» of the roles box lives in the banner above the screen, one case for
// each line of the table «sống tới lúc nào» of the contract. Its words and its way back are in the table of every box too.
import { act, cleanup, screen, waitFor, within } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MEMBERS_COPY } from "@/app/(app)/settings/members/copy";
import { dropWaysBack } from "@/components/candidate/way-back";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import {
  clearScreenBanner,
  ConnectionWatcher,
  saveWithBanner,
  showScreenBanner,
} from "@/components/templates/screen-banner";
import * as P from "../support/inventory-page";
import {
  asking,
  begin,
  box,
  BOXES,
  end,
  give,
  holds,
  leave,
  openRoles,
  reopen,
  saving,
  server,
  submit,
  tickRole,
  wayBack,
  why,
} from "./boxes";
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

beforeEach(begin);
afterEach(async () => {
  await end();
  act(clearScreenBanner);
  vi.restoreAllMocks();
});
afterAll(noticesDone);

const ROLES = BOXES.find((b) => b.name === "Đổi vai")!;
const banner = () => P.slot("screen-banner");
const inBanner = () =>
  banner() ? within(banner()!).queryByRole("button", { name: FRAME_COPY.reopen }) : null;
const standing = () => document.querySelectorAll("[data-standing] [data-sonner-toast]").length;
const network = (up: boolean) =>
  act(async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(up);
    window.dispatchEvent(new Event(up ? "online" : "offline"));
  });
/** The roles box was left while it saved, and the server failed: the banner says so. */
async function leftInBanner() {
  const typed = await saving(ROLES);
  await leave();
  await give(ROLES.fails.down);
  expect(inBanner(), "no way back in the banner").not.toBeNull();
  expect(standing(), "told twice").toBe(0);
  return typed;
}

describe("that: the way back in the banner", () => {
  it("nobody presses: it stands, and says why in today's words", async () => {
    await leftInBanner();
    await P.frame();
    expect(banner()!.textContent).toBe(
      MEMBERS_COPY.rolesServerFailed("[Tên] M") + FRAME_COPY.reopen,
    );
    expect(box(), "a box came back by itself").toBeNull();
  });
  it("pressed: the banner goes, the box holds the roles chosen, and dropping them is the end of it", async () => {
    const typed = await leftInBanner();
    await reopen();
    expect(banner()).toBeNull();
    expect(holds()).toEqual(typed);
    await P.press(within(box()!).getByRole("button", { name: FRAME_COPY.confirm.cancel }));
    expect(asking()).toBe(true);
    await P.press(screen.getByRole("button", { name: FRAME_COPY.discard.discard }));
    await waitFor(() => expect(box()).toBeNull());
    expect(wayBack()).toHaveLength(0);
    await openRoles();
    expect(holds(), "dropped roles came back").toEqual(["true", "false", "false", "false"]);
  });
  it("the same person's roles opened from the list: the roles chosen are there, and the banner goes", async () => {
    const typed = await leftInBanner();
    await openRoles();
    expect(holds(), "the roles chosen are lost").toEqual(typed);
    expect(banner(), "the banner stands though the box is open").toBeNull();
    await submit();
    expect(server.sent[1]).toEqual(server.sent[0]);
  });
  it("another person's roles: the banner stands, before and after", async () => {
    await leftInBanner();
    await openRoles("[Tên] N");
    expect(holds()).toEqual(["true", "false", "false", "false"]);
    expect(banner()?.textContent, "gone with another person's box").toContain(FRAME_COPY.reopen);
    await leave();
    expect(inBanner(), "gone with another person's box").not.toBeNull();
  });
  it("another save on the screen goes through: the banner stands", async () => {
    await leftInBanner();
    await act(async () => void (await saveWithBanner(async () => {})));
    expect(inBanner(), "a save of something else took the banner down").not.toBeNull();
  });
  it.each([
    ["no network", { kind: "offline", ...FRAME_COPY.offline }],
    ["other work not saved", { kind: "save-failed", ...FRAME_COPY.saveFailedOffline }],
  ] as const)(
    "the banner is needed for %s: it goes on in a notice that stays",
    async (_, theirs) => {
      const typed = await leftInBanner();
      act(() => showScreenBanner(theirs));
      await P.settle();
      expect(banner()!.textContent).toContain(theirs.title);
      expect(inBanner()).toBeNull();
      expect(standing(), "the way back is gone with the banner").toBe(1);
      act(clearScreenBanner);
      await reopen();
      expect(holds()).toEqual(typed);
    },
  );
  it("refused while another person's refusal has the banner: both have their way back", async () => {
    await leftInBanner();
    await openRoles("[Tên] N");
    await tickRole("TeamLead");
    await submit();
    await leave();
    await give(ROLES.fails.down);
    expect(banner()!.textContent).toContain("[Tên] M");
    expect(wayBack()).toHaveLength(2);
  });
  it("the network went: the banner says only that and leaves with it, the way back stays", async () => {
    const typed = await saving(ROLES);
    const { render } = await import("@testing-library/react");
    render(<ConnectionWatcher />);
    await leave();
    await network(false);
    await give("cut");
    expect(banner()!.textContent).toContain(FRAME_COPY.offline.title);
    expect(inBanner(), "the way back left with the network notice").toBeNull();
    expect(standing()).toBe(1);
    await network(true);
    expect(banner()).toBeNull();
    expect(wayBack(), "the way back left with the network notice").toHaveLength(1);
    await reopen();
    expect(holds()).toEqual(typed);
  });
  it.each([
    ["the server fails", ROLES.fails.down],
    ["the last admin", ROLES.fails.refused],
    ["the line is cut", "cut"],
  ])(
    "the same person's box is opened before the answer, and %s: both boxes keep to themselves",
    async (_, answer) => {
      const typed = await saving(ROLES);
      await leave();
      await openRoles();
      const now = holds();
      await give(answer);
      expect(holds(), "the roles sent went into the box opened since").toEqual(now);
      expect(why(), "the box opened since speaks of a save it did not send").toBe("");
      await leave();
      expect(wayBack(), "the roles chosen are lost").toHaveLength(1);
      await reopen();
      expect(holds()).toEqual(typed);
    },
  );
  it("the line was cut but the browser never went offline: «no network» leaves with the way back", async () => {
    await saving(ROLES);
    await leave();
    await give("cut");
    expect(banner()!.textContent).toContain(FRAME_COPY.offline.title);
    await reopen();
    expect(banner(), "«no network» stands though the box is open again").toBeNull();
    await submit();
    await give(ROLES.saved());
    await waitFor(() => expect(box()).toBeNull());
    expect(banner(), "«no network» stands though the save went through").toBeNull();
  });
  it.each([
    ["the screen is left", () => cleanup()],
    ["the session or the company is another", () => act(dropWaysBack)],
  ])("%s: the banner goes, and the roles chosen", async (_, go) => {
    await leftInBanner();
    go();
    await P.settle();
    const { ScreenBanner } = await import("@/components/templates/screen-banner");
    const { render } = await import("@testing-library/react");
    cleanup();
    render(<ScreenBanner />);
    expect(banner(), "the words are still on the page").toBeNull();
  });
});
