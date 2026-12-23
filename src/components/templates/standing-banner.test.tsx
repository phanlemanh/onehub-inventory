// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clearScreenBanner,
  ConnectionWatcher,
  saveWithBanner,
  ScreenBanner,
  setStandingBanner,
} from "./screen-banner";

const STANDING = {
  title: "Việc của trang",
  detail: "Chi tiết.",
  action: { label: "Mở trang", href: "/settings/zalo" },
};
const shown = () => screen.queryByRole("alert")?.textContent ?? "";
const online = (value: boolean) => vi.spyOn(navigator, "onLine", "get").mockReturnValue(value);

afterEach(() => {
  act(() => {
    clearScreenBanner();
    setStandingBanner(null);
  });
  cleanup();
  vi.restoreAllMocks();
});

function open() {
  render(
    <>
      <ConnectionWatcher />
      <ScreenBanner />
    </>,
  );
  act(() => setStandingBanner(STANDING));
}

describe("the standing banner", () => {
  it("shows its action as a link and leaves when it is taken away", () => {
    open();
    expect(shown()).toContain("Việc của trang");
    expect(screen.getByRole("button", { name: "Mở trang" }).getAttribute("href")).toBe(
      "/settings/zalo",
    );
    act(() => setStandingBanner(null));
    expect(shown()).toBe("");
  });

  it("is hidden while the device is offline and comes back after", () => {
    open();
    online(false);
    fireEvent(window, new Event("offline"));
    expect(shown()).not.toContain("Việc của trang");
    expect(shown()).not.toBe("");
    online(true);
    fireEvent(window, new Event("online"));
    expect(shown()).toContain("Việc của trang");
  });

  it("is hidden by a failed save and comes back once it is saved", async () => {
    open();
    online(false);
    let fail = true;
    const save = async () => {
      if (fail) throw new Error("offline");
    };
    await act(async () => void (await saveWithBanner(save)));
    expect(shown()).not.toContain("Việc của trang");
    fail = false;
    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(shown()).toContain("Việc của trang");
  });

  it("does not take the place of a banner that is already up", () => {
    open();
    online(false);
    fireEvent(window, new Event("offline"));
    const before = shown();
    act(() => setStandingBanner({ ...STANDING, title: "Việc khác" }));
    expect(shown()).toBe(before);
  });
});
