// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-8, eval E8), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: who sends units to a buyer and who reads what went, at the screen and at the doors. Six people, four works and three
// layers are measured in tests/db/gui-can-zalo-cua.db.test.ts, gui-can-zalo-luu.db.test.ts and bang-quyen.db.test.ts.
import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { pressAnswer } from "../e2e/dung-yen";
import { signInWithCode } from "./dang-nhap-vai";
import { buyersListed, openSent, unitsWorld } from "./gui-can-zalo-san";
import { another, door } from "./hop-thu-san";
import { openUnit, SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const menu = '[data-slot="sidebar"] a[href="/sent"]';

test("the list agent and the company admin: no «Đã gửi» in the menu, «Không đủ quyền» at its address, 403 at its doors, and nothing goes", async ({
  page,
  browser,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 41, world.K);
  const sent = await world.send(page, M, [unit]);
  await world.ended(sent.entry, "delivered");
  await page.goto("/");
  await expect(page.locator(menu).first()).toBeVisible(SOON);

  for (const who of [at.w.D, at.w.people.CompanyAdmin]) {
    const theirs = await another(browser, page, who.email);
    await theirs.goto("/inventory");
    await expect(theirs.getByText(unit.code).first(), "the inventory is closed too").toBeVisible(
      SOON,
    );
    await expect(theirs.locator(menu)).toHaveCount(0);
    await theirs.goto("/sent");
    await expect(theirs.getByText("Không đủ quyền", { exact: true })).toBeVisible(SOON);
    await expect(theirs.locator("body")).not.toContainText(M.name);
    const answers = [
      await door(theirs, "GET", "/sent"),
      await door(theirs, "GET", `/sent/${sent.entry}`),
      await door(theirs, "POST", "/buyers", { words: "" }),
      await world.pressed(theirs, M.talk, [unit.id], "", sent.text),
    ];
    expect(answers.map((answer) => `${answer.status} ${answer.text}`)).toEqual(
      Array(4).fill('403 {"error":"forbidden"}'),
    );
    await theirs.context().close();
  }
  await allOver(at.w);
  expect(world.texts(), "somebody else's press went").toEqual([sent.text]);
});

test("a buyer's agent of another brokerage reads and sends nothing of this one, and is told what one is told of nothing", async ({
  page,
  browser,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 42, world.K);
  const sent = await world.send(page, M, [unit]);
  await world.ended(sent.entry, "delivered");
  const beside = await at.w.neighbour();
  const F = await at.w.person("BuyerAgent", "DauKhachBenCanh", beside.companyId);
  const theirs = await another(browser, page, F.email);
  await theirs.goto("/sent");
  await expect(theirs.getByText("Chưa gửi căn nào qua Zalo của sàn.")).toBeVisible(SOON);
  const told = async (call: (id: string) => ReturnType<typeof door>, id: string) => {
    const [ours, none] = [await call(id), await call(randomUUID())];
    expect(`${ours.status} ${ours.text}`, "they are told that it is there").toBe(
      `${none.status} ${none.text}`,
    );
    expect(ours.status).toBe(404);
  };
  await told((id) => door(theirs, "GET", `/sent/${id}`), sent.entry);
  await told((id) => world.pressed(theirs, id, [unit.id], "", sent.text), M.talk);
  await theirs.context().close();
  await openSent(page);
  expect(await buyersListed(page)).toEqual([M.name]);
  await allOver(at.w);
  expect(world.texts()).toEqual([sent.text]);
});

test("D removes a unit that went to a buyer: it stays, and D is told whom to ask; one whose message did not go is removed", async ({
  page,
  browser,
}) => {
  const [went, stayed] = [await world.unit(), await world.unit()];
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 43, world.K);
  await world.ended((await world.send(page, M, [went])).entry, "delivered");
  at.w.zalo.answerNext({ refuse: 221 });
  await world.ended((await world.send(page, M, [stayed])).entry, "not-sent");

  const keeper = await another(browser, page, at.w.D.email);
  const remove = async (listing: string) => {
    await openUnit(keeper, listing);
    await keeper.locator('[data-slot="record-more"]').getByRole("button").click();
    await keeper.getByRole("menuitem", { name: "Xoá căn", exact: true }).click();
    await pressAnswer(
      keeper
        .locator('[data-slot="confirm-change"]')
        .getByRole("button", { name: "Xoá căn", exact: true }),
    );
  };
  await remove(went.id);
  await expect(
    keeper.getByText(
      `Chưa xoá được ${went.code}: căn đã gửi cho khách qua Zalo của sàn. Hỏi Trưởng nhóm để biết lần gửi nào.`,
    ),
  ).toBeVisible(SOON);
  await expect(keeper.locator("body"), "D is told who the buyer is").not.toContainText(M.name);
  await remove(stayed.id);
  await expect(keeper.getByText(`Đã xoá căn ${stayed.code}.`)).toBeVisible(SOON);
  await keeper.context().close();
});
