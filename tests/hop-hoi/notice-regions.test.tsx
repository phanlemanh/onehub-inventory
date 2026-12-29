// @vitest-environment jsdom
// Row hop-hoi-mot-cach-tra-loi, AC-12 (E19): where the notices that stay stand. The pixels are measured in a browser
// (tests/e2e-db/hop-hoi.spec.ts); here, the sum behind them, what counts as an open box, and the sentence said meanwhile.
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";

import { BOTTOM_BAR_VAR, standingBottom } from "@/components/candidate/record-footer";
import { BottomBar } from "@/components/templates/app-shell/bottom-bar";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { NoticeRegions, plainReach, STANDING_LOOK } from "@/components/templates/notice-regions";
import { notifyResult, OPEN_BOX } from "@/components/templates/notify";

import { pageBrowser } from "../support/inventory-page";
import { noticesDone } from "./notices-done";

vi.mock("next/navigation", () => ({ usePathname: () => "/inventory" }));
vi.mock("next-themes", () => ({ useTheme: () => ({ theme: "light" }) }));

const settle = async () => {
  for (let step = 0; step < 4; step += 1)
    await act(async () => void (await new Promise((ok) => setTimeout(ok, 5))));
};
const STAY = { id: "s", label: FRAME_COPY.reopen, onPress: () => {}, onAway: () => {} };

beforeEach(() => pageBrowser());
afterEach(async () => {
  act(() => void toast.dismiss());
  await settle();
  cleanup();
  document.body.replaceChildren();
});
afterAll(noticesDone);

describe("cho-dung: how high the plain notices reach", () => {
  const list = (items: string, bottom = "16px") => {
    document.body.innerHTML = `<ol style="position:fixed;bottom:${bottom};--front-toast-height:50px;--gap:14px">${items}</ol>`;
    return document.body.querySelector("ol");
  };
  const one = (offset: number, height: number, more = "") =>
    `<li data-sonner-toast data-visible="true" data-expanded="false" ${more} style="--offset:${offset}px;--initial-height:${height}px"></li>`;
  it("none: nothing", () => {
    expect(plainReach(null)).toBe(0);
    expect(plainReach(list(""))).toBe(0);
  });
  it("one, of two lines", () => {
    expect(plainReach(list(one(0, 72)))).toBe(16 + 72);
  });
  it("two stacked: the front one, and the edge of the one behind it", () => {
    expect(plainReach(list(one(0, 50) + one(64, 90)))).toBe(16 + 50 + 14);
  });
  it("two spread out: all of both", () => {
    const spread = (one(0, 50) + one(64, 90)).replaceAll('expanded="false"', 'expanded="true"');
    expect(plainReach(list(spread, "80px"))).toBe(80 + 64 + 90);
  });
  it("one that is leaving, or waits behind the others, counts no more", () => {
    expect(plainReach(list(one(0, 50, 'data-removed="true"')))).toBe(0);
    expect(
      plainReach(list(one(0, 50) + one(64, 90).replace('visible="true"', 'visible="false"'))),
    ).toBe(66);
  });
});

describe("cho-dung: above whatever is at the foot", () => {
  it("the highest of the three, never their sum", () => {
    expect(standingBottom("16px")).toBe(
      "calc(max(var(--bottom-bar-h, 0px), var(--record-footer-h, 0px), var(--plain-notice-h, 0px)) + 16px)",
    );
  });
  it("the bottom bar says how tall it is while it is there", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(53);
    const { unmount } = render(<BottomBar items={[]} account={<button>x</button>} />);
    const said = () => document.documentElement.style.getPropertyValue(BOTTOM_BAR_VAR);
    expect(said()).toBe("53px");
    unmount();
    expect(said()).toBe("");
    vi.restoreAllMocks();
  });
});

describe("cho-dung: an open box", () => {
  const open = (html: string) => {
    document.body.insertAdjacentHTML("beforeend", html);
    return document.querySelector(OPEN_BOX) !== null;
  };
  it.each([
    ["a form", '<div role="dialog" data-open></div>', true],
    ["a question", '<div role="alertdialog" data-open></div>', true],
    ["the record over the screen", '<div role="dialog" data-slot="record-panel"></div>', false],
    [
      "the record beside the grid",
      '<aside role="dialog" aria-modal="false"><div data-slot="record-panel"></div></aside>',
      false,
    ],
    ["a box that is closing", '<div role="dialog" data-closed></div>', false],
    ["no box", "<div></div>", false],
  ])("%s", (_, html, is) => {
    expect(open(html)).toBe(is);
  });
  it("hides the region by the same words", () => {
    expect(STANDING_LOOK).toContain(`[body:has(${OPEN_BOX})_&]:invisible`);
  });
  it("a save that fails meanwhile is said at once too, by a notice that leaves by itself", async () => {
    render(<NoticeRegions label="Thông báo" />);
    act(() => notifyResult({ message: "Chưa lưu được A.", stay: STAY }));
    await settle();
    expect(screen.getAllByText("Chưa lưu được A.")).toHaveLength(1);
    open('<div role="dialog" data-open></div>');
    act(() => notifyResult({ message: "Chưa lưu được B.", stay: { ...STAY, id: "t" } }));
    await settle();
    expect(screen.getAllByText("Chưa lưu được B."), "a failed save was not said").toHaveLength(2);
    expect(screen.getAllByRole("button", { name: FRAME_COPY.reopen })).toHaveLength(2);
  });
});

describe("cho-dung: the two regions", () => {
  it("have a name each, and a × to put a staying notice away", async () => {
    render(<NoticeRegions label="Thông báo" />);
    act(() => {
      notifyResult({ message: "Đã lưu." });
      notifyResult({ message: "Chưa lưu được.", stay: STAY });
    });
    await settle();
    const [plain, standing] = ["Thông báo", FRAME_COPY.standingNotices].map((name) =>
      screen.getByRole("region", { name }),
    );
    expect(plain!.textContent).toBe("Đã lưu.");
    expect(standing!.textContent).toContain("Chưa lưu được.");
    expect(
      standing!.querySelectorAll(`button[aria-label="${FRAME_COPY.closeNotice}"]`),
      "no way to dismiss",
    ).toHaveLength(1);
    expect(plain!.querySelectorAll("button")).toHaveLength(0);
  });
});
