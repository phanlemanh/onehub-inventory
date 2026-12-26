// The helpers that press an answer, on a slow machine (dung-yen.ts). The pause of `useOwnPress` counts from the first frame
// drawn once the question is up, and a busy machine draws that frame late. A helper that counts from when the button is in the
// page presses too soon there: the pause swallows the press and the question stays (CI of pull request 455, 26/12/2026).
import { expect, test, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";

import { dungYen, pressAnswer } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

/** A sample listing on offer, kept by the stand-in agent (ghi-cuoc-goi.spec.ts): its price can be edited. */
const ON_OFFER = "4d415500-0001-4000-8000-00000000001a";

/** From here on each frame the page asks for comes `ms` late, as on a machine with too much to do. */
const drawLate = (page: Page, ms: number) =>
  page.evaluate((late) => {
    const frame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (then) =>
      window.setTimeout(() => frame(then), late) as unknown as number;
  }, ms);

for (const [how, press] of [
  ["pressAnswer", pressAnswer],
  [
    "dungYen, then a press",
    async (button: Parameters<typeof pressAnswer>[0]) => {
      await button.waitFor();
      await dungYen(button.page());
      await button.click();
    },
  ],
] as const)
  for (const late of [100, 300])
    test(`${how} is taken when the frame comes ${late} ms late`, async ({ page }, info) => {
      test.skip(info.project.name !== "360", "360");
      await page.route("**/api/v1/company/fee-schedule", (route) =>
        route.fulfill({ json: { items: defaultFeeSchedule() } }),
      );
      await page.goto(`/inventory?role=ListAgent&record=${ON_OFFER}`);
      await regionReady(page);
      await pageReady(page);
      await dungYen(page);
      await page.locator('[data-slot="record-panel"] [data-slot="quick-edit-price-tap"]').click();
      await page.locator('[data-slot="quick-edit-price-input"]').fill("3,9 tỷ");
      await dungYen(page);
      await drawLate(page, late);
      await page.mouse.click(10, 10);
      const question = page.getByRole("alertdialog", { name: FRAME_COPY.discard.title });
      await press(question.getByRole("button", { name: FRAME_COPY.discard.discard }));
      await expect(question, "the pause swallowed the press").toHaveCount(0, { timeout: 3000 });
    });
