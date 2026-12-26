// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-7 (the-can-va-anh-chu-gui, E9): the card of a unit and the photos an owner sends, on the inbox screen, and what the box that
// erases a person says of their photos, on the Contacts screen, in a browser, on made-up answers of the doors, at the four sizes: every state of the approved table says its words and stands still, axe WCAG 2.2 AA
// in light and dark, and the whole way by the keyboard alone. The doors themselves are measured with a database in
// tests/e2e-db/the-can-anh-*.spec.ts; that the states are those of the table, in tests/the-can-anh-bang-trang-thai.test.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { pressed } from "./hop-thu-du-lieu";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";
import {
  box,
  cardOnBox,
  CODE,
  ERASE_STATES,
  eraseBox,
  groups,
  openDoors,
  openErase,
  STATES,
  TALK,
} from "./the-can-anh-trang-thai";

const NAMES = [...Object.keys(STATES), ...Object.keys(ERASE_STATES)];

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** The screen reads its conversation again every three seconds; a sentence that never comes is red by itself. */
const SOON = { timeout: 15_000 };
const width = (page: Page) => page.viewportSize()?.width ?? 0;

async function open(page: Page, state: Pick<(typeof STATES)[string], "change" | "role">) {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const got = await openDoors(page, state);
  await page.goto(`${TALK}?role=${state.role ?? "ListAgent"}`);
  await pageReady(page);
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  return got;
}

/**
 * Comes to a state of the table and reads its words, on the screen and as a screen reader reads its buttons. Without `names`
 * a button that has none is left for axe to find.
 */
async function reach(page: Page, name: string, { names = true } = {}) {
  const erase = ERASE_STATES[name];
  const state = erase ?? STATES[name]!;
  if (erase) {
    await page.unrouteAll({ behavior: "ignoreErrors" });
    await page.goto("/contacts?role=TeamLead&photos=1");
    await regionReady(page);
    await pageReady(page);
    await openErase(page, erase);
  } else {
    await open(page, STATES[name]!);
    await STATES[name]!.then?.(page);
  }
  const words = () => page.evaluate(() => document.body.innerText);
  for (const want of state.says)
    await expect
      .poll(words, { ...SOON, message: `state sentence differs: ${name}: ${String(want)}` })
      [typeof want === "string" ? "toContain" : "toMatch"](want as string & RegExp);
  for (const want of (names && state.names) || [])
    await expect(
      page.getByRole("button", { name: want, exact: true }),
      `state sentence differs: ${name}: the name ${String(want)}`,
    ).toHaveCount(1);
  for (const none of erase?.lacks ?? [])
    await expect(
      page.getByRole("button", { name: none, exact: true }),
      `state sentence differs: ${name}: a button ${none}`,
    ).toHaveCount(0);
  for (const gone of state.hides ?? [])
    await expect
      .poll(words, { ...SOON, message: `${name} still shows ${String(gone)}` })
      .not[typeof gone === "string" ? "toContain" : "toMatch"](gone as string & RegExp);
  await expect(
    page
      .locator('[data-slot="fill-frame"], [role=dialog]')
      .locator("button:disabled, [aria-disabled=true]"),
    `${name}: a dimmed button`,
  ).toHaveCount(0);
}

/** The page scrolls neither way, and nothing of the frame, of a dialog or of a menu reaches past the window. */
const frame = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const parts = ['[data-slot="fill-frame"]', "[role=dialog]", "[role=menu]"];
    const wide = [...document.querySelectorAll(parts.map((of) => `${of}, ${of} *`).join())].filter(
      (el) => {
        // The units of the owner are one line that scrolls sideways by itself; nothing else may.
        if (el.closest('[data-slot="unit-strip"]')) return false;
        const { left, right, width: w } = el.getBoundingClientRect();
        return w > 0 && (right > root.clientWidth + 1 || left < -1);
      },
    );
    return {
      sideways: root.scrollWidth - root.clientWidth,
      down: root.scrollHeight - root.clientHeight,
      wide: wide.map((el) => el.getAttribute("data-slot") ?? el.tagName),
    };
  });
const STILL = { sideways: 0, down: 0, wide: [] };

test("every state says its words and stands still", async ({ page }) => {
  test.setTimeout(300_000);
  for (const name of NAMES)
    await test.step(name, async () => {
      await reach(page, name);
      await dungYen(page);
      expect(await frame(page), name).toEqual(STILL);
      const at = await (name in ERASE_STATES ? eraseBox(page) : box(page)).boundingBox();
      expect(at!.y + at!.height, `${name}: the box is cut`).toBeLessThanOrEqual(
        page.viewportSize()!.height,
      );
    });
});

test("break: an element wider than the window is caught", async ({ page }) => {
  await open(page, STATES["photos"]!);
  await suaTrang(groups(page), (group) => {
    const wide = document.createElement("div");
    wide.dataset["slot"] = "too-wide";
    wide.style.cssText = "flex: none; width: 3000px";
    group.append(wide);
  });
  expect((await frame(page)).wide).toContain("too-wide");
});

