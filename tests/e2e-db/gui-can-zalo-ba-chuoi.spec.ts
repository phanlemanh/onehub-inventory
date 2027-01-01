// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-1 and AC-2, evals E1 and E2), signed in, on the lane's Postgres, with the real service in front
// of the fake Zalo: what the drawer shows, what «Chép tất cả» copies and what Zalo gets are one text, and one press is one message to
// one buyer. Every field of a unit that may not go is looked for in gui-can-zalo-dau-rieng, here and in tests/db.
import { expect, test } from "@playwright/test";

import { seen, standInDevice } from "../e2e/gui-link-chon";
import { signInWithCode } from "./dang-nhap-vai";
import {
  choose,
  codesIn,
  drawer,
  openDrawer,
  pressSend,
  sendTo,
  unitsWorld,
  willGet,
  wordsOf,
} from "./gui-can-zalo-san";
import { SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const OWNER_PHONE = "0900000069";
const READY = "Em gửi anh/chị 1 căn phù hợp:";

test("three units ticked 3, 1, 2: shown, copied and sent are one text, and nothing in it says which unit it is or whose", async ({
  page,
}) => {
  await standInDevice(page);
  const owner = await at.w.contact("Chủ đánh dấu", [OWNER_PHONE]);
  const units = [];
  for (const n of [1, 2, 3]) {
    const code = `DAU-1${n}.0${n}`;
    units.push({
      id: await at.w.unit(at.w.D, code, [owner], { price: (3 + n) * 1_000_000_000 }),
      code,
    });
  }
  const [one, two, three] = units as [(typeof units)[0], (typeof units)[0], (typeof units)[0]];
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 21, world.K);
  await openDrawer(page, [three, one, two]);
  await choose(page, M.name);
  await wordsOf(page).fill("Chào chị,");
  // Enter makes a line of the words and sends nothing.
  await wordsOf(page).press("Enter");
  await wordsOf(page).pressSequentially("mấy căn này hợp với chị");
  expect(await codesIn(page), "not in the order they were ticked").toEqual(
    [three, one, two].map((unit) => unit.code),
  );
  const shown = await willGet(page);
  expect(shown).toMatch(/^Chào chị,\nmấy căn này hợp với chị\n\n1\. [^]+\n\n2\. [^]+\n\n3\. /);

  await drawer(page).getByRole("tab", { name: "Chép hoặc chia sẻ", exact: true }).click();
  await page.locator('[data-slot="copy-all"]').filter({ visible: true }).click();
  await expect
    .poll(async () => (await seen(page)).filter(({ kind }) => kind === "copy").map((c) => c.url))
    .toEqual([shown]);
  await drawer(page).getByRole("tab", { name: "Zalo của sàn", exact: true }).click();
  await allOver(at.w);
  expect(at.w.calls("send-text"), "something went before anybody pressed").toEqual([]);
  await pressSend(page, 3, M.name);
  await expect(drawer(page).getByText(`Đã chuyển 3 căn cho ${M.name}.`)).toBeVisible(SOON);
  await allOver(at.w);
  const calls = at.w.calls("send-text");
  expect(calls.map((call) => call["text"])).toEqual([shown]);
  const [name] = (
    await at.w.rows<{ full_name: string }>("select full_name from contacts where id = $1", [owner])
  ).map((row) => row.full_name);
  for (const inner of [...units.map((u) => u.code), name!, OWNER_PHONE, at.w.D.name, "Sổ hồng"])
    expect(JSON.stringify(calls), `the customer reads ${inner}`).not.toContain(inner);
});

test("two quick presses are one message to M; the words written to M do not go on to M2", async ({
  page,
}) => {
  const unit = await world.unit();
  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 22, world.K);
  const M2 = await world.inTouch(page, 23, world.K);
  await openDrawer(page, [unit]);
  await choose(page, M.name);
  await wordsOf(page).fill(`Chào chị ${M.name}, căn này mới ra:`);
  const toM = await willGet(page);
  await expect(sendTo(page, 1, M.name)).toBeVisible();
  await page.waitForTimeout(700);
  await sendTo(page, 1, M.name).dblclick();
  await expect(drawer(page).getByText(`Đã chuyển 1 căn cho ${M.name}.`)).toBeVisible(SOON);
  await choose(page, M2.name);
  await expect(wordsOf(page)).toHaveValue(READY);
  await wordsOf(page).fill("");
  const toM2 = await willGet(page);
  expect(toM2, "without words it begins at the first unit").toMatch(/^1\. /);
  await pressSend(page, 1, M2.name);
  await expect(drawer(page).getByText(`Đã chuyển 1 căn cho ${M2.name}.`)).toBeVisible(SOON);
  await allOver(at.w);
  expect(at.w.calls("send-text").map((call) => [call["to"], call["text"]])).toEqual([
    [M.user, toM],
    [M2.user, toM2],
  ]);
});
