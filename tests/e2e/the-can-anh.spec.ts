// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-7 (the-can-va-anh-chu-gui, E9): the card of a unit and the photos an owner sends, on the inbox screen, and what the box that
// erases a person says of their photos, on the Contacts screen, in a browser, on made-up answers of the doors, at the four sizes: every state of the approved table says its words and stands still, axe WCAG 2.2 AA
// in light and dark, and the whole way by the keyboard alone. The doors themselves are measured with a database in
// tests/e2e-db/the-can-anh-*.spec.ts; that the states are those of the table, in tests/the-can-anh-bang-trang-thai.test.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { dungYen, pressAnswer } from "./dung-yen";
import { pressed } from "./hop-thu-du-lieu";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";
import { waitingProblems } from "./the-can-anh-cho";
import { LOW, over, rollToSend, sendShows } from "./the-can-anh-man-thap";
import {
  ADD,
  attach,
  box,
  cardOnBox,
  CODE,
  ERASE,
  ERASE_STATES,
  eraseBox,
  groups,
  LOST_UNDER_PHOTOS,
  MANY_PHOTOS,
  openDoors,
  openErase,
  openLarge,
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

for (const colorScheme of ["light", "dark"] as const)
  test(`a photo on its way has a place that is seen, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await reach(page, "photo-loading");
    const small = groups(page).locator('[data-slot="skeleton"]');
    expect(
      await waitingProblems(small, true),
      "a photo on its way is unseen or out of shape: in the group",
    ).toEqual([]);
    // Break: the place is of the grey of the talk behind it, as it was before the first round.
    await suaTrang(small.first(), (el) => {
      el.parentElement!.style.cssText = "background-color: var(--muted); border: 0";
    });
    expect((await waitingProblems(small, true)).join()).toContain("waiting photo 1 unseen");

    await open(page, {
      change: (talk, doors) => {
        STATES["photos"]!.change(talk, doors);
        doors.photos["p21/large"] = "never";
      },
    });
    await openLarge(page);
    const large = page.getByRole("dialog").locator('[data-slot="skeleton"]');
    await expect(large).toHaveCount(1);
    expect(
      await waitingProblems(large, false),
      "a photo on its way is unseen or out of shape: the large one",
    ).toEqual([]);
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
    await page.waitForTimeout(OWN_PRESS_MS + 50); // the card is read before «Gửi» takes a press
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

/** More lines than the card shows at once, so that it is as tall as a card ever is. */
const LONG = Array.from({ length: 12 }, (_, n) => `Dòng ${n + 1} của thẻ`).join("\n");
const longCard = (page: Page) =>
  page.route("**/conversations/t0/cards/**", (route) =>
    route.fulfill({
      json: {
        listingId: route.request().url().split("/").at(-1),
        code: CODE,
        text: LONG,
        digest: "b".repeat(64),
      },
    }),
  );
test("the column of a conversation scrolls only where it has no room", async ({ page }) => {
  await open(page, STATES["card-ready"]!);
  expect(await over(page), "without a card").toBe(0);
  await attach(page);
  expect(await over(page), "with a card").toBe(0);
  await longCard(page);
  await button(page, "Bỏ thẻ").click();
  await attach(page);
  await expect(cardOnBox(page)).toContainText("Dòng 1 của thẻ");
  expect(await over(page), "with the tallest card").toBe(0);
  expect(await sendShows(page)).toBe(true);
});

test("a low screen: «Gửi» is reached by hand and by keyboard, whatever the card", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "once: it sets the sizes itself");
  test.setTimeout(180_000);
  for (const [width, height] of LOW)
    for (const long of [false, true])
      for (const by of ["hand", "keyboard"] as const)
        await test.step(`${width}×${height}, ${long ? "the tallest card" : "a card"}, by ${by}`, async () => {
          const at = `${width}×${height}${long ? ", the tallest card" : ""}, by ${by}`;
          await page.setViewportSize({ width, height });
          const got = await open(page, STATES["card-ready"]!);
          if (long) await longCard(page);
          expect(await sendShows(page), `${at}: «Gửi» without a card`).toBe(true);
          await attach(page);
          await box(page).fill("Em gửi chị");
          const lost = `«Gửi» is out of reach: ${at}`;
          if (by === "hand") await rollToSend(page, lost);
          else await tabTo(page, button(page, "Gửi"), "«Gửi»");
          await expect.poll(() => sendShows(page), { message: lost }).toBe(true);
          if (by === "hand") {
            const { x, y, width: w, height: h } = (await button(page, "Gửi").boundingBox())!;
            await page.mouse.click(x + w / 2, y + h / 2);
          } else await page.keyboard.press("Enter");
          await expect(cardOnBox(page)).toHaveCount(0);
          expect(pressed(got).map(({ path }) => path)).toEqual(["/conversations/t0/messages"]);
          expect(pressed(got)[0]!.body).toMatchObject({
            text: "Em gửi chị",
            card: { digest: (long ? "b" : "a").repeat(64) },
          });
        });
});

test("the keyboard of a phone opens over a card: «Gửi» is still reached, above it", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "once: it sets the size itself");
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, STATES["card-ready"]!);
  await longCard(page);
  await attach(page);
  await box(page).fill("Em gửi chị");
  expect(await sendShows(page)).toBe(true);
  // What a phone does: the visible part gets shorter, the page stays as tall as it was.
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport!, "height", { value: 430, configurable: true });
    window.visualViewport!.dispatchEvent(new Event("resize"));
  });
  await expect(page.locator('[data-slot="fill-frame"][data-keyboard]')).toBeVisible();
  await rollToSend(page, "«Gửi» is out of reach: under the keyboard");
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
  await pressAnswer(button(page, "Gửi"));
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

// The words about the photos stand over the message that did not go: as they come, its «Gửi lại» is somewhere else.
test("a line about photos comes over a lost message: a press on its way there sends nothing", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const { width, height } = page.viewportSize()!;
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/messages")) sent.push(r.url());
  });
  // A long list goes back to its end as it grows, and the button with it; under a short one the button really goes elsewhere, and
  // there the screen, not the lines, could set the height of the list.
  for (const short of [false, true])
    await test.step(short ? "a short list" : "a list as the screen has it", async () => {
      await page.setViewportSize({ width, height: short ? 2000 : height });
      await open(page, LOST_UNDER_PHOTOS);
      sent.length = 0;
      const again = button(page, "Gửi lại");
      await expect(again).toHaveCount(1);
      await expect(again).toBeInViewport();
      await dungYen(page);
      // The lines themselves were new a moment ago, and hold it too: only what comes from here on is measured.
      await page.waitForTimeout(OWN_PRESS_MS);
      const before = (await again.boundingBox())!.y;
      const from = await page.evaluate(() => {
        const lines = () => {
          const all = [...document.querySelectorAll("[data-slot=message-scroller-item]")];
          const ends = all.map((line) => line.getBoundingClientRect());
          return ends.at(-1)!.bottom - ends[0]!.top;
        };
        const at = { high: lines(), grown: 0, pressed: 0 };
        (window as unknown as { at: typeof at }).at = at;
        const look = () => {
          const now = lines();
          if (now !== at.high) at.grown = performance.now();
          at.high = now;
          requestAnimationFrame(look);
        };
        look();
        document.addEventListener("pointerdown", (e) => (at.pressed = e.timeStamp), true);
        const screen = document.querySelector("[data-slot=message-scroller-viewport]")!;
        return { high: at.high, screen: screen.clientHeight };
      });
      if (short)
        expect(from.high, "the list is no shorter than the screen").toBeLessThan(from.screen);
      await button(page, ADD).click();
      await expect(groups(page)).toContainText("Đã vào 2/3 ảnh.", SOON);
      const { x, y, width: wide, height: high } = (await again.boundingBox())!;
      await page.mouse.click(x + wide / 2, y + high / 2);
      const at = await page.evaluate(
        () => (window as unknown as { at: { high: number; grown: number; pressed: number } }).at,
      );
      expect(at.high, "the list is as high as before, so nothing is measured").not.toBe(from.high);
      if (short) expect(y, "the button did not move, so nothing is measured").not.toBe(before);
      expect(at.pressed - at.grown, "pressed too late to measure anything").toBeLessThan(
        OWN_PRESS_MS,
      );
      await page.waitForTimeout(300);
      expect(sent, "sent again by a press on its way to what stood there").toEqual([]);
      await page.waitForTimeout(OWN_PRESS_MS);
      await again.click();
      await expect.poll(() => sent.length).toBe(1);
    });
});

// An erase cannot be undone, and the list of the photos comes by itself while the person may be on the way to «Thôi».
test("«Thôi» in the erase box: where it stood while the photos were read, nothing erases", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const { width: w, height: h } = page.viewportSize()!;
  // Also a phone whose browser still shows its bars: there «Thôi» stands under the button that erases, not beside it.
  const sizes = [
    [w, h],
    [360, 616],
    [360, 554],
  ] as const;
  const lists = {
    none: ERASE_STATES["contacts-erase-no-photos"]!.photos,
    some: ERASE_STATES["contacts-erase-photos"]!.photos,
    many: MANY_PHOTOS,
  };
  for (const [wide, high] of sizes)
    for (const [which, photos] of Object.entries(lists))
      await test.step(`${which}, ${wide}×${high}`, async () => {
        await page.setViewportSize({ width: wide, height: high });
        await page.unrouteAll({ behavior: "ignoreErrors" });
        await page.goto("/contacts?role=TeamLead&photos=1");
        await regionReady(page);
        await pageReady(page);
        const sent: string[] = [];
        page.on("request", (r) => {
          if (r.method() === "POST" && r.url().includes("/erase")) sent.push(r.url());
        });
        let answer = () => {};
        await openErase(page, { photos }, new Promise<void>((done) => (answer = done)));
        const cancel = eraseBox(page).getByRole("button", { name: "Thôi", exact: true });
        const erase = eraseBox(page).getByRole("button", { name: ERASE, exact: true });
        await expect(eraseBox(page).getByRole("status")).toBeVisible();
        await expect(erase, "erase before the list is read").toHaveCount(0);
        await dungYen(page);
        const stood = (await cancel.boundingBox())!;
        const shots = process.env["SHOTS_DIR"];
        if (shots && which === "some")
          await chupAnh(page, { path: `${shots}/contacts-erase-reading-${wide}x${high}.png` });
        expect(stood.y + stood.height, "«Thôi» is out of the screen").toBeLessThanOrEqual(high);
        answer();
        await expect(erase).toBeVisible();
        await dungYen(page);
        const now = (await erase.boundingBox())!;
        const apart =
          now.x >= stood.x + stood.width ||
          now.x + now.width <= stood.x ||
          now.y >= stood.y + stood.height ||
          now.y + now.height <= stood.y;
        expect(apart, "the button that erases comes to where «Thôi» stood").toBe(true);
        // Slower than the pause: only the place keeps this press from erasing.
        await page.waitForTimeout(OWN_PRESS_MS + 100);
        await page.mouse.click(stood.x + stood.width / 2, stood.y + stood.height / 2);
        await page.waitForTimeout(300);
        expect(sent, "a press meant for «Thôi» erased").toEqual([]);
      });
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
