// decision:red-control-words
// Record ngan-goi-hoi-truoc-khi-bo, E9 (G-1912-106), in a real browser: the words of a red control reach 4.5:1 on the
// ground they stand on. Two controls — the red button of «Bỏ thay đổi?» and the red item of a row's «…» menu — × light
// and dark × at rest, under the pointer and pressed = 12 readings, in 4 cases. Each case reads its control again in a
// red known to be too faint there, and that reading must fall under 4.5: the ruler can go red.
// SHOTS_DIR=<folder> also saves the two controls before and after the change, for the gate's card.
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { SAMPLE_NAME_PREFIX, SAMPLE_NAME_SUFFIX } from "../../src/modules/contacts/sample";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** Buyer 02 of the sample: the viewer's own, so its «…» offers the remove. */
const REMOVABLE = `${SAMPLE_NAME_PREFIX} ${label("Buyer")} 02${SAMPLE_NAME_SUFFIX}`;

/** The words' colour against every ground painted behind them, composited by the browser's own canvas. */
async function ratio(el: Locator): Promise<number> {
  return el.evaluate((node) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const grounds: string[] = [];
    for (let at: Element | null = node; at; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (Number(style.opacity) < 1) throw new Error("a see-through ancestor: not measured");
      grounds.unshift(style.backgroundColor);
    }
    const paint = (colours: string[]): number => {
      ctx.clearRect(0, 0, 1, 1);
      for (const colour of colours) {
        ctx.fillStyle = colour;
        ctx.fillRect(0, 0, 1, 1);
      }
      const px = ctx.getImageData(0, 0, 1, 1).data;
      if (px[3] !== 255) throw new Error("no solid ground behind the words");
      const [r, g, b] = [px[0]!, px[1]!, px[2]!].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const under = paint(grounds);
    const words = paint([...grounds, getComputedStyle(node).color]);
    return (Math.max(under, words) + 0.05) / (Math.min(under, words) + 0.05);
  });
}

const CONTROLS = {
  "nút «Bỏ thay đổi»": {
    open: async (page: Page): Promise<Locator> => {
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^Ghi cuộc gọi · / })
        .first()
        .click();
      const panel = page.getByRole("dialog", { name: /^Kết quả cuộc gọi/ });
      await panel.getByRole("button", { name: /^Hạ giá/ }).click();
      await page.getByLabel("Giá mới").fill("4,65 tỷ");
      await panel.getByRole("button", { name: "Thôi" }).click();
      return page
        .getByRole("alertdialog", { name: "Bỏ thay đổi?" })
        .getByRole("button", { name: "Bỏ thay đổi" });
    },
    around: '[data-slot="record-leave"]',
    file: "hop-hoi",
  },
  "mục đỏ trong «…»": {
    open: async (page: Page): Promise<Locator> => {
      await page.goto("/contacts?role=TeamLead");
      await regionReady(page);
      await pageReady(page);
      await page.getByLabel(`Lọc cột ${label("ContactFullName")}`).fill(REMOVABLE);
      await page
        .getByRole("button", { name: `Việc với ${REMOVABLE}` })
        .first()
        .click();
      return page.getByRole("menuitem", { name: label("RemoveContact") });
    },
    around: '[data-slot="dropdown-menu-content"]',
    file: "trinh-don",
  },
} as const;

/** A red too faint for the mode: the library's own in light, the words colour of the light mode in dark. */
const FAINT = { light: "var(--destructive)", dark: "#a61e1a" } as const;

test.describe("red: the words of red controls in a real browser", () => {
  for (const [name, { open, around, file }] of Object.entries(CONTROLS))
    for (const colorScheme of ["light", "dark"] as const)
      test(`${name} × ${colorScheme}`, async ({ page }, info) => {
        test.skip(info.project.name !== "1440", "1440");
        await page.emulateMedia({ colorScheme });
        const control = await open(page);
        await expect(control).toBeVisible();
        await page.mouse.move(1, 1);
        await dungYen(page);
        const shots = process.env["SHOTS_DIR"];
        const shot = async (when: string) => {
          if (!shots) return;
          const path = join(shots, `nut-do-${file}-${colorScheme}-${when}.png`);
          await chupAnh(page.locator(around), { path });
        };
        await shot("sau");

        const read: Record<string, number> = { "at rest": await ratio(control) };
        await control.hover();
        await dungYen(page);
        read["under the pointer"] = await ratio(control);
        await page.mouse.down();
        await dungYen(page);
        read["pressed"] = await ratio(control);
        info.annotations.push({ type: "contrast", description: JSON.stringify(read) });
        for (const [state, value] of Object.entries(read))
          expect(value, `${name} ${colorScheme} ${state}`).toBeGreaterThanOrEqual(4.5);

        await themKieu(page, {
          content: `.group\\/button.text-destructive, .group\\/dropdown-menu-item[data-variant="destructive"] { color: ${FAINT[colorScheme]} !important; }`,
        });
        await dungYen(page);
        expect(await ratio(control), "the ruler passes a red too faint").toBeLessThan(4.5);
        if (colorScheme === "light") {
          // Let go outside the control, so nothing is dropped or removed, and take the colour of before.
          await page.mouse.move(1, 1);
          await dungYen(page);
          await shot("truoc");
        }
      });
});
