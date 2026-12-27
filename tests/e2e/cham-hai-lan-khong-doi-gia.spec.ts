// Record cham-hai-lan-khong-doi-gia, AC-1 – AC-5 and AC-7, in a real browser on the sample company: the press that brings a
// question up never answers it. Three places ask: the box that closes a sale, the call result panel, the price sheet of a phone.
// Case titles start with the group («sold · », «call · », «sheet · »), the filter of rang/chay.sh; the message of each check is
// the one the breaks of rang/pha-thu.mjs must turn red.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { dungYen, readFirst } from "./dung-yen";
import { regionHydrated } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** Unit 1101 of the sample company, on offer: the first step of its list is another status than the one it has. */
const UNIT = "1101";
const UNIT_ID = "4d415500-0001-4000-8000-000000000002";
/** A sample listing on offer, kept by the viewer (nut-luu-dung-cho.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
/** Far from every sample price. The second one makes the call panel's question two lines long at 360. */
const FAR = ["1 tỷ", "99 tỷ"] as const;
/** The last one is past the 600 ms of `useOwnPress`: from there only the place of the buttons keeps the price. */
const TAP_GAPS = [100, 200, 400, 700] as const;
const KEY_GAPS = [80, 200, 700] as const;
/** A double tap, and one past the 600 ms of `useOwnPress`. */
const FINGER_GAPS = [100, 700] as const;
/** As low as a phone is with its keyboard up. */
const KEYBOARD_UP = 500;
/** Time for a save to leave, or for a box to close. */
const SETTLE = 700;

const width = () => test.info().project.name;
const isPhone = () => ["360", "414"].includes(width());

/** Every change the sample save door received (outside production the page logs them, row 4). */
const saves = (page: Page) =>
  page.evaluate(
    () =>
      ((window as unknown as { __sampleSaves?: { change: unknown }[] }).__sampleSaves ?? []).length,
  );

/** Enter held down: the press, the pause of the system, then a repeat every 33 ms for a second. */
async function holdEnter(page: Page): Promise<void> {
  await page.keyboard.down("Enter");
  await page.waitForTimeout(400);
  for (let i = 0; i < 30; i++) {
    await page.keyboard.down("Enter");
    await page.waitForTimeout(33);
  }
  await page.keyboard.up("Enter");
}

interface Box {
  x: number;
  y: number;
  right: number;
  bottom: number;
}
async function boxOf(button: Locator): Promise<Box> {
  await dungYen(button.page());
  const b = (await button.boundingBox())!;
  return { x: b.x, y: b.y, right: b.x + b.width, bottom: b.y + b.height };
}
/** How many lines the words of `text` take on the screen. */
const linesOf = (text: Locator) =>
  text.evaluate((e) => {
    const words = document.createRange();
    words.selectNodeContents(e);
    return new Set([...words.getClientRects()].map((r) => Math.round(r.top))).size;
  });
const middle = (b: Box) => ({ x: (b.x + b.right) / 2, y: (b.y + b.bottom) / 2 });
const overlaps = (a: Box, b: Box) =>
  a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;

// ---- The box that closes a sale (AC-7)

const statusBox = (page: Page) => page.locator('[data-slot="status-dialog"]');
const options = (page: Page) => page.locator("[data-status-option]");
const statusTap = (page: Page) => page.locator('[data-slot="quick-edit-status-tap"]');
const statusCell = (page: Page) =>
  page
    .locator('[data-slot="data-region-body"] tbody tr[data-row-id]')
    .filter({ has: page.locator("[data-record-open]", { hasText: new RegExp(`^${UNIT}$`) }) })
    .locator('td[data-col-id="Listing.standardStatus"]')
    .first();
const shownStatus = (page: Page) =>
  (isPhone() ? statusTap(page) : statusCell(page))
    .locator("[data-status]")
    .first()
    .getAttribute("data-status");
/** What holds the keys once the box is gone: the cell the grid focuses, or the block that opened the sheet. */
const opener = (page: Page) =>
  isPhone()
    ? statusTap(page)
    : page.locator('[data-slot="data-region-scroll-content"] [tabindex="0"]').first();

