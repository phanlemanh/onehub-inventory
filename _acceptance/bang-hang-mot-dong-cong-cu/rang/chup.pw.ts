// Frames for the evidence gate of row BH-4, taken from the graded tree (G-1912-53), light and dark:
//   - the one-line toolbar at 1440 and 360;
//   - at 1024 with the record beside the grid, the status button two ways, same screen, same record, same filter:
//     A keeps its words (the product as built), B shows an icon only like «Góc nhìn» and «Hiển thị» beside it — an icon
//     of the same set and size, its name on hover, no chevron (the two neighbours have none). B is drawn on the page;
//     the product has no such mode. Each 1024 frame also has a close crop of the toolbar line.
// Sample company, no database. Frames go to evidence/sau/gate-*.png.
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { rowsShown, regionHydrated } from "../../../tests/e2e/phone-list";
import { chupAnh, suaTrang } from "../../../tests/e2e/sua-trang";

const DIR = "_acceptance/bang-hang-mot-dong-cong-cu/evidence/sau";
const RECORD_ID = "4d415500-0001-4000-8000-000000000001";

async function open(page: Page, path: string, width: number, scheme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: scheme });
  await page.setViewportSize({ width, height: width < 768 ? 800 : width === 1024 ? 768 : 900 });
  await page.goto(path);
  await rowsShown(page);
  await regionHydrated(page);
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
}

const shot = (page: Page, name: string) => chupAnh(page, { path: join(DIR, `gate-${name}.png`) });

async function toolbar(page: Page, name: string) {
  const line = page.locator('[data-slot="region-toolbar"]').filter({ visible: true }).first();
  await chupAnh(line, { path: join(DIR, `gate-${name}-dong.png`) });
}

/** Lối B: the status button as an icon only, drawn like the views button beside it. */
async function iconOnly(page: Page) {
  await suaTrang(page, () => {
    const button = document.querySelector<HTMLElement>('[data-slot="status-menu"]')!;
    const like = document.querySelector<SVGElement>('[data-slot="views-button"] svg')!;
    const icon = like.cloneNode(false) as SVGElement;
    icon.setAttribute("class", like.getAttribute("class")!.replace("lucide-layers", "lucide-circle-dot"));
    icon.innerHTML = '<circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="1"></circle>';
    button.title = `${button.getAttribute("aria-label")}`;
    button.replaceChildren(icon);
    button.style.width = "auto";
    button.parentElement!.style.width = "auto";
    button.parentElement!.style.flex = "none";
  });
}

for (const scheme of ["light", "dark"] as const) {
  const s = scheme === "light" ? "sang" : "toi";
  test(`gate frames, ${scheme}`, async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, "/inventory", 1440, scheme);
    await shot(page, `1440-${s}`);
    await open(page, `/inventory?status=Active&record=${RECORD_ID}`, 1024, scheme);
    await expect(page.locator("[data-record-beside]")).toHaveCount(1);
    await shot(page, `1024-A-${s}`);
    await toolbar(page, `1024-A-${s}`);
    await iconOnly(page);
    await expect(page.locator('[data-slot="status-menu"] svg.lucide-circle-dot')).toHaveCount(1);
    await shot(page, `1024-B-${s}`);
    await toolbar(page, `1024-B-${s}`);
    await open(page, "/inventory", 360, scheme);
    await shot(page, `360-${s}`);
  });
}
