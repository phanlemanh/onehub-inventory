// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-6 (tra-loi-thanh-ket-qua-goi): the suggestion under an owner's message in a browser, on made-up answers of its doors, at the
// four sizes: every row of the state table (tests/goi-y-tra-loi-chu.test.ts holds that none is left out), the keyboard alone,
// somebody who writes or reads further up while it comes, and axe WCAG 2.2 AA in light and dark. The doors themselves are measured
// with a database in tests/e2e-db/goi-y-tra-loi-*.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { answerable, dungYen } from "./dung-yen";
import { callGone, panel, saveCall } from "./goi-y-tra-loi-cuoc-goi";
import { heldOn } from "./goi-y-tra-loi-doc-trang";
import {
  callOfUnit,
  four,
  line,
  lowered,
  one,
  RECORD,
  STATES,
  suggests,
} from "./goi-y-tra-loi-trang-thai";
import { came, doors, pressed, said, type Said } from "./hop-thu-du-lieu";
import type { State } from "./hop-thu-trang-thai";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });
const log = (page: Page) => page.getByRole("log");
const card = (page: Page) => page.getByRole("group", { name: "Gợi ý từ tin này" });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function open(page: Page, all: Said, path = "/inbox/c0") {
  const got = await doors(page, all);
  await page.goto(`${path}?role=ListAgent`);
  await pageReady(page);
  await expect(box(page)).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  return got;
}

/** What goes may fade for a moment; held longer than this, it is still there. */
const GONE_MS = 5_000;
/** No element of the page says one of these alone, drawn or not. */
async function goneFrom(page: Page, name: string, words: readonly string[]) {
  for (const gone of words)
    await expect
      .poll(async () => (await heldOn(page)).includes(gone), {
        message: `${name} still holds ${gone}`,
        timeout: GONE_MS,
      })
      .toBe(false);
}

/** Comes to a state of the table and reads its words. */
async function reach(page: Page, name: string, state: State) {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const all = said(state.change);
  await open(page, all, state.path);
  await state.then?.(page, all);
  const words = () => page.evaluate(() => document.body.innerText);
  for (const sentence of state.says)
    await expect
      .poll(words, `state sentence differs: ${name}: ${String(sentence)}`)
      [typeof sentence === "string" ? "toContain" : "toMatch"](sentence as string & RegExp);
  for (const gone of state.hides ?? [])
    expect((await words()).split("\n"), `${name} still shows ${gone}`).not.toContain(gone);
  await goneFrom(page, name, state.hides ?? []);
  await expect(
    page.locator('[data-slot="fill-frame"]').locator("button:disabled, [aria-disabled=true]"),
    `${name}: a dimmed button`,
  ).toHaveCount(0);
}
/** The page scrolls neither way, and nothing under the message reaches past the window. */
const frame = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const wide = [
      ...document.querySelectorAll('[data-slot="reply-block"], [data-slot="reply-block"] *'),
    ];
    return {
      sideways: root.scrollWidth - root.clientWidth,
      down: root.scrollHeight - root.clientHeight,
      wide: wide.filter((el) => el.getBoundingClientRect().right > root.clientWidth + 1).length,
    };
  });
