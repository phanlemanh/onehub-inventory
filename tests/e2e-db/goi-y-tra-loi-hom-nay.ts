// The suggestion in the drawer of Today (rows ZL-6 and ZL-5): ST-today-suggest, the very block of the inbox under the very message,
// and ST-today-prefilled, the result panel over the drawer with the result and the price filled in (E1, E4, E5, E11). Who is shown
// nothing there is in goi-y-tra-loi-quyen.ts (E8).
import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { answerable, dungYen, pressAnswer } from "../e2e/dung-yen";
import { callGone, callOpens, panel, saveCall } from "../e2e/goi-y-tra-loi-cuoc-goi";
import { type Scenes, talkOf, writes } from "./giao-san";
import { box, enter, entryOf, openInbox } from "./hop-thu-san";
import { CELLS } from "./goi-y-tra-loi-hop-thu";
import {
  askOf,
  book,
  callsOf,
  closeAsk,
  cutPresses,
  desk,
  inDrawer,
  type Desk,
  drawer,
  due,
  edit,
  ended,
  late,
  LOOKED_MS,
  nothingOffered,
  offer,
  offered,
  offeredToday,
  offerUnder,
  onPress,
  openAsk,
  openToday,
  press,
  READS,
  RECORD,
  RECORDS,
  said,
  says,
  seller,
  type Told,
  ty,
  unitOf,
  untold,
  workOf,
} from "./goi-y-tra-loi-san";
import { button, until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
const ZALO = (outcome: string) => ({ outcome, source: "ZaloMessage", note: null });
const LOWERED = "Hạ giá: 4,2 tỷ còn 4,1 tỷ";
const lowers = (w: Desk) => w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
const done = (code: string, result: string) =>
  new RegExp(`Đã ghi cho ${code.replaceAll(".", "\\.")}: ${result} · \\[Tên\\] D, \\d\\d:\\d\\d`);

/** Once the drawer is closed the row of a recorded unit is no work any more, and a page read anew says the same. */
async function leftToday(page: Page, of: Told, stays: { listing: string }): Promise<void> {
  const why = `the row stays on Today after it was recorded: ${of.code}`;
  await closeAsk(page);
  await expect(workOf(page, of), why).toHaveCount(0, { timeout: LOOKED_MS });
  await openToday(page);
  await expect(workOf(page, stays)).toBeVisible();
  await expect(workOf(page, of), why).toHaveCount(0);
}

// ST-today-suggest

scene("E1 · cùng gợi ý ở ngăn của Hôm nay", 900_000, async (page, w) => {
  // A unit that is incomplete, sold or taken off is no work of Today: it has no row to open.
  const cells = CELLS.filter(([status]) => ["Active", "Pending", "Hold"].includes(status));
  const rows: { who: Told; cell: (typeof CELLS)[number] }[] = [];
  for (const [n, cell] of cells.entries()) {
    const [status, words, reads] = cell;
    w.reads({ [words]: reads });
    rows.push({ who: await seller(w, n + 1, `S1.01-${1001 + n}`, { status }), cell });
  }
  await due(w);
  for (const {
    who,
    cell: [, words],
  } of rows)
    w.zalo.message({ from: who.user, text: words });
  await until(
    async () =>
      (await w.rows("select 1 from conversation_entries where company_id = $1", [w.companyId]))
        .length === rows.length,
    "message lost",
    LOOKED_MS,
  );
  await w.pass(25);
  await enter(page, w.D.email);
  await openToday(page);
  let shown = 0;
  for (const {
    who,
    cell: [status, words, , title, what = RECORD],
  } of rows) {
    const before = `${status}: «${words}»`;
    await openAsk(page, who);
    await expect(entryOf(page, words)).toBeVisible({ timeout: LOOKED_MS });
    if (title === null) await nothingOffered(page, w, `outcome not allowed for status: ${before}`);
    else {
      await expect(offer(page), before).toContainText(`Máy đoán từ tin này · ${who.code}`, {
        timeout: LOOKED_MS,
      });
      await expect(offer(page), before).toContainText(title);
      await expect(press(page, what), before).toBeVisible();
      await expect(offerUnder(page, words), `under another message: ${before}`).toBeVisible();
      shown += 1;
    }
    await closeAsk(page);
  }
  expect(shown).toBe(cells.filter(([, , , title]) => title !== null).length);
  expect(w.machine.requests, "read twice").toHaveLength(cells.length);
});

scene("E1 · hai nơi cùng mở, căn của dòng việc đứng đầu", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  const second = await w.unit(w.D, "S1.01-1203", [a.contactId], { price: ty(5) });
  await due(w);
  w.reads({ "giữ giá": ["PriceKept"] });
  await enter(page, w.D.email);
  await openToday(page);
  const inbox = await page.context().newPage();
  // Both stand open while the owner writes, so that both ask for the very same reading.
  await writes(w, a.user, "Chào em");
  await openInbox(inbox, a);
  await openAsk(page, a);
  await ended(w, await talkOf(w, a.user), "none", "never read");
  await writes(w, a.user, "Chị vẫn giữ giá nhé em");
  for (const [where, tab] of Object.entries({ inbox, today: page }))
    await expect(offer(tab), `nothing was suggested: ${where}`).toContainText("Căn nào?", {
      timeout: LOOKED_MS,
    });
  const names = (tab: Page) => offer(tab).getByRole("button").allInnerTexts();
  const [first, other] = ["Ghi cho S1.01-0905 · 4,2 tỷ", "Ghi cho S1.01-1203 · 5 tỷ"];
  expect((await names(inbox)).sort()).toEqual([first, other, "Bỏ qua"].sort());
  expect(await names(page), "the unit of this row does not stand first").toEqual([
    first,
    other,
    "Bỏ qua",
  ]);
  await closeAsk(page);
  await openAsk(page, { listing: second });
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  expect(await names(page), "the unit of this row does not stand first").toEqual([
    other,
    first,
    "Bỏ qua",
  ]);
  expect(w.machine.requests, "read twice").toHaveLength(2);
});

