// Row ZL-8a (ket-ban-va-nhan-tin-khach): the pictures of its proof of screens. Contacts as a buyer's agent sees it, with the column
// «Zalo» in its states, beside Bảng hàng (the model screen of the family), at the four widths, light, the same brokerage on both
// sides. Behind KHACH_ANH=1: it writes into the record's evidence folder.
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test } from "@playwright/test";

import { seedSampleInventory } from "../db/can-mau";
import { dungYen } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { buyersWorld, known } from "./khach-san";

const world = buyersWorld();
const { at } = world;

test("Contacts of a buyer's agent beside Bảng hàng, at the four widths", async ({ page }) => {
  test.skip(process.env["KHACH_ANH"] !== "1", "KHACH_ANH=1");
  test.setTimeout(300_000);
  const dir = join(process.cwd(), "_acceptance", "ket-ban-va-nhan-tin-khach", "evidence");
  mkdirSync(dir, { recursive: true });
  const D = at.w.people.ListAgent;
  await seedSampleInventory(at.owner, at.w.companyId, { id: D.id, name: "[Tên] D" });
  const friend = await world.buyer(41, world.K, undefined, "friend");
  const stranger = await world.buyer(42, world.K);
  await world.buyer(43, world.K);
  await page.emulateMedia({ colorScheme: "light" });
  await signInWithCode(page, world.K.email);
  for (const who of [friend, stranger]) await known(page, who);
  // The world of these tests is made at 1440 alone, so one page is drawn at each width in turn.
  for (const [width, height] of [
    [360, 780],
    [414, 896],
    [1024, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const screen of ["contacts", "inventory"]) {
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
