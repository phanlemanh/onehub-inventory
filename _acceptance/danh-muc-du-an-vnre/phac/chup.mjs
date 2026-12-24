// Pictures of the two layouts for the scope gate, from the standalone prototype beside this file.
// Usage, from the repository root: node _acceptance/danh-muc-du-an-vnre/phac/chup.mjs
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const OUT = dirname(fileURLToPath(import.meta.url));
const PAGE = pathToFileURL(join(OUT, "mau.html")).href;
const DESKTOP = { width: 1100, height: 560 };
const PHONE = { width: 360, height: 640 };
const press = (page, name) => page.getByRole("button", { name }).first().click();
const link = async (page) => {
  await press(page, "Nối danh mục");
  await page.locator("[data-pick='1']").click();
  await press(page, "Lưu");
};

const SHOTS = [
  ["a-1-danh-sach", "a", DESKTOP, async () => {}],
  ["a-2-hop-noi", "a", DESKTOP, (p) => press(p, "Nối danh mục")],
  ["a-3-da-noi", "a", DESKTOP, link],
  ["a-4-go-noi", "a", DESKTOP, (p) => press(p, "Gỡ nối")],
  ["a-dien-thoai", "a", PHONE, link],
  ["a-dien-thoai-hop", "a", PHONE, (p) => press(p, "Nối danh mục")],
  ["b-1-danh-sach", "b", DESKTOP, async () => {}],
  ["b-2-da-noi", "b", DESKTOP, async (p) => { await press(p, "Nối cả dự án"); await p.locator("[data-pick='1']").click(); await press(p, "Lưu"); }],
];

const browser = await chromium.launch();
for (const [name, layout, viewport, steps] of SHOTS) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.goto(`${PAGE}?loi=${layout}`);
  await steps(page);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  if (wide) throw new Error(`${name} scrolls sideways`);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  await page.close();
}
await browser.close();
