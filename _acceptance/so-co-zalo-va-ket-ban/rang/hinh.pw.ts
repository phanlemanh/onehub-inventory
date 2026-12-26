// E6, the pictures: the five places of the two pages where this row lends something, for a brokerage that never connected
// its Zalo and for one that disconnected it, at 360 and 1440. hinh.mjs runs this file on the tree of the first commit of
// the row, which writes the pictures, then on today's, which must match them dot for dot. So it uses only what both trees
// have, and the data is written by hand: the same names, codes and days in both.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { regionReady } from "../../../tests/e2e/phone-list";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const NAME = "[Tên] Chủ 1";
let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(() => owner.end());

const id = async (sql: string, values: unknown[]) =>
  (await owner.query<{ id: string }>(sql, values)).rows[0]!.id;
const has = async (table: string) =>
  (await owner.query<{ there: boolean }>("select to_regclass($1) is not null as there", [table]))
    .rows[0]!.there;

/** A brokerage with one list agent, two owners and one unit; disconnected, it once invited the first owner. */
async function brokerage(channel: "never" | "off") {
  const tag = randomUUID().slice(0, 8);
  const company = await id("insert into companies (name) values ($1) returning id", [
    `[Sàn ảnh ${tag}]`,
  ]);
  const email = `hinh-${tag}@example.test`;
  const agent = await id("insert into identity.users (email, name) values ($1, $2) returning id", [
    email,
    "[Tên] D",
  ]);
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] D', '{ListAgent}')",
    [company, agent],
  );
  const listing = await id(
    `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                           legal_status, occupant_type)
     values (gen_random_uuid(), $1, 'Active', 3250000000, $2, '[Tên] D', 'Sổ hồng', 'Vacant') returning id`,
    [company, agent],
  );
  const unit = await id(
    "insert into company_pending_units (company_id, raw_code) values ($1, 'MAU-01') returning id",
    [company],
  );
  await owner.query(
    "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, true)",
    [listing, company, unit],
  );
  const contacts: string[] = [];
  for (const [name, phone] of [
    [NAME, "0900000011"],
    ["[Tên] Chủ 2", "0900000012"],
  ]) {
    const contact = await id(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
       values ($1, $2, '{Seller}', $3, $3, $4, 'Referral') returning id`,
      [company, name, phone, agent],
    );
    contacts.push(contact);
    await owner.query(
      `insert into listing_owners (company_id, contact_id, listing_id, contact_type, created_by)
       values ($1, $2, $3, 'Seller', $4)`,
      [company, contact, listing, agent],
    );
  }
  if (channel === "off") {
    const line = await id(
      `insert into messaging_channels (company_id, state, disconnected_by, disconnected_at)
       values ($1, 'disconnected', $2, now()) returning id`,
      [company, agent],
    );
    if (await has("public.messaging_relations")) {
      const talk = await id(
        `insert into conversations (company_id, channel_id, account, zalo_user, contact_id)
         values ($1, $2, 'own-1', 'nguoi-1', $3) returning id`,
        [company, line, contacts[0]],
      );
      await owner.query(
        `insert into messaging_relations (company_id, conversation_id, relation, found_at, looked_at, looked_by,
                                          invited_at, invited_by)
         values ($1, $2, 'none', now(), now(), $3, now(), $3)`,
        [company, talk, agent],
      );
    }
  }
  return { email, listing };
}

/** The place looks as it did, and says nothing of the network. */
async function same(page: Page, place: Locator, name: string) {
  await expect(place, `${name} is not there`).toBeVisible();
  await expect(place, `zalo shown while not connected: ${name}`).not.toContainText("Zalo");
  // Nothing lights up under a pointer that rests where the last press was.
  await page.mouse.move(0, 0);
  await dungYen(page);
  const picture = await chupAnh(place, {
    animations: "disabled",
    caret: "hide",
    style: "nextjs-portal { display: none !important; }",
  });
  expect
    .soft(picture, `owner part moved: ${name}`)
    .toMatchSnapshot(`${name}.png`, { maxDiffPixels: 0, threshold: 0 });
  // That comparison leaves out what it takes for the soft edge of a shape. The files are the same to the last byte too.
  if (test.info().config.updateSnapshots === "all") return;
  const held = readFileSync(join(process.env["HINH_DIR"]!, `${name}.png`));
  expect.soft(picture.equals(held), `owner part moved: ${name}, by an edge`).toBe(true);
}

for (const channel of ["never", "off"] as const)
  for (const width of [360, 1440])
    test(`${channel} ${width}`, async ({ page }) => {
      test.setTimeout(150_000);
      page.setDefaultTimeout(20_000);
      const at = (place: string) => `${channel}-${place}-${width}`;
      const w = await brokerage(channel);
      await page.setViewportSize({ width, height: 900 });
      await signInWithCode(page, w.email);
      const open = async (path: string) => {
        await page.goto(path);
        await regionReady(page);
        await pageReady(page);
      };

      await open(`/inventory?record=${w.listing}`);
      const part = page.locator('[data-slot="record-owner"]');
      await expect(part).toContainText(NAME);
      await same(page, part, at("owners"));
      await part
        .getByRole("button", { name: /^Việc với/ })
        .first()
        .click();
      await same(page, page.getByRole("menu"), at("owner-menu"));
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toHaveCount(0);
      await part.getByRole("button", { name: "Ghi chủ nhà", exact: true }).click();
      await part.locator("input").first().fill("[Tên] Chủ 3");
      await part.locator("input[inputmode=tel]").fill("0900000013");
      await same(page, part, at("adding"));

      await open("/contacts");
      const region = page.locator('[data-slot="data-region"]').filter({ visible: true });
      await expect(region).toContainText(NAME);
      await same(page, region, at("contacts"));
      await page.getByText(NAME, { exact: true }).first().click();
      const record = page.locator('[data-slot="contact-record"]');
      await expect(record).toBeVisible();
      await same(page, record, at("contact"));
    });
