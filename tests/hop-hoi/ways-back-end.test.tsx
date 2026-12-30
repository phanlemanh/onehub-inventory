// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-6 (E7): what ends the words that wait: another screen, another company or person, a
// sign-out in another tab, and leaving the frame. The screen drawn again as it was ends nothing.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { WaysBackEnd } from "@/app/(app)/ways-back-end";
import { dropWaysBack } from "@/components/candidate/way-back";

let pathname = "/settings/labels";
let otherTab = () => {};
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("@/components/candidate/way-back", () => ({ dropWaysBack: vi.fn() }));
vi.mock("@/modules/identity", () => ({
  onSessionChanged: (hear: () => void) => {
    otherTab = hear;
    return () => {};
  },
}));
afterEach(() => {
  cleanup();
  pathname = "/settings/labels";
});

describe("bo-nho: what ends them", () => {
  const drawn = () => {
    const page = render(<WaysBackEnd owner="person-1 company-1" />);
    vi.mocked(dropWaysBack).mockClear();
    return page;
  };
  it("the same screen, person and company drawn again end nothing", () => {
    drawn().rerender(<WaysBackEnd owner="person-1 company-1" />);
    expect(dropWaysBack).not.toHaveBeenCalled();
  });
  it("another screen", () => {
    const page = drawn();
    pathname = "/contacts";
    page.rerender(<WaysBackEnd owner="person-1 company-1" />);
    expect(dropWaysBack, "words of another screen are still kept").toHaveBeenCalledTimes(1);
  });
  it("another company", () => {
    drawn().rerender(<WaysBackEnd owner="person-1 company-2" />);
    expect(dropWaysBack, "words of another company are still kept").toHaveBeenCalledTimes(1);
  });
  it("a sign-out in another tab", () => {
    drawn();
    act(() => otherTab());
    expect(dropWaysBack, "words of another session are still kept").toHaveBeenCalledTimes(1);
  });
  it("leaving the frame, as signing out does", () => {
    drawn().unmount();
    expect(dropWaysBack).toHaveBeenCalled();
  });
});
