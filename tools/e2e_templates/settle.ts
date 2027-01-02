// The two shared waits of the browser tests (roadmap row 1r, _acceptance/bo-kiem-chung-khi-dang-nhap AC-5, AC-6, AC-7).
// Row 1o failed its gate twice on a slow machine: a test counted links right after pressing the sheet button, and a
// banner wait ran out of the 5-second default. Every test that opens the phone sheet or waits for a banner goes
// through these two functions, so a fix for slow machines lands in one place.
import { expect, type Locator, type Page } from "@playwright/test";

/** Long enough for a page on a CPU slowed four times (E2E_CPU_THROTTLE=4), against the 5-second default. */
export const SETTLE_MS = 20_000;

/** The accessible name of the button that opens the sidebar sheet on a phone. */
export const SHEET_BUTTON = "Mở hoặc đóng thanh bên";

/** The open sidebar sheet on a phone. */
export const SHEET = '[data-mobile="true"]';

/** The sheet's overlay: it fades in with the sheet and is part of what a person sees settle. */
const OVERLAY = '[data-slot="sheet-overlay"]';

/**
 * Opens the phone sheet. Waits until the page hydrates (`data-hydrated` on <html>, src/app/hydration-mark.tsx), then
 * presses the button exactly once: a second press would close a sheet whose first press only arrived late. Then waits
 * for the sheet's end state, held on two frames in a row: the sheet and its overlay carry neither `data-starting-style`
 * nor `data-ending-style`, the sheet's computed opacity is 1, and nothing on the page is running. An empty list of
 * animations alone is not enough: between the frame the sheet is attached and the frame its transition starts, nothing
 * runs yet (cho-ngan-mo-xong-that).
 * Pinned messages: `ngan khong mo` (no sheet after SETTLE_MS), `ngan chua dung` (not settled after SETTLE_MS).
 */
export async function openSheet(page: Page): Promise<void> {
  const sheet = page.locator(SHEET);
  const button = page.getByRole("button", { name: SHEET_BUTTON }).first();
  try {
    await page.waitForFunction(
      // Right after a navigation commits there may be no <html> yet: a predicate that throws ends the wait at once.
      () => document.documentElement?.hasAttribute("data-hydrated") === true,
      undefined,
      { timeout: SETTLE_MS },
    );
    // Pressed only while no sheet is there at all: a sheet still entering is visible to Playwright at opacity 0.
    if ((await sheet.count()) === 0) await button.click({ timeout: SETTLE_MS });
    await expect(sheet.first()).toBeVisible({ timeout: SETTLE_MS });
  } catch {
    throw new Error("ngan khong mo");
  }
  try {
    // A count left by an earlier call on the same open sheet must not count for this one.
    await page.evaluate((sheetAt) => {
      const el = document.querySelector<Element & { choKhung?: number }>(sheetAt);
      if (el) delete el.choKhung;
    }, SHEET);
    await page.waitForFunction(
      ({ sheetAt, overlayAt }) => {
        const el = document.querySelector(sheetAt);
        if (!el) return false;
        const moving = (e: Element | null) =>
          e !== null &&
          (e.hasAttribute("data-starting-style") || e.hasAttribute("data-ending-style"));
        const still =
          !moving(el) &&
          !moving(document.querySelector(overlayAt)) &&
          getComputedStyle(el).opacity === "1" &&
          document.getAnimations().every((a) => a.playState !== "running");
        const held = el as Element & { choKhung?: number };
        held.choKhung = still ? (held.choKhung ?? 0) + 1 : 0;
        return held.choKhung >= 2;
      },
      { sheetAt: SHEET, overlayAt: OVERLAY },
      { timeout: SETTLE_MS, polling: "raf" },
    );
  } catch {
    throw new Error("ngan chua dung");
  }
}

