// mo-khoa-gui-khong-trung-nut: «Đúng là họ nhắn» writes that somebody was called, and nothing takes that back. The dialog comes up
// under the finger that opened it, so on a phone that button never stands where «Mở khoá gửi» stood, at any height of the window
// and with any sentence of the lock: a second tap there, however late, confirms nothing.
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { holdClock, middleOf } from "./bam-dup";
import { dungYen } from "./dung-yen";
import { doors, said } from "./hop-thu-du-lieu";
import { MORE_STATES } from "./hop-thu-nhieu-nguoi";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

const YES = "Đúng là họ nhắn";
const UNSURE = "Chưa chắc";
/** A short sentence of the lock, a middle one and the longest: the button that opens stands lower or higher by it. */
const REASONS = ["merged-nobody", "late-message", "merged-late"];
/** A phone with the bars of its browser and without, a low one, and one lying on its side. */
const SIZES = [320, 360, 393, 430].flatMap((width) =>
  [500, 580, 616, 710, 900].map((height) => ({ width, height })),
);
const LYING = [{ width: 640, height: 360 }];
const opener = (page: Page) => page.getByRole("button", { name: "Mở khoá gửi", exact: true });
const answer = (page: Page, name: string) =>
  page.getByRole("dialog").getByRole("button", { name, exact: true });
const target = (button: Locator) =>
  button.locator('xpath=ancestor-or-self::*[@data-slot="touch-target"][1]');

/** The page is laid out anew after its window changes: a place read, or a tap made, before that is of the window of before. */
const settled = (page: Page, size: { width: number; height: number }) =>
  opener(page).evaluate(async (button, { width, height }) => {
    const place = () => {
      const { x, y } = button.getBoundingClientRect();
      return `${innerWidth === width && innerHeight === height} ${x} ${y}`;
    };
    const STILL_FRAMES = 15;
    for (let was = "", still = 0; still < STILL_FRAMES;) {
      await new Promise(requestAnimationFrame);
      const now = place();
      still = now === was && now.startsWith("true") ? still + 1 : 0;
      was = now;
    }
  }, size);

async function come(page: Page, why: string) {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const state = MORE_STATES["call-card"]!;
  const got = await doors(
    page,
    said((all) => {
      state.change!(all);
      Object.assign(all.talks["c0"]!, { lock: { why, call: "mine", sure: true } });
    }),
  );
  await page.goto(`${state.path}?role=${state.role}`);
  await pageReady(page);
  await expect(opener(page)).toBeVisible();
  return () => got.filter(({ path }) => path.endsWith("/unlock")).length;
}

/** The buttons of the dialog's foot whose words do not fit in them, or that reach out of the dialog. */
const cut = (page: Page) =>
  page.getByRole("dialog").evaluate((dialog) => {
    const edge = dialog.getBoundingClientRect();
    return [...dialog.querySelectorAll('[data-slot="dialog-footer"] button')]
      .filter((el) => {
        const { left, right } = el.getBoundingClientRect();
        return el.scrollWidth > el.clientWidth || left < edge.left || right > edge.right;
      })
      .map((el) => el.textContent);
  });

/** Whether a button of a notice stands at the end of its line, beside the sentence, and not under it. */
const beside = (button: Locator) =>
  button.evaluate((el) => {
    const says = el.closest("[role=status]")!.querySelector(":scope > span")!;
    const [mine, sentence] = [el.getBoundingClientRect(), says.getBoundingClientRect()];
    return mine.left >= sentence.right && mine.top < sentence.bottom;
  });

/** One line of words on a button of the dialog, with its room above and under them. */
const ONE_LINE = 34;

test.use({ hasTouch: true, isMobile: true });
test.beforeEach(({ page: _page }, info) =>
  test.skip(info.project.name !== "360", "sizes of its own"),
);

