// Row ZL-4 (so-co-zalo-va-ket-ban, eval E12), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: owners looked up and invited one after another from a filtered list.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import {
  cell,
  greet,
  LOOK,
  lookUp,
  MARK,
  openContacts,
  panel,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";

const at = peopleWorld();

test("«Chưa tìm» filtered, then three owners in a row with «Sau»: the record stays open and nobody is skipped", async ({
  page,
}) => {
  const people: Awaited<ReturnType<typeof at.person>>[] = [];
  for (const n of [71, 72, 73]) people.push(await at.person(n));
  // Somebody already invited is not in the filtered list.
  const before = await at.person(74);
  await signInWithCode(page, at.w.D.email);
  await lookUp(page, before);
  await greet(page);
  await expect(result(page)).toContainText(MARK, SOON);

  await openContacts(page);
  const head = page.getByRole("columnheader", { name: /Zalo/ });
  await head.locator('[data-slot="popover-trigger"]').click();
  await page.getByRole("option", { name: "Chưa tìm", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(cell(page, "Chưa tìm")).toHaveCount(3);
  await expect(cell(page, "Đã mời")).toHaveCount(0);

  // The order is the grid's own; each of the three must come up once.
  const names = people.map((who) => who.name);
  const order = (
    await page
      .getByRole("row")
      .filter({ hasText: /\[Tên\] Chủ 7[123]/ })
      .allInnerTexts()
  ).map((row) => names.find((name) => row.includes(name))!);
  expect([...order].sort()).toEqual(names);
  await page.getByText(order[0]!, { exact: true }).first().click();
  for (const [index, name] of order.entries()) {
    await expect(panel(page)).toContainText(name);
    const who = people.find((one) => one.name === name)!;
    await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
    await expect(result(page)).toContainText(who.zalo, SOON);
    await greet(page);
    await expect(result(page)).toContainText(MARK, SOON);
    // The row has left the filtered list, and the record is still this owner's.
    await expect(panel(page), "the record closed with its row").toContainText(name);
    if (index < order.length - 1) await panel(page).locator('[aria-label="Sau"]').first().click();
  }
  await expect(cell(page, "Chưa tìm")).toHaveCount(0);
  expect(at.asked("find-user")).toHaveLength(4);
  expect(
    at
      .asked("ask-friend")
      .map((c) => c["to"])
      .slice(1),
  ).toEqual(order.map((name) => people.find((one) => one.name === name)!.user));
});
