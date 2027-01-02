// Record giu-phim-chi-tinh-mot-lan, in a real browser with a real key held down, on the sample company: what the browser
// itself does with a held Enter when the button it pressed goes away. Every button is in tests/giu-phim/owner.test.tsx.
import { expect, test, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { OWNER_COPY as C } from "../../src/modules/contacts/ui/owner-copy";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

/** A sample listing kept by the stand-in agent, on offer, with two sample owners (so-chu-nha.spec.ts). */
const OWNED = "4d415500-0001-4000-8000-000000000015";
const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]`);
const part = (page: Page) => slot(page, "record-owner");
const more = (page: Page) =>
  part(page).locator('[data-slot="owner-line"] [data-slot="row-actions"]').first();
const add = (page: Page) => part(page).getByRole("button", { name: label("AddListingOwner") });
const button = (page: Page, name: string) => part(page).getByRole("button", { name, exact: true });

async function openUnit(page: Page, screen: "Bảng hàng" | "Hôm nay") {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`${screen === "Hôm nay" ? "/" : "/inventory"}?role=ListAgent&record=${OWNED}`);
  if (screen === "Bảng hàng") await regionReady(page);
  await pageReady(page);
  await expect(more(page)).toBeVisible();
  await dungYen(page);
}
const JOBS = {
  "ghi mới": { start: (page: Page) => add(page).click(), back: add },
  sửa: {
    start: async (page: Page) => {
      await more(page).click();
      await page.getByRole("menuitem", { name: label("Edit"), exact: true }).click();
    },
    back: more,
  },
};
/** What was asked of the sample owners since the page opened: the numbers shown, and the writes. */
const asked = (page: Page) =>
  page.evaluate(() => {
    const calls = (window as unknown as { __sampleOwnerCalls?: string[] }).__sampleOwnerCalls ?? [];
    return {
      shown: calls.filter((c) => c.endsWith("/reveal")).length,
      writes: calls.filter((c) => !c.startsWith("GET ") && !c.endsWith("/reveal")).length,
    };
  });
/** Down again and again without up is how a browser hears a key that is held; the pace is that of a real keyboard. */
async function hold(page: Page) {
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.down("Enter");
    await page.waitForTimeout(i === 0 ? 400 : 40);
  }
  await dungYen(page);
}

for (const screen of ["Bảng hàng", "Hôm nay"] as const)
  for (const [job, { start, back }] of Object.entries(JOBS))
    for (const name of [C.cancel, C.save, FRAME_COPY.discard.discard])
      test(`${screen} · ${job} · «${name}» with Enter held: one press, nothing opens and no number is shown by itself`, async ({
        page,
      }, info) => {
        test.skip(info.project.name !== "1440", "a keyboard: 1440");
        await openUnit(page, screen);
        await start(page);
        await expect(button(page, C.cancel)).toBeVisible();
        if (name !== C.cancel) {
          await part(page)
            .getByLabel(label("OwnerPhone"), { exact: true })
            .first()
            .fill("0900 000 098");
          await part(page).getByLabel(label("OwnerName"), { exact: true }).fill("[Tên] vừa gõ");
        }
        if (name === FRAME_COPY.discard.discard) {
          await button(page, C.cancel).click();
          const drop = page.getByRole("alertdialog").getByRole("button", { name, exact: true });
          // The question does not take the press that asked it (own-press.ts).
          await page.waitForTimeout(700);
          await drop.focus();
        } else await button(page, name).focus();
        const before = await asked(page);
        await hold(page);
        const after = await asked(page);
        expect(after.writes - before.writes, "saves").toBe(name === C.save ? 1 : 0);
        await expect(button(page, C.cancel), "a held Enter opened a box by itself").toHaveCount(0);
        await expect(page.getByRole("menu"), "a held Enter opened the menu").toHaveCount(0);
        expect(after.shown - before.shown, "a held Enter showed a number").toBe(0);
        await expect(back(page)).toBeFocused();
        await page.keyboard.up("Enter");
      });
