// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E9): every state of its table at the four sizes, on the sample company: the words of the
// table, a page no wider than its screen, buttons a finger can press, and axe WCAG 2.2 AA in light and dark.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { pictured, TAKES_PICTURES } from "./chup-man";
import { dungYen } from "./dung-yen";
import { BY_KEYS, DRAWER_STATES, sendByKeys } from "./gui-can-zalo-ngan";
import { SENT_STATES, type UnitsScreen } from "./gui-can-zalo-trang-thai";
import { isPhone } from "./phone-list";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const STATES = { ...SENT_STATES, ...DRAWER_STATES };

/** The words of the state that are not on the screen, and those that may not be. */
async function wordsMissing(page: Page, name: string, state: UnitsScreen): Promise<string[]> {
  const text = await page.evaluate(() => document.body.innerText);
  return [
    ...state.says.filter((says) => !text.includes(says)).map((says) => `${name}: ${says}`),
    ...(state.hides ?? []).filter((gone) => text.includes(gone)).map((x) => `${name} shows ${x}`),
  ];
}
async function reach(
  page: Page,
  name: string,
  state: UnitsScreen,
  role = "BuyerAgent",
): Promise<void> {
  await page.goto(`${state.path}${state.path.includes("?") ? "&" : "?"}role=${role}`);
  await pageReady(page);
  // The tab keeps the press nobody knows the end of, and the same units to the same buyer would be that press again.
  await page.evaluate(() => sessionStorage.clear());
  await state.then?.(page);
  if (state.slot)
    await expect(page.locator(`[data-slot="${state.slot}"]`).first(), name).toBeVisible();
  await expect.poll(() => wordsMissing(page, name, state)).toEqual([]);
}
/** «Gửi … căn cho» of the drawer: wherever a state draws it, the whole of it is on the screen without scrolling. */
const SENDS = /^Gửi \d+ căn cho /;
const mustSend = (state: UnitsScreen) => state.says.some((says) => SENDS.test(says));
async function sendInView(page: Page, name: string): Promise<void> {
  const button = page.getByRole("button", { name: SENDS }).filter({ visible: true });
  await expect(button, `${name}: «Gửi» is off the screen`).toBeInViewport({ ratio: 1 });
}
/** Ten units: the message is longer than every one of the four screens, and the way to the conversation stands under it all the same. */
async function wayAtTheFoot(page: Page, name: string): Promise<void> {
  const way = page.getByRole("link", { name: "Mở cuộc trò chuyện", exact: true });
  const off = `${name}: the way to the conversation is off the screen`;
  await expect(way, off).toBeInViewport({ ratio: 1 });
  // The last unit can be scrolled to and pressed: the foot does not stand over it.
  await page.getByRole("link", { name: /^Căn 10\b/ }).click({ trial: true, timeout: 5_000 });
  await expect(way, off).toBeInViewport({ ratio: 1 });
}
/** Where the drawer and the record of a message are drawn: the panel, its foot, and the list of buyers that opens over it. */
const PLACES = ["record-panel", "record-panel-footer", "sent-units-record", "buyers", "empty-link"];
/** Whatever a finger can press there. */
const PRESSED =
  'a[href], button, summary, input, textarea, select, [role="button"], [role="link"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="option"]';
/** Everything shown there that is less than 44 px high for a finger, by its words. */
const smallForAFinger = (page: Page) =>
  page.evaluate(
    ([places, pressed]) => {
      const height = (el: Element) => el.getBoundingClientRect().height;
      const inside = places!
        .split(",")
        .flatMap((place) => pressed!.split(", ").map((what) => `${place} ${what}`));
      return [...document.querySelectorAll(inside.join(", "))]
        .filter((el) => el.checkVisibility({ visibilityProperty: true }) && height(el) > 1)
        .filter((el) => {
          // The room around a control is its own only when it stands there alone.
          const room = el.closest('[data-slot="touch-target"]');
          const alone = room?.querySelectorAll("a, button").length === 1;
          return Math.max(height(el), alone ? height(room!) : 0) < 44;
        })
        .map((el) => {
          const words = el.getAttribute("aria-label") ?? el.textContent.trim();
          return `${words || el.tagName.toLowerCase()} ${Math.round(height(el))}`;
        });
    },
    [PLACES.map((place) => `[data-slot="${place}"]`).join(","), PRESSED],
  );