/** Waits on the element `locator` finds now: true once it is settled, false when the page took it away meanwhile. */
async function settledOrGone(locator: Locator, until: number): Promise<boolean> {
  const left = () => {
    const ms = until - Date.now();
    if (ms <= 0) throw new Error("not settled in time");
    return ms;
  };
  // Again for an element the page put in place of the first: the new one has to show too.
  await expect(locator).toBeVisible({ timeout: left() });
  const handle = await locator.elementHandle({ timeout: left() });
  if (!handle) return false;
  // A count left by an earlier call must not count for this one.
  await handle.evaluate((el) => delete (el as Element & { choKhung?: number }).choKhung);
  const end = await locator.page().waitForFunction(
    (el) => {
      if (!el.isConnected) return "gone";
      const moving = (e: Element) =>
        e.hasAttribute("data-starting-style") ||
        e.hasAttribute("data-ending-style") ||
        e.getAttribute("data-mounted") === "false";
      const running = (a: Animation) => a.playState === "running";
      // What holds the element counts as much as the element: a toast fades in on its own row (sonner
      // `data-mounted`), so a title inside it is at opacity 1 while the person sees nothing.
      const holders: Element[] = [];
      for (let up = el.parentElement; up; up = up.parentElement) holders.push(up);
      const still =
        !moving(el) &&
        el.querySelector("[data-starting-style], [data-ending-style], [data-mounted='false']") ===
          null &&
        getComputedStyle(el).opacity === "1" &&
        el.getAnimations({ subtree: true }).every((a) => !running(a)) &&
        holders.every(
          (h) =>
            !moving(h) &&
            getComputedStyle(h).opacity === "1" &&
            h.getAnimations().every((a) => !running(a)),
        );
      const held = el as Element & { choKhung?: number };
      held.choKhung = still ? (held.choKhung ?? 0) + 1 : 0;
      return held.choKhung >= 2 ? "settled" : false;
    },
    handle,
    { timeout: left(), polling: "raf" },
  );
  return (await end.jsonValue()) === "settled";
}

/**
 * Waits until `locator` shows and has reached its end state, held on two frames in a row: neither it nor anything inside
 * it carries `data-starting-style` or `data-ending-style`, its computed opacity is 1, and none of its animations (or its
 * children's) is running. An element the page replaces during the wait is looked up again.
 * Pinned messages: `<name>: khong hien`, `<name>: chua dung`.
 */
export async function shown(locator: Locator, name: string): Promise<void> {
  try {
    await expect(locator).toBeVisible({ timeout: SETTLE_MS });
  } catch {
    throw new Error(`${name}: khong hien`);
  }
  try {
    const until = Date.now() + SETTLE_MS;
    while (!(await settledOrGone(locator, until)));
  } catch {
    throw new Error(`${name}: chua dung`);
  }
}

/**
 * The loading skeleton a person can see: not the copy inside a hidden streamed block (`<div hidden id="S:…">`) that the
 * page swaps in later (siet-bai-kiem-hai-phan-tu, plan Task 3).
 */
export const SHOWN_SKELETON = '[data-slot="region-skeleton"]:not([hidden][id^="S:"] *)';

/** How long the page may keep a hidden streamed block before the swap counts as stuck. */
export const SWAP_LIMIT_MS = 5_000;
const SWAP_POLL_MS = 50;

/**
 * Waits until no hidden streamed block is left on the page, reading every 50 ms. Pinned message: `trang chua thay
 * xong` (a block still there after SWAP_LIMIT_MS).
 */
export async function blocksGone(page: Page): Promise<void> {
  const blocks = page.locator('[hidden][id^="S:"]');
  const until = Date.now() + SWAP_LIMIT_MS;
  while ((await blocks.count()) > 0) {
    if (Date.now() >= until) throw new Error("trang chua thay xong");
    await new Promise((resolve) => setTimeout(resolve, SWAP_POLL_MS));
  }
}

/**
 * Written before the code: every test that waits for the phone sheet or a banner, by file and title. Each carries the
 * `@cho` tag, so `kiem_chung_lap` repeats exactly these on a slowed CPU; a unit test fails naming any title here that
 * is missing or untagged.
 */
