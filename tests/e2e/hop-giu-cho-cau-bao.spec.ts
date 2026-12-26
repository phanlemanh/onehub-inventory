// Row NQ-B: the shared form dialog stands in the middle of the screen, so an error sentence that goes used to draw it
// smaller and move «Thôi» and the send button under the finger. Measured on «Đổi người giữ» of the sample company, whose
// error goes once another person is chosen, at a phone's width and a computer's: no button moves up or down from the
// first error to the next one.
import { expect, test, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { KEEPER_COPY } from "../../src/modules/listings/ui/record-parts/keeper-copy";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

/** The sample unit and the two people of nhan-can-doi-nguoi-giu.spec.ts. */
const KEPT = "4d415500-0001-4000-8000-000000000002";
const KEEPER = { userId: "4d415500-0009-4000-8000-000000000003", name: "[Tên] 03" };
const OTHER = { userId: "4d415500-0009-4000-8000-0000000000a2", name: "[Tên] R" };
const CHOSEN = { userId: "4d415500-0009-4000-8000-0000000000a1", name: "[Tên] Q" };

const box = (page: Page) => page.locator('[data-slot="keeper-change"]');
/** Where the buttons of the dialog stand, top and bottom, by their words. */
const stands = (page: Page) =>
  box(page)
    .locator('[data-slot="dialog-footer"] button')
    .evaluateAll((all) =>
      all.map((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return [Math.round(top), Math.round(bottom)];
      }),
    );

for (const width of [360, 1440])
  test(`the buttons stay where they are when the error goes, at ${width}`, async ({
    page,
  }, info) => {
    test.skip(info.project.use.viewport?.width !== width, "one width a project");
    let answer: (() => void) | undefined;
    await page.route("**/api/v1/imports/list-agents", (r) =>
      r.fulfill({ json: [KEEPER, CHOSEN, OTHER] }),
    );
    await page.route("**/api/v1/listings/*/list-agent", async (r) => {
      if (r.request().method() === "GET") return r.fulfill({ json: { keeper: KEEPER } });
      await new Promise<void>((go) => (answer = go));
      return r.fulfill({ status: 500, json: { error: "server-error" } });
    });
    await page.goto(`/inventory?role=TeamLead&record=${KEPT}`);
    await regionReady(page);
    await pageReady(page);
    await page.locator('[data-slot="record-more"]').getByRole("button").first().click();
    await page.getByRole("menuitem", { name: KEEPER_COPY.changeItem(), exact: true }).click();
    const choose = async (name: string) => {
      await box(page).locator("#keeper-change-agent").click();
      await page.getByRole("option", { name, exact: true }).click();
      await dungYen(page);
    };
    await choose(CHOSEN.name);

    const submit = box(page).locator('button[type="submit"]');
    const send = async () => {
      answer = undefined;
      await submit.click();
      await expect.poll(() => answer !== undefined, "the send is on its way").toBe(true);
    };
    const error = box(page).locator('[data-slot="form-error"]');
    await send();
    answer!();
    await expect(error).toBeVisible();
    await expect(submit).toHaveText(FRAME_COPY.retry);
    await dungYen(page);
    const before = await stands(page);
    expect(before).toHaveLength(2);

    await choose(OTHER.name);
    await expect(error, "the error of the person chosen before").toHaveCount(0);
    expect(await stands(page), "the buttons moved as the error went").toEqual(before);
    await send();
    expect(await stands(page)).toEqual(before);
    answer!();
    await expect(error).toBeVisible();
    expect(await stands(page)).toEqual(before);
  });
