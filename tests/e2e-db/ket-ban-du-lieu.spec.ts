// Row ZL-4 (so-co-zalo-va-ket-ban, eval E8), signed in, on the lane's Postgres, with the real service in front of the fake Zalo:
// what is left of a person after they were looked up and invited. A name, a picture and a greeting live two minutes; a
// number nobody saved lives fifteen; nothing reaches the log, the service's folder or the browser's own storage.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { UNASKED } from "../support/fake-zalo-server";
import { signInWithCode } from "./dang-nhap-vai";
import {
  greet,
  LOOK,
  look,
  MARK,
  openContact,
  openUnit,
  part,
  peopleWorld,
  result,
  SOON,
} from "./ket-ban-san";
import { seenIn, until } from "./zalo-san";

const NAME = "[Tên] chuoi-ten-tren-zalo";
const PICTURE = "https://chuoi-anh.zdn.vn/a.png";
const GREETING = "Chào chị, chuoi-loi-chao ạ.";
const at = peopleWorld();

/** Where the marker can be read, but for what the service says to the product: that is how the name comes in. */
const kept = async (marker: string) =>
  (await seenIn(at.w, marker)).filter((place) => place !== "calls");
/** Everything the browser keeps of its own accord, with every row of every store of IndexedDB. */
const stored = (page: Page) =>
  page.evaluate(async () => {
    const got = <T>(asked: IDBRequest<T>) =>
      new Promise<T>((done, failed) => {
        asked.onsuccess = () => done(asked.result);
        asked.onerror = () => failed(asked.error);
      });
    const rows: unknown[] = [];
    for (const { name } of await indexedDB.databases()) {
      const db = await got(indexedDB.open(name!));
      for (const store of db.objectStoreNames) {
        const all = db.transaction(store).objectStore(store);
        rows.push([name, store, await got(all.getAllKeys()), await got(all.getAll())]);
      }
      db.close();
    }
    return JSON.stringify([{ ...localStorage }, { ...sessionStorage }, rows]);
  });
/** The tables of this brokerage that hold the marker, whatever the column. */
async function tablesWith(marker: string): Promise<string[]> {
  const tables = await at.w.rows<{ name: string }>(
    `select c.table_name as name from information_schema.columns c
       join information_schema.tables t using (table_schema, table_name)
      where c.table_schema = 'public' and c.column_name = 'company_id' and t.table_type = 'BASE TABLE'
      order by 1`,
    [],
  );
  const holding: string[] = [];
  for (const { name } of tables)
    if (
      (
        await at.w.rows(
          `select 1 from ${name} t where company_id = $1 and strpos(t::text, $2) > 0 limit 1`,
          [at.w.companyId, marker],
        )
      ).length
    )
      holding.push(name);
  return holding;
}
/** Neither log nor file of the service, nor the browser. The database of this lane holds other brokerages too. */
async function nowhereBeside(page: Page, marker: string): Promise<void> {
  const places = await kept(marker);
  for (const place of ["log", "files"] as const)
    expect(places, `${marker} in a log or a file`).not.toContain(place);
  expect(await stored(page), `${marker} kept by the browser`).not.toContain(marker);
}

test("an owner looked up and invited: two minutes later no name, picture or greeting is left anywhere, only the mark", async ({
  page,
}) => {
  // The picture is on no machine: the page must not ask the network for it here.
  await page.route("https://*.zdn.vn/**", (route) => route.abort());
  const who = await at.person(91);
  at.w.zalo.addPerson({
    user: who.user,
    phone: who.phone,
    name: NAME,
    avatarUrl: PICTURE,
    relation: "none",
  });
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page)).toContainText(NAME, SOON);
  await greet(page, GREETING);
  await expect(result(page)).toContainText(MARK, SOON);
  for (const marker of [NAME, PICTURE, GREETING, who.phone.slice(1)])
    await nowhereBeside(page, marker);
  // What Zalo tells beside them and nobody asked for: nowhere at all. The service of this test has a stand-in for the
  // library, which leaves the three out by itself (services/zalo/test/fake-adapter.ts): that the real adapter does is held
  // by services/zalo/test/zalo-adapter.test.ts. Here it is the way after it.
  for (const marker of Object.values(UNASKED)) {
    expect(await seenIn(at.w, marker), `${marker} was taken in`).toEqual([]);
    expect(await stored(page), `${marker} kept by the browser`).not.toContain(marker);
    expect(await page.content(), `${marker} on the page`).not.toContain(marker);
  }
  // Without this the rest would pass on an empty table.
  expect(await kept(NAME), "the name was never here").toEqual(["database"]);

  await at.w.pass(130);
  await openContact(page, who.name);
  await expect(result(page)).toContainText(MARK);
  await until(
    async () =>
      (await Promise.all([NAME, PICTURE, GREETING].map(kept))).every((places) => !places.length),
    "a name, a picture or a greeting outlived its two minutes",
    20_000,
  );
  await expect(page.locator("body")).not.toContainText("chuoi-");

  // A quarter of an hour: the number is where the brokerage wrote it, with the contact, and nowhere else. Row ZL-3 keeps
  // beside each number when it was written down (decision 0103): a second table, and the row is this contact's own.
  await at.w.pass(16 * 60);
  await openContact(page, who.name);
  await expect
    .poll(() => tablesWith(who.phone.slice(1)), { timeout: 20_000 })
    .toEqual(["contact_numbers", "contacts"]);
  expect(
    await at.w.rows(
      "select contact_id, phone from contact_numbers where company_id = $1 and phone = $2",
      [at.w.companyId, who.phone],
    ),
    "the number stands with somebody else",
  ).toEqual([{ contact_id: who.contact, phone: who.phone }]);
  await nowhereBeside(page, who.phone.slice(1));
});

test("a number looked up and never saved: a quarter of an hour later neither it nor the person is anywhere", async ({
  page,
}) => {
  const phone = "0900000092";
  at.w.zalo.addPerson({ user: "chuoi-ma-nguoi-92", phone, name: NAME, relation: "none" });
  const listing = await at.w.unit(at.w.D, "MAU-0492", []);
  await signInWithCode(page, at.w.D.email);
  await openUnit(page, listing);
  await part(page)
    .getByRole("button", { name: label("AddListingOwner"), exact: true })
    .click();
  // The page moves the cursor to the name a frame later: a number typed before that would land in the name.
  await expect(part(page).getByLabel(label("OwnerName"), { exact: true })).toBeFocused();
  const number = part(page).getByLabel(label("OwnerPhone"), { exact: true });
  await number.fill(phone);
  await expect(number).toHaveValue(phone);
  await part(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(part(page)).toContainText(NAME, SOON);
  const rowsWith = async (marker: string) =>
    at.w.rows("select id from messaging_tasks t where company_id = $1 and t::text like $2", [
      at.w.companyId,
      `%${marker}%`,
    ]);
  expect(await rowsWith(phone), "the number was never here").toHaveLength(1);

  await at.w.pass(16 * 60);
  await openUnit(page, listing);
  await until(
    async () =>
      (await rowsWith(phone)).length + (await rowsWith("chuoi-ma-nguoi-92")).length === 0 &&
      !(await kept("chuoi-ma-nguoi-92")).length,
    "a number nobody saved is still here",
    20_000,
  );
  for (const marker of [phone.slice(1), "chuoi-ma-nguoi-92"]) {
    expect(await tablesWith(marker), `${marker} is still in a table`).toEqual([]);
    await nowhereBeside(page, marker);
  }
});
