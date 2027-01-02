// Row chep-1-o-gui-khach, AC-1, AC-4: the drawer «Gửi cho khách», signed in, at the four widths: a unit whose building holds a phone. Both
// lanes show the text without it and say so, and Zalo gets what was shown.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { note, RAW, SAID, typeBuilding, TYPED, wellPlaced } from "./chep-1-san";
import {
  choose,
  drawer,
  openDrawer,
  pressSend,
  sendTo,
  unitsWorld,
  willGet,
} from "./gui-can-zalo-san";
import { SOON } from "./ket-ban-san";

const world = unitsWorld();
const { at } = world;

test("a phone in the building: said under the text in both lanes, and never sent", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const held = await world.unit();
  const clean = await world.unit(4_100_000_000);
  expect(
    await typeBuilding(at.w.rows, held.id, TYPED),
    "the scene: no unit to type in",
  ).toHaveLength(1);
  await typeBuilding(at.w.rows, clean.id, "S2");
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 61, world.K);

  await openDrawer(page, [held, clean]);
  await choose(page, M.name);
  const message = drawer(page).locator('[data-slot="units-message"]');
  await expect(note(drawer(page)), "the sender is not told").toHaveText([`${held.code}. ${SAID}`]);
  const shown = await willGet(page);
  expect(shown, "a way to reach a person went out").not.toMatch(RAW);
  expect(shown, "the clean unit lost its building").toContain("S2");
  await expect(sendTo(page, 2, M.name)).toBeVisible(SOON);
  await wellPlaced(page, "zalo", {
    text: message,
    of: note(drawer(page)).first(),
    scrolls: true,
    button: sendTo(page, 2, M.name),
  });

  await drawer(page).getByRole("tab", { name: "Chép hoặc chia sẻ" }).click();
  const card = drawer(page).locator('[data-slot="copy-unit"]').filter({ hasText: held.code });
  await expect(note(card), "the sender is not told").toHaveText([SAID]);
  await expect(note(drawer(page))).toHaveCount(1);
  const text = card.locator('[data-slot="copy-unit-text"]');
  expect(await drawer(page).textContent(), "the drawer shows what was left out").not.toMatch(RAW);
  await wellPlaced(page, "chep", {
    text,
    of: note(card),
    scrolls: true,
    button: card.getByRole("button", { name: "Chép chữ" }),
  });

  await drawer(page).getByRole("tab", { name: "Zalo của sàn" }).click();
  await pressSend(page, 2, M.name);
  await expect(drawer(page).getByText(`Đã chuyển 2 căn cho ${M.name}.`)).toBeVisible(SOON);
  expect(world.texts().at(-1), "Zalo got another text than the one shown").toBe(shown);
});
