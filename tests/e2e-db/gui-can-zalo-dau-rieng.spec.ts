// Row ZL-8 (gui-can-qua-zalo-cua-san, AC-1, eval E1), signed in, with the real service in front of the fake Zalo: a unit with a value
// of its own in every field. Looked at are the calls at Zalo, all that the service hears from the product, and the logs of both. Which
// field a buyer may get is said in tests/support/gui-can-zalo-dau.ts; the refused presses are walked one by one on Postgres.
import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import {
  besidesPhotos,
  markUnit,
  partsOf,
  seenIn,
  unmark,
  type Marked,
} from "../support/gui-can-zalo-dau";
import { signInWithCode } from "./dang-nhap-vai";
import {
  choose,
  drawer,
  openDrawer,
  pressSend,
  unitsWorld,
  willGet,
  wordsOf,
} from "./gui-can-zalo-san";
import { SOON } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";

const world = unitsWorld();
const { at } = world;
const OWNER_PHONE = "0900000068";
const MINE = "Chào chị, căn này hợp với chị:";
const AGAIN = "Em gửi lại chị căn này:";

/** Named by the configuration of the record; the suite of every pull request keeps no log of the product, and says so. */
const PRODUCT_LOG = process.env["PRODUCT_LOG"];
const productLog = () => (PRODUCT_LOG ? readFileSync(PRODUCT_LOG, "utf8") : "");

let marked: Marked | null = null;
test.afterEach(async () => {
  if (marked) await unmark(at.w.rows, marked);
  marked = null;
});

test("a unit with a mark in every field: Zalo gets the words and the nine approved parts; the service and both logs none of the rest", async ({
  page,
}) => {
  test.setTimeout(240_000);
  const owner = await at.w.contact("Chủ đánh dấu", [OWNER_PHONE]);
  const listing = await at.w.unit(at.w.D, "DAU-09.01", [owner], { price: 3_250_000_000 });
  marked = await markUnit(at.w.rows, { company: at.w.companyId, listing, caller: at.w.D.id });
  const { secrets, upi } = marked;
  const [place] = await at.w.rows<{ code: string; building: string; project: string }>(
    `select u.unit_number as code, b.building_name as building, n.name as project from catalog_units u
       join catalog_buildings b on b.building_key = u.building_key join catalog_nodes n on n.slug = u.subdivision_key
      where u.upi = $1`,
    [upi],
  );
  const parts = partsOf(place!.building, place!.project);

  await signInWithCode(page, world.K.email);
  const M = await world.inTouch(page, 24, world.K);
  await openDrawer(page, [place!]);
  await choose(page, M.name);
  await wordsOf(page).fill(MINE);
  const shown = await willGet(page);

  // Zalo refuses the first one: neither the product nor the service may write down what it was. Other words are another message.
  at.w.zalo.answerNext({ refuse: 221 });
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText("Chưa đi: Zalo từ chối tin này.")).toBeVisible(SOON);
  await wordsOf(page).fill(AGAIN);
  const then = await willGet(page);
  await pressSend(page, 1, M.name);
  await expect(drawer(page).getByText(`Đã chuyển 1 căn cho ${M.name}.`)).toBeVisible(SOON);
  await allOver(at.w);

  const calls = at.w.calls("send-text");
  expect(calls.map((call) => call["text"])).toEqual([shown, then]);
  const heard = at.w.line.answers.join("\n");
  for (const words of [MINE, AGAIN])
    expect(heard, "the message was never handed over").toContain(words);
  for (const [where, text] of [
    ["Zalo", JSON.stringify(calls)],
    ["the service", heard],
    ["the service's log", at.w.output()],
    ["the product's log", besidesPhotos(productLog(), listing)],
  ] as const)
    expect(seenIn(text, secrets), `internal value sent to a buyer: ${where}`).toEqual([]);

  // The service is told which brokerage it serves; Zalo and the two logs are not.
  for (const text of [JSON.stringify(calls), at.w.output(), productLog()])
    expect(text, "the brokerage's own id left the two services").not.toContain(at.w.companyId);

  for (const part of parts) expect(shown.split(part).length - 1, `«${part}» once`).toBe(1);
  if (PRODUCT_LOG)
    expect(productLog(), "the product's log is empty: nothing was looked at").not.toBe("");
  else
    console.log(
      "the product's own log is not read in this run: only this record's configuration keeps one",
    );
  for (const [where, log] of [
    ["service", at.w.output()],
    ["product", productLog()],
  ] as const)
    for (const word of [MINE, AGAIN, ...parts])
      expect(log, `a word of the message in the log of the ${where}`).not.toContain(word);
});