export const CHO_TESTS: Readonly<Record<string, readonly string[]>> = {
  "tests/e2e/frame.spec.ts": [
    "marks the current screen and names the tab",
    "current-screen check fails when the mark is moved",
    "phone sidebar opens as a sheet and closes after choosing",
    "losing the network shows a banner that leaves when it is back",
    "no serious accessibility violations on every frame screen",
    "a save that fails offline keeps the input and offers retry",
    "chosen theme survives a reload",
  ],
  "tests/e2e/account.spec.ts": ["login-loi-may-chu", "khung-chua-dang-nhap"],
  "tests/e2e/app-shell.spec.ts": [
    "no column takes the screen and nothing scrolls sideways (light)",
    "no column takes the screen and nothing scrolls sideways (dark)",
    "the sheet holds the rail and the second column, and closes after a choice",
    "the in-view check fails on a closed sheet and on a sheet still off screen",
    "the sheet check fails while the sheet is still open",
  ],
  "tests/e2e-db/members.spec.ts": ["moi-nguoi-va-dang-nhap", "doi-vai-thanh-ben", "khong-du-quyen"],
  "tests/e2e-db/khoa-ban-giao.spec.ts": ["nut-theo-vai"],
  "tests/e2e-db/bo-nut-members.spec.ts": [
    "thanh-ben-theo-bang · man-thanh-vien-theo-bang",
    "tu-choi-403-cau-rieng",
  ],
  "tests/e2e-db/goc-nhin.spec.ts": ["phone toolbar", "E15 frames"],
  "tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts": ["AC-1 · column holds places only"],
  "tests/e2e-db/app-shell-verve.spec.ts": [
    "signed in, the account menu shows name and a long email whole, the company, the looks and sign-out",
    "a person in two companies finds switching first in the account menu",
  ],
  "tests/e2e-db/vai-man.spec.ts": ["thanh ben theo vai"],
  "tests/e2e-db/lop-rieng.spec.ts": ["proof images"],
  "tests/e2e-db/khuon-tao-moi.spec.ts": [
    "Nạp tệp ở Tuỳ chỉnh: /nhap-tep lights the company layer and its link right above «Mẫu nhập»",
    "pictures: the company layer and the inventory, as the list agent",
  ],
  "tests/e2e-db/dia-ly.spec.ts": [
    "E11 phone sheet closes on a pick",
    "E12 axe on the phone sheet, light and dark",
  ],
  "tests/e2e/sua-tren-o.spec.ts": ["axe-sang-toi: light", "axe-sang-toi: dark"],
  "tests/e2e/settle.spec.ts": [
    "ngan mo",
    "ngan chua dung",
    "ngan khong mo",
    // cho-ngan-mo-xong-that: the injected cases. Their controls («…: ham cu …») call the old waits, so they carry no @cho.
    "ngan truot vao muon",
    "ngan mo khi khung tre",
    "ngan bam tre",
    "ngan truoc hydrate",
    "ngan khi chua co trang",
    "ngan da mo san",
    "bang hien",
    "bang trong toast",
    "bang chay muon",
    "bang khong hien",
    "bang chua dung",
    "bang bi thay giua chung",
  ],
  "tests/e2e/thanh-duoi.spec.ts": [
    "x tren tam: the sheet's × and Esc close it, focus back on the menu button",
  ], // Row IA-1: the settings entry, read in the phone sheet.
  "tests/e2e-db/mot-cho-cai-dat.spec.ts": [
    "AC-1 · the rail holds the working screens and the settings entry at its end",
    "AC-2 · two groups headed «Cá nhân» and «Sàn», by role",
    "AC-3 · a buyer agent sees the company's group without members or import",
    "AC-4 · the import screen sits right above the import templates for importers",
    "AC-4 · each of the nine places lights the settings entry and exactly its own entry",
    "AC-9 · no serious issue light and dark, no sideways scroll, a long name never reaches a group heading",
    // Row 16 d-76, then row 16a (Hỏi-3), then row ZL-8: Sent is back in the menu of whoever sends to a buyer, read in the phone sheet.
    "Row ZL-8 · Sent is in the App Shell of a buyer's agent, and its address opens its own page",
  ],
  // Row 16 (gui-link): the five states of Sent waited on and scanned in light and dark (E7).
  "tests/e2e/gui-link.spec.ts": ["trang thai"],
  // Row IA-2: the person's group of the settings entry, read in the phone sheet.
  "tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts": [
    "AC-1 AC-2 · the person's group holds three places and the entry opens Profile",
    "AC-4 AC-5 · My companies lists both and moves the session to the other, with its role",
    "AC-6 · one company: the page and no switch; no company chosen: a switch on every row",
  ],
  // Row 19a: E10U's pictures open the phone sheet to show the settings column at 360.
  "tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts": ["ảnh cạnh màn mẫu"],
  "tests/e2e-db/ma-can-khong-co-day.spec.ts": [
    "anh: the grouped grid, the tree of places and the record of a unit in no row",
  ],
  "tests/e2e-db/bang-hang-cot-trai-gap.spec.ts": [
    "AC-7 · phone sheet",
    "AC-9 · other columns unchanged and the empty company",
    "AC-9 · axe with a complex open and a project folded",
  ],
  // Row BH-3: AC-5 opens the phone sheet to read the left column at 360 and 414.
  "tests/e2e-db/cot-trai-mot-kieu.spec.ts": [
    "AC-5 · bang-hang (light)",
    "AC-5 · bang-hang (dark)",
    "AC-5 · lien-he (light)",
    "AC-5 · lien-he (dark)",
    "AC-5 · cai-dat (light)",
    "AC-5 · cai-dat (dark)",
  ],
};
