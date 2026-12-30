// The picture pairs of chung-minh-man.md: the record of an owner beside the record of their unit, the screen its family follows, both
// with the way to the inbox. Signed in as the list agent of a made-up brokerage, so the whole App Shell stands in the picture. Apart
// from anh.pw.ts, whose frames E11U judges one by one. A person looks at these before they go into evidence/.
import { mkdirSync } from "node:fs";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play } from "../../../tests/e2e-db/giao-san";
import { panel } from "../../../tests/e2e-db/ket-ban-san";
import { enterToday, ownerOf, SOON, wroteBefore } from "../../../tests/e2e-db/nhan-chu-nha-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["NHAN_CHU_NHA_ANH"]!;
/** The badge of the dev server stands on the page; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
/** The widths of the family of the grid (design/patterns/luoi.md). */
const WIDTHS = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;

test("hồ sơ liên hệ cạnh màn mẫu, vai Đầu chủ", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const owners = [];
        for (const [i, name] of ["An", "Bình", "Vân", "Dũng"].entries())
          owners.push(await ownerOf(w, name, i + 1, `SA5 0${i + 1}.08`));
        w.startService();
        await w.connect();
        for (const one of owners.slice(0, 2)) await wroteBefore(w, one);
        await enterToday(first, w.D.email);
        for (const [screen, record] of [
          ["contacts", owners[0]!.contactId],
          ["inventory", owners[0]!.listing],
        ] as const)
          for (const [width, height] of WIDTHS) {
            await first.setViewportSize({ width, height });
            await first.goto(`/${screen}?record=${record}`);
            await pageReady(first);
            const way = panel(first).getByRole("link", { name: /^Mở Hộp thư · / });
            await expect(way).toBeVisible(SOON);
            await way.scrollIntoViewIfNeeded();
            await first.waitForLoadState("networkidle");
            await dungYen(first);
            await chupAnh(first, { path: `${DIR}/${screen}-${width}.png`, style: NO_BADGE });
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