const STILL = { sideways: 0, down: 0, wide: 0 };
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
  test(`every state says its words and stands still, axe, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme });
    for (const [name, state] of Object.entries(STATES))
      await test.step(name, async () => {
        await reach(page, name, state);
        expect(await frame(page), name).toEqual(STILL);
        const at = await box(page).boundingBox();
        expect(at!.y + at!.height, name).toBeLessThanOrEqual(page.viewportSize()!.height);
        if (state.sameLook) return;
        expect(await axe(page), name).toEqual([]);
        const shots = process.env["SHOTS_DIR"];
        if (shots)
          await chupAnh(page, { path: `${shots}/${name}-${width(page)}-${colorScheme}.png` });
      });
  });

test("break: a line under the message wider than the window is caught", async ({ page }) => {
  await reach(page, "kept", STATES["kept"]!);
  await suaTrang(card(page), (el) => {
    el.style.width = "3000px";
  });
  expect((await frame(page)).wide).toBeGreaterThan(0);
});

// The oldest of fifty messages: `innerText` does not read it.
test("break: a word that must be gone, in a message far above the window, is caught", async ({
  page,
}) => {
  const all = said(({ talks }) => void (talks["c9"]!.entries[0] = came(1, "Bỏ qua", 3599)));
  await open(page, all, "/inbox/c9");
  const oldest = log(page).getByText("Bỏ qua", { exact: true });
  await expect(oldest).toHaveCount(1);
  await expect(oldest).not.toBeInViewport();
  await expect(goneFrom(page, "c9", ["Bỏ qua"])).rejects.toThrow("c9 still holds Bỏ qua");
});

/** Goes there by the keyboard, as somebody without a mouse does. */
async function tabTo(page: Page, to: Locator, what: string): Promise<void> {
  const here = () => to.evaluate((el) => el.contains(document.activeElement));
  for (let i = 0; i < 80 && !(await here()); i++) await page.keyboard.press("Tab");
  await expect(to, `the keyboard never comes to ${what}`).toBeFocused();
}
const recorded = (got: Awaited<ReturnType<typeof open>>) =>
  pressed(got).filter(({ path }) => path === RECORD);

test("the keyboard alone: record", async ({ page }) => {
  const all = said(one(lowered));
  all.told = { recorded: line({ outcome: "PriceLowered", price: lowered.to }) };
  const got = await open(page, all);
  await expect(card(page)).toBeVisible();
  await tabTo(page, button(page, "Ghi kết quả"), "the press");
  await answerable(button(page, "Ghi kết quả"));
  await page.keyboard.press("Enter");
  await expect(log(page).getByText(/Đã ghi cho SA5 12\.08: Hạ giá còn 4,1 tỷ/)).toBeVisible();
  // The button is gone: the keyboard goes on from what became of it.
  await expect(page.locator("[data-fresh]")).toBeFocused();
  expect(recorded(got)).toHaveLength(1);
  expect(recorded(got)[0]!.body).toMatchObject({
    ...{ as: "offered", outcome: "PriceLowered", price: lowered.to },
  });
});

test("the keyboard alone: edit, then save", async ({ page }) => {
  const all = said(one(lowered));
  all.told = { recorded: line({ outcome: "PriceLowered", price: 4_150_000_000 }) };
  const got = await open(page, all);
  await expect(card(page)).toBeVisible();
  await tabTo(page, button(page, "Sửa"), "«Sửa»");
  await answerable(button(page, "Sửa"));
  await page.keyboard.press("Enter");
  await callOfUnit(page);
  await tabTo(page, panel(page).getByRole("textbox", { name: "Giá mới" }), "the price");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("4,15 tỷ");
  await tabTo(page, saveCall(page), "«Lưu»");
  await page.keyboard.press("Enter");
  await callGone(page);
  await expect(log(page).getByText(/Đã ghi cho SA5 12\.08/)).toBeVisible();
  expect(recorded(got).map(({ body }) => body)).toMatchObject([
    { as: "edited", change: { outcome: "PriceLowered", listPrice: 4_150_000_000 } },
  ]);
});

test("the keyboard alone: set aside, and choose the fourth unit", async ({ page }) => {
  const got = await open(page, said(one()));
  await expect(card(page)).toBeVisible();
  await tabTo(page, button(page, "Bỏ qua"), "«Bỏ qua»");
  await answerable(button(page, "Bỏ qua"));
  await page.keyboard.press("Enter");
  await expect(card(page)).toHaveCount(0);
  // The conversation as a whole: the frame that scrolls is what takes the keyboard, and the log stands in it.
  const around = page.locator('[data-slot="message-scroller-viewport"]').filter({ has: log(page) });
  await expect(around, "the keyboard lost its place").toBeFocused();
  expect(pressed(got).map(({ path }) => path)).toEqual(["/conversations/t0/reply/dismiss"]);

  await page.unrouteAll({ behavior: "ignoreErrors" });
  const all = said(suggests(four));
  all.told = { recorded: line({ unitCode: "S9 09.09" }) };
  const again = await open(page, all);
  await expect(card(page)).toBeVisible();
  await tabTo(page, button(page, "Căn khác"), "«Căn khác»");
  await answerable(button(page, "Căn khác"));
  await page.keyboard.press("Enter");
  await expect(button(page, "Ghi cho S9 09.09 · 4,2 tỷ")).toBeFocused();
  // Enter pressed twice: the second one belongs to «Căn khác», and records nothing.
  await page.keyboard.press("Enter");
  await answerable(button(page, "Ghi cho S9 09.09 · 4,2 tỷ"));
  expect(recorded(again), "recorded for a unit nobody chose").toHaveLength(0);
  await page.keyboard.press("Enter");
  await expect(log(page).getByText(/Đã ghi cho S9 09\.09/)).toBeVisible();
  expect(recorded(again)).toHaveLength(1);
});

/** The machine is still reading, and is done as soon as `ready` is called. */
async function comesLater(page: Page, path: string, under?: number) {
  const all = said();
  all.reply = { suggestion: null, again: 500 };
  await open(page, all, path);
  return {
    ready: () =>
      suggests({ kind: "pick", offers: four.kind === "pick" ? four.offers : [] }, under)(all),
  };
}

test("somebody writes while it comes: their words and the focus stay", async ({ page }) => {
  const machine = await comesLater(page, "/inbox/c0");
  await box(page).focus();
  await page.keyboard.type("Dạ em ");
  machine.ready();
  await expect(card(page)).toBeVisible();
  await expect(box(page), "focus stolen").toBeFocused();
  await page.keyboard.type("nghe chị");
  await expect(box(page), "focus stolen").toHaveValue("Dạ em nghe chị");
});

test("somebody reads further up while it comes: the place stays", async ({ page }) => {
  // The tenth conversation is a whole page of messages, the last of the owner at 49.
  const machine = await comesLater(page, "/inbox/c9", 49);
  const frame = page.locator('[data-slot="message-scroller-viewport"]').filter({ has: log(page) });
  const scrolled = () => frame.evaluate((el) => Math.round(el.scrollTop));
  await expect.poll(scrolled, "there is nothing to scroll").toBeGreaterThan(600);
  await dungYen(page);
  const end = await scrolled();
  await log(page).hover();
  await page.mouse.wheel(0, -500);
  // The wheel works a moment after it was turned: measured before that, the reader's own move would look like ours.
  await expect.poll(scrolled, "the wheel did nothing").toBeLessThan(end - 100);
  const stopped = async () => {
    let last = -1;
    await expect
      .poll(async () => last === (last = await scrolled()), {
        message: "it never stops moving",
        intervals: [300],
      })
      .toBe(true);
  };
  await stopped();
  // Where on the screen the message being read stands. How far the frame is scrolled is no measure of it: messages out of
  // sight get their real height only as they come near.
  const reading = await frame.evaluateHandle((el) => {
    const box = el.getBoundingClientRect();
    return [...el.querySelectorAll('[data-slot="message-scroller-item"]')].find(
      (item) => item.getBoundingClientRect().bottom > box.y + box.height / 2,
    )!;
  });
  const place = () => reading.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const before = await place();
  machine.ready();
  await expect(card(page)).toBeAttached();
  await dungYen(page);
  await stopped();
  expect(await place(), "the reader was moved").toBe(before);
});
