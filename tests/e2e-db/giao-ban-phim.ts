// The three places by the keyboard alone, at the four widths; on a phone they stand in the drawer behind ☰ (row ZL-3, E11). The
// frame draws them for the roles of a session, so whoever goes there has to be signed in; the rest of the keyboard's way, on made-up
// answers, is in tests/e2e/hop-thu.spec.ts.
import { expect } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { chosen, pick, tabTo } from "../e2e/ban-phim";
import { charge, into, pagesOf, rowOfTalk, type Scenes, writes } from "./giao-san";
import { inboxReady } from "./hop-thu-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const NAMES = ["Của tôi", "Chưa giao", "Tất cả"] as const;

scene("E11 · chỉ bằng bàn phím: đổi chỗ rồi giao", 420_000, async (page, w, browser) => {
  const a = await w.known("A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const { G } = await pagesOf(browser, page, { G: w.G });
  const place = (name: (typeof NAMES)[number]) =>
    G.getByRole("navigation", { name: "Hộp thư" }).getByRole("link", { name, exact: true });

  for (const [width, height, to] of [
    [1440, 900, w.F],
    [1024, 768, w.E],
    [414, 896, w.F],
    [360, 800, w.E],
  ] as const) {
    await G.setViewportSize({ width, height });
    await G.goto("/inbox?place=mine");
    await inboxReady(G);
    const stands = G.locator('[data-slot="page-header-place"]');
    await expect(stands, `${width}: the place one stands in`).toHaveText("Của tôi");
    if (width < 768) {
      await expect(place("Tất cả"), "a place outside the drawer").toHaveCount(0);
      await tabTo(G, G.getByRole("button", { name: FRAME_COPY.openSidebar }), "☰");
      await G.keyboard.press("Enter");
    }
    for (const name of NAMES) await expect(place(name), `${width}: ${name}`).toBeVisible();
    await tabTo(G, place("Tất cả"), "the place");
    await G.keyboard.press("Enter");
    await expect(G).toHaveURL(/place=all/);
    await expect(stands, `${width}: the place one went to`).toHaveText("Tất cả");

    await tabTo(G, rowOfTalk(G, id), "a conversation");
    await G.keyboard.press("Enter");
    await tabTo(G, charge(G), "who is in charge");
    await pick(G, to.name);
    await expect(chosen(charge(G)), `${width}: given by the keyboard`).toContainText(to.name);
    await expect(charge(G), "the keyboard lost its place").toBeFocused();
  }
});
