// The pictures E12 judges: Today with the one record frame beside its list, and the same record opened from the inventory, signed in as
// the list agent of a made-up brokerage, on Postgres. Each state is come to as a person comes to it, anew at each width, and is saved
// light and dark. What can be counted is counted by E7 and E9.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { addPhoto } from "../../../tests/e2e-db/anh-can-the-gioi";
import { play } from "../../../tests/e2e-db/giao-san";
import {
  as,
  callSave,
  dueUnits,
  everyOtherReadingFails,
  frame,
  keepNothing,
  openToday,
  quiet,
  results,
  rowOf,
} from "../../../tests/e2e-db/hom-nay-san";
import * as ask from "../../../tests/e2e-db/nhan-chu-nha-san";
import { closeOwner, makeWorld, openInventory, rows } from "../../../tests/e2e-db/them-can-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh } from "../../../tests/e2e/sua-trang";

const DIR = process.env["KHUNG_ANH"]!;
const HEIGHTS = { 360: 800, 768: 1024, 1024: 768, 1440: 900 } as const;
type Width = keyof typeof HEIGHTS;
const EVERY: readonly Width[] = [360, 768, 1024, 1440];
/** From 768 the record stands beside the list. */
const BESIDE: readonly Width[] = [768, 1024, 1440];
/** The badge of the dev server sits over the record's foot; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
const NOTE = "[Tên] hẹn chiều mai";

test.beforeAll(() => mkdirSync(DIR, { recursive: true }));
test.afterAll(closeOwner);

/** Every picture of the unit that stands on the screen is in: one on its way, or one that failed, is an empty box in the shot. */
const picturesAreIn = (page: Page) =>
  page.waitForFunction(() =>
    [...document.images].every((img) => {
      const box = img.getBoundingClientRect();
      const isSeen = box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
      return !isSeen || (img.complete && img.naturalWidth > 0);
    }),
  );

/** A slow machine may take this long to answer what a page asks; past it the picture is red, not taken. */
const ANSWERED = { timeout: 60_000 };

/** No part of the screen says that it is still loading: the calculator by its own mark, every other part as busy. */
const nothingIsLoading = (page: Page) =>
  expect(
    page.locator('[data-call-calc="loading"]:visible, [aria-busy="true"]:visible'),
    "a part of the screen is still loading",
  ).toHaveCount(0, ANSWERED);

/**
 * The calculator of the call mode has its boxes, so the company's fees were read: neither on their way nor failed. A phone's sheet
 * has no calculator.
 */
const feesAreIn = async (page: Page, width: Width) => {
  if (width < 768) return;
  await expect(
    page.locator('[data-slot="call-calc"]:not([data-call-calc])'),
    "the fees of the calculator were never read",
  ).toBeVisible(ANSWERED);
};

/** One state, come to anew at each width: which frame opens depends on the width it was pressed at. */
async function shots(
  page: Page,
  name: string,
  widths: readonly Width[],
  come: (width: Width) => Promise<unknown>,
): Promise<void> {
  for (const width of widths) {
    await page.setViewportSize({ width, height: HEIGHTS[width] });
    await come(width);
    await quiet(page);
    await nothingIsLoading(page);
    await picturesAreIn(page);
    await page.mouse.move(0, 0);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await dungYen(page);
      await chupAnh(page, { path: `${DIR}/${name}-${width}-${colorScheme}.png`, style: NO_BADGE });
    }
    await page.emulateMedia({ colorScheme: "light" });
  }
}

