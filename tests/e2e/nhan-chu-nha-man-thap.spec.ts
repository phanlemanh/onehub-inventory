// Row 14c (hom-nay-dung-khung-chung, AC-6 and AC-7): the message box opened anew on a phone held sideways. From 768 across it stands in
// the record's frame, below that in the sheet; nhan-chu-nha.spec.ts opens it on an upright phone and then turns it, so it only ever
// measures the sheet. Whatever the state, a hand reaches the question, the box, «Gửi» and the way out, and so does the keyboard.
import { expect, test, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { AGAIN, askView, CLOSE, DRAWER, SEND, type AskState } from "./nhan-chu-nha-trang-thai";
import { chupAnh, pageReady } from "./sua-trang";

const drawer = (page: Page) => page.getByRole("dialog");
const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });

const TWO_OWNERS: AskState = {
  ...DRAWER["writing"]!,
  view: askView({
    owners: [
      { contactId: "a", name: "[Tên] A" },
      { contactId: "b", name: "[Tên] B" },
    ],
  }),
};
/** More words than the box ever shows at once. */
const LONG = Array.from({ length: 14 }, (_, n) => `Dòng ${n + 1}: em hỏi thêm về căn này ạ.`);
type Moment = { state: AskState; words?: string };
const MOMENTS: Record<string, Moment> = {
  ...Object.fromEntries(Object.entries(DRAWER).map(([name, state]) => [name, { state }])),
  "two-owners": { state: TWO_OWNERS },
  // The tallest three: a box full of words, alone, under two owners, and under a message that did not go.
  "long-words": { state: DRAWER["writing"]!, words: LONG.join("\n") },
  "long-words, two owners": { state: TWO_OWNERS, words: LONG.join("\n") },
  "long-words, not sent": {
    state: DRAWER["not-sent"]!,
    words: LONG.join("\n"),
  },
};

async function reach(page: Page, { state, words }: Moment): Promise<void> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.route("**/api/v1/messaging/**", (route) =>
    route.request().url().includes("/asks/")
      ? route.fulfill({ json: state.view })
      : route.fulfill({ status: 404, json: { error: "x" } }),
  );
  await page.goto("/?zalo=ready");
  await pageReady(page);
  await page
    .getByRole("button", { name: /^Nhắn · / })
    .first()
    .click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  await state.then?.(page);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  if (state.box === null) await expect(box(page)).toHaveCount(0);
  else await expect(box(page)).toHaveValue(state.box);
  if (words) await box(page).fill(words);
  await dungYen(page);
}

/** Two lines of the box, and about three of the last words: with less, neither can be read. */
const LEAST = { box: 40, lane: 80 };
/**
 * What a hand cannot bring into sight and press. Only what a hand can scroll is scrolled. The box grows with its words inside a
 * room of its own, so the part of it in sight is what must be tall enough and take the press; a button must be whole.
 */
const outOfReach = (page: Page) =>
  drawer(page).evaluate((root, least) => {
    const inSight = (el: Element) => {
      let { top, bottom } = el.getBoundingClientRect();
      for (let up = el.parentElement; up; up = up.parentElement) {
        if (getComputedStyle(up).overflowY === "visible") continue;
        const room = up.getBoundingClientRect();
        [top, bottom] = [Math.max(top, room.top), Math.min(bottom, room.bottom)];
      }
      return {
        top: Math.max(top, 0),
        bottom: Math.min(bottom, window.innerHeight),
      };
    };
    const bring = (el: Element) => {
      let what = el;
      for (let up = el.parentElement; up && root.contains(up); up = up.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(up).overflowY)) continue;
        const [own, room] = [what.getBoundingClientRect(), up.getBoundingClientRect()];
        if (own.bottom > room.bottom) up.scrollTop += own.bottom - room.bottom;
        else if (own.top < room.top) up.scrollTop -= room.top - own.top;
        // Taller than its own room: from here on that room is what has to come into sight.
        if (own.height > room.height) what = up;
      }
    };
    const out: string[] = [];
    const check = (name: string, el: Element, needed: number) => {
      bring(el);
      const { left, width } = el.getBoundingClientRect();
      const { top, bottom } = inSight(el);
      const seen = Math.round(bottom - top);
      if (seen < Math.floor(needed)) return out.push(`${name}: ${seen} of ${needed} px`);
      const around = el.closest('[data-slot="touch-target"]') ?? el;
      const takes = [top + 1, (top + bottom) / 2, bottom - 1].every((y) =>
        around.contains(document.elementFromPoint(left + width / 2, y)),
      );
      if (!takes) out.push(`${name}: another thing takes the press`);
    };
    const lane = root.querySelector('[data-slot="message-scroller-viewport"]');
    if (lane && lane.clientHeight < least.lane) out.push(`the last words: ${lane.clientHeight} px`);
    for (const el of root.querySelectorAll('textarea, button, [role="tab"]')) {
      if (el.matches('[data-slot="message-scroller-button"]') || !el.checkVisibility()) continue;
      const { height } = el.getBoundingClientRect();
      if (el.matches("textarea")) check("the box", el, Math.min(height, least.box));
      else check(`«${el.textContent?.trim() || el.getAttribute("aria-label")}»`, el, height);
    }
    return out;
  }, LEAST);

/** Whether the control in focus stands whole in sight, where the browser itself left it. */
const focusInSight = (page: Page, isBox: boolean) =>
  page.evaluate((isBox) => {
    const el = document.activeElement!;
    const { left, width, top, bottom, height } = el.getBoundingClientRect();
    // Of the box, the line being written: its last one.
    const [from, to] = isBox ? [bottom - Math.min(height, 28), bottom - 12] : [top + 1, bottom - 1];
    return [from, to].every((y) => el.contains(document.elementFromPoint(left + width / 2, y)));
  }, isBox);

for (const [wide, high, place] of [
  [844, 390, "frame"],
  [667, 375, "sheet"],
] as const)
  test(`the message box opened anew at ${wide}×${high} stands in the ${place}: every part can be reached`, async ({
    page,
  }) => {
    test.skip(page.viewportSize()?.width !== 360, "it sets a size of its own");
    test.setTimeout(300_000);
    await page.setViewportSize({ width: wide, height: high });
    const lost: string[] = [];
    for (const [name, moment] of Object.entries(MOMENTS)) {
      await reach(page, moment);
      const isSheet = (await drawer(page).getAttribute("data-side")) === "bottom";
      expect(isSheet ? "sheet" : "frame", `${name}: where it stands`).toBe(place);
      await expect(
        drawer(page).getByRole("button", { name: CLOSE, exact: true }).first(),
        `${name}: no way out`,
      ).toBeVisible();
      lost.push(...(await outOfReach(page)).map((one) => `${name}: ${one}`));

      const send = moment.state.buttons.find((one) => one === SEND || one === AGAIN);
      if (send && name !== "blank") {
        await box(page).focus();
        await page.keyboard.press("ControlOrMeta+End");
        await page.keyboard.type(" ạ");
        await dungYen(page);
        if (!(await focusInSight(page, true))) lost.push(`${name}: the line being written`);
        await page.keyboard.press("Tab");
        const button = drawer(page).getByRole("button", {
          name: SEND,
          exact: true,
        });
        await expect(button, `${name}: one Tab from the box`).toBeFocused();
        if (!(await focusInSight(page, false))) lost.push(`${name}: «${SEND}» once in focus`);
      }
      const shots = process.env["SHOTS_DIR"];
      if (shots) await chupAnh(page, { path: `${shots}/${wide}x${high}-${name}.png` });
    }
    expect(lost, "out of reach").toEqual([]);
  });