/** Opens the list of the steps and puts the keys on one of them: «sold», unless another is named. */
async function onSold(page: Page, step: "Closed" | "Withdrawn" = "Closed"): Promise<void> {
  if (isPhone()) {
    await page.goto(`/inventory?role=ListAgent&record=${UNIT_ID}`);
    await pageReady(page);
    await statusTap(page).click();
  } else {
    await page.goto("/inventory?role=ListAgent");
    await regionHydrated(page);
    await statusCell(page).click({ position: { x: 3, y: 3 } });
    await expect(statusCell(page)).toHaveAttribute("data-cell-focused", /.*/);
    await page.keyboard.press("F2");
  }
  const sold = page.locator(`[data-status-option="${step}"]`);
  await expect(sold).toBeVisible();
  await dungYen(page);
  expect(await shownStatus(page), "the unit starts on offer").toBe("Active");
  await sold.focus();
}
const closePrice = (page: Page) => statusBox(page).getByLabel(label("ClosePrice"));
const leaveSale = (page: Page) =>
  statusBox(page).getByRole("button", { name: FRAME_COPY.confirm.cancel, exact: true });

test.describe("cham-hai-lan-khong-doi-gia", () => {
  for (const gap of KEY_GAPS)
    test(`sold · Enter, then Enter again after ${gap} ms`, async ({ page }) => {
      await onSold(page);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(gap);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(SETTLE);
      expect(await saves(page), "Enter liền tay đã đổi trạng thái").toBe(0);
      expect(await shownStatus(page), "Enter liền tay đã đổi trạng thái").toBe("Active");
      await expect(statusBox(page), "hộp hỏi chưa đóng").toHaveCount(0);
      await expect(opener(page), "tiêu điểm không về chỗ vừa mở").toBeFocused();
      if (!isPhone()) await expect(statusCell(page)).toHaveAttribute("data-cell-focused", /.*/);
      // The third one opens the list again, and picks nothing.
      await page.keyboard.press("Enter");
      await expect(options(page).first(), "Enter lần ba không mở lại danh sách").toBeVisible();
      await page.waitForTimeout(SETTLE);
      expect(await saves(page), "Enter lần ba đã chọn một nấc").toBe(0);
      await expect(statusBox(page), "Enter lần ba đã chọn một nấc").toHaveCount(0);
    });

  // The other step that opens this box: same way in, same way out.
  for (const way of ["Enter again", "Escape"] as const)
    test(`sold · the box of a withdrawal, left by ${way}`, async ({ page }) => {
      await onSold(page, "Withdrawn");
      await page.keyboard.press("Enter");
      await expect(leaveSale(page), "tiêu điểm không ở «Thôi»").toBeFocused();
      await page.waitForTimeout(SETTLE);
      await page.keyboard.press(way === "Escape" ? "Escape" : "Enter");
      await expect(statusBox(page), "hộp hỏi chưa đóng").toHaveCount(0);
      await expect(opener(page), "tiêu điểm không về chỗ vừa mở").toBeFocused();
      expect(await saves(page), "rời hộp mà đã đổi trạng thái").toBe(0);
      expect(await shownStatus(page), "rời hộp mà đã đổi trạng thái").toBe("Active");
    });

  test("sold · Enter held for a second", async ({ page }) => {
    await onSold(page);
    await holdEnter(page);
    await page.waitForTimeout(SETTLE);
    expect(await saves(page), "giữ phím Enter đã đổi trạng thái").toBe(0);
    expect(await shownStatus(page), "giữ phím Enter đã đổi trạng thái").toBe("Active");
  });

  test("sold · the box opens on the way out, filled in as before", async ({ page }) => {
    await onSold(page);
    await page.keyboard.press("Enter");
    await expect(statusBox(page)).toBeVisible();
    await dungYen(page);
    await expect(closePrice(page)).toHaveValue("2.710.000.000");
    await expect(statusBox(page).getByLabel(label("CloseDate"))).toHaveValue(
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()),
    );
    await expect(statusBox(page)).toContainText("Đã bán là nấc cuối: không hoàn tác được.");
    await expect(leaveSale(page), "tiêu điểm không ở «Thôi»").toBeFocused();
  });

  for (const way of ["the button", "Enter in the price"] as const)
    test(`sold · control: ${way} closes the sale once`, async ({ page }) => {
      await onSold(page);
      await page.keyboard.press("Enter");
      await expect(statusBox(page)).toBeVisible();
      await readFirst(page);
      if (way === "the button")
        await statusBox(page).getByRole("button", { name: CELL_EDIT_COPY.changeStatus }).click();
      else {
        // Back from «Thôi» over the parts of the date, by the keys alone.
        const reached = () => closePrice(page).evaluate((el) => el === document.activeElement);
        for (let i = 0; i < 8 && !(await reached()); i++) await page.keyboard.press("Shift+Tab");
        await expect(closePrice(page), "Shift+Tab không về được ô giá chốt").toBeFocused();
        await page.keyboard.press("Enter");
      }
      await expect.poll(() => saves(page), { message: "bộ đếm không thấy lần ghi thật" }).toBe(1);
      await expect.poll(() => shownStatus(page)).toBe("Closed");
      expect(await saves(page), "ghi hơn một lần").toBe(1);
    });

  // ---- The two places that ask about a price far from the one before (AC-1 – AC-5)

  interface Asking {
    /** As the pinned message names it. */
    name: string;
    typed: Locator;
    save: Locator;
    confirm: Locator;
    cancel: Locator;
    writes: () => Promise<number>;
  }
  interface Place {
    title: string;
    widths: readonly string[];
    open: (page: Page, answers?: "saved" | "broken") => Promise<Asking>;
  }

  /** Counts what leaves for a listing; answered as saved, or at once with a fault. */
  async function countWrites(page: Page, answers: "saved" | "broken") {
    let writes = 0;
    await page.route(/\/api\/v1\/listings\/[^/?]+$/, async (route) => {
      if (route.request().method() !== "PATCH") return route.fallback();
      writes += 1;
      if (answers === "broken") return route.fulfill({ status: 500, json: { error: "fault" } });
      const id = new URL(route.request().url()).pathname.split("/").at(-1);
      return route.fulfill({
        json: {
          listing: {
            ...{ id, companyId: "sample", buildingName: "[Toà]", unitNumber: "A-01" },
            ...{ standardStatus: "Active", listPrice: 1_000_000_000, version: 2 },
            lastConfirmedAt: new Date().toISOString(),
          },
        },
      });
    });
    return () => Promise.resolve(writes);
  }
  async function callPanel(page: Page, writes: () => Promise<number>): Promise<Asking> {
    const panel = page.locator('[data-slot="sheet-content"]');
    await panel.getByRole("button", { name: /^Hạ giá/ }).click();
    const button = (name: string) => panel.getByRole("button", { name, exact: true });
    return {
      name: "Kết quả cuộc gọi",
      typed: page.getByRole("textbox", { name: "Giá mới", includeHidden: true }),
      save: button(CALL_COPY.save),
      confirm: button(CALL_COPY.confirmPrice),
      cancel: button(CALL_COPY.cancel),
      writes,
    };
  }

  const FROM_TODAY: Place = {
    title: "call · from Today",
    widths: ["360", "414", "1024", "1440"],
    open: async (page, answers = "saved") => {
      const writes = await countWrites(page, answers);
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
        .getByRole("button", {
          name: isPhone() ? /^(Gọi|Chưa có số chủ nhà) · / : /^Ghi cuộc gọi · /,
        })
        .first()
        .click();
      return callPanel(page, writes);
    },
  };
  const FROM_RECORD: Place = {
    title: "call · from the record",
    widths: ["360", "414"],
    open: async (page, answers = "saved") => {
      const writes = await countWrites(page, answers);
      await page.route("**/api/v1/company/fee-schedule", (route) =>
        route.fulfill({ json: { items: defaultFeeSchedule() } }),
      );
      await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
      await pageReady(page);
      await page.locator('[data-slot="record-call-open"]').click();
      return callPanel(page, writes);
    },
  };
  const PRICE_SHEET: Place = {
    title: "sheet",
    widths: ["360", "414"],
    open: async (page) => {
      await page.goto(`/inventory?role=ListAgent&record=${UNIT_ID}`);
      await pageReady(page);
      // The dev server's own indicator lies over the foot of the sheet; a production build has none.
      await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
      await page.locator('[data-slot="quick-edit-price-tap"]').click();
      const at = (slot: string) => page.locator(`[data-slot="quick-edit-${slot}"]`);
      return {
        name: "Đổi giá",
        typed: at("price-input"),
        save: at("save"),
        confirm: at("ask-confirm"),
        cancel: at("ask-cancel"),
        writes: () => saves(page),
      };
    },
  };
  const only = (place: Place) =>
    test.skip(!place.widths.includes(width()), `measured at ${place.widths.join(", ")}`);
  const dropping = (page: Page) =>
    page.getByRole("alertdialog", { name: FRAME_COPY.discard.title, exact: true });
  /** Stays, when leaving was asked about; what was typed must still be there. */
  async function keptTyped(page: Page, at: Asking, typed: string, why: string): Promise<void> {
    if (await dropping(page).isVisible()) {
      await readFirst(page);
      await dropping(page).getByRole("button", { name: FRAME_COPY.discard.stay }).click();
    }
    await expect(at.typed, why).toHaveValue(typed);
  }

  for (const place of [FROM_TODAY, FROM_RECORD, PRICE_SHEET]) {
    for (const gap of TAP_GAPS)
      test(`${place.title} · pressed twice, ${gap} ms apart`, async ({ page }) => {
        only(place);
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        const { x, y } = middle(await boxOf(at.save));
        await page.mouse.click(x, y);
        await page.waitForTimeout(gap);
        await page.mouse.click(x, y);
        await page.waitForTimeout(SETTLE);
        expect(await at.writes(), `bấm hai lần đã ghi giá: ${at.name}`).toBe(0);
        await expect(at.confirm, `bấm hai lần đã đóng câu hỏi: ${at.name}`).toBeVisible();
        await expect(at.typed, `bấm hai lần đã mất giá: ${at.name}`).toHaveValue(FAR[0]);
      });

    const starts = place === PRICE_SHEET ? (["save", "typed"] as const) : (["save"] as const);
    for (const from of starts) {
      const where = `from the ${from === "save" ? "button" : "price"}`;
      /** Asked about a far price by the keys: `press` is the Enter that asks. */
      const asked = async (page: Page, press: () => Promise<void>) => {
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        await at[from].focus();
        await press();
        return at;
      };
      const wroteNothing = async (page: Page, at: Asking, why: string) => {
        await page.waitForTimeout(SETTLE);
        expect(await at.writes(), `${why}: ${at.name}`).toBe(0);
        await keptTyped(page, at, FAR[0], `phím Enter đã mất giá: ${at.name}`);
      };

      test(`${place.title} · Enter ${where} opens the question on the way out`, async ({
        page,
      }) => {
        only(place);
        const at = await asked(page, () => page.keyboard.press("Enter"));
        await expect(at.cancel, `tiêu điểm không ở «Thôi»: ${at.name}`).toBeFocused();
      });
      // Nothing is waited for in between: where the focus is by then is what the case is about.
      for (const gap of KEY_GAPS)
        test(`${place.title} · Enter ${where}, then again after ${gap} ms`, async ({ page }) => {
          only(place);
          const at = await asked(page, async () => {
            await page.keyboard.press("Enter");
            await page.waitForTimeout(gap);
            await page.keyboard.press("Enter");
          });
          await wroteNothing(page, at, "Enter hai lần đã ghi giá");
        });
      test(`${place.title} · Enter ${where}, held`, async ({ page }) => {
        only(place);
        const at = await asked(page, () => holdEnter(page));
        await wroteNothing(page, at, "giữ phím Enter đã ghi giá");
      });
    }

    test(`${place.title} · the question stands clear of the button just pressed`, async ({
      page,
    }) => {
      only(place);
      const full = page.viewportSize()!;
      const at = await place.open(page);
      for (const height of isPhone() ? [full.height, KEYBOARD_UP] : [full.height]) {
        await page.setViewportSize({ ...full, height });
        for (const typed of FAR) {
          // Another price takes the question of the one before away.
          if (await at.cancel.and(page.locator('[data-slot="quick-edit-ask-cancel"]')).isVisible())
            await at.cancel.click();
          await at.typed.fill(typed);
          const pressed = await boxOf(at.save);
          await readFirst(page);
          await at.save.click();
          await expect(at.confirm).toBeVisible();
          if (typed === FAR[1] && place !== PRICE_SHEET && width() === "360")
            expect(
              await linesOf(page.getByText(/^Giá đổi .*chứ\?$/)),
              "câu hỏi không dài hai dòng",
            ).toBe(2);
          for (const [name, button] of [
            ["xác nhận", at.confirm],
            ["thôi", at.cancel],
          ] as const) {
            const b = await boxOf(button);
            const when = `${at.name}, nút ${name}, cao ${height}, «${typed}»`;
            // By the width alone: a longer question or the keyboard moves the buttons up and down.
            expect(b.x < pressed.right && pressed.x < b.right, `nằm dưới ngón tay: ${when}`).toBe(
              false,
            );
            expect(b.bottom - b.y, `thấp hơn ngón tay cần: ${when}`).toBeGreaterThanOrEqual(44);
            expect(b.x, `tràn khỏi màn: ${when}`).toBeGreaterThanOrEqual(0);
            expect(b.right, `tràn khỏi màn: ${when}`).toBeLessThanOrEqual(full.width);
          }
        }
      }
      expect(await at.writes()).toBe(0);
    });

    test(`${place.title} · the keyboard goes between two taps`, async ({ page }) => {
      only(place);
      test.skip(!isPhone(), "a phone's keyboard");
      const full = page.viewportSize()!;
      const at = await place.open(page);
      await page.setViewportSize({ ...full, height: KEYBOARD_UP });
      await at.typed.fill(FAR[0]);
      const { x, y } = middle(await boxOf(at.save));
      await page.mouse.click(x, y);
      await page.setViewportSize(full);
      await page.waitForTimeout(200);
      await page.mouse.click(x, y);
      await page.waitForTimeout(SETTLE);
      expect(await at.writes(), `chạm rơi ra ngoài đã ghi giá: ${at.name}`).toBe(0);
      // The panel has moved down: the tap may have landed on another result, which hides the price and keeps it.
      const lower = page
        .locator('[data-slot="sheet-content"]')
        .getByRole("button", { name: /^Hạ giá/ });
      if (
        place !== PRICE_SHEET &&
        !(await dropping(page).isVisible()) &&
        !(await at.typed.isVisible())
      )
        await lower.click();
      // The price sheet is low: the second tap is on what lies above it, and leaving is asked about first.
      if (place === PRICE_SHEET)
        await expect(dropping(page), `chạm rơi ra ngoài đã mất giá: ${at.name}`).toBeVisible();
      await keptTyped(page, at, FAR[0], `chạm rơi ra ngoài đã mất giá: ${at.name}`);
    });

    test(`${place.title} · the way out writes nothing and goes where it went`, async ({ page }) => {
      only(place);
      const at = await place.open(page);
      await at.typed.fill(FAR[0]);
      await at.save.click();
      await expect(at.confirm).toBeVisible();
      await readFirst(page);
      await at.cancel.click();
      if (place === PRICE_SHEET) {
        await expect(at.save).toBeVisible();
        await expect(dropping(page)).toHaveCount(0);
      } else await expect(dropping(page), "bảng gọi không hỏi trước khi bỏ").toBeVisible();
      await keptTyped(page, at, FAR[0], `«Thôi» đã mất giá: ${at.name}`);
      expect(await at.writes(), `«Thôi» đã ghi giá: ${at.name}`).toBe(0);
    });

    for (const presses of [1, 2] as const)
      test(`${place.title} · control: confirmed by ${presses} press${presses > 1 ? "es" : ""}`, async ({
        page,
      }) => {
        only(place);
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        await at.save.click();
        await expect(at.confirm).toBeVisible();
        await readFirst(page);
        const { x, y } = middle(await boxOf(at.confirm));
        for (let i = 0; i < presses; i++) await page.mouse.click(x, y);
        await expect
          .poll(at.writes, { message: `bộ đếm không thấy lần ghi thật: ${at.name}` })
          .toBe(1);
        await page.waitForTimeout(SETTLE);
        expect(await at.writes(), `xác nhận một lần mà ghi hai lần: ${at.name}`).toBe(1);
      });

    if (place !== PRICE_SHEET)
      test(`${place.title} · a save that fails leaves nothing under the finger`, async ({
        page,
      }) => {
        only(place);
        const at = await place.open(page, "broken");
        await at.typed.fill(FAR[0]);
        await at.save.click();
        await expect(at.confirm).toBeVisible();
        await readFirst(page);
        const pressed = await boxOf(at.confirm);
        await at.confirm.click();
        await expect(page.locator('[data-slot="call-problem"]')).toBeVisible();
        await expect(at.save).toBeVisible();
        expect(overlaps(await boxOf(at.cancel), pressed), "«Thôi» ở dưới chỗ vừa xác nhận").toBe(
          false,
        );
        await keptTyped(page, at, FAR[0], "lưu hỏng đã mất giá");
      });
  }

  // The finger itself, at the widths of a phone: the page hears a touch, and the click the browser makes of it.
  test.describe("by finger", () => {
    test.use({ hasTouch: true });
    const tapTwice = async (page: Page, button: Locator, gap: number) => {
      const { x, y } = middle(await boxOf(button));
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(gap);
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(SETTLE);
    };
    for (const gap of FINGER_GAPS) {
      test(`sold · tapped twice, ${gap} ms apart`, async ({ page }) => {
        test.skip(!isPhone(), "a phone's finger");
        await onSold(page);
        await tapTwice(page, page.locator('[data-status-option="Closed"]'), gap);
        expect(await saves(page), "chạm hai lần đã đổi trạng thái").toBe(0);
        expect(await shownStatus(page), "chạm hai lần đã đổi trạng thái").toBe("Active");
      });
      for (const place of [FROM_TODAY, FROM_RECORD, PRICE_SHEET])
        test(`${place.title} · tapped twice, ${gap} ms apart`, async ({ page }) => {
          only(place);
          test.skip(!isPhone(), "a phone's finger");
          const at = await place.open(page);
          await at.typed.fill(FAR[0]);
          await tapTwice(page, at.save, gap);
          expect(await at.writes(), `bấm hai lần đã ghi giá: ${at.name}`).toBe(0);
          await expect(at.confirm, `bấm hai lần đã đóng câu hỏi: ${at.name}`).toBeVisible();
          await expect(at.typed, `bấm hai lần đã mất giá: ${at.name}`).toHaveValue(FAR[0]);
        });
    }
  });

  // The pictures of the record, only with CHL_ANH naming where they go: <folder>/<name>-<place>-<width>-<light or dark>.png.
  test.describe("pictures", () => {
    const to = process.env["CHL_ANH"];
    const both = async (page: Page, name: string) => {
      for (const [colorScheme, word] of [
        ["light", "sang"],
        ["dark", "toi"],
      ] as const) {
        await page.emulateMedia({ colorScheme });
        await dungYen(page);
        await chupAnh(page, { path: `${to}-${name}-${width()}-${word}.png` });
      }
    };
    test.beforeEach(() => {
      test.skip(!to || !["360", "1440"].includes(width()), "taken for the record alone");
    });
    test("the box that closes a sale", async ({ page }) => {
      await onSold(page);
      await page.keyboard.press("Enter");
      await expect(statusBox(page)).toBeVisible();
      await both(page, "da-ban");
    });
    for (const [name, place] of [
      ["cuoc-goi", FROM_TODAY],
      ["doi-gia", PRICE_SHEET],
    ] as const)
      test(`the question of ${name}`, async ({ page }) => {
        only(place);
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        await at.save.focus();
        await page.keyboard.press("Enter");
        await expect(at.confirm).toBeVisible();
        await both(page, name);
      });
  });
});