const focused = (to: Locator) => to.evaluate((el) => el === document.activeElement);
/** Goes there by the keyboard, as somebody without a mouse does. */
async function tabTo(page: Page, to: Locator, what: string, key = "Tab"): Promise<void> {
  await expect(to).toBeVisible();
  for (let i = 0; i < 80 && !(await focused(to)); i++) await page.keyboard.press(key);
  await expect(to, `the keyboard never comes to ${what}`).toBeFocused();
}
const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: true });

test("the keyboard alone: attach a unit, drop it, attach it again, send", async ({ page }) => {
  const got = await open(page, STATES["card-ready"]!);
  const attach = button(page, "Kèm căn");
  await tabTo(page, attach, "«Kèm căn»");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(attach, "closing the menu loses the place").toBeFocused();
  const pick = async () => {
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(cardOnBox(page)).toContainText(CODE);
  };
  await pick();
  await tabTo(page, button(page, "Bỏ thẻ"), "«Bỏ thẻ»", "Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(cardOnBox(page)).toHaveCount(0);
  await expect(attach, "dropping the card loses the place").toBeFocused();
  await pick();
  await tabTo(page, box(page), "the words", "Shift+Tab");
  await page.keyboard.type("Em gửi chị");
  await tabTo(page, button(page, "Gửi"), "«Gửi»");
  await page.keyboard.press("Enter");
  await expect(cardOnBox(page)).toHaveCount(0);
  expect(pressed(got).map(({ path }) => path)).toEqual(["/conversations/t0/messages"]);
  expect(pressed(got)[0]!.body).toMatchObject({
    text: "Em gửi chị",
    card: { digest: "a".repeat(64) },
  });
});

test("a card on its way: the words wait for it, at every size", async ({ page }) => {
  const got = await open(page, STATES["card-ready"]!);
  await page.route("**/conversations/t0/cards/**", async (route) => {
    await new Promise((later) => setTimeout(later, 3_000));
    await route.fallback();
  });
  await box(page).fill("Em gửi chị");
  await button(page, "Kèm căn").click();
  await page.getByRole("menuitem").click();
  const coming = page.locator("[data-slot=card-coming]");
  await expect(coming).toContainText(`${CODE}Đang lấy thẻ…`);
  await button(page, "Gửi").click();
  const why = page.getByText("Chưa lấy xong thẻ nên tin chưa đi. Xem thẻ rồi bấm «Gửi».");
  await expect(why).toBeVisible();
  expect(await frame(page)).toEqual(STILL);
  await expect(cardOnBox(page)).toContainText(CODE);
  await expect(coming).toHaveCount(0);
  await expect(why).toHaveCount(0);
  expect(pressed(got), "the words went without the card").toEqual([]);
  await expect(box(page)).toHaveValue("Em gửi chị");
  await button(page, "Gửi").click();
  await expect(cardOnBox(page)).toHaveCount(0);
  expect(pressed(got)).toHaveLength(1);
  expect(pressed(got)[0]!.body).toMatchObject({ card: { digest: "a".repeat(64) } });
});

test("the keyboard alone: a photo large, the next one, back, then all of them into a unit", async ({
  page,
}) => {
  const got = await open(page, STATES["photos-units"]!);
  const first = button(page, /^Ảnh 1\/3 /);
  await tabTo(page, first, "the first photo");
  await page.keyboard.press("Enter");
  const large = page.getByRole("dialog");
  await expect(large.getByRole("heading")).toContainText("Ảnh 1/3");
  // The focus comes in some 10 ms after the box, sooner than a hand can press again but not sooner than this test.
  await expect
    .poll(() => large.evaluate((el) => el.contains(document.activeElement)), {
      message: "the focus never comes into the photo",
    })
    .toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(large.getByRole("heading")).toContainText("Ảnh 2/3");
  await tabTo(page, large.getByRole("button", { name: "Ảnh trước" }), "«Ảnh trước»");
  await page.keyboard.press("Enter");
  await expect(large.getByRole("heading")).toContainText("Ảnh 1/3");
  await page.keyboard.press("Escape");
  await expect(large).toHaveCount(0);
  await expect(first, "closing the photo loses the place").toBeFocused();

  await tabTo(page, button(page, "Thêm 3 ảnh vào căn…"), "the button of the group");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(groups(page)).toContainText(`Đã vào ảnh của căn ${CODE}`, SOON);
  expect(pressed(got).map(({ path }) => path)).toEqual(
    [21, 22, 23].map((n) => `/photos/p${n}/listings`),
  );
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
for (const colorScheme of ["light", "dark"] as const)
  test(`axe, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(420_000);
    await page.emulateMedia({ colorScheme });
    for (const name of NAMES) {
      await reach(page, name, { names: false });
      const faults = await axe(page);
      // The rule first, so that a red run says which one.
      expect(faults, `axe ${faults[0] ?? "finds nothing"}: ${name}`).toEqual([]);
      const shots = process.env["SHOTS_DIR"];
      if (shots)
        await chupAnh(page, { path: `${shots}/${name}-${width(page)}-${colorScheme}.png` });
    }
    await reach(page, "photos");
    // Break: the same reading on words made too faint.
    await suaTrang(page.getByRole("log").getByText("Em xem ảnh nhà nhé"), (el) => {
      el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
    });
    expect((await axe(page)).join()).toContain("color-contrast");
  });
