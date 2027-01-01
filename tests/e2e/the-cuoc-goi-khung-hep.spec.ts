// decision:no-sideways-scroll
// The four tabs of a call in a record frame of 320 px. A browser that draws letters on whole pixels, as the headless Chromium of
// a Linux machine does, makes the four names 12 px wider than one that does not: the frame then scrolled sideways by 2 px,
// there only. The widths are set here, so every machine asks the same question.
import { expect, test } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady, themKieu } from "./sua-trang";

/** A sample listing on offer, kept by the viewer, one detail still missing: its tab carries the count. */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
/** «Tính giá», «Còn thiếu 1», «Lịch sử» and «So giá» as measured on whole pixels, 30/12/2026. */
const WHOLE_PIXELS = [72, 105, 64, 58];

test("the tabs of a call stay in a frame of 320 px when letters stand on whole pixels", async ({
  page,
}) => {
  test.skip(page.viewportSize()?.width !== 1440, "it sets a width of its own");
  await page.setViewportSize({ width: 768, height: 900 });
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: "0", url: "http://127.0.0.1" }]);
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await regionReady(page);
  await pageReady(page);
  await page.locator('[data-slot="record-call-open"]').click();
  const tabs = page.locator('[data-slot="call-tabs"] [data-slot="tabs-trigger"]');
  await expect(tabs).toHaveCount(WHOLE_PIXELS.length);
  await themKieu(page, {
    content: WHOLE_PIXELS.map(
      (px, i) =>
        `[data-slot="call-tabs"] [data-slot="tabs-trigger"]:nth-of-type(${i + 1}) { min-width: ${px}px }`,
    ).join("\n"),
  });
  await dungYen(page);
  const widths = await tabs.evaluateAll((all) =>
    all.map((tab) => Math.round(tab.getBoundingClientRect().width)),
  );
  expect(widths, "the tabs are not as wide as meant").toEqual(WHOLE_PIXELS);
  const body = page.locator('[data-slot="record-panel-body"]');
  expect(await body.evaluate((el) => el.clientWidth), "the frame's width").toBe(319);
  expect(
    await body.evaluate((el) => el.scrollWidth - el.clientWidth),
    "the frame scrolls sideways",
  ).toBe(0);
});
