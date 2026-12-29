// The frames E9U judges, with a list agent of a made-up brokerage signed in for real, each state at 360 and 1440 and those of DARK in
// the dark as well. The card, the photos and the large photo are the real way: the real service, the stand-in for the chat app
// and its photos. Every other state of the table is the same signed-in screen on made-up answers of its doors, those of
// tests/e2e/the-can-anh-trang-thai.ts, those of the erase box as the team lead: a photo of 21 MB or a unit that changes in between looks the same whoever made it.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play } from "../../../tests/e2e-db/giao-san";
import { another } from "../../../tests/e2e-db/hop-thu-san";
import { regionReady } from "../../../tests/e2e/phone-list";
import {
  attach,
  largeOne,
  ONE,
  photo,
  photosIn,
  placesOf,
  SEEN,
  sendsPhotos,
  told,
} from "../../../tests/e2e-db/the-can-anh-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";
import {
  ERASE_STATES,
  openDoors,
  openErase,
  STATES,
  TALK,
} from "../../../tests/e2e/the-can-anh-trang-thai";

const DIR = process.env["THE_CAN_ANH"]!;
const REAL = ["card-ready", "photos", "photo-large"];
const DARK = [...REAL, "contacts-erase-photos"];
const SIZES = [
  [360, 800],
  [1440, 900],
] as const;

/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
async function shot(page: Page, name: string, width: number): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    if (colorScheme === "dark" && !DARK.includes(name)) continue;
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const dark = colorScheme === "dark" ? "-dark" : "";
    await chupAnh(page, { path: `${DIR}/${name}-${width}${dark}.png`, style: NO_BADGE });
  }
  await page.emulateMedia({ colorScheme: "light" });
}
async function bothSizes(page: Page, name: string): Promise<void> {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await shot(page, name, width);
  }
}

test("ảnh mọi trạng thái", async ({ page, browser, baseURL }) => {
  test.setTimeout(600_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const { a } = await told(first, w);
        sendsPhotos(w, a.user, [{}, { caption: "Phòng khách nhà chị" }, {}]);
        await photosIn(w, a, 3);
        await expect(placesOf(first).locator("img")).toHaveCount(3, SEEN);
        await bothSizes(first, "photos");
        await photo(first, 1, 3).click();
        await expect(largeOne(first).locator("img")).toBeVisible(SEEN);
        await bothSizes(first, "photo-large");
        await first.keyboard.press("Escape");
        await attach(first, ONE);
        await bothSizes(first, "card-ready");

        // A press on what is not there is red in half a minute, not when the time of the whole run is over.
        first.setDefaultTimeout(30_000);
        for (const [name, state] of Object.entries(STATES)) {
          if (REAL.includes(name)) continue;
          for (const [width, height] of SIZES) {
            await first.setViewportSize({ width, height });
            // The page before may still be adding its photos: on the new doors it would mark one of this state's as in.
            await first.goto("about:blank");
            await first.unrouteAll({ behavior: "ignoreErrors" });
            await openDoors(first, state);
            await first.goto(TALK);
            await pageReady(first);
            await state.then?.(first);
            for (const want of state.says)
              await expect
                .poll(() => first.evaluate(() => document.body.innerText), {
                  timeout: 15_000,
                  message: `${name}: ${String(want)}`,
                })
                [typeof want === "string" ? "toContain" : "toMatch"](want as string & RegExp);
            await shot(first, name, width);
          }
        }

        const lead = await another(browser, first, w.G.email);
        for (const [name, state] of Object.entries(ERASE_STATES))
          for (const [width, height] of SIZES) {
            await lead.setViewportSize({ width, height });
            await lead.unrouteAll({ behavior: "ignoreErrors" });
            await lead.goto("/contacts");
            await regionReady(lead);
            await pageReady(lead);
            await openErase(lead, state);
            for (const want of state.says)
              await expect(lead.getByRole("dialog"), name).toContainText(want);
            await shot(lead, name, width);
          }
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