const tooWide = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test("every state says its words and fits its screen; a sentence taken out is named by its state", async ({
  page,
}) => {
  // One test over every state: 3.5 minutes on CI at 1440, and a runner of GitHub has been one and a half times slower than that.
  test.setTimeout(TAKES_PICTURES ? 900_000 : 480_000);
  const inView: string[] = [];
  const small: string[] = [];
  for (const [name, state] of Object.entries(STATES))
    await test.step(name, async () => {
      await reach(page, name, state);
      expect(await tooWide(page), `${name}: the page is too wide`).toBe(0);
      await pictured(page, name);
      if (name === "ST-sent-record") await wayAtTheFoot(page, name);
      if (!isPhone(page)) return;
      if (name === "ST-inventory-zalo-pick") {
        // No state shows the list of buyers, and its rows are pressed too.
        await page.getByRole("combobox", { name: "Gửi cho ai" }).click();
        await expect(page.locator('[data-slot="buyers"] [role="option"]').first()).toBeVisible();
      }
      small.push(...(await smallForAFinger(page)).map((what) => `${name}: ${what}`));
      if (mustSend(state)) {
        await sendInView(page, name);
        inView.push(name);
      }
    });
  if (isPhone(page)) {
    // Of every state at once: one that is too small does not hide the next.
    expect(small, "too small for a finger").toEqual([]);
    expect(inView.length, "«Gửi» was looked for in no state").toBeGreaterThan(3);
    // Break: the same reading once the foot of the drawer is pushed below the screen.
    const [name, ready] = ["ST-inventory-zalo-ready", DRAWER_STATES["ST-inventory-zalo-ready"]!];
    await reach(page, name, ready);
    await suaTrang(page.getByRole("button", { name: SENDS }).first(), (el) => {
      el.style.transform = "translateY(200px)";
    });
    await expect(page.getByRole("button", { name: SENDS }).first()).not.toBeInViewport({
      ratio: 1,
    });
  }
  if (TAKES_PICTURES) {
    // Beside them the drawer of a list agent, on a brokerage whose Zalo is connected: as before this row.
    const theirs = {
      ...DRAWER_STATES["ST-inventory-zalo-not-connected"]!,
      path: "/inventory?zalo=buyers",
    };
    await reach(page, "a list agent", theirs, "ListAgent");
    await pictured(page, "a list agent");
  }
  const [name, empty] = ["ST-sent-empty", SENT_STATES["ST-sent-empty"]!] as const;
  await reach(page, name, empty);
  await suaTrang(page.locator('[data-slot="empty-link"]').first(), (el) => el.remove());
  expect(await wordsMissing(page, name, empty)).toEqual(["ST-sent-empty: Mở Bảng hàng"]);
});

/**
 * How wide each column of the list stands on the sample company, in px and by the width of the screen; «#» is the row number. The older
 * check compares the list with the one of main (bang-hang-keo-gian-cot AC-7), and main had other columns here.
 *
 * Each system keeps its own numbers. Columns are counted in digits, and the small Chromium of Linux, the one CI runs, gives a digit a
 * whole number of pixels: 11 and not 10.2 at 1440, so six columns take 67 px more and «Khách» gives them up. The full Chromium of Linux
 * draws the numbers of the Mac. The numbers of Linux are the ones CI printed in run
 * 53164361042, on 271dc09cc.
 */
type Widths = Record<string, Record<string, number>>;
const MAC_PHONE = {
  "#": 44,
  Khách: 205,
  "Kết quả": 107,
  "Khách trả lời": 160,
  "Gửi lúc": 160,
  "Số căn": 98,
  "Người gửi": 160,
};
const LINUX_PHONE = {
  "#": 45,
  Khách: 207,
  "Kết quả": 108,
  "Khách trả lời": 162,
  "Gửi lúc": 162,
  "Số căn": 99,
  "Người gửi": 162,
};
const SENT_WIDTHS: Partial<Record<NodeJS.Platform, Widths>> = {
  darwin: {
    "360": MAC_PHONE,
    "414": MAC_PHONE,
    "1024": {
      "#": 44.7,
      Khách: 138,
      "Kết quả": 108.6,
      "Khách trả lời": 162.4,
      "Gửi lúc": 162.4,
      "Số căn": 99.5,
      "Người gửi": 162.5,
    },
    "1440": {
      "#": 51.8,
      Khách: 446.2,
      "Kết quả": 124,
      "Khách trả lời": 186,
      "Gửi lúc": 186,
      "Số căn": 113.8,
      "Người gửi": 186.1,
    },
  },
  linux: {
    "360": LINUX_PHONE,
    "414": LINUX_PHONE,
    "1024": {
      "#": 45.5,
      Khách: 132.3,
      "Kết quả": 109.1,
      "Khách trả lời": 163.7,
      "Gửi lúc": 163.7,
      "Số căn": 100,
      "Người gửi": 163.7,
    },
    "1440": {
      "#": 55.8,
      Khách: 379.3,
      "Kết quả": 133.9,
      "Khách trả lời": 200.8,
      "Gửi lúc": 200.8,
      "Số căn": 122.7,
      "Người gửi": 200.8,
    },
  },
};
/** The numbers of this system at this size. One that has none is named, never passed over. */
function keptWidths(system: NodeJS.Platform, size: number): Record<string, number> {
  const kept = SENT_WIDTHS[system]?.[String(size)];
  if (!kept) throw new Error(`no widths are kept for ${system} at ${size}`);
  return kept;
}
/** The room a glyph takes may differ by a hair between two machines of one system. */
const HAIR_PX = 1;
const widthsOf = (page: Page): Promise<Record<string, number>> =>
  page
    .locator('[data-slot="data-region-body"] thead tr:first-child th[data-col-id]')
    .evaluateAll((all) =>
      Object.fromEntries(
        all.map((th) => [
          (
            th.querySelector('[data-slot="sheet-header"]')?.firstElementChild?.textContent ??
            th.textContent ??
            ""
          ).trim(),
          Math.round(th.getBoundingClientRect().width * 10) / 10,
        ]),
      ),
    );
