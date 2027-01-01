// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E1), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: for a list agent and a team lead the inbox of owners is what it was before this row. What a screen reader is told of
// each place was written into khach-nhu-truoc.json by this very test, in the tree before the row (KHACH_GHI_LAI=1). Then a buyer
// writes: the list agent is told nothing, and the team lead has that one conversation more.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { suaTrang } from "../e2e/sua-trang";
import {
  another,
  enter,
  entryOf,
  inboxReady,
  makeInbox,
  openInbox,
  PHONE,
  rowOf,
  search,
  send,
  type Inbox,
} from "./hop-thu-san";

const FILE = join(process.cwd(), "tests/e2e-db/khach-nhu-truoc.json");
const WRITES = process.env["KHACH_GHI_LAI"] === "1";
const SEEN = { timeout: 30_000 };

/**
 * What a screen reader is told of the screen, without the hour and the name of the brokerage; nor who has the conversation open,
 * which goes away by itself after a while (giao-cung-mo.ts measures it).
 */
async function told(page: Page): Promise<string> {
  return (await page.locator("main").ariaSnapshot())
    .replaceAll(/^ *- status: .*đang mở cuộc trò chuyện này.*\n/gm, "")
    .replaceAll(/\[Sàn [^\]]*\]/g, "[Sàn]")
    .replaceAll(/\b\d\d:\d\d\b/g, "GIỜ")
    .replaceAll(/\b[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/g, "MÃ");
}

/** Every place of the inbox, by name. `all`: the places of whoever gives conversations. */
async function places(page: Page, a: { contactId: string }, all: boolean) {
  const seen: Record<string, string> = {};
  for (const place of all ? ["unassigned", "mine", "all"] : [""]) {
    await page.goto(`/inbox${place && `?place=${place}`}`);
    await inboxReady(page);
    seen[`list ${place}`.trim()] = await told(page);
  }
  await search(page).fill("MAU");
  // Whoever keeps units finds an owner nobody wrote with as well.
  await expect(all ? rowOf(page, a) : page.getByText("[Tên] B", { exact: true })).toBeVisible();
  seen["search"] = await told(page);
  await openInbox(page, a);
  await expect(entryOf(page, "Dạ còn ạ")).toBeVisible();
  seen["conversation"] = await told(page);
  return seen;
}

let owner: pg.Client;
let w: Inbox;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
  w = await makeInbox(owner, test.info().project.use.baseURL!);
});
test.afterAll(async () => {
  await w.stop();
  await owner.end();
});

test("what D and the team lead are told of the inbox is what it was, and a buyer who writes adds one row for the lead alone", async ({
  page,
  browser,
}) => {
  test.skip(
    test.info().project.name !== "1440",
    "what was written down before the row was read at 1440: narrower, the same places are laid out in another way",
  );
  test.setTimeout(180_000);
  const a = await w.known("A", 1, "MAU-01");
  await w.known("B", 2, "MAU-02");
  const c = await w.known("C", 3, "MAU-03", w.E);
  w.startService();
  await w.connect();
  w.zalo.message({ from: a.user, text: "Căn này còn không em" });
  await expect.poll(async () => (await w.entries(a.contactId)).length, SEEN).toBe(1);
  w.zalo.message({ from: c.user, text: "Chị gửi giấy rồi nhé" });
  await expect.poll(async () => (await w.entries(c.contactId)).length, SEEN).toBe(1);
  await enter(page, w.D.email, a);
  await send(page, "Dạ còn ạ");
  await expect(entryOf(page, "Dạ còn ạ")).toContainText("Đã chuyển", SEEN);
  const lead = await another(browser, page, w.people.TeamLead.email);

  const now = { D: await places(page, a, false), T: await places(lead, a, true) };
  if (WRITES) writeFileSync(FILE, `${JSON.stringify(now, null, 2)}\n`);
  expect(existsSync(FILE), "nothing was written down before the row").toBe(true);
  const before = JSON.parse(readFileSync(FILE, "utf8")) as typeof now;
  expect(now.D, "the inbox of the list agent is another one").toEqual(before.D);
  expect(now.T, "the inbox of the team lead is another one").toEqual(before.T);
  if (WRITES) return;

  const K = w.people.BuyerAgent;
  const phone = PHONE(9);
  const [m] = await w.rows<{ id: string }>(
    `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source, owner_member)
     values ($1, '[Tên] M', '{Buyer}', $2, $2, $3, 'Referral', $3) returning id`,
    [w.companyId, phone, K.id],
  );
  const M = { contactId: m!.id };
  w.zalo.addPerson({ user: "zalo-m", phone, shows: phone, name: "[Tên] Zalo M" });
  w.zalo.message({ from: "zalo-m", text: "Em muốn xem căn" });
  // Their buyer's agent has it (AC-1): it stands in «Tất cả», and never among what nobody has.
  await lead.goto("/inbox?place=all");
  await expect(rowOf(lead, M)).toBeVisible(SEEN);
  await openInbox(lead);
  await expect(rowOf(lead, M), "a buyer who has an agent waits for one").toHaveCount(0);

  expect((await places(page, a, false)) satisfies object, "D is told of a buyer").toEqual(before.D);
  await lead.goto("/inbox?place=all");
  await inboxReady(lead);
  await suaTrang(rowOf(lead, M), (row) => row.closest("li")!.remove());
  expect(await told(lead), "the lead has more than one row more").toBe(before.T["list all"]);
  await lead.context().close();
});
