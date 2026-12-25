// The picture pairs of chung-minh-man.md: the contacts beside the screen their family follows, of the same made-up brokerage, as its
// team lead sees them, and the box that erases a person, naming the photos they sent. Apart from anh.pw.ts, whose frames E9U
// judges one by one. A person looks at these before they go into evidence/.
import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play } from "../../../tests/e2e-db/giao-san";
import { another } from "../../../tests/e2e-db/hop-thu-san";
import { openBox } from "../../../tests/e2e-db/the-can-anh-hop-xoa";
import { SEEN } from "../../../tests/e2e-db/the-can-anh-san";
import { sixPhotos } from "../../../tests/e2e-db/the-can-anh-xoa";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { regionReady } from "../../../tests/e2e/phone-list";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["THE_CAN_ANH"]!;
/** The badge of the dev server stands on the page; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
/** The widths of the family of the grid (design/patterns/luoi.md). */
const WIDTHS = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;

test("Liên hệ cạnh màn mẫu, vai Trưởng nhóm", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        await sixPhotos(first, w);
        const lead = await another(browser, first, w.G.email);
        const shot = async (name: string, width: number) => {
          await dungYen(lead);
          await chupAnh(lead, { path: `${DIR}/${name}-${width}.png`, style: NO_BADGE });
        };
        for (const [width, height] of WIDTHS) {
          for (const screen of ["contacts", "inventory"]) {
            await lead.setViewportSize({ width, height });
            await lead.goto(`/${screen}`);
            await regionReady(lead);
            await pageReady(lead);
            await shot(screen, width);
          }
          // The box covers the screen, so it has a picture of its own. It is opened where the «…» of a row is in reach.
          await lead.setViewportSize({ width: 1440, height: 900 });
          await openBox(lead, "[Tên] A");
          const kept = lead.getByRole("dialog").getByRole("img");
          await expect(kept).toBeVisible(SEEN);
          await kept.evaluate((img: HTMLImageElement) => img.decode());
          await lead.setViewportSize({ width, height });
          await shot("contacts-box", width);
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
