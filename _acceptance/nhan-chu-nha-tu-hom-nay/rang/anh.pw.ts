// The frames E11U judges: Today, the inbox and the two records of a made-up brokerage with the real service and the stand-in for Zalo,
// signed in as the list agent, brought to each state the way a person would come to it. Every state is saved at 360 and 1440, light and
// dark. What the states say, at four sizes, is measured by tests/e2e/nhan-chu-nha.spec.ts.
import { mkdirSync } from "node:fs";

import { expect, test, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { play } from "../../../tests/e2e-db/giao-san";
import { openInbox } from "../../../tests/e2e-db/hop-thu-san";
import { panel } from "../../../tests/e2e-db/ket-ban-san";
import {
  arrived,
  askBox,
  askedOn,
  askFor,
  drawer,
  enterToday,
  LOOK,
  openAsk,
  openToday,
  ownerOf,
  SOON,
  wroteBefore,
} from "../../../tests/e2e-db/nhan-chu-nha-san";
import { button, until } from "../../../tests/e2e-db/zalo-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["NHAN_CHU_NHA_ANH"]!;
/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";

/** One state, reached anew at each width: what a page shows beside the list depends on the width it was opened at. */
async function shot(page: Page, name: string, reach: () => Promise<unknown>): Promise<void> {
  for (const [width, height] of [
    [360, 800],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await reach();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await dungYen(page);
      const dark = colorScheme === "dark" ? "-dark" : "";
      await chupAnh(page, { path: `${DIR}/${name}-${width}${dark}.png`, style: NO_BADGE });
    }
    await page.emulateMedia({ colorScheme: "light" });
  }
}

/** Seen whole: `toBeInViewport` also passes for words that lie under the bar at the foot. */
const bare = (words: Locator): Promise<boolean> =>
  words.evaluate((el) => {
    const { left, top, bottom } = el.getBoundingClientRect();
    return [top + 1, bottom - 1].every((y) => el.contains(document.elementFromPoint(left + 2, y)));
  });

test("ảnh mọi trạng thái", async ({ page, browser, baseURL }) => {
  test.setTimeout(900_000);
  mkdirSync(DIR, { recursive: true });
  const owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  const { end, failed } = await play(
    {
      ms: 0,
      run: async (first, w) => {
        const [a, b, c, d] = [
          await ownerOf(w, "An", 1, "SA5 12.08"),
          await ownerOf(w, "Bình", 2, "S2 03.11"),
          await ownerOf(w, "Vân", 3, "S3 07.02", { status: "Hold" }),
          await ownerOf(w, "Dũng", 4, "S4 09.09"),
        ];
        w.startService();
        await w.connect();
        for (const one of [a, b, c]) await wroteBefore(w, one, "Căn của chị tới đâu rồi em?");
        await enterToday(first, w.D.email);
        const today = () => openToday(first);
        const inDrawer = async (of: typeof a) => {
          await today();
          await openAsk(first, of);
        };
        await shot(first, "list", today);
        await shot(first, "compose", () => inDrawer(a));

        await inDrawer(d);
        await drawer(first).getByRole("button", { name: LOOK, exact: true }).click();
        await expect(button(first, "Kết bạn")).toBeVisible(SOON);
        await shot(first, "not-friend", () => inDrawer(d));

        await today();
        await askFor(first, a, "Căn S A5 12.08 mình còn bán giá cũ không ạ?");
        await arrived(w, first, a);
        await shot(first, "waiting", today);
        await askFor(first, c, "Căn mình giờ muốn bán lại chưa ạ?");
        await arrived(w, first, c);
        w.zalo.message({ from: c.user, text: "Tháng sau chị bán lại, vẫn giá cũ em nhé." });
        await expect(askedOn(first, c)).toContainText("đã trả lời", SOON);
        w.zalo.answerNext({ refuse: 221 });
        await askFor(first, b, "Căn mình còn bán không ạ?");
        await expect(askedOn(first, b)).toHaveText("Chưa đi", SOON);
        await shot(first, "answered", async () => {
          await today();
          // On a phone the owner who answered stands below the fold, and the bar at the foot covers what is only just in view.
          await askedOn(first, c).evaluate((el) => el.scrollIntoView({ block: "center" }));
          for (const one of [b, c]) await expect.poll(() => bare(askedOn(first, one)), "covered, or off the screen").toBe(true);
        });
        await shot(first, "answered-drawer", () => inDrawer(c));
        await shot(first, "not-sent-drawer", () => inDrawer(b));

        await shot(first, "inbox", () => openInbox(first));
        await shot(first, "inbox-filter", async () => {
          await openInbox(first);
          await first.locator('[data-slot="task-filter"]').filter({ visible: true }).click();
          await expect(first.getByRole("menuitemradio").first()).toBeVisible();
        });
        await shot(first, "inbox-task", () => openInbox(first, a));
        for (const [name, address] of [
          ["unit", `/inventory?record=${a.listing}`],
          ["contact", `/contacts?record=${a.contactId}`],
        ] as const)
          await shot(first, `record-${name}`, async () => {
            await first.goto(address);
            await pageReady(first);
            const way = panel(first).getByRole("link", { name: /^Mở Hộp thư · / });
            await expect(way).toBeVisible(SOON);
            await way.scrollIntoViewIfNeeded();
          });

        w.zalo.drop();
        await until(async () => (await w.row())?.state === "dropped", "the line never fell", 30_000);
        await shot(first, "lost", async () => {
          await inDrawer(a);
          await expect(askBox(first)).toBeVisible();
        });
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
