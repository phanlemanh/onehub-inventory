// @vitest-environment jsdom
// The notice of a lost or ended connection above every screen of a company admin (row ZL-1, AC-4, AC-5).
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearScreenBanner,
  ScreenBanner,
  showScreenBanner,
} from "@/components/templates/screen-banner";
import { LABELS } from "@/generated/labels";

import type { ChannelView } from "../channel";
import { ChannelNotice } from "./channel-notice";

let pathname: string;
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

const NAME = LABELS.MessagingChannel.pref;
const ZALO = LABELS.LeadSourceSocialZalo.pref;
const AT = "2026-12-22T02:12:00.000Z"; // 09:12 in Vietnam
const FINE: ChannelView = { state: "connected", notice: null };
const EXPIRED: ChannelView = { state: "expired", since: AT, reason: "refused", notice: "expired" };
const LOST: ChannelView = { state: "lost", lostBy: "zalo", since: AT, notice: "lost" };

let answer: ChannelView | number;
let asked: number;
const tick = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const banner = () => screen.queryByRole("alert");

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-22T05:00:00.000Z") });
  asked = 0;
  pathname = "/inventory";
  answer = FINE;
  vi.stubGlobal("fetch", async () => {
    asked += 1;
    return typeof answer === "number"
      ? new Response("{}", { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  clearScreenBanner();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const frame = () => (
  <>
    <ScreenBanner />
    <ChannelNotice href="/settings/zalo" />
  </>
);
const open = async () => {
  const page = render(frame());
  await tick();
  return page;
};

describe("ChannelNotice", () => {
  it.each([
    [EXPIRED, "hết phiên"],
    [LOST, "mất kết nối"],
  ])("says it, since when, and leads to the settings page", async (view, what) => {
    answer = view;
    await open();
    expect(banner()?.textContent).toContain(
      `${NAME} ${what}. Từ 09:12 sản phẩm không nhận được tin ${ZALO} mới.`,
    );
    expect(screen.getByRole("button").getAttribute("href")).toBe("/settings/zalo");
  });

  it("says nothing while all is well", async () => {
    await open();
    expect(asked).toBe(1);
    expect(banner()).toBeNull();
  });

  it("asks again every minute, and leaves once the cause is gone", async () => {
    answer = EXPIRED;
    await open();
    answer = FINE;
    await tick(59_000);
    expect(asked).toBe(1);
    expect(banner()).not.toBeNull();
    await tick(1_000);
    expect(asked).toBe(2);
    expect(banner()).toBeNull();
  });

  it("asks at once when the person comes back to the tab", async () => {
    await open();
    answer = EXPIRED;
    fireEvent.focus(window);
    await tick();
    expect(banner()).not.toBeNull();
  });

  it("a question that fails keeps what is said", async () => {
    answer = EXPIRED;
    await open();
    answer = 500;
    await tick(60_000);
    expect(asked).toBe(2);
    expect(banner()).not.toBeNull();
  });

  it("gives way to a save that failed and comes back after it", async () => {
    answer = EXPIRED;
    await open();
    act(() => showScreenBanner({ kind: "save-failed", title: "Save failed", detail: "" }));
    expect(banner()?.textContent).not.toContain(NAME);
    act(() => clearScreenBanner());
    expect(banner()?.textContent).toContain(NAME);
  });

  it("leaves the settings page to say it, whose own button is the one that scans", async () => {
    answer = EXPIRED;
    const page = await open();
    pathname = "/settings/zalo";
    page.rerender(frame());
    await tick(60_000);
    expect(banner()).toBeNull();
    // Put right there: the next screen is not told of what is over.
    answer = FINE;
    pathname = "/inventory";
    page.rerender(frame());
    await tick();
    expect(banner()).toBeNull();
    answer = EXPIRED;
    await tick(60_000);
    expect(banner()).not.toBeNull();
  });

  it("leaves with the App Shell", async () => {
    answer = EXPIRED;
    const page = await open();
    page.rerender(<ScreenBanner />);
    await tick();
    expect(banner()).toBeNull();
  });
});
