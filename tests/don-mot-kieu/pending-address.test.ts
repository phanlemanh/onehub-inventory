// @vitest-environment jsdom
// Record don-mot-khoi-mot-kieu (row NQ-C), E4: `?match=` between the address and the screen. The screen opens with the
// word of the address on show, not with the page's own copy, which the browser's Back brings again as it first was; writing it leaves the rest of the address alone and touches the history only when something changed.
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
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
  useSearchParams: () => new URLSearchParams(window.location.search),
  redirect: () => {},
}));
vi.mock("../../src/modules/identity/server", () => ({
  currentSession: async () => ({ roles: ["CompanyAdmin"], company: { id: "c1", name: "[Sàn]" } }),
}));
vi.mock("../../src/modules/company-config/server", () => ({ LABELABLE_CONCEPTS: [] }));
vi.mock("../../src/modules/company-config/ui/layer-screen", () => ({
  CompanyLayerScreen: ({ match }: { match?: string }) =>
    createElement("p", { "data-part": "screen", "data-match": match }),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("the state of pending units in the address (AC-5)", () => {
  it("the screen opens with the word of the address on show, the first of a repeated one", async () => {
    /** What the screen is given at an address, when the page was first read at another one. */
    const given = async (shown: string, read?: string) => {
      window.history.replaceState(null, "", `/settings/pending-units${shown}`);
      const page = await Page({
        searchParams: Promise.resolve({ part: "pending-units", match: read }),
      });
      const screen = render(page).container.querySelector('[data-part="screen"]')!;
      cleanup();
      return screen.getAttribute("data-match");
    };
    expect(await given("?match=waiting", "waiting")).toBe("waiting");
    expect(await given("?match=matched&match=waiting", "matched")).toBe("matched");
    expect(await given("")).toBeNull();
    // Back: picked after the page was read, and let go after it.
    expect(await given("?match=waiting"), "picked since, and lost").toBe("waiting");
    expect(await given("", "waiting"), "let go since, and on again").toBeNull();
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
