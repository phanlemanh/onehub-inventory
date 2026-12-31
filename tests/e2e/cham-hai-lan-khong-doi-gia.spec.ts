// Record cham-hai-lan-khong-doi-gia, AC-1 – AC-5 and AC-7, in a real browser on the sample company: the press that brings a
// question up never answers it. Three places ask: the box that closes a sale, the call of a unit, the price sheet of a phone. A
// call is noted in its sheet on a phone, and in the call mode of the one record frame on a computer (row hom-nay-dung-khung-chung).
// Case titles start with the group («sold · », «call · », «sheet · »), the filter of rang/chay.sh; the message of each check is
// the one the breaks of rang/pha-thu.mjs must turn red.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings/sample";
import { CELL_EDIT_COPY } from "../../src/modules/listings/ui/cell-edit-copy";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";

import { dungYen, readFirst } from "./dung-yen";
import { pacedFinger, pacedMouse, type PacedPress, type Spot } from "./hai-cu";
import { regionHydrated } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** Unit 1101 of the sample company, on offer: the first step of its list is another status than the one it has. */
const UNIT = "1101";
const UNIT_ID = "4d415500-0001-4000-8000-000000000002";
/** A sample listing on offer, kept by the viewer (nut-luu-dung-cho.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const { listings: SAMPLE } = buildSampleListings({
  companyId: SAMPLE_COMPANY.id,
  units: sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) })),
});
/** Far from every sample price. The second one makes the call panel's question two lines long at 360. */
const FAR = ["1 tỷ", "99 tỷ"] as const;
/** The last one is past the 600 ms of `useOwnPress`: from there only the place of the buttons keeps the price. */
const TAP_GAPS = [100, 200, 400, 700] as const;
const KEY_GAPS = [80, 200, 700] as const;
const SPACE_GAPS = [80, 700] as const;
/** A double tap, and one past the 600 ms of `useOwnPress`. */
const FINGER_GAPS = [100, 700] as const;
/** A double click and a double tap, where the button of the box used to come up under the pointer: within the 600 ms. */
const DOUBLE_GAPS = [100, 300] as const;
/** Priced and on offer, and as high as the window must be for a box in its middle to bring the button up over its «sold». */
const UNDER_POINTER = { id: "4d415500-0001-4000-8000-000000000005", width: 1700, height: 642 };
/** Heights at which the same happened on a phone. */
const LOW = [580, 616] as const;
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
async function holdEnter(page: Page, withControl = false): Promise<void> {
  if (withControl) await page.keyboard.down("Control");
  await page.keyboard.down("Enter");
  await page.waitForTimeout(400);
  for (let i = 0; i < 30; i++) {
    await page.keyboard.down("Enter");
    await page.waitForTimeout(33);
  }
  await page.keyboard.up("Enter");
  if (withControl) await page.keyboard.up("Control");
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
interface Seen {
  selector: string;
  /** The words of it, when the selector alone finds others too. */
  text?: string;
}
/** Notes from now on whether `what` came up, however briefly: a press after the one that opened it may take it away again. */
const watchFor = (page: Page, what: Seen) =>
  page.evaluate((w) => {
    const all = window as unknown as { __cameUp?: Record<string, boolean> };
    const seen = (all.__cameUp ??= {});
    const key = JSON.stringify(w);
    seen[key] = false;
    new MutationObserver(() => {
      for (const e of document.querySelectorAll(w.selector))
        if (w.text === undefined || e.textContent?.trim() === w.text) seen[key] = true;
    }).observe(document.body, { childList: true, subtree: true });
  }, what);
const cameUp = (page: Page, what: Seen) =>
  page.evaluate(
    (key) => (window as unknown as { __cameUp?: Record<string, boolean> }).__cameUp?.[key],
    JSON.stringify(what),
  );
/** The question about leaving, over a panel or a sheet. */
const LEAVING: Seen = { selector: '[role="alertdialog"]' };
const STATUS_BOX: Seen = { selector: '[data-slot="status-dialog"]' };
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
/** After the second press, before the one on the button: both within the 600 ms of the longest gap. */
const THEN = 150;
/**
 * Presses again where the step was picked, `gap` ms after, then goes after the button of the box to where it stands, both within its
 * 600 ms. The box keeps that button away from the first press (record hop-da-ban-tranh-cho-vua-cham), so only a press that follows it
 * still measures the pause.
 */
async function pressAgain(page: Page, press: PacedPress, at: Spot, gap: number): Promise<void> {
  await expect(statusBox(page), "lần bấm đầu không mở hộp hỏi").toBeVisible();
  const b = await boxOf(
    statusBox(page).getByRole("button", { name: CELL_EDIT_COPY.changeStatus, exact: true }),
  );
  const over = b.x < at.x && at.x < b.right && b.y < at.y && at.y < b.bottom;
  expect(over, "nút của hộp nằm dưới chỗ vừa bấm").toBe(false);
  await press(at, gap);
  await press(middle(b), gap + THEN);
  await page.waitForTimeout(SETTLE);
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

  // Space presses a button as it comes up again: the other key a hand rests on.
  for (const gap of SPACE_GAPS)
    test(`sold · Space, then Space again after ${gap} ms`, async ({ page }) => {
      await onSold(page);
      await watchFor(page, STATUS_BOX);
      await page.keyboard.press("Space");
      await page.waitForTimeout(gap);
      await page.keyboard.press("Space");
      await page.waitForTimeout(SETTLE);
      expect(await cameUp(page, STATUS_BOX), "phím cách không mở hộp hỏi").toBe(true);
      expect(await saves(page), "phím cách liền tay đã đổi trạng thái").toBe(0);
      expect(await shownStatus(page), "phím cách liền tay đã đổi trạng thái").toBe("Active");
      await expect(statusBox(page), "hộp hỏi chưa đóng").toHaveCount(0);
      await expect(opener(page), "tiêu điểm không về chỗ vừa mở").toBeFocused();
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

  for (const gap of DOUBLE_GAPS)
    test(`sold · clicked twice on the grid, ${gap} ms apart, then on the button where it stands`, async ({
      page,
    }) => {
      test.skip(width() !== "1440", "a window of its own");
      await page.setViewportSize({ width: UNDER_POINTER.width, height: UNDER_POINTER.height });
      await page.goto("/inventory?role=ListAgent");
      await regionHydrated(page);
      const cell = page
        .locator(`[data-slot="data-region-body"] tbody tr[data-row-id="${UNDER_POINTER.id}"]`)
        .locator('td[data-col-id="Listing.standardStatus"]')
        .first();
      await cell.click({ position: { x: 3, y: 3 } });
      await page.keyboard.press("F2");
      const at = middle(await boxOf(page.locator('[data-status-option="Closed"]')));
      const press = await pacedMouse(page);
      await press(at);
      await pressAgain(page, press, at, gap);
      expect(await saves(page), "bấm hai lần đã đổi trạng thái").toBe(0);
      await expect(closePrice(page), "hộp mở ra không có giá").not.toHaveValue("");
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
    /** Its confirming button, as `watchFor` finds it. */
    question: Seen;
    cancel: Locator;
    writes: () => Promise<number>;
    /** The call mode: the button that confirms stands apart from «Lưu cuộc gọi», which keeps the keys. */
    mode: boolean;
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
      // The whole unit, as the server answers a call: the list and the record take it over.
      return route.fulfill({
        json: {
          listing: {
            ...SAMPLE.find((l) => l.id === id),
            listPrice: 1_000_000_000,
            lastConfirmedAt: new Date().toISOString(),
            version: 2,
          },
        },
      });
    });
    return () => Promise.resolve(writes);
  }
  async function callPanel(page: Page, writes: () => Promise<number>): Promise<Asking> {
    const mode = !isPhone();
    const panel = page.locator(mode ? '[data-slot="call-mode"]' : '[data-slot="sheet-content"]');
    await panel.getByRole("button", { name: /^Hạ giá/ }).click();
    if (mode) await expect(page.locator('[data-slot="sheet-content"]')).toHaveCount(0);
    const foot = mode ? page.locator('[data-slot="call-foot"]') : panel;
    const button = (name: string) => foot.getByRole("button", { name, exact: true });
    return {
      mode,
      name: "Kết quả cuộc gọi",
      typed: page.getByRole("textbox", { name: "Giá mới", includeHidden: true }),
      save: mode ? foot.locator('[data-slot="call-save"]') : button(CALL_COPY.save),
      confirm: button(CALL_COPY.confirmPrice),
      question: { selector: "button", text: CALL_COPY.confirmPrice },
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
        mode: false,
        name: "Đổi giá",
        typed: at("price-input"),
        save: at("save"),
        confirm: at("ask-confirm"),
        question: { selector: '[data-slot="quick-edit-ask-confirm"]' },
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
        const spot = middle(await boxOf(at.save));
        const press = await pacedMouse(page);
        await press(spot);
        await page.waitForTimeout(gap);
        await press(spot, gap);
        await page.waitForTimeout(SETTLE);
        expect(await at.writes(), `bấm hai lần đã ghi giá: ${at.name}`).toBe(0);
        await expect(at.confirm, `bấm hai lần đã đóng câu hỏi: ${at.name}`).toBeVisible();
        await expect(at.typed, `bấm hai lần đã mất giá: ${at.name}`).toHaveValue(FAR[0]);
      });

    for (const from of ["save", "typed"] as const) {
      const where = `from the ${from === "save" ? "button" : "price"}`;
      /**
       * Asked about a far price by the keys: `press` is the Enter that asks. In a box of the call mode Enter alone does
       * nothing, and Control + Enter saves.
       */
      const asked = async (page: Page, press: (withControl: boolean) => Promise<void>) => {
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        await at[from].focus();
        await watchFor(page, LEAVING);
        await press(at.mode && from === "typed");
        return at;
      };
      const enter = (page: Page, withControl: boolean) =>
        page.keyboard.press(withControl ? "Control+Enter" : "Enter");
      const wroteNothing = async (page: Page, at: Asking, why: string) => {
        await page.waitForTimeout(SETTLE);
        expect(await at.writes(), `${why}: ${at.name}`).toBe(0);
        await keptTyped(page, at, FAR[0], `phím Enter đã mất giá: ${at.name}`);
      };

      const stillAsked = async (page: Page, at: Asking) => {
        const answered = `phím Enter vừa hỏi đã trả lời luôn: ${at.name}`;
        expect(await cameUp(page, LEAVING), answered).toBe(false);
        await expect(at.confirm, answered).toBeVisible();
      };

      test(`${place.title} · Enter ${where} opens the question on the way out`, async ({
        page,
      }) => {
        only(place);
        const at = await asked(page, (withControl) => enter(page, withControl));
        // The focus may pass over «Thôi» on its way out: looked at once all is still.
        await page.waitForTimeout(SETTLE);
        await stillAsked(page, at);
        // The call mode leaves the keys where they were: pressed again they ask again, and the button that confirms is another.
        if (at.mode) await expect(at[from], `tiêu điểm rời chỗ vừa bấm: ${at.name}`).toBeFocused();
        else await expect(at.cancel, `tiêu điểm không ở «Thôi»: ${at.name}`).toBeFocused();
        expect(await at.writes(), `phím Enter vừa hỏi đã ghi giá: ${at.name}`).toBe(0);
      });
      // Nothing is waited for in between: where the focus is by then is what the case is about.
      for (const gap of KEY_GAPS)
        test(`${place.title} · Enter ${where}, then again after ${gap} ms`, async ({ page }) => {
          only(place);
          const at = await asked(page, async (withControl) => {
            await enter(page, withControl);
            await page.waitForTimeout(gap);
            await enter(page, withControl);
          });
          // Past the 600 ms the second Enter is a press of its own. The price sheet has no such pause: «Thôi» hears it at once.
          // In the call mode it asks again, however late it comes.
          if (place !== PRICE_SHEET && (at.mode || gap < 600)) {
            await page.waitForTimeout(SETTLE);
            await stillAsked(page, at);
          }
          await wroteNothing(page, at, "Enter hai lần đã ghi giá");
        });
      test(`${place.title} · Enter ${where}, held`, async ({ page }) => {
        only(place);
        const at = await asked(page, (withControl) => holdEnter(page, withControl));
        if (place !== PRICE_SHEET) {
          await page.waitForTimeout(SETTLE);
          await stillAsked(page, at);
        }
        await wroteNothing(page, at, "giữ phím Enter đã ghi giá");
      });
    }

    for (const gap of SPACE_GAPS)
      test(`${place.title} · Space on the button, then again after ${gap} ms`, async ({ page }) => {
        only(place);
        const at = await place.open(page);
        await at.typed.fill(FAR[0]);
        await at.save.focus();
        await watchFor(page, at.question);
        await page.keyboard.press("Space");
        await page.waitForTimeout(gap);
        await page.keyboard.press("Space");
        await page.waitForTimeout(SETTLE);
        expect(await cameUp(page, at.question), `phím cách không mở câu hỏi: ${at.name}`).toBe(
          true,
        );
        expect(await at.writes(), `phím cách hai lần đã ghi giá: ${at.name}`).toBe(0);
        await keptTyped(page, at, FAR[0], `phím cách đã mất giá: ${at.name}`);
      });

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
            // A finger needs 44; on a computer a button is as high as in the rest of the record (0051, design/behaviors.md).
            expect(b.bottom - b.y, `thấp hơn ngón tay cần: ${when}`).toBeGreaterThanOrEqual(
              at.mode ? 28 : 44,
            );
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
      await watchFor(page, at.question);
      await page.mouse.click(x, y);
      await page.setViewportSize(full);
      await page.waitForTimeout(200);
      await page.mouse.click(x, y);
      await page.waitForTimeout(SETTLE);
      expect(await cameUp(page, at.question), `lần chạm đầu không mở câu hỏi: ${at.name}`).toBe(
        true,
      );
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

    test(`${place.title} · control: confirmed by the keys`, async ({ page }) => {
      only(place);
      const at = await place.open(page);
      await at.typed.fill(FAR[0]);
      await at.save.click();
      await expect(at.mode ? at.save : at.cancel).toBeFocused();
      await readFirst(page);
      // In the call mode the question stands above the two buttons of the foot: back over «Thôi».
      for (const key of at.mode ? ["Shift+Tab", "Shift+Tab"] : ["Tab"])
        await page.keyboard.press(key);
      await expect(at.confirm, `Tab không tới nút xác nhận: ${at.name}`).toBeFocused();
      await page.keyboard.press("Enter");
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
        await expect(
          page.locator(at.mode ? '[data-slot="call-failed"]' : '[data-slot="call-problem"]'),
        ).toBeVisible();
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
      const spot = middle(await boxOf(button));
      const press = await pacedFinger(page);
      await press(spot);
      await page.waitForTimeout(gap);
      await press(spot, gap);
      await page.waitForTimeout(SETTLE);
    };
    for (const height of LOW)
      for (const gap of DOUBLE_GAPS)
        test(`sold · low screen of ${height}, two taps ${gap} ms apart`, async ({ page }) => {
          test.skip(!isPhone(), "a phone's finger");
          await page.setViewportSize({ width: Number(width()), height });
          await onSold(page);
          const at = middle(await boxOf(page.locator('[data-status-option="Closed"]')));
          const press = await pacedFinger(page);
          await press(at);
          await pressAgain(page, press, at, gap);
          expect(await saves(page), "chạm hai lần ở màn thấp đã đổi trạng thái").toBe(0);
          await expect(closePrice(page), "hộp mở ra không có giá").not.toHaveValue("");
        });
    for (const gap of FINGER_GAPS) {
      test(`sold · tapped twice, ${gap} ms apart`, async ({ page }) => {
        test.skip(!isPhone(), "a phone's finger");
        await onSold(page);
        await watchFor(page, STATUS_BOX);
        await tapTwice(page, page.locator('[data-status-option="Closed"]'), gap);
        expect(await cameUp(page, STATUS_BOX), "lần chạm đầu không mở hộp hỏi").toBe(true);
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
