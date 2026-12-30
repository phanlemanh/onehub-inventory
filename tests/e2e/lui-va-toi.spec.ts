// The browser's Back and Forward with a record open beside a list (row hom-nay-dung-khung-chung, AC-1, AC-4). Come to
// straight, and from the other screen by the rail: then the router stood on the page before the record frame did.
import { expect, test, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { sampleKeeperOf } from "../../src/modules/listings/sample";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

const NOTE = "[Tên] hẹn chiều mai";

const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
const note = (page: Page) => page.locator('[data-call-field="note"]');
const question = (page: Page) => page.locator('[data-slot="record-leave"]');
const recordIn = (page: Page) => new URL(page.url()).searchParams.get("record");
const pathOf = (page: Page) => new URL(page.url()).pathname;

interface Screen {
  at: string;
  other: string;
  ready: (page: Page) => Promise<unknown>;
  open: (page: Page) => Promise<unknown>;
}

const inventoryReady = async (page: Page) => {
  await regionReady(page);
  await pageReady(page);
};
const callers = (page: Page) => page.getByRole("button", { name: /^Ghi cuộc gọi · / });
const todayReady = async (page: Page) => {
  await expect(callers(page).first()).toBeVisible();
  await pageReady(page);
};

const SCREENS: Record<string, Screen> = {
  "Hôm nay": {
    at: "/",
    other: "/inventory",
    ready: todayReady,
    open: (page) => callers(page).first().click(),
  },
  "Bảng hàng": {
    at: "/inventory",
    other: "/",
    ready: inventoryReady,
    open: async (page) => {
      const ids = await page
        .locator("[data-record-open]:visible")
        .evaluateAll((all) => all.map((el) => el.getAttribute("data-record-open")!));
      const mine = ids.find((id) => sampleKeeperOf(id)?.kind === "viewer");
      expect(mine, "no unit of the viewer on the first page").toBeTruthy();
      await page.locator(`[data-record-open="${mine}"]:visible`).first().click();
      await page.locator('[data-slot="record-call-open"]').click();
    },
  },
};

/** A move by the app's own router, as a link makes it. */
const push = (page: Page, to: string) =>
  page.evaluate(
    (at) =>
      (window as unknown as { next: { router: { push: (to: string) => void } } }).next.router.push(
        at,
      ),
    to,
  );

type Arrival = "mở thẳng" | "từ thanh trái";

/** Opens a call on the screen; the unit its address names. */
async function arrive(page: Page, screen: Screen, how: Arrival): Promise<string> {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  if (how === "mở thẳng") await page.goto(`${screen.at}?role=ListAgent`);
  else {
    await page.goto(`${screen.other}?role=ListAgent`);
    await (screen.other === "/" ? todayReady(page) : inventoryReady(page));
    // The rail's link drops the sample's role, and only an agent records a call: the same move by the app's router keeps it.
    if (screen.at === "/") await page.locator('a[href="/"]:visible').first().click();
    else await push(page, `${screen.at}?role=ListAgent`);
    await expect.poll(() => pathOf(page)).toBe(screen.at);
  }
  await screen.ready(page);
  await screen.open(page);
  await expect(note(page)).toBeVisible();
  await dungYen(page);
  const id = recordIn(page);
  expect(id, "the address does not name the open unit").toBeTruthy();
  return id!;
}

test.describe("Back and Forward beside a list", () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");

  for (const [name, screen] of Object.entries(SCREENS))
    for (const how of ["mở thẳng", "từ thanh trái"] as const) {
      test(`${name}, ${how}: chưa gõ, Lùi đóng hồ sơ và ở lại trang`, async ({ page }) => {
        await arrive(page, screen, how);
        await page.goBack();
        await expect(note(page), "Back did not close the call").toHaveCount(0);
        await expect(question(page)).toHaveCount(0);
        expect(pathOf(page)).toBe(screen.at);
        await expect.poll(() => recordIn(page), { message: "the address" }).toBeNull();
        await expect(frame(page)).toHaveCount(0);
      });

      test(`${name}, ${how}: đang gõ, Lùi thì hỏi, Lùi lần nữa thì đi`, async ({ page }) => {
        const id = await arrive(page, screen, how);
        await note(page).fill(NOTE);
        await page.goBack();
        await expect(question(page), "no question came").toBeVisible();
        await expect(note(page)).toHaveValue(NOTE);
        await expect.poll(() => recordIn(page), { message: "the address" }).toBe(id);
        expect(pathOf(page)).toBe(screen.at);
        await dungYen(page);
        await page.goBack();
        await expect(question(page), "the question is still up").toHaveCount(0);
        await expect(note(page), "the second Back did not go").toHaveCount(0);
        await expect.poll(() => recordIn(page), { message: "the address" }).toBeNull();
        expect(pathOf(page), "it went further than one step").toBe(screen.at);
      });
    }

  for (const [name, screen] of Object.entries(SCREENS))
    test(`${name} và màn kia, không mở hồ sơ: Lùi rồi Tới như mọi trang`, async ({ page }) => {
      const other = Object.values(SCREENS).find((s) => s !== screen)!;
      const steps = () => page.evaluate(() => history.length);
      await page.goto(`${other.at}?role=ListAgent`);
      await other.ready(page);
      await push(page, `${screen.at}?role=ListAgent`);
      await expect.poll(() => pathOf(page)).toBe(screen.at);
      await screen.ready(page);
      const before = await steps();
      for (let turn = 0; turn < 2; turn += 1) {
        await page.goBack();
        await expect.poll(() => pathOf(page), { message: "Back" }).toBe(other.at);
        await other.ready(page);
        await expect(question(page)).toHaveCount(0);
        await expect(frame(page)).toHaveCount(0);
        await page.goForward();
        await expect.poll(() => pathOf(page), { message: "Forward" }).toBe(screen.at);
        await screen.ready(page);
        await expect(question(page)).toHaveCount(0);
        await expect(frame(page)).toHaveCount(0);
      }
      expect(await steps(), "a step was added").toBe(before);
    });

  for (const how of ["mở thẳng", "từ thanh trái"] as const)
    test(`Hôm nay, ${how}: đóng rồi Tới thì hồ sơ mở lại`, async ({ page }) => {
      const id = await arrive(page, SCREENS["Hôm nay"]!, how);
      await frame(page).getByRole("button", { name: "Đóng", exact: true }).click();
      await expect(frame(page)).toHaveCount(0);
      await expect.poll(() => recordIn(page)).toBeNull();
      await dungYen(page);
      await page.goForward();
      await expect.poll(() => recordIn(page), { message: "the entry lost the unit" }).toBe(id);
      await expect(frame(page)).toHaveAttribute("data-record-id", id);
    });
});
