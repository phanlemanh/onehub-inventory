// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-5, eval E5), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: a buyer nobody has yet is saved inside the drawer, once, and stands chosen; Zalo is asked nothing until the person asks. What
// the door of Contacts writes and refuses is measured in tests/db/gui-can-zalo-luu-khach.db.test.ts.
import { expect, test, type Page } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { codesIn, drawer, openDrawer, sendTo, unitsWorld, whom, wordsOf } from "./gui-can-zalo-san";
import { LOOK, SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const WORDS = "Chào anh, căn này hợp với anh.";
const block = (page: Page) => drawer(page).locator('[data-slot="save-buyer"]');
const press = (page: Page, name: string) =>
  block(page).getByRole("button", { name, exact: true }).click();
const type = async (page: Page, name: string, phone: string) => {
  await block(page).getByRole("textbox").nth(0).fill(name);
  await block(page).getByRole("textbox").nth(1).fill(phone);
};
const book = () =>
  at.w.rows<{ id: string; full_name: string; owner_member: string; contact_types: string[] }>(
    "select id, full_name, owner_member, contact_types from contacts where company_id = $1",
    [at.w.companyId],
  );

test("saved by two quick presses: one contact, K looks after them, chosen with «Tìm trên Zalo», and the units and words stay", async ({
  page,
}) => {
  const [first, second] = [await world.unit(), await world.unit()];
  await signInWithCode(page, world.K.email);
  await openDrawer(page, [first, second]);
  await wordsOf(page).fill(WORDS);
  const before = await book();
  await drawer(page).getByRole("button", { name: "Lưu khách mới", exact: true }).click();
  await press(page, "Lưu");
  for (const says of ["Cần tên", "Cần ít nhất một số.", "Chọn ít nhất một loại."])
    await expect(block(page)).toContainText(says);
  await type(page, "[Tên] Khách mới", "0900");
  await block(page).getByRole("radio", { name: "Người thuê", exact: true }).click();
  await press(page, "Lưu");
  await expect(block(page)).toContainText("Số cần 10 chữ số, bắt đầu bằng 0 hoặc +84.");
  expect(await book(), "something was saved with a wrong number").toHaveLength(before.length);

  await type(page, "[Tên] Khách mới", "0900 000 044");
  await block(page).getByRole("button", { name: "Lưu", exact: true }).dblclick();
  await expect(whom(page)).toHaveValue("[Tên] Khách mới", SOON);
  await expect(drawer(page).getByText("Chưa tìm [Tên] Khách mới trên Zalo.")).toBeVisible(SOON);
  await expect(drawer(page).getByRole("button", { name: LOOK, exact: true })).toBeVisible();
  const known = new Set(before.map(({ id }) => id));
  const made = (await book()).filter(({ id }) => !known.has(id));
  expect(made).toMatchObject([
    { full_name: "[Tên] Khách mới", owner_member: world.K.id, contact_types: ["Tenant"] },
  ]);
  expect(await codesIn(page)).toEqual([first.code, second.code]);
  await expect(wordsOf(page)).toHaveValue(WORDS);
  await allOver(at.w);
  expect(at.asked("find-user"), "a saved buyer was looked up by itself").toEqual([]);
  expect(world.texts()).toEqual([]);
});

test("a number somebody has: M may be chosen; a colleague's buyer and an owner get the sentence of the Contacts screen and no more", async ({
  page,
}) => {
  const unit = await world.unit();
  const other = await world.secondAgent();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 41, world.K);
  const Q = await world.buyer(42, other);
  const owner = { name: "[Tên] Chủ 43", phone: "0900000043" };
  await at.w.contact("Chủ 43", [owner.phone]);
  await openDrawer(page, [unit]);
  await drawer(page).getByRole("button", { name: "Lưu khách mới", exact: true }).click();
  await block(page).getByRole("radio", { name: "Người mua", exact: true }).click();
  const before = await book();
  for (const taken of [{ name: Q.name, phone: Q.phone }, owner]) {
    await type(page, "[Tên] Gõ lại", taken.phone);
    await press(page, "Lưu");
    await expect(block(page)).toContainText(`Số này đã là của ${taken.name}.`, SOON);
    await expect(block(page).getByRole("button", { name: /^Chọn / }), taken.name).toHaveCount(0);
  }
  await type(page, "[Tên] Gõ lại", "0900000041");
  await press(page, "Lưu");
  await expect(block(page)).toContainText(`Số này đã là của ${M.name}.`, SOON);
  await press(page, `Chọn ${M.name}`);
  await expect(whom(page)).toHaveValue(M.name);
  await expect(sendTo(page, 1, M.name)).toBeVisible(SOON);
  expect(await book(), "a taken number was saved again").toEqual(before);
  await allOver(at.w);
  expect(world.texts()).toEqual([]);
});