test("the record: a call, reading it, a record not read, a unit that is gone", async ({
  browser,
}, info) => {
  test.setTimeout(900_000);
  const w = await makeWorld(info, "khung-anh", ["ListAgent"]);
  await keepNothing(w);
  const agent = w.people.ListAgent!;
  // One with photos and an owner, one without an owner for the phone, whose «Gọi» dials, and one to take away at each width.
  const [full, bare, ...leaving] = await dueUnits(
    w,
    Array.from({ length: 2 + BESIDE.length }, () => ({ status: "Active" as const })),
  );
  const [contact] = await rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by)
     values ($1, '[Tên] Chủ căn', '{Seller}', '0900000011', '0900000011', $2) returning id::text`,
    [w.companyId, agent.userId],
  );
  await rows(
    `insert into listing_owners (id, company_id, contact_id, listing_id, contact_type, created_by)
     values (gen_random_uuid(), $1, $2, $3, 'Seller', $4)`,
    [w.companyId, contact!.id, full, agent.userId],
  );
  const { context, page } = await as(browser, info, agent);
  await addPhoto(page, full!);
  await addPhoto(page, full!);

  const called = (width: Width) => (width < 768 ? bare! : full!);
  const press = async (id: string) => {
    await rowOf(page, id).getByRole("button").first().click();
    await expect(results(page)).toBeVisible();
  };
  await shots(page, "hom-nay-goi", EVERY, async (width) => {
    await openToday(page);
    await press(called(width));
    await feesAreIn(page, width);
  });
  await shots(page, "bang-hang-goi", EVERY, async (width) => {
    await openInventory(page, `?record=${called(width)}`);
    await page.locator('[data-slot="record-call-open"]').click();
    await expect(results(page)).toBeVisible();
    await feesAreIn(page, width);
  });
  await shots(page, "hom-nay-doc", EVERY, async () => {
    await openToday(page, `?record=${full}`);
    await expect(frame(page)).toHaveAttribute("data-record-id", full!);
  });
  await shots(page, "bang-hang-doc", EVERY, async () => {
    await openInventory(page, `?record=${full}`);
    await expect(frame(page)).toHaveAttribute("data-record-id", full!);
  });

  const mend = await everyOtherReadingFails(w);
  try {
    const unread = page.locator('[data-slot="record-unread"]');
    await shots(page, "hom-nay-chua-doc", BESIDE, async () => {
      for (let turn = 0; turn < 40; turn += 1) {
        await openToday(page);
        if ((await rowOf(page, full!).count()) === 0) continue;
        await press(full!);
        if ((await unread.count()) > 0) return;
      }
      throw new Error("no page with its list and without the inventory");
    });
  } finally {
    await mend();
  }

  await shots(page, "hom-nay-khong-con", BESIDE, async (width) => {
    const id = leaving[BESIDE.indexOf(width)]!;
    await openToday(page);
    await press(id);
    await page.locator('[data-call-choice="keep"]').click();
    await page.locator('[data-call-field="note"]').fill(NOTE);
    const [now] = await rows<{ version: number }>("select version from listings where id = $1", [
      id,
    ]);
    const removed = await page.request.delete(`/api/v1/listings/${id}`, { data: now });
    expect(removed.ok(), `the scene: the unit was not removed, ${removed.status()}`).toBe(true);
    await callSave(page).click();
    await page.locator('[data-slot="call-failed"]').getByRole("button").click();
    await expect(page.locator('[data-slot="record-gone"]')).toBeVisible();
  });
  await context.close();
});

test("the message to the owner, in the same frame", async ({ page, browser, baseURL }) => {
  test.setTimeout(600_000);
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const asked = await ask.ownerOf(w, "An", 1, "SA5 12.08");
        await ask.ownerOf(w, "Bình", 2, "S2 03.11");
        w.startService();
        await w.connect();
        await ask.wroteBefore(w, asked, "Căn của chị tới đâu rồi em?");
        await ask.enterToday(first, w.D.email);
        await shots(first, "hom-nay-nhan", EVERY, async () => {
          await ask.openToday(first);
          await ask.openAsk(first, asked);
        });
      },
    },
    owner,
    baseURL!,
    page,
    browser,
  );
  await end();
  await owner.end();
  if (failed) throw failed;
});
