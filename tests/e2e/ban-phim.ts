// The keyboard alone, for the browser tests with made-up answers (tests/e2e) and those with a real sign-in (tests/e2e-db).
import { expect, type Locator, type Page } from "@playwright/test";

/** Goes there by the keyboard, as somebody without a mouse does. */
export async function tabTo(page: Page, to: Locator, what: string): Promise<void> {
  const here = () => to.evaluate((el) => el.contains(document.activeElement));
  for (let i = 0; i < 80 && !(await here()); i++) await page.keyboard.press("Tab");
  await expect(to, `the keyboard never comes to ${what}`).toBeFocused();
}

const MARKS = /[\u0300-\u036f]/g;
/**
 * A text as somebody types it in Vietnamese: a letter without marks is a key, one with marks is put together by the input method,
 * first bare, then with its marks. Never `keyboard.type`: it sets a letter its keyboard does not have down in one piece.
 */
export async function typeKeys(page: Page, text: string): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  let isPutTogether = false;
  for (const key of text.normalize("NFC")) {
    const bare = key.normalize("NFD").replace(MARKS, "").replace("đ", "d").replace("Đ", "D");
    if (bare !== key) {
      for (const so of [bare, key])
        await cdp.send("Input.imeSetComposition", { text: so, selectionStart: 1, selectionEnd: 1 });
      await cdp.send("Input.insertText", { text: key });
      isPutTogether = true;
      continue;
    }
    await cdp.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key,
      text: key,
      unmodifiedText: key,
    });
    await cdp.send("Input.dispatchKeyEvent", { type: "keyUp", key });
  }
  await cdp.detach();
  // An Escape right behind a letter that was put together belongs to that letter, and the kit leaves the list open: measured, 6 of 60
  // at once and none of 160 from 40 ms on. No hand is that quick.
  if (isPutTogether) await page.waitForTimeout(100);
}

/** No letter stands in a box of the page: the one that searches the conversations, and the one a message is written in. */
export async function nowhereElse(page: Page): Promise<void> {
  const others = await page
    .locator('input[type="search"], textarea')
    .evaluateAll((all) => all.map((el) => (el as HTMLInputElement).value).filter((v) => v !== ""));
  expect(others, "letters typed in the list fell into another box").toEqual([]);
}

/**
 * Opens the box the keyboard stands on and types a whole name at once: every letter stays in the search box of its list, and nobody
 * is chosen before Enter (choosing would close the list).
 */
export async function pick(page: Page, name: string): Promise<void> {
  await page.keyboard.press("Enter");
  const search = findPerson(page);
  await expect(search, "the keyboard is not in the list").toBeFocused();
  await typeKeys(page, name);
  await expect(search, "letters of the name are lost, or a letter chose somebody").toHaveValue(
    name,
  );
  await expect(search, "typing took the keyboard elsewhere").toBeFocused();
  await nowhereElse(page);
  await expect(
    page.getByRole("option", { name }),
    `typing does not come to «${name}»`,
  ).toHaveAttribute("data-highlighted", "", { timeout: 30_000 });
  await page.keyboard.press("Enter");
}
export const findPerson = (page: Page) => page.getByRole("combobox", { name: "Tìm người" });
/** What the closed box says was chosen. */
export const chosen = (box: Locator) => box.locator('[data-slot="combobox-value"]');

/**
 * Scrolls a list to something in it with the wheel, as a person does: a jump by the machine is taken back by a conversation, which
 * holds on to its newest message. It stops where the thing is clear of the faded edge.
 */
export async function wheelTo(page: Page, view: Locator, to: Locator): Promise<void> {
  const frame = (await view.boundingBox())!;
  await page.mouse.move(frame.x + frame.width / 2, frame.y + frame.height / 2);
  for (let i = 0; i < 200; i++) {
    const at = (await to.boundingBox())!;
    const above = at.y < frame.y + 60;
    if (!above && at.y + at.height <= frame.y + frame.height - 48) return;
    await page.mouse.wheel(0, above ? -60 : 60);
    await page.waitForTimeout(40);
  }
}
