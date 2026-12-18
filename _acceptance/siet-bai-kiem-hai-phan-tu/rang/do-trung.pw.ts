// The grading bench's own measure (siet-bai-kiem-hai-phan-tu, plan Task 1), copied by ban-sao.mjs into the throwaway
// copy as tests/e2e/do-trung.spec.ts and run there: under the condition named by DIEU_KIEN it prints one line
// «TRUNG <condition> <ms>», how long two copies of the condition's element were on the page at once (hidden ones
// counted), read at every animation frame in real time — no fake clock. It asserts nothing: ban-sao.mjs reads the line.
import { expect, test, type Page } from "@playwright/test";

const DIEU_KIEN = process.env["DIEU_KIEN"] ?? "";

/** The sample listing of unit 1202, which has public and internal photos (tests/e2e/anh-can.spec.ts). */
const UNIT_1202 = "4d415500-0001-4000-8000-000000000003";
const TABS = '[data-slot="record-photo-manager"] [data-slot="tabs-content"]';

interface Measure {
  /** The page to open. */
  path: string;
  /** The element counted at every frame. */
  sel: string;
  /** How long to watch after the page (or `act`) started, in ms. */
  watch: number;
  /** What starts the duplicate, after the page has opened. */
  act?: (page: Page) => Promise<void>;
}

async function openPhotoRecord(page: Page): Promise<void> {
  await page.goto("/inventory?role=TeamLead");
  await page.goto(`/inventory?role=TeamLead&record=${UNIT_1202}`);
  const part = page.locator('section[data-slot="record-photo-manager"]');
  await expect(part.locator('[data-slot="photo-count"]').first()).not.toHaveText("");
}

const switchToInternal = async (page: Page) => {
  await page
    .locator('section[data-slot="record-photo-manager"] [data-slot="tabs-trigger"][data-tab="Private"]')
    .click();
};

const SKELETON = { path: "/proto/luoi-va-o-theo-kieu?state=loading", sel: '[data-slot="region-skeleton"]' };
const TITLE = { path: "/inventory?role=TeamLead", sel: "h1" };

const MEASURES: Record<string, Measure> = {
  "giu-ngan-800": { path: "", sel: TABS, watch: 2500, act: switchToInternal },
  "giu-ngan-60s": { path: "", sel: TABS, watch: 3000, act: switchToInternal },
  "khong-anh-noi-bo-giu-800": { path: "", sel: TABS, watch: 2500, act: switchToInternal },
  "khoi-khung-800": { ...SKELETON, watch: 3000 },
  "khoi-khung-7s": { ...SKELETON, watch: 9000 },
  "hai-khung-ngoai": { ...SKELETON, watch: 3000 },
  "khoi-h1-800": { ...TITLE, watch: 3000 },
  "khoi-h1-muon": { ...TITLE, watch: 3000 },
  "hai-h1": { ...TITLE, watch: 3000 },
};

test("do-trung", async ({ page }) => {
  const m = MEASURES[DIEU_KIEN];
  test.skip(m === undefined, `no measure for «${DIEU_KIEN}»`);
  test.setTimeout(60_000);
  // From the first byte of every document: total ms with two or more copies on the page.
  await page.addInitScript((sel) => {
    const w = window as unknown as { __trung: number };
    w.__trung = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (document.querySelectorAll(sel).length >= 2) w.__trung += now - last;
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, m!.sel);
  if (m!.act) {
    await openPhotoRecord(page);
    await page.evaluate(() => {
      (window as unknown as { __trung: number }).__trung = 0;
    });
    await m!.act(page);
  } else {
    await page.goto(m!.path);
  }
  await page.waitForTimeout(m!.watch);
  const ms = await page.evaluate(() => (window as unknown as { __trung: number }).__trung);
  console.log(`TRUNG ${DIEU_KIEN} ${Math.round(ms)}`);
});
