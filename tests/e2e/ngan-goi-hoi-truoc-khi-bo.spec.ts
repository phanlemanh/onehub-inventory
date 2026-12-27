// decision:leave-unsaved-asks
// Record ngan-goi-hoi-truoc-khi-bo (row NQ-A), E4, in a real browser on the sample company: the call being recorded asks
// «Bỏ thay đổi?» above itself before typed input is dropped, at the three places it opens (Today at 1440, where it stands
// in the record frame since row hom-nay-dung-khung-chung; Today at 360, the foot of the unit record at 360) × two ways out («Thôi», a press outside) = 6 cases; Esc twice on Today at 1440;
// a press on an empty spot of the list beside the frame, which leaves nothing (decision 0024); and one saved call, the control
// of the write counter. 9 cases in all.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings/sample";

import { dungYen } from "./dung-yen";
import { pageReady } from "./sua-trang";

/** A sample listing on offer, kept by the viewer (ghi-cuoc-goi.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const TYPED = "4,65 tỷ";

const { listings: SAMPLE } = buildSampleListings({
  companyId: SAMPLE_COMPANY.id,
  units: sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) })),
});

/** The one record frame, where a call is recorded on a computer. */
const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
/** The buttons that open a call from the list of Today, beside the frame. */
const callers = (page: Page) => page.getByRole("button", { name: /^Ghi cuộc gọi · / });
/** What a call is recorded in: the frame on a computer, the sheet on a phone. */
const panel = (page: Page) =>
  page.viewportSize()!.width >= 768
    ? frame(page)
    : page.getByRole("dialog", { name: /^Kết quả cuộc gọi/ });
/** The panel also while the question hides it from the accessibility tree. */
const panelBox = (page: Page) => page.locator('[data-slot="call-result"]');
const question = (page: Page) => page.getByRole("alertdialog", { name: "Bỏ thay đổi?" });
const price = (page: Page) => page.getByLabel("Giá mới");

/** Counts the writes of a listing; each is answered as saved, so a save can end. */
async function countWrites(page: Page): Promise<{ n: number }> {
  const writes = { n: 0 };
  await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    writes.n += 1;
    const id = new URL(route.request().url()).pathname.split("/").at(-1);
    await route.fulfill({
      json: {
        listing: {
          ...SAMPLE.find((l) => l.id === id),
          lastConfirmedAt: new Date().toISOString(),
          version: 2,
        },
      },
    });
  });
  return writes;
}

const PLACES = {
  "Hôm nay 1440": {
    project: "1440",
    open: async (page: Page) => {
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await callers(page).first().click();
    },
    // Beside the frame stands the list itself, still in use: outside is the button of the next unit.
    outside: null,
  },
  "Hôm nay 360": {
    project: "360",
    open: async (page: Page) => {
      // A tel: link would leave the page: the dial is caught.
      await page.addInitScript(() =>
        document.addEventListener(
          "click",
          (e) => {
            if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) e.preventDefault();
          },
          true,
        ),
      );
      await page.goto("/?role=ListAgent");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^(Gọi|Chưa có số chủ nhà) · / })
        .first()
        .click();
    },
    outside: [180, 24],
  },
  "hồ sơ căn 360": {
    project: "360",
    open: async (page: Page) => {
      await page.route("**/api/v1/company/fee-schedule", (route) =>
        route.fulfill({ json: { items: defaultFeeSchedule() } }),
      );
      await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
      await pageReady(page);
      await page.locator('[data-slot="record-call-open"]').click();
    },
    // The sheet stands on the right and takes three quarters of the width: the rest is outside.
    outside: [40, 300],
  },
} as const;
type Place = keyof typeof PLACES;

async function typePrice(page: Page): Promise<void> {
  await expect(panel(page)).toBeVisible();
  await panel(page)
    .getByRole("button", { name: /^Hạ giá/ })
    .click();
  await price(page).fill(TYPED);
  await dungYen(page);
}

/** The question stands above the panel: the middle of each of its buttons belongs to that button. */
async function pressable(page: Page): Promise<void> {
  await expect(question(page)).toBeVisible();
  await dungYen(page);
  for (const slot of ["record-leave-stay", "record-leave-drop"]) {
    const own = await page.locator(`[data-slot="${slot}"]`).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return at !== null && (at === el || el.contains(at));
    });
    expect(own, `${slot} is covered`).toBe(true);
  }
}