scene("E4 · hỏi, đọc trả lời và ghi ngay trong ngăn", 420_000, async (page, w) => {
  const [a, b] = [await seller(w, 1, "S1.01-0905"), await seller(w, 2, "S1.01-0906")];
  await due(w);
  lowers(w);
  await said(w, a, "Chào em");
  await enter(page, w.D.email);
  await openToday(page);
  await openAsk(page, a);
  // The question stands written; two presses in a row are one message, and it is the only one of this scene.
  await expect(box(page)).toHaveValue(/S1\.01-0905/);
  // Any sooner is still the press that opened the box, and is dropped (`own-press.ts`).
  await expect(button(page, "Gửi")).toBeEnabled();
  await page.waitForTimeout(OWN_PRESS_MS + 50);
  await button(page, "Gửi").dblclick();
  await expect(inDrawer(page)).toHaveCount(0);
  await until(() => w.calls("send-text").length > 0, "the question was never sent", LOOKED_MS);
  await said(w, a, "Để 4 tỷ 1 nhé em, để 4 tỷ 1 thôi");

  const before = await book(w);
  await offeredToday(page, a, LOWERED, "nothing was suggested");
  await w.asked(2);
  expect(await book(w), "recorded without a press").toEqual(before);
  await pressAnswer(press(page, RECORD));
  await says(page, done(a.code, "Hạ giá còn 4,1 tỷ"));
  await expect(offer(page)).toHaveCount(0);
  await expect(drawer(page), "the drawer closed on what was recorded").toBeVisible();
  expect(await callsOf(w, a.listing), "source lost").toEqual([ZALO("PriceLowered")]);
  expect(await unitOf(w, a.listing), "not confirmed like a call").toMatchObject({
    ...{ price: ty(4.1), status: "Active", confirmed: true },
  });
  await leftToday(page, a, b);
  expect(w.calls("send-text"), "a message was sent").toHaveLength(1);
});

// ST-today-prefilled

