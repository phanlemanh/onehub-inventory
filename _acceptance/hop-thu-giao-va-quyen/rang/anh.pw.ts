// The frames E11U judges: the real inbox of a made-up brokerage with the real service and the stand-in for Zalo, signed in as team
// lead, company admin and list agent, brought to each state the way a person would come to it. Every state is saved at 360 and 1440,
// light and dark. What the states say, at four sizes, is measured by tests/e2e/hop-thu.spec.ts.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import {
  give,
  hidden,
  letGo,
  openTalk,
  pagesOf,
  play,
  rowOfTalk,
  UNKNOWN,
  writes,
} from "../../../tests/e2e-db/giao-san";
import { entryOf, openInbox, PHONE } from "../../../tests/e2e-db/hop-thu-san";
import { button } from "../../../tests/e2e-db/zalo-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh } from "../../../tests/e2e/sua-trang";

const DIR = process.env["HOP_THU_ANH"]!;
const SEEN = { timeout: 40_000 };
const BOTH = /cũng đang mở cuộc trò chuyện này/;

/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
async function shot(page: Page, name: string): Promise<void> {
  for (const [width, height] of [
    [360, 800],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await dungYen(page);
      const dark = colorScheme === "dark" ? "-dark" : "";
      await chupAnh(page, { path: `${DIR}/${name}-${width}${dark}.png`, style: NO_BADGE });
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("ảnh mọi trạng thái", async ({ page, browser, baseURL }) => {
  test.setTimeout(480_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const { D, F, G, Q } = w;
        const kept = await w.known("An", 1, "SA5 12.08");
        const given = await w.known("Bình", 2, "S1 07.02");
        const left = await w.known("Vân", 3, "S3 05.05");
        const x = hidden(w, "zalo-x", PHONE(9));
        w.startService();
        await w.connect();
        await writes(w, kept.user, "Căn 12.08 còn bán không em?");
        const toF = await writes(w, given.user, "Tuần sau chị về, em qua lấy chìa khoá nhé");
        const nobody = await writes(w, left.user, "Giá cũ hay giá mới vậy em?");
        const stranger = await writes(w, x.user, "Alo sàn ơi, anh có căn muốn gửi bán");
        await letGo(w, left.listing);
        const { G: lead, Q: admin, F: agent } = await pagesOf(browser, first, { G, Q, F, D });

        await openInbox(lead);
        await expect(rowOfTalk(lead, stranger)).toContainText(UNKNOWN);
        await expect(rowOfTalk(lead, nobody)).toBeVisible();
        await shot(lead, "unassigned");
        // On a phone the places are behind the menu button.
        await lead.setViewportSize({ width: 360, height: 800 });
        await lead.getByRole("button", { name: "Mở hoặc đóng thanh bên" }).first().click();
        await expect(lead.getByRole("link", { name: "Của tôi", exact: true })).toBeVisible();
        for (const colorScheme of ["dark", "light"] as const) {
          await lead.emulateMedia({ colorScheme });
          await dungYen(lead);
          const dark = colorScheme === "dark" ? "-dark" : "";
          await chupAnh(lead, { path: `${DIR}/places-360${dark}.png`, style: NO_BADGE });
        }
        await lead.keyboard.press("Escape");

        await openTalk(lead, stranger);
        await expect(entryOf(lead, "Alo sàn ơi")).toBeVisible();
        await shot(lead, "unknown-sender");
        await button(lead, "Lưu thành liên hệ").click();
        await expect(lead.getByRole("dialog")).toBeVisible();
        await shot(lead, "save-contact");
        await lead.keyboard.press("Escape");

        await give(lead, w, toF, F.id);
        await openInbox(agent);
        await expect(rowOfTalk(agent, toF)).toContainText("giao cho bạn", SEEN);
        await shot(agent, "assigned-to-me");

        await admin.goto("/inbox?place=all");
        await expect(rowOfTalk(admin, toF)).toBeVisible(SEEN);
        await shot(admin, "all");
        await openTalk(admin, toF);
        await openTalk(agent, toF);
        await expect(admin.getByText(BOTH).first()).toBeVisible(SEEN);
        await shot(admin, "both-open");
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
