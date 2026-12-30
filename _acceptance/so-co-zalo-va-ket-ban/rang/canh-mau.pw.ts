// The pairs of the screen proof (../chung-minh-man.md): the contacts beside the reference screen of their family, the
// inventory, at the four widths of design/patterns/luoi.md. One made-up brokerage, one list agent, the same owners on both
// screens, looked up and invited by the presses a person would make. Run from the root of the tree, with this lane's Postgres:
//   KET_BAN_ANH=<folder> ZALO_RANG=canh-mau.pw.ts npx playwright test -c <this folder>/playwright.config.ts
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { makeInbox, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  FRIEND,
  INVITE,
  inResult,
  look,
  MARK,
  NOT_FRIEND,
  openContacts,
  openUnit,
  panel,
  result,
  sendAsItIs,
} from "../../../tests/e2e-db/ket-ban-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { regionReady } from "../../../tests/e2e/phone-list";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["KET_BAN_ANH"]!;
const SIZES = [
  [360, 800],
  [414, 896],
  [1024, 768],
  [1440, 900],
] as const;
/** The badge of the dev server covers a button on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
const NOT_FOUND = "Số này không có Zalo";

let owner: pg.Client;
let w: Inbox;
test.beforeAll(async () => {
  mkdirSync(DIR, { recursive: true });
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(() => owner.end());
test.afterEach(() => w.stop());

test("the contacts beside the inventory, at the four widths of the family", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(480_000);
  page.setDefaultTimeout(20_000);
  w = await makeInbox(owner, baseURL!);
  w.startService();
  await w.connect();
  await signInWithCode(page, w.D.email);

  const shows = (words: string | RegExp) =>
    expect(result(page)).toContainText(words, { timeout: 20_000 });
  const person = async (n: number, relation: "friend" | "none" | null) => {
    const phone = `09000000${n}`;
    if (relation)
      w.zalo.addPerson({ user: `nguoi-${n}`, phone, name: `[Tên] Zalo ${n}`, relation });
    const contact = await w.contact(`Chủ ${n}`, [phone]);
    return { contact, listing: await w.unit(w.D, `MAU-03${n}`, [contact]) };
  };
  const lookAt = async (listing: string, words: string) => {
    await openUnit(page, listing);
    await look(page);
    await shows(words);
  };

  // Each word of the column, and owners nobody has looked up.
  const invited = await person(61, "none");
  await lookAt(invited.listing, NOT_FRIEND);
  await inResult(page, INVITE).click();
  await sendAsItIs(result(page));
  await shows(MARK);
  await lookAt((await person(62, "friend")).listing, FRIEND);
  await lookAt((await person(63, null)).listing, NOT_FOUND);
  await lookAt((await person(64, "none")).listing, NOT_FRIEND);
  for (const n of [65, 66, 67]) await person(n, "none");

  const take = async (at: Page, name: string) => {
    await dungYen(at);
    await chupAnh(at, { path: `${DIR}/${name}.png`, style: NO_BADGE });
  };
  const ready = async () => {
    await regionReady(page);
    await pageReady(page);
  };
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await openContacts(page);
    await take(page, `contacts-${width}`);
    await page.goto("/inventory");
    await ready();
    await take(page, `inventory-${width}`);
  }
  // The record beside the table, on both.
  await page.goto(`/contacts?record=${invited.contact}`);
  await ready();
  await expect(panel(page)).toContainText(MARK);
  await take(page, "contacts-1440-ho-so");
  await openUnit(page, invited.listing);
  await shows(MARK);
  await take(page, "inventory-1440-ho-so");
});