for (const why of REASONS)
  test(`${why}: the button that confirms never stands where the one that opens stood`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(SIZES[0]!);
    await come(page, why);
    for (const size of [...SIZES, ...LYING]) {
      await page.setViewportSize(size);
      await settled(page, size);
      const from = (await target(opener(page)).boundingBox())!;
      await opener(page).click();
      await expect(answer(page, YES)).toBeVisible();
      await dungYen(page);
      const to = (await answer(page, YES).boundingBox())!;
      const apart =
        to.x >= from.x + from.width ||
        from.x >= to.x + to.width ||
        to.y + to.height <= from.y ||
        to.y >= from.y + from.height;
      const at = `${size.width}x${size.height}: ${JSON.stringify({ from, to })}`;
      expect(await cut(page), `words of a button are cut off, ${at}`).toEqual([]);
      expect(to.height, `«${YES}» takes two lines, ${at}`).toBeLessThan(ONE_LINE);
      expect(apart, `«${YES}» stands where «Mở khoá gửi» stood, ${at}`).toBe(true);
      // By key: a press on «Chưa chắc» lies where the next one on the opener does, and `second-press.ts` would rightly drop that one.
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

for (const percent of [125, 150])
  test(`words at ${percent}%: neither button is cut off, and they stand on their own sides`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 616 });
    await come(page, "merged-late");
    await themKieu(page, { content: `html { font-size: ${percent}% !important; }` });
    for (const width of [320, 360]) {
      const size = { width, height: 616 };
      await page.setViewportSize(size);
      await settled(page, size);
      const from = (await target(opener(page)).boundingBox())!;
      await opener(page).click();
      await expect(answer(page, YES)).toBeVisible();
      await dungYen(page);
      const to = (await answer(page, YES).boundingBox())!;
      const at = `${width}, ${percent}%: ${JSON.stringify({ from, to })}`;
      expect(await cut(page), `large words push a button out, ${at}`).toEqual([]);
      expect(to.x, `«${YES}» reaches over the side of «Mở khoá gửi», ${at}`).toBeGreaterThanOrEqual(
        from.x + from.width,
      );
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

for (const size of [
  { width: 640, height: 812 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1504, height: 812 },
])
  test(`${size.width}x${size.height}: a wide screen keeps the button that confirms on the right`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await come(page, "merged-late");
    await settled(page, size);
    const from = (await target(opener(page)).boundingBox())!;
    const ended = await beside(opener(page));
    await opener(page).click();
    await expect(answer(page, YES)).toBeVisible();
    await dungYen(page);
    const [yes, unsure] = await Promise.all(
      [YES, UNSURE].map(async (name) => (await answer(page, name).boundingBox())!),
    );
    const says = JSON.stringify({ yes, unsure });
    expect(yes!.x, `«${YES}» left the right side of a wide screen: ${says}`).toBeGreaterThan(
      unsure!.x + unsure!.width - 1,
    );
    expect(ended, "«Mở khoá gửi» left the end of its line on a wide screen").toBe(true);
    const over = yes!.x < from.x + from.width && from.x < yes!.x + yes!.width;
    const level = yes!.y < from.y + from.height && from.y < yes!.y + yes!.height;
    expect(over && level, `«${YES}» comes up over «Mở khoá gửi»: ${says}`).toBe(false);
  });

test("another notice of the inbox keeps its button beside the sentence on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const state = MORE_STATES["locked"]!;
  await doors(page, said(state.change!));
  await page.goto(`${state.path}?role=ListAgent`);
  await pageReady(page);
  const find = page.getByRole("button", { name: "Tìm trên Zalo", exact: true });
  expect(await beside(find), "the button of another notice went under its sentence").toBe(true);
});

/** Holds the number back until it is let go, so that the dialog can be looked at while it reads. */
async function slowNumber(page: Page) {
  let come = () => {};
  const held = new Promise<void>((done) => (come = done));
  await page.route("**/unlock", async (route) => {
    if (route.request().method() === "GET") await held;
    await route.fallback();
  });
  return come;
}

for (const { width, height } of [
  { width: 320, height: 500 },
  { width: 360, height: 580 },
  { width: 360, height: 616 },
  { width: 430, height: 710 },
])
  test(`${width}x${height}: the button that confirms does not come up where «Đóng» stood`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await come(page, "merged-late");
    const letCome = await slowNumber(page);
    await opener(page).click();
    const foot = page.getByRole("dialog").locator('[data-slot="dialog-footer"]');
    const shut = foot.getByRole("button", { name: "Đóng", exact: true });
    await expect(shut).toBeVisible();
    await expect(answer(page, YES), "it can be pressed before there is a number").toHaveCount(0);
    await dungYen(page);
    const was = (await shut.boundingBox())!;
    letCome();
    await expect(answer(page, YES)).toBeVisible();
    await dungYen(page);
    const [yes, unsure] = await Promise.all(
      [YES, UNSURE].map(async (name) => (await answer(page, name).boundingBox())!),
    );
    // The dialog grows with its words, so the row of buttons moves up or down; which side each stands on does not change.
    const says = JSON.stringify({ was, yes, unsure });
    expect(yes!.x, `«${YES}» reaches under «Đóng»: ${says}`).toBeGreaterThanOrEqual(
      was.x + was.width,
    );
    expect([unsure!.x, unsure!.width], `the button that closes moved aside: ${says}`).toEqual([
      was.x,
      was.width,
    ]);
  });