scene("E4 · khung điền sẵn trên ngăn, và bỏ qua", 600_000, async (page, w) => {
  const [a, b, c, d] = [
    await seller(w, 1, "S1.01-0905"),
    await seller(w, 2, "S1.01-0906"),
    await seller(w, 3, "S1.01-0907"),
    await seller(w, 4, "S1.01-0908"),
  ];
  await due(w);
  lowers(w);
  w.reads({ "nhận cọc": ["Deposited"], "giữ giá": ["PriceKept"] });
  await said(w, a, "Căn S1.01-0905 để 4 tỷ 1 nhé em");
  await said(w, b, "Chị nhận cọc rồi");
  await said(w, c, "Chị vẫn giữ giá nhé");
  await enter(page, w.D.email);
  await openToday(page);
  const before = await book(w);

  await offeredToday(page, a, LOWERED, "nothing was suggested");
  await edit(page);
  await expect(panel(page), "the panel is of another unit").toContainText(a.code);
  await expect(
    panel(page).locator("[data-call-choice=lower]"),
    "the result is not filled in",
  ).toHaveAttribute("aria-pressed", "true");
  const price = panel(page).getByRole("textbox", { name: "Giá mới" });
  await expect(price, "the price is not filled in").toHaveValue(/^4,1( tỷ)?$/);
  await price.fill("4,15 tỷ");
  await w.asked(1);
  expect(await book(w), "recorded without a press").toEqual(before);
  await saveCall(page).click();
  await says(page, done(a.code, "Hạ giá còn 4,15 tỷ"));
  await callGone(page);
  await expect(drawer(page), "the drawer closed with the panel").toBeVisible();
  expect(await callsOf(w, a.listing), "source lost").toEqual([ZALO("PriceLowered")]);
  expect(await unitOf(w, a.listing)).toMatchObject({ price: ty(4.15), confirmed: true });
  expect(
    await w.rows("select edited from owner_reply_records where listing_id = $1", [a.listing]),
  ).toEqual([{ edited: true }]);
  await leftToday(page, a, d);

  // A result that changes the status is looked at first.
  await offeredToday(page, b, "Đã cọc", "nothing was suggested");
  await edit(page, "Xem lại rồi ghi");
  await w.asked(1);
  expect(await callsOf(w, b.listing), "recorded without a press").toEqual([]);
  await saveCall(page).click();
  await says(page, done(b.code, "Đã cọc"));
  await callGone(page);
  expect(await callsOf(w, b.listing), "source lost").toEqual([ZALO("Deposited")]);
  expect(await unitOf(w, b.listing)).toMatchObject({ price: ty(4.2), status: "Pending" });
  await leftToday(page, b, d);

  // Set aside, the work stays: nothing is known of the unit.
  await offeredToday(page, c, "Giữ giá 4,2 tỷ", "nothing was suggested");
  await pressAnswer(press(page, "Bỏ qua"));
  await expect(offer(page)).toHaveCount(0);
  await closeAsk(page);
  await expect(workOf(page, c), "setting aside took the row away").toBeVisible();
  await openAsk(page, c);
  await expect(entryOf(page, "vẫn giữ giá")).toBeVisible();
  await nothingOffered(page, w, "what was set aside came back");
  expect(await callsOf(w, c.listing), "recorded without a press").toEqual([]);
  expect(w.calls("send-text"), "a message was sent").toEqual([]);
});

scene("E5 · đứt mạng, hai nơi cùng bấm, căn sang người khác", 600_000, async (page, w) => {
  const [unread, b, c, d, read] = [
    await seller(w, 1, "S1.01-0905"),
    await seller(w, 2, "S1.01-0906"),
    await seller(w, 3, "S1.01-0907"),
    await seller(w, 4, "S1.01-0908"),
    await seller(w, 5, "S1.01-0909"),
  ];
  // Another unit of this owner stays with D, so that the conversation stays theirs to read.
  await w.unit(w.D, "S9.03-0101", [c.contactId], { price: ty(9) });
  await due(w);
  lowers(w);
  for (const who of [unread, read, b, c]) await said(w, who, `Căn ${who.code} để 4 tỷ 1 nhé em`);
  await enter(page, w.D.email);
  await openToday(page);

  // Recorded, and the answer lost; then the owner writes again. «Ghi lại» says what is so, pressed before the drawer has read that
  // by itself and after it.
  for (const a of [unread, read]) {
    await offeredToday(page, a, LOWERED, "nothing was suggested");
    const line = await cutPresses(page, true);
    const held = a === read ? null : await untold(page);
    await pressAnswer(press(page, RECORD));
    await says(page, "Chưa rõ đã ghi chưa vì mất mạng. Bấm lại không ghi thành hai lần.");
    expect(await callsOf(w, a.listing), "the server never heard of it").toHaveLength(1);
    await writes(w, a.user, "Em xem giúp chị nhé");
    await line.back();
    // The line comes by itself, and a press within the pause after it is dropped (src/components/candidate/own-press.ts).
    if (held) {
      await held.asked();
      await expect(page.getByRole("log").getByText(`Đã ghi cho ${a.code}`)).toHaveCount(0);
    } else
      await says(page, done(a.code, "Hạ giá còn 4,1 tỷ"), "what was recorded is not read back");
    const [answer] = await Promise.all([
      page.waitForResponse(RECORDS, { timeout: LOOKED_MS }),
      pressAnswer(press(page, "Ghi lại")),
    ]);
    expect(await answer.json(), "said not recorded after recording").toHaveProperty("recorded");
    await says(page, done(a.code, "Hạ giá còn 4,1 tỷ"), "said not recorded after recording");
    await expect(page.getByRole("log").getByText("Chưa ghi:")).toHaveCount(0);
    // Said by the answer to the press alone; read again, it is still one line.
    await held?.tells();
    await expect(
      page.getByRole("log").getByText(done(a.code, "Hạ giá còn 4,1 tỷ")),
      "said twice",
    ).toHaveCount(1);
    expect(await callsOf(w, a.listing), "recorded twice").toHaveLength(1);
    await leftToday(page, a, d);
  }

  // Pressed twice in the drawer and once in the inbox, at one moment.
  const inbox = await page.context().newPage();
  await offered(inbox, b, LOWERED, "nothing was suggested in the inbox");
  await offeredToday(page, b, LOWERED, "nothing was suggested");
  for (const tab of [page, inbox]) await answerable(press(tab, RECORD));
  await Promise.all([press(page, RECORD).dblclick(), press(inbox, RECORD).click()]);
  for (const tab of [page, inbox]) await says(tab, done(b.code, "Hạ giá còn 4,1 tỷ"));
  expect(await callsOf(w, b.listing), "recorded twice").toHaveLength(1);
  await leftToday(page, b, d);

  // The unit is given to E while the press is on its way.
  await offeredToday(page, c, LOWERED, "nothing was suggested");
  await onPress(page, async (route) => {
    await w.handOver(c.listing, w.E);
    await route.continue();
  });
  await pressAnswer(press(page, RECORD));
  await says(page, "Chưa ghi: bạn không còn giữ căn này.", "recorded on a changed listing");
  expect(await callsOf(w, c.listing), "recorded on a changed listing").toEqual([]);
});

