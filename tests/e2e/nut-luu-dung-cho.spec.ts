// Record don-mot-khoi-mot-kieu (row NQ-C), AC-6, in a real browser on the sample company: the button that saves a call
// keeps its place while its words change («Lưu», «Đang lưu…») and while a question or the reason of a failed save shows. The
// button that confirms a price far off is another one: it never comes to stand where «Lưu» has just been pressed. Told to look at the history and save again, a person presses the same spot twice: «Thôi», which drops what was
// typed, may never come to stand there. The sheet from Today at 360 and 414, the sheet from the record at 360, 414 and
// 1024, the call mode at 1440. jsdom lays nothing out and cannot see this.
import { expect, test, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { dungYen } from "./dung-yen";
import { pageReady, suaTrang } from "./sua-trang";

/** A sample listing on offer, kept by the viewer (ghi-cuoc-goi.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
/** Far under the sample price: the save asks about it first. */
const FAR_OFF = "1 tỷ";

interface Place {
  widths: readonly string[];
  open(page: Page): Promise<void>;
}

const openRecord = async (page: Page) => {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
  await pageReady(page);
  await page.locator('[data-slot="record-call-open"]').click();
};
const SHEET = '[data-slot="sheet-content"] [data-slot="sheet-footer"]';

const PLACES: Record<string, Place> = {
  "ngăn kết quả từ Hôm nay": {
    widths: ["360", "414"],
    open: async (page) => {
      // A tel: link would leave the page: the dial is caught.
      await page.addInitScript(() =>
        document.addEventListener(
          "click",
          (e) => {
            if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) e.preventDefault();
          },
          true,
        ),
      );
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^(Gọi|Chưa có số chủ nhà) · / })
        .first()
        .click();
    },
  },
  "ngăn kết quả từ hồ sơ": { widths: ["360", "414", "1024"], open: openRecord },
};

interface Box {
  text: string;
  x: number;
  y: number;
  right: number;
  bottom: number;
}

const boxesOf = (page: Page, foot: string): Promise<Box[]> =>
  page.locator(`${foot} button`).evaluateAll((all) =>
    all.map((el) => {
      const r = el.getBoundingClientRect();
      return { text: el.textContent!, x: r.x, y: r.y, right: r.right, bottom: r.bottom };
    }),
  );
/** A button that does something else stands on none of the spots where a save was pressed. */
function clear(when: string, other: Box, pressed: readonly Box[]) {
  const under = pressed
    .filter(
      (b) => b.x < other.right && other.x < b.right && b.y < other.bottom && other.y < b.bottom,
    )
    .map((b) => b.text);
  expect(under, `${when}: «${other.text}» stands where a save was pressed`).toEqual([]);
}

test.describe("nut-luu-dung-cho", () => {
  for (const [name, place] of Object.entries(PLACES)) {
    test(name, async ({ page }, info) => {
      test.skip(
        !place.widths.includes(info.project.name),
        `measured at ${place.widths.join(", ")}`,
      );
      let answer: () => void = () => {};
      let lost = true;
      await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
        if (route.request().method() !== "PATCH") return route.fallback();
        await new Promise<void>((done) => (answer = done));
        if (lost) return route.abort("connectionreset");
        return route.fulfill({ status: 409, json: { error: "conflict" } });
      });
      await place.open(page);
      await page.getByRole("button", { name: /^Hạ giá/ }).click();
      await page.getByRole("textbox", { name: "Giá mới" }).fill(FAR_OFF);

      const pressed: Box[] = [];
      /** The words of the button that saves now, once «Thôi» is shown to stand clear of every spot pressed so far. */
      const look = async (when: string) => {
        await dungYen(page);
        const [leave, save, ...more] = await boxesOf(page, SHEET);
        expect(more, `${when}: «Thôi» and one button that saves`).toEqual([]);
        expect(leave!.text).toBe(CALL_COPY.cancel);
        expect(save!.bottom - save!.y, `${when}: lower than a finger needs`).toBeGreaterThanOrEqual(
          44,
        );
        pressed.push(save!);
        clear(when, leave!, pressed);
        return save!.text;
      };
      const press = () => page.locator(`${SHEET} button`).last().click();

      await look("before the first press");
      for (const [kind, isLost] of [
        ["lost", true],
        ["refused", false],
      ] as const) {
        lost = isLost;
        await press();
        expect(await look("asked about the price")).toBe(CALL_COPY.save);
        const confirm = page.getByRole("button", { name: CALL_COPY.confirmPrice });
        const [asked] = await boxesOf(page, '[data-slot="call-result"] [data-slot="call-ask"]');
        clear("asked about the price", asked!, pressed);
        expect(asked!.bottom - asked!.y, "lower than a finger needs").toBeGreaterThanOrEqual(44);
        await expect(confirm, "the focus went to the button that confirms").not.toBeFocused();
        await confirm.click();
        expect(await look("being saved")).toBe(CALL_COPY.busy);
        answer();
        await expect(page.locator("[data-slot=call-problem]")).toBeVisible();
        expect(await look(kind)).toBe(CALL_COPY.save);
      }
    });
  }

  // The sample company saves at once, so the call mode never waits here: its button is given the words of the wait.
  test("chế độ gọi", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "the call mode opens at 1440 alone of the four widths");
    await openRecord(page);
    const foot = '[data-slot="call-foot"]';
    await expect(page.locator(foot)).toBeVisible();
    await dungYen(page);
    const [, save] = await boxesOf(page, foot);
    await suaTrang(
      page.locator(`${foot} [data-slot="call-save"]`),
      (el, busy) => {
        el.lastChild!.textContent = busy;
      },
      CALL_COPY.busy,
    );
    const [leave, waiting] = await boxesOf(page, foot);
    expect(waiting!.text).toBe(CALL_COPY.busy);
    clear("being saved", leave!, [save!]);

    await page.locator('[data-call-choice="lower"]').click();
    await page.locator('[data-call-field="price"]').fill(FAR_OFF);
    await dungYen(page);
    const [, before] = await boxesOf(page, foot);
    await page.locator(`${foot} [data-slot="call-save"]`).click();
    await dungYen(page);
    const [asked] = await boxesOf(page, '[data-slot="call-ask"]');
    expect(asked!.text).toBe(CALL_COPY.confirmPrice);
    clear("asked about the price", asked!, [before!]);
  });
});