// Where the fault was measured: at these heights the middle of the opener lay under «Đúng là họ nhắn».
for (const [why, height] of [
  ["merged-nobody", 530],
  ["late-message", 590],
  ["merged-late", 620],
] as const)
  test(`${why}, 360x${height}: a late second tap at the place of the first writes nothing`, async ({
    page,
  }) => {
    const size = { width: 360, height };
    await page.setViewportSize(size);
    const posts = await come(page, why);
    await settled(page, size);
    const point = await middleOf(opener(page));
    await holdClock(page);
    await page.touchscreen.tap(point.x, point.y);
    await page.clock.runFor(80);
    await expect(answer(page, YES)).toBeVisible();
    await page.clock.runFor(OWN_PRESS_MS + 100);
    await page.touchscreen.tap(point.x, point.y);
    await page.clock.runFor(OWN_PRESS_MS);
    expect(posts(), "a call nobody made is written down").toBe(0);
  });

test("another dialog on a phone keeps its two buttons one above the other, the one that sends on top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const state = MORE_STATES["sender-unknown"]!;
  await doors(page, said(state.change!));
  await page.goto(`${state.path}&role=${state.role}`);
  await pageReady(page);
  await page.getByRole("button", { name: "Lưu thành liên hệ", exact: true }).click();
  const foot = page.getByRole("dialog").locator('[data-slot="dialog-footer"]');
  await dungYen(page);
  const [send, close] = await Promise.all(
    ["Lưu thành liên hệ", "Thôi"].map(
      async (name) => (await foot.getByRole("button", { name, exact: true }).boundingBox())!,
    ),
  );
  const says = `the buttons of another dialog changed places: ${JSON.stringify({ send, close })}`;
  expect(send!.y + send!.height, says).toBeLessThanOrEqual(close!.y);
  expect([send!.x, send!.width], says).toEqual([close!.x, close!.width]);
});

/** A place that both the button that opens and «Chưa chắc», which comes up in the dialog, lie over, at one of the sizes above. */
async function shared(page: Page) {
  for (const size of SIZES) {
    await page.setViewportSize(size);
    await settled(page, size);
    const from = (await opener(page).boundingBox())!;
    await opener(page).click();
    await expect(answer(page, YES)).toBeVisible();
    await dungYen(page);
    const to = (await answer(page, UNSURE).boundingBox())!;
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const [left, right] = [Math.max(from.x, to.x), Math.min(from.x + from.width, to.x + to.width)];
    const [top, foot] = [Math.max(from.y, to.y), Math.min(from.y + from.height, to.y + to.height)];
    if (right - left > 4 && foot - top > 4) return { x: (left + right) / 2, y: (top + foot) / 2 };
  }
  throw new Error("«Chưa chắc» never comes up where the opener stood: this case proves nothing");
}

test("a late second tap that meets «Chưa chắc» writes nothing, and the dialog opens again", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const posts = await come(page, "merged-late");
  const point = await shared(page);
  await holdClock(page);
  const tap = () => page.touchscreen.tap(point.x, point.y);
  const dialog = page.getByRole("dialog");
  await tap();
  await page.clock.runFor(80);
  await expect(answer(page, YES)).toBeVisible();
  await page.clock.runFor(OWN_PRESS_MS + 100);
  await tap();
  await page.clock.runFor(200);
  await expect(dialog, "the late tap met something else").toHaveCount(0);
  expect(posts(), "a call nobody made is written down").toBe(0);
  // Known limit: a tap at the very place where one closed the dialog less than 0.6 s ago is taken for a double tap.
  await tap();
  await page.clock.runFor(OWN_PRESS_MS);
  await expect(dialog, "the double tap opened it again").toHaveCount(0);
  await page.clock.runFor(200);
  await tap();
  await page.clock.runFor(80);
  await expect(dialog, "it does not open again").toHaveCount(1);
  expect(posts(), "opening it again writes a call down").toBe(0);
  await page.clock.runFor(OWN_PRESS_MS + 200);
  await answer(page, YES).tap();
  await expect.poll(posts, "a tap that means it is lost").toBe(1);
});

/** The pictures somebody looks at: only when a folder for them is named. */
const PICTURES = process.env["MO_KHOA_ANH"];
for (const size of [
  { width: 320, height: 580 },
  { width: 360, height: 616 },
  { width: 360, height: 800 },
])
  for (const colorScheme of ["light", "dark"] as const)
    test(`picture ${size.width}x${size.height} ${colorScheme}`, async ({ page }) => {
      test.skip(!PICTURES, "no folder for pictures");
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(size);
      await come(page, "merged-late");
      await settled(page, size);
      const name = (step: string) =>
        `${PICTURES}/${size.width}x${size.height}-${colorScheme}-${step}.png`;
      await chupAnh(page, { path: name("1-khoa") });
      await opener(page).click();
      await expect(answer(page, YES)).toBeVisible();
      await dungYen(page);
      await chupAnh(page, { path: name("2-hop") });
    });
