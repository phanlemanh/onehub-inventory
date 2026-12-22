// Pictures of the three layouts for the scope gate, from the prototype on a running dev server.
// Usage, from the repository root: node _acceptance/them-can-theo-vi-tri/phac/chup.mjs http://127.0.0.1:<port>
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const OUT = dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2];
if (!BASE) throw new Error("the address of the dev server is missing");
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 360, height: 800 };

const row = (page, name) => page.getByRole("option", { name }).first();
const search = (page) => page.locator("#proto-search");

/** Each picture: its name, the layout, the size, and the steps a person takes. */
const SHOTS = [
  ["a-1-tim", "a", DESKTOP, async (p) => search(p).pressSequentially("s1.05 ocean")],
  ["a-2-di-trong-danh-sach", "a", DESKTOP, async (p) => {
    await search(p).pressSequentially("empire");
    await row(p, /^Vinhomes Ocean Park 2/).click();
    await row(p, /^LK01/).click();
  }],
  ["b-1-ba-o", "b", DESKTOP, async () => {}],
  ["b-2-chon-toa", "b", DESKTOP, async (p) => {
    await p.locator("#proto-project").click();
    await row(p, /Park 1/).click();
    await p.locator("#proto-building").click();
  }],
  ["c-1-tim", "c", DESKTOP, async (p) => search(p).pressSequentially("s1.05 ocean")],
  ["c-2-ma-nhieu-du-an", "c", DESKTOP, async (p) => search(p).pressSequentially("LK01-05")],
  ["c-3-trong-danh-muc", "c", DESKTOP, async (p) => {
    await search(p).pressSequentially("LK01-05");
    await row(p, /LK01-05.*Park 1/).click();
  }],
  ["c-4-chi-vi-tri", "c", DESKTOP, async (p) => {
    await search(p).pressSequentially("empire");
    await row(p, /^Vinhomes Ocean Park 2/).click();
    await p.locator("#proto-building").click();
  }],
  ["c-5-can-moi", "c", DESKTOP, async (p) => {
    await search(p).pressSequentially("empire");
    await row(p, /^Vinhomes Ocean Park 2/).click();
    await p.locator("#proto-building").pressSequentially("LK09");
    await p.locator("#proto-unit").pressSequentially("12");
    await p.keyboard.press("Tab");
  }],
  ["c-6-co-nguoi-giu", "c", DESKTOP, async (p) => {
    await search(p).pressSequentially("S1.05-1206");
    await row(p, /S1.05-1206/).click();
  }],
  ["a-dien-thoai", "a", PHONE, async (p) => {
    await search(p).pressSequentially("empire");
    await row(p, /^Vinhomes Ocean Park 2/).click();
    await row(p, /^LK01/).click();
  }],
  ["b-dien-thoai", "b", PHONE, async (p) => {
    await p.locator("#proto-project").click();
    await row(p, /Park 1/).click();
    await p.locator("#proto-building").click();
  }],
  ["c-dien-thoai", "c", PHONE, async (p) => search(p).pressSequentially("s1.05 ocean")],
  ["c-dien-thoai-can-moi", "c", PHONE, async (p) => {
    await search(p).pressSequentially("empire");
    await row(p, /^Vinhomes Ocean Park 2/).click();
    await p.locator("#proto-building").pressSequentially("LK09");
    await p.locator("#proto-unit").pressSequentially("12");
    await p.keyboard.press("Tab");
  }],
];

const browser = await chromium.launch();
const failed = [];
for (const [name, way, viewport, steps] of SHOTS) {
  const context = await browser.newContext({ viewport, locale: "vi-VN" });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  try {
    await page.goto(`${BASE}/proto/them-can-theo-vi-tri?loi=${way}&them=1`);
    await page.locator("[data-stand-in=draft-unit]").waitFor();
    await page.waitForLoadState("networkidle");
    await steps(page);
    await page.waitForTimeout(400);
  } catch (err) {
    failed.push(`${name}: ${String(err).split("\n")[0]}`);
  }
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  await context.close();
}
await browser.close();
console.log(`${SHOTS.length - failed.length}/${SHOTS.length} pictures`);
if (failed.length) {
  console.error(failed.join("\n"));
  process.exit(1);
}