scene("E5 · về muộn không đụng ngăn của căn khác", 420_000, async (page, w) => {
  const [a, b] = [await seller(w, 1, "S1.01-0905"), await seller(w, 2, "S1.01-0906")];
  await due(w);
  lowers(w);
  for (const who of [a, b]) await said(w, who, `Căn ${who.code} để 4 tỷ 1 nhé em`);
  await enter(page, w.D.email);
  await openToday(page);
  // B is read to its end first: the answer that is held up below is one of A.
  await offeredToday(page, b, LOWERED, "nothing was suggested");
  await closeAsk(page);

  const read = late(page, READS);
  await openAsk(page, a);
  await expect(entryOf(page, a.code)).toBeVisible();
  await closeAsk(page);
  await offeredToday(page, b, LOWERED, "nothing was suggested");
  await box(page).fill("Dạ em");
  await read;
  await w.asked(1);
  // Typed with the keys of the page: they go where the focus is.
  await expect(box(page), "focus stolen: a late reading").toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.type(" chờ chị");
  await expect(box(page), "typed words lost: a late reading").toHaveValue("Dạ em chờ chị");
  for (const part of [drawer(page), offer(page)]) {
    await expect(part, "the drawer changed with an answer of another unit").toContainText(b.code);
    await expect(part, "the drawer changed with an answer of another unit").not.toContainText(
      a.code,
    );
  }
  await closeAsk(page, { typed: true });

  await offeredToday(page, a, LOWERED, "nothing was suggested");
  const recorded = late(page, RECORDS);
  await pressAnswer(press(page, RECORD));
  await expect(press(page, "Đang ghi…")).toBeVisible();
  await closeAsk(page);
  await offeredToday(page, b, LOWERED, "nothing was suggested");
  await edit(page);
  const price = panel(page).getByRole("textbox", { name: "Giá mới" });
  await price.fill("4,1");
  await recorded;
  await w.asked(1);
  await expect(price, "focus stolen: a late press").toBeFocused();
  await page.keyboard.press("End");
  await page.keyboard.type("5 tỷ");
  await expect(panel(page), "the panel changed with an answer of another unit").toContainText(
    b.code,
  );
  await expect(price, "typed words lost: a late press").toHaveValue("4,15 tỷ");
  await saveCall(page).click();
  await says(page, done(b.code, "Hạ giá còn 4,15 tỷ"));
  for (const [who, at] of [
    [a, 4.1],
    [b, 4.15],
  ] as const) {
    expect(await callsOf(w, who.listing), who.code).toHaveLength(1);
    expect(await unitOf(w, who.listing), who.code).toMatchObject({ price: ty(at) });
  }
});