function checkWidths(now: Record<string, number>, kept: Record<string, number>): void {
  expect(Object.keys(now)).toEqual(Object.keys(kept));
  const off = Object.entries(kept).filter(
    ([title, width]) => Math.abs(now[title]! - width) > HAIR_PX,
  );
  if (off.length > 0)
    throw new Error(
      `columns of another width: ${off.map(([title, width]) => `${title} ${now[title]} px, not ${width}`).join("; ")}`,
    );
}

test("the six columns of the list keep their widths; one that is off by two is named", async ({
  page,
}) => {
  await reach(page, "ready", SENT_STATES["ST-sent-ready"]!);
  await dungYen(page);
  const now = await widthsOf(page);
  console.log(`widths at ${page.viewportSize()!.width}: ${JSON.stringify(now)}`);
  checkWidths(now, keptWidths(process.platform, page.viewportSize()!.width));
  expect(() => checkWidths({ ...now, "Số căn": now["Số căn"]! + 2 }, now)).toThrow(
    /^columns of another width: Số căn /,
  );
  expect(() => keptWidths("win32", 414)).toThrow("no widths are kept for win32 at 414");
});

test("the keyboard alone: open a message, read it, go to the conversation", async ({ page }) => {
  await reach(page, "ready", SENT_STATES["ST-sent-ready"]!);
  const step = async (to: ReturnType<Page["locator"]>) => {
    for (let i = 0; i < 80 && !(await to.evaluate((el) => el === document.activeElement)); i++)
      await page.keyboard.press("Tab");
    await expect(to).toBeFocused();
  };
  // The grid is one stop, at every size of this screen: its arrows go from cell to cell.
  await step(page.locator('[data-slot="data-region-body"] table[tabindex="0"]').first());
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-slot="sent-text"]')).toBeVisible();
  const way = page.getByRole("link", { name: "Mở cuộc trò chuyện", exact: true });
  await step(way);
  await page.keyboard.press("Enter");
  // The sample company has no session, so the inbox asks to sign in first, and keeps where they were going. Asked of the page it
  // ends at: the address before that one stands for a moment only.
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/login" &&
      (url.searchParams.get("next") ?? "").startsWith("/inbox/4d415500-0013-"),
  );
});

test("the keyboard alone, in the drawer: every job the contract names, on the way to one message", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/inventory?zalo=buyers&role=BuyerAgent");
  await pageReady(page);
  await page.evaluate(() => sessionStorage.clear());
  expect(await sendByKeys(page)).toEqual(BY_KEYS);
});

const axe = async (page: Page) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .exclude("nextjs-portal")
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};
const AXE_PARTS = 6;
/**
 * The states in six parts, each on a clock of its own. Beside the open grid one reading of axe costs four times what it costs on a
 * phone: all the states one after another need more than eight minutes on CI at 1024 and 1440.
 */
const PARTS = Array.from({ length: AXE_PARTS }, (_, part) =>
  Object.entries(STATES).filter((_, n) => n % AXE_PARTS === part),
);
for (const colorScheme of ["light", "dark"] as const)
  for (const [part, states] of PARTS.entries())
    test(`axe, ${colorScheme} (${part + 1}/${AXE_PARTS})`, async ({ page }) => {
      test.setTimeout(300_000);
      await page.emulateMedia({ colorScheme });
      for (const [name, state] of states) {
        await reach(page, name, state);
        expect(await axe(page), name).toEqual([]);
        const shots = process.env["SHOTS_DIR"];
        const file = `${name.replace(/[^\p{L}\d]+/gu, "-")}-${page.viewportSize()!.width}-${colorScheme}`;
        if (shots) await chupAnh(page, { path: `${shots}/${file}.png` });
      }
      // Break: the same reading on a line made too faint.
      await reach(page, "record", SENT_STATES["ST-sent-record"]!);
      await suaTrang(page.locator('[data-slot="sent-text"]').first(), (el) => {
        el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
      });
      expect((await axe(page)).join()).toContain("color-contrast");
    });