async function clean(page: Page): Promise<void> {
  const found = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include('[data-slot="record-leave"]')
    .analyze();
  expect(found.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
}

test.describe("the call result panel asks before it drops typed input (NQ-A)", () => {
  for (const place of Object.keys(PLACES) as Place[])
    for (const way of ["Thôi", "bấm ra ngoài"] as const)
      test(`${place} × ${way}`, async ({ page }, info) => {
        const { project, open, outside } = PLACES[place];
        test.skip(info.project.name !== project, project);
        const leave = () =>
          way === "Thôi"
            ? panel(page).getByRole("button", { name: "Thôi" }).click()
            : outside
              ? page.mouse.click(outside[0], outside[1])
              : callers(page).nth(1).click();
        /** The unit in the frame; the list beside it takes another one there, and «Thôi» goes back to reading this one. */
        const unit = () => frame(page).getAttribute("data-record-id");
        const next = outside === null && way === "bấm ra ngoài";
        /** Left: on a phone nothing of the call is there; beside the list the frame has what was pressed, with nothing typed. */
        const left = async (from: string | null) => {
          await expect(question(page)).toHaveCount(0);
          if (!next) await expect(panelBox(page)).toHaveCount(0);
          if (outside !== null) return;
          if (next) await expect.poll(unit, "the next unit did not open").not.toBe(from);
          else expect(await unit(), "«Thôi» left the record").toBe(from);
          await expect(page.locator(`input[value="${TYPED}"]`)).toHaveCount(0);
        };
        const writes = await countWrites(page);

        // The control: nothing typed, the panel closes at once.
        await open(page);
        await expect(panel(page)).toBeVisible();
        await dungYen(page);
        const first = outside === null ? await unit() : null;
        await leave();
        await left(first);

        await open(page);
        await typePrice(page);
        await leave();
        await pressable(page);
        await clean(page);
        await question(page).getByRole("button", { name: "Ở lại" }).click();
        await expect(question(page)).toHaveCount(0);
        await expect(price(page)).toHaveValue(TYPED);
        await expect(price(page)).toBeFocused();
        if (outside === null) expect(await unit(), "«Ở lại» changed the unit").toBe(first);

        await dungYen(page);
        await leave();
        await pressable(page);
        await question(page).getByRole("button", { name: "Bỏ thay đổi" }).click();
        await left(first);
        if (place === "hồ sơ căn 360")
          await expect(
            page.locator('[data-slot="record-panel"]'),
            "the record closed with the panel",
          ).toHaveAttribute("data-record-id", KEPT);
        expect(writes.n).toBe(0);
      });

  test("Hôm nay 1440 × bấm vào chỗ trống của danh sách không hỏi, chữ còn nguyên", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    const writes = await countWrites(page);
    await PLACES["Hôm nay 1440"].open(page);
    await typePrice(page);
    await page.getByRole("heading", { level: 1 }).first().click();
    await dungYen(page);
    await expect(question(page)).toHaveCount(0);
    await expect(price(page)).toHaveValue(TYPED);
    expect(writes.n).toBe(0);
  });

  test("Hôm nay 1440 × Esc hai lần", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    const writes = await countWrites(page);
    await PLACES["Hôm nay 1440"].open(page);
    await typePrice(page);
    await page.keyboard.press("Escape");
    await pressable(page);
    await page.keyboard.press("Escape");
    await expect(question(page)).toHaveCount(0);
    await expect(panel(page)).toBeVisible();
    await expect(price(page)).toHaveValue(TYPED);
    await expect(price(page)).toBeFocused();
    expect(writes.n).toBe(0);
  });

  test("Hôm nay 1440 × lưu «Giữ giá» đếm một lần ghi", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    const writes = await countWrites(page);
    await PLACES["Hôm nay 1440"].open(page);
    await panel(page)
      .getByRole("button", { name: /^Giữ giá/ })
      .click();
    await panel(page).getByRole("button", { name: /^Lưu/ }).click();
    await expect(panelBox(page)).toHaveCount(0);
    expect(writes.n).toBe(1);
  });
});
