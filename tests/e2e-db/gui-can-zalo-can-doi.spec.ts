// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-3, eval E3), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: a unit changes while the drawer is open, and the second press of a double click falls on the button that comes back in its
// place. The columns, the two moments and what a waiting message does are measured in tests/db/gui-can-zalo-so-can.db.test.ts.
import { expect, test } from "@playwright/test";

import { tickShown } from "../e2e/gui-link-chon";
import { comesUp, pacedMouse } from "../e2e/hai-cu";
import { regionReady } from "../e2e/phone-list";
import { pageReady } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import { codesIn, drawer, openSent, sendTo, unitsWorld, whom, willGet } from "./gui-can-zalo-san";
import { another, entryOf, inboxReady } from "./hop-thu-san";
import { pressOnceRead, SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
/** As measured on row ZL-7, 2026-12-26: the answer comes between the two presses, 157 ms apart, 80 ms after the first. */
const ANSWER_MS = 80;
const AFTER_THE_ANSWER_MS = 157 - ANSWER_MS;

for (const width of [360, 1440])
  test(`${width}: the price changes under the finger, and two quick presses send nothing nobody has read`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 360 ? 780 : 900 });
    const unit = await world.unit(4_200_000_000);
    await signInWithCode(page, world.K.email);
    const M = await world.inTouch(page, 51, world.K);
    await page.goto("/inventory");
    await regionReady(page);
    await pageReady(page);
    await tickShown(page, unit.code);
    await page.getByRole("button", { name: /^Gửi/ }).filter({ visible: true }).click();
    const drawer = page.getByRole("dialog").filter({ visible: true });
    await drawer.getByRole("combobox").fill(M.name);
    await page.getByRole("option", { name: M.name }).click();
    const go = drawer.getByRole("button", { name: `Gửi 1 căn cho ${M.name}`, exact: true });
    await expect(go).toBeVisible(SOON);
    const before = await drawer.locator('[data-slot="units-message"]').innerText();

    await at.w.rows("update listings set list_price = 4500000000 where id = $1", [unit.id]);
    // The answer of our own server, held to the time it takes on a phone.
    const answered: number[] = [];
    await page.route("**/listings", async (route) => {
      if (route.request().method() !== "POST") return route.fallback();
      const answer = await route.fetch();
      answered.push(answer.status());
      await new Promise((done) => setTimeout(done, ANSWER_MS));
      await route.fulfill({ response: answer });
    });
    const box = (await go.boundingBox())!;
    const spot = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const press = await pacedMouse(page);
    await page.waitForTimeout(700);
    const answer = await comesUp(page, '[role="dialog"]', "vừa đổi. Xem lại tin");
    await press(spot);
    // Timed from the answer: a second press made before the button is back falls on nothing, and proves nothing.
    const again = await pacedMouse(page, await answer());
    await again(spot, AFTER_THE_ANSWER_MS);
    await page.waitForTimeout(700);
    expect(answered, "a text nobody has read went to the customer").toEqual([409]);
    await expect(
      drawer.getByText(`Căn ${unit.code} vừa đổi. Xem lại tin rồi bấm «Gửi».`),
    ).toBeVisible();
    const now = await drawer.locator('[data-slot="units-message"]').innerText();
    expect(now, "the new price is not on the screen").not.toBe(before);

    await pressOnceRead(go);
    await expect(drawer.getByText(`Đã chuyển 1 căn cho ${M.name}.`)).toBeVisible(SOON);
    await allOver(at.w);
    expect(
      at.w.calls("send-text").map((call) => call["text"]),
      "more went than the one press",
    ).toEqual([now]);
  });

test("composed again: from the inbox and from «Đã gửi», the drawer opens on that buyer and the units that may still go", async ({
  page,
  browser,
}) => {
  const K2 = await world.secondAgent();
  const one = await world.unit(4_200_000_000);
  const held = await world.unit();
  const three = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 52, world.K);
  // Pressed while the service hears nothing: two units change before it asks.
  at.w.line.cut();
  const { entry } = await world.send(page, M, [one, held, three]);
  await at.w.rows("update listings set list_price = 4500000000 where id = $1", [one.id]);
  await at.w.rows("update listings set standard_status = 'Hold' where id = $1", [held.id]);
  at.w.line.restore();
  await world.ended(entry, "not-sent");

  const again = page.getByRole("link", { name: "Soạn lại", exact: true }).filter({ visible: true });
  const settled = async (of: typeof page) => {
    await regionReady(of);
    await pageReady(of);
  };
  const opened = async () => {
    await expect(whom(page), "composing again opened nothing").toBeVisible(SOON);
    await expect(whom(page), "not on the buyer of the message").toHaveValue(M.name);
    expect(await codesIn(page), "not the units that may still go").toEqual([one.code, three.code]);
    expect(await willGet(page), "the text of before").toContain("4,5 tỷ");
    await expect(drawer(page)).toContainText(held.code);
    await expect(sendTo(page, 2, M.name)).toBeVisible(SOON);
  };

  await page.goto(`/inbox/${M.contact}?conversation=${M.talk}`);
  await inboxReady(page);
  await expect(entryOf(page, "Em gửi chị mấy căn phù hợp:")).toContainText("vừa đổi.");
  await again.click();
  await opened();
  // Every save on Inventory reads the page again, and the router then writes the address it holds.
  const readAgain = page.waitForResponse(
    (answer) =>
      new URL(answer.url()).pathname === "/inventory" && answer.request().headers()["rsc"] === "1",
  );
  await page.evaluate(() =>
    (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
  );
  await (await readAgain).text();
  await page.waitForTimeout(500);
  expect(page.url(), "the router brought the message back").not.toContain("compose");
  await page.reload();
  await settled(page);
  await expect(whom(page), "opened again by itself").toHaveCount(0);

  await openSent(page);
  await page.getByText(M.name).filter({ visible: true }).first().click();
  await again.click();
  await opened();
  await page.goBack();
  await expect(whom(page), "the way back leaves it open").toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/sent/);
  await page.goForward();
  await expect(page).toHaveURL(/\/inventory/);
  await settled(page);
  await expect(whom(page), "opened again by itself").toHaveCount(0);

  // The address in the hands of a colleague who does not look after this buyer, and of somebody who sends to no buyer.
  for (const { email } of [K2, at.w.D]) {
    const theirs = await another(browser, page, email);
    await theirs.goto(`/inventory?compose=${entry}`);
    await settled(theirs);
    await theirs.waitForTimeout(1_000);
    await expect(whom(theirs), "a message that is not theirs was opened").toHaveCount(0);
    await expect(theirs.locator("body")).not.toContainText(M.name);
    await theirs.context().close();
  }
  await allOver(at.w);
  expect(world.texts(), "composing sent something").toEqual([]);
});