/** The page does not scroll sideways, no button is dimmed, and axe finds nothing in light or in dark. */
async function stands(page: Page, dialog: Locator, what: string): Promise<void> {
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sideways, `${what} scrolls sideways`).toBe(0);
  const { width } = page.viewportSize()!;
  const at = (await dialog.boundingBox())!;
  expect(at.x + at.width, `${what} reaches past the window`).toBeLessThanOrEqual(width + 1);
  expect(
    await dialog.evaluate((el) => el.scrollWidth - el.clientWidth),
    `${what} scrolls sideways`,
  ).toBe(0);
  await expect(
    dialog.locator("button:disabled, [aria-disabled=true]"),
    `${what}: a dimmed button`,
  ).toHaveCount(0);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .exclude("nextjs-portal")
      .analyze();
    expect(
      violations.map((v) => v.id),
      `${what}, ${colorScheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}
const insideDrawer = (page: Page) =>
  drawer(page).evaluate((el) => el.contains(document.activeElement));
/** The call lies over the drawer, or in its place: all its buttons can be pressed, and none of the drawer behind it. */
async function overDrawer(page: Page, what: string): Promise<void> {
  for (const one of await panel(page).getByRole("button").all()) await one.click({ trial: true });
  if (page.viewportSize()!.width >= 768) {
    // In its place: the one frame shows the record, and nothing of the drawer it keeps can be seen or pressed.
    await expect(page.locator('[data-slot="record-panel"]'), `${what}: a second panel`).toHaveCount(
      1,
    );
    await expect(inDrawer(page), `${what}: the drawer is lost`).toHaveCount(1);
    return expect(inDrawer(page), `${what}: the drawer is in the way`).toBeHidden();
  }
  // By the DOM: what lies behind a dialog has no role any more.
  const behind = await page
    .locator('[role="dialog"]:has([data-slot="ask-panel"]) button')
    .evaluateAll((all) =>
      all
        .filter((el) => {
          const at = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(at.x + at.width / 2, at.y + at.height / 2));
        })
        .map((el) => el.textContent),
    );
  expect(behind, `${what}: buttons of the drawer can be pressed behind the panel`).toEqual([]);
}
const SIZES = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;

scene("E11 · ngăn của Hôm nay ở bốn khổ, sáng và tối", 600_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  await due(w);
  lowers(w);
  await said(w, a, "Để 4 tỷ 1 nhé em, để 4 tỷ 1 thôi");
  await enter(page, w.D.email);
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await openToday(page);
    await expect(askOf(page, a)).toBeVisible();
    // The row keeps the buttons it had, and says nothing of what the machine understood.
    const has = await workOf(page, a).getByRole("button").allInnerTexts();
    expect(has, `the buttons of a row changed at ${width}`).toEqual(
      width < 768 ? ["Gọi", "Nhắn"] : ["Nhắn", "Ghi cuộc gọi"],
    );
    await expect(workOf(page, a)).not.toContainText("Máy đoán");

    await offeredToday(page, a, LOWERED, `state sentence differs: ST-today-suggest at ${width}`);
    await expect(offer(page), `state sentence differs: ST-today-suggest at ${width}`).toContainText(
      "Máy đoán từ tin này · S1.01-0905",
    );
    expect(
      await offer(page).getByRole("button").allInnerTexts(),
      `state sentence differs: ST-today-suggest at ${width}`,
    ).toEqual(["Ghi kết quả", "Sửa", "Bỏ qua"]);
    await stands(page, drawer(page), `ST-today-suggest at ${width}`);

    await box(page).fill("Dạ em");
    await edit(page);
    await expect(
      panel(page).getByRole("textbox", { name: "Giá mới" }),
      `state sentence differs: ST-today-prefilled at ${width}`,
    ).toHaveValue(/^4,1( tỷ)?$/);
    await stands(page, panel(page), `ST-today-prefilled at ${width}`);
    await overDrawer(page, `ST-today-prefilled at ${width}`);
    // Only the upper one closes, and what was being written stands in the lower one.
    await page.keyboard.press("Escape");
    await callGone(page);
    await expect(drawer(page), "the drawer closed with the panel").toBeVisible();
    await expect(box(page), "typed words lost").toHaveValue("Dạ em");
    await expect.poll(() => insideDrawer(page), "the keyboard lost its place").toBe(true);
    await closeAsk(page, { typed: true });
  }
  expect(await callsOf(w, a.listing), "recorded without a press").toEqual([]);
  expect(w.machine.requests, "read twice").toHaveLength(1);
});

/** Goes there with Tab alone. */
async function tabTo(page: Page, to: Locator, what: string): Promise<void> {
  const here = () => to.evaluate((el) => el === document.activeElement);
  for (let presses = 0; presses < 120 && !(await here()); presses += 1)
    await page.keyboard.press("Tab");
  await expect(to, `the keyboard never comes to ${what}`).toBeFocused();
}

scene("E11 · chỉ bàn phím, đang gõ và đang đọc phía trên", 600_000, async (page, w) => {
  const [a, b] = [await seller(w, 1, "S1.01-0905"), await seller(w, 2, "S1.01-0906")];
  await due(w);
  lowers(w);
  w.reads({ "giữ giá": ["PriceKept"] });
  await said(w, a, "Chào em");
  await enter(page, w.D.email);
  await openToday(page);

  // Somebody writes while the suggestion comes: their words and the focus stay.
  await tabTo(page, askOf(page, a), "«Nhắn»");
  await page.keyboard.press("Enter");
  await expect(entryOf(page, "Chào em")).toBeVisible();
  await box(page).fill("Dạ em ");
  await writes(w, a.user, "Căn này để 4 tỷ 1 nhé em");
  await expect(offer(page), "nothing was suggested").toBeVisible({ timeout: LOOKED_MS });
  await expect(box(page), "focus stolen").toBeFocused();
  await page.keyboard.type("nghe chị");
  await expect(box(page), "typed words lost").toHaveValue("Dạ em nghe chị");

  // By the keyboard alone: into the panel, a price, saved, and out of the drawer.
  await tabTo(page, press(page, "Sửa"), "«Sửa»");
  await answerable(press(page, "Sửa"));
  await page.keyboard.press("Enter");
  await callOpens(page);
  const price = panel(page).getByRole("textbox", { name: "Giá mới" });
  await tabTo(page, price, "the price");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("4,15 tỷ");
  await tabTo(page, saveCall(page), "«Lưu»");
  await page.keyboard.press("Enter");
  await says(page, done(a.code, "Hạ giá còn 4,15 tỷ"));
  await callGone(page);
  await expect.poll(() => insideDrawer(page), "the keyboard lost its place").toBe(true);
  await expect(box(page), "typed words lost").toHaveValue("Dạ em nghe chị");
  await tabTo(page, drawer(page).getByRole("button", { name: "Đóng", exact: true }), "«Đóng»");
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByRole("alertdialog").getByRole("button").last(), "the answer");
  const drop = page.getByRole("alertdialog").getByRole("button", { name: "Bỏ thay đổi" });
  await answerable(drop);
  await drop.press("Enter");
  await expect(inDrawer(page)).toHaveCount(0);
  await expect(workOf(page, a), "the row stays on Today after it was recorded").toHaveCount(0, {
    timeout: LOOKED_MS,
  });

  // Somebody reads further up while it comes: the place stays. The last line is young, so it is read only 20 seconds later.
  for (let n = 1; n <= 16; n += 1) w.zalo.message({ from: b.user, text: `Dòng số ${n} của chị` });
  await writes(w, b.user, "Chị vẫn giữ giá nhé");
  await openAsk(page, b);
  await expect(entryOf(page, "vẫn giữ giá")).toBeVisible();
  const top = async () => {
    const at = await entryOf(page, "Dòng số 3 của chị").boundingBox();
    return at === null ? null : Math.round(at.y);
  };
  const stopped = async () => {
    let last: number | null = null;
    await expect
      .poll(
        async () => {
          const was = last;
          last = await top();
          return last !== null && last === was;
        },
        { message: "it never stops moving", intervals: [300] },
      )
      .toBe(true);
  };
  await page.getByRole("log").hover();
  await page.mouse.wheel(0, -5_000);
  await expect(entryOf(page, "Dòng số 1 của chị"), "the wheel did nothing").toBeInViewport();
  await dungYen(page);
  await stopped();
  const before = await top();
  // Counted by their own words: the unit before was read once or twice, as its lines were old enough or not.
  const readings = () =>
    w.machine.requests.filter((request) => JSON.stringify(request.body).includes("Dòng số 16"));
  expect(readings(), "it came before anybody was reading").toHaveLength(0);
  await expect(offer(page), "nothing was suggested").toBeAttached({ timeout: LOOKED_MS });
  expect(readings(), "read twice").toHaveLength(1);
  await dungYen(page);
  await stopped();
  expect(await top(), "the reader was moved").toBe(before);
});
