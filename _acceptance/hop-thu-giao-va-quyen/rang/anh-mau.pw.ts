// The picture pairs of chung-minh-man.md: the contacts beside the screen their family follows, of the same made-up brokerage, as its
// team lead sees them. Apart from anh.pw.ts, whose frames E11U judges one by one. A person looks at these before they go into evidence/.
import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { pagesOf, play } from "../../../tests/e2e-db/giao-san";
import { PHONE } from "../../../tests/e2e-db/hop-thu-san";
import { button } from "../../../tests/e2e-db/zalo-san";
import { dungYen, pressAnswer } from "../../../tests/e2e/dung-yen";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["HOP_THU_ANH"]!;
const SEEN = { timeout: 40_000 };
/** The badge of the dev server stands on the page; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";

/** The widths of the family of the grid (design/patterns/luoi.md). */
const WIDTHS = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;
const LOOK = "Tìm trên Zalo";

test("Liên hệ cạnh màn mẫu, vai Trưởng nhóm", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const people = [];
        for (const [i, name] of ["An", "Bình", "Chi", "Dung"].entries()) {
          const phone = PHONE(i + 1);
          w.zalo.addPerson({
            user: `zalo-${i}`,
            phone,
            name: `[Tên] Zalo ${name}`,
            relation: "none",
          });
          const id = await w.contact(name, [phone]);
          await w.unit(w.D, `SA5 0${i + 1}.08`, [id]);
          people.push(id);
        }
        w.startService();
        await w.connect();
        const { G: lead } = await pagesOf(browser, first, { G: w.G });
        // One not looked up, two found, one of them invited: three words of the column.
        for (const [i, id] of people.slice(0, 2).entries()) {
          await lead.goto(`/contacts?record=${id}`);
          await button(lead, LOOK).click();
          const invite = lead.getByRole("button", { name: "Kết bạn", exact: true });
          await expect(invite).toBeVisible(SEEN);
          if (i > 0) continue;
          await invite.click();
          // It may come up under the press on «Kết bạn»: any sooner is still that press.
          await pressAnswer(lead.getByRole("button", { name: "Gửi lời mời", exact: true }));
          await expect(lead.getByText(/^Đã mời kết bạn/).first()).toBeVisible(SEEN);
        }
        for (const screen of ["contacts", "inventory"])
          for (const [width, height] of WIDTHS) {
            await lead.setViewportSize({ width, height });
            await lead.goto(`/${screen}`);
            await pageReady(lead);
            await dungYen(lead);
            await chupAnh(lead, { path: `${DIR}/${screen}-${width}.png`, style: NO_BADGE });
          }
        await lead.setViewportSize({ width: 1440, height: 900 });
        await lead.goto(`/contacts?record=${people[0]}`);
        await expect(lead.locator('[data-slot="zalo-result"]:visible').first()).toBeVisible(SEEN);
        await dungYen(lead);
        await chupAnh(lead, { path: `${DIR}/contacts-record-1440.png`, style: NO_BADGE });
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
