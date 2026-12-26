// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E4: `?match=` between the address and the screen. The page hands the word on;
// writing it leaves the rest of the address alone and touches the history only when something changed.
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { litStateOf } from "@/components/candidate/state-menu";
import {
  MATCH_STATES,
  matchStateFrom,
  writeMatchAddress,
} from "@/modules/company-config/ui/match-address";

import Page from "../../src/app/(app)/settings/company-layer/page";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/settings/pending-units",
  redirect: () => {},
}));
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["CompanyAdmin"], company: { id: "c1", name: "[Sàn]" } }),
}));
vi.mock("../../src/modules/company-config/server", () => ({ LABELABLE_CONCEPTS: [] }));

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("the state of pending units in the address (AC-5)", () => {
  it("the page hands the word to the screen, the first of a repeated one", async () => {
    const handed = async (match: string | string[] | undefined) => {
      const drawn = (await Page({
        searchParams: Promise.resolve({ part: "pending-units", match }),
      })) as ReactElement<{ match?: string }>;
      return drawn.props.match;
    };
    expect(await handed("waiting")).toBe("waiting");
    expect(await handed(["matched", "waiting"])).toBe("matched");
    expect(await handed(undefined)).toBeUndefined();
  });

  it("keeps the rest of the address, and writes nothing when nothing changed", () => {
    window.history.replaceState(null, "", "/settings/pending-units?other=1#here");
    const write = vi.spyOn(window.history, "replaceState");
    writeMatchAddress(null);
    expect(write).not.toHaveBeenCalled();
    writeMatchAddress("waiting");
    writeMatchAddress("waiting");
    expect(write).toHaveBeenCalledTimes(1);
    expect(window.location.search + window.location.hash).toBe("?other=1&match=waiting#here");
    writeMatchAddress(null);
    expect(window.location.search + window.location.hash).toBe("?other=1#here");
  });

  it("a word that is no state is none, in the address and on the button", () => {
    expect(matchStateFrom("abc")).toBeNull();
    expect(litStateOf({ "custom.state": ["abc"] }, "custom.state", MATCH_STATES)).toBe("several");
  });
});
