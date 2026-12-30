// Row ZL-8 (gui-can-qua-zalo-cua-san): the pictures of its proof of screens. «Đã gửi» as a buyer's agent sees it, with a message in
// each state it can end in, beside Bảng hàng (the model screen of the family), at the four widths, light, the same brokerage on both
// sides. It measures nothing and writes into the record's evidence folder, so it stands here and not among the browser tests. GUI_CAN_ANH=1 tells
// the guard of the records (tests/e2e-db/canh-ho-so.ts) that this run writes there on purpose:
//   GUI_CAN_ANH=1 DB_LANE=… DB_PORT=… ZALO_RANG=anh-man.pw.ts npx playwright test -c _acceptance/gui-can-qua-zalo-cua-san/rang/playwright.config.ts
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";

import { seedSampleInventory } from "../../../tests/db/can-mau";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { regionReady } from "../../../tests/e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../../../tests/e2e/sua-trang";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { unitsWorld } from "../../../tests/e2e-db/gui-can-zalo-san";

const world = unitsWorld();
const { at } = world;

test("«Đã gửi» of a buyer's agent beside Bảng hàng, at the four widths", async ({ page }) => {
  test.setTimeout(300_000);
  const dir = join(process.cwd(), "_acceptance", "gui-can-qua-zalo-cua-san", "evidence");
  mkdirSync(dir, { recursive: true });
  const D = at.w.people.ListAgent;
  const units = [await world.unit(), await world.unit(4_100_000_000), await world.unit()];
  await seedSampleInventory(at.owner, at.w.companyId, { id: D.id, name: "[Tên] D" });
  await page.emulateMedia({ colorScheme: "light" });
  await signInWithCode(page, world.K.email);
  const answered = await world.inTouch(page, 51, world.K);
  const refused = await world.inTouch(page, 52, world.K);
  const silent = await world.inTouch(page, 53, world.K);
  await world.ended((await world.send(page, answered, units)).entry, "delivered");
  await world.wrote(answered, "[trả lời]");
  at.w.zalo.answerNext({ refuse: 221 });
  await world.ended((await world.send(page, refused, [units[1]!])).entry, "not-sent");
  await world.ended((await world.send(page, silent, units.slice(0, 2))).entry, "delivered");
  // The world of these tests is made at 1440 alone, so one page is drawn at each width in turn.
  for (const [width, height] of [
    [360, 780],
    [414, 896],
    [1024, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const screen of ["sent", "inventory"]) {
      await page.goto(`/${screen}`);
      await page.waitForLoadState("networkidle");
      await regionReady(page);
      await pageReady(page);
      await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
      await page.mouse.move(0, 0);
      await dungYen(page);
      const file = join(dir, `${screen}-${width}.png`);
      await chupAnh(page, { path: file });
      expect(existsSync(file), file).toBe(true);
      // A PNG's width is the big-endian number at bytes 16–19 (its IHDR chunk).
      expect(readFileSync(file).readUInt32BE(16), `${file}: as wide as asked`).toBe(width);
    }
  }
});
