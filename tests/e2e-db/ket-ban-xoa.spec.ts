// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8), signed in, on the lane's Postgres: a person asked to be erased at a contact that was
// removed (D), and still talks on the network behind another contact, in use, with another number (E). The team lead is led
// from D to E by name; somebody else's erase never opens E's box; once E was merged into K, K is the one named. Test
// data only: «[Tên]» and 0900 000 0xx. The sentences are written by hand from the contract, never read from the copy.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { label } from "../../src/modules/company-config";
import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const NAME = { D: "[Tên] Chủ D", E: "[Tên] Chủ E", K: "[Tên] Chủ K", Z: "[Tên] Chủ Z" };
const PHONE = { D: "0900000001", E: "0900000002", K: "0900000003", Z: "0900000004" };
type Who = keyof typeof NAME;
const WHO = Object.keys(NAME) as Who[];
const SAID = {
  still: (name: string) => `Người này còn ở liên hệ ${name}. Xoá cả liên hệ ấy thì mới hết.`,
  done: "Đã xoá tên và số theo yêu cầu.",
  /** One's own erase went through while somebody of another request still waits: never «done» (row 18b). */
  thisOne: "Đã xoá liên hệ này.",
};
const ERASE = label("EraseContactPersonalData");
const ASKED_ON = label("EraseRequestedOn");

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(() => owner.end());
const idOf = async (sql: string, values: unknown[]) =>
  (await owner.query<{ id: string }>(sql, values)).rows[0]!.id;

type World = { company: string; email: string; id: Record<Who, string> };
/** A brokerage with a team lead; D is removed, and the talk that was D's is E's now. */
async function world(info: TestInfo, tag: string): Promise<World> {
  const stamp = `${tag}-${info.project.name}-${Date.now()}`;
  const company = await idOf("insert into companies (name) values ($1) returning id", [
    `[MAU nhắc xoá ${stamp}]`,
  ]);
  const email = `nhac-xoa-${stamp}@example.test`;
  const lead = await idOf("insert into identity.users (email, name) values ($1, $2) returning id", [
    email,
    "[Tên] Trưởng nhóm",
  ]);
  await owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Trưởng nhóm', '{TeamLead}')",
    [company, lead],
  );
  const id = {} as World["id"];
  for (const who of WHO)
    id[who] = await idOf(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         removed_at, removed_by)
       values ($1, $2, '{Seller}', $3, $3, $4, $4, case when $5 then now() end, case when $5 then $4::uuid end)
       returning id`,
      [company, NAME[who], PHONE[who], lead, who === "D"],
    );
  const channel = await idOf(
    "insert into messaging_channels (company_id) values ($1) returning id",
    [company],
  );
  await owner.query(
    `insert into conversations (company_id, channel_id, account, zalo_user, contact_id, earlier_contact_ids)
     values ($1, $2, 'tai-khoan', 'nguoi', $3, array[$4::uuid])`,
    [company, channel, id.E, id.D],
  );
  return { company, email, id };
}

/** A day in Vietnam (UTC+7), `days` from today. */
const day = (days: number) =>
  new Date(Date.now() + 7 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
const versionOf = async (id: string) =>
  (await owner.query<{ version: number }>("select version from contacts where id = $1", [id]))
    .rows[0]!.version;
/** D's request, a week ago, through the real door: E is marked. */
async function eraseD(page: Page, w: World): Promise<void> {
  const res = await page.request.post(`/api/v1/contacts/${w.id.D}/erase`, {
    data: { version: await versionOf(w.id.D), requestedOn: day(-7) },
  });
  expect(res.status()).toBe(200);
  expect(await marked(w)).toEqual([w.id.E]);
}
const marked = async (w: World) =>
  (
    await owner.query<{ id: string }>(
      "select id from contacts where company_id = $1 and erase_due_on is not null",
      [w.company],
    )
  ).rows.map((r) => r.id);

async function openContacts(page: Page): Promise<void> {
  await page.goto("/contacts");
  await page.waitForLoadState("networkidle");
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}
const box = (page: Page) => page.locator('[data-slot="contact-erase"]');
const notice = (page: Page, text: string) =>
  page.locator("[data-sonner-toast]").filter({ hasText: text });
/** Opens the erase of a contact from its «…». */
async function openErase(page: Page, name: string): Promise<void> {
  await page
    .getByRole("button", { name: `Việc với ${name}` })
    .locator("visible=true")
    .first()
    .click();
  await page.getByRole("menuitem", { name: ERASE }).click();
  await expect(box(page)).toContainText(name);
}
async function confirmErase(page: Page, on: string): Promise<void> {
  await box(page).getByLabel(ASKED_ON, { exact: true }).fill(on);
  await pressAnswer(box(page).getByRole("button", { name: ERASE }));
}
async function shot(page: Page, info: TestInfo, name: string): Promise<void> {
  await dungYen(page);
  const dir = process.env["SHOTS_DIR"];
  if (dir) await chupAnh(page, { path: `${dir}/xoa-${name}-${info.project.name}.png` });
}
const only = (info: TestInfo, ...sizes: string[]) =>
  test.skip(!sizes.includes(info.project.name), sizes.join(" and "));

test("D is erased from the list: the next box is E's, named as in use; E erased too, the request is done", async ({
  page,
}, info) => {
  only(info, "1440");
  const w = await world(info, "dan-sang");
  await signInWithCode(page, w.email);
  await openContacts(page);
  await page.getByLabel(`Lọc cột ${label("ContactPhones")}`).fill(PHONE.D);
  await openErase(page, NAME.D);
  await confirmErase(page, day(0));
  await expect(box(page)).toContainText(SAID.still(NAME.E));
  await shot(page, info, "dan-sang");
  expect(await marked(w)).toEqual([w.id.E]);
  await pressAnswer(box(page).getByRole("button", { name: ERASE }));
  await expect(notice(page, SAID.done)).toHaveCount(1);
  await expect(box(page)).toHaveCount(0);
  expect(await marked(w)).toEqual([]);
});

for (const broken of [false, true])
  test(`${broken ? "break: the answer does not say whom else it waits for, and E's box opens on Z's request" : "somebody else is erased while E waits: this one is erased, E's box does not open, and E is still named on the next visit"}`, async ({
    page,
  }, info) => {
    only(info, "360", "1440");
    const w = await world(info, broken ? "nguoi-khac-pha" : "nguoi-khac");
    await signInWithCode(page, w.email);
    await eraseD(page, w);
    await openContacts(page);
    await expect(notice(page, SAID.still(NAME.E))).toHaveCount(1);
    await shot(page, info, "nguoi-khac-mo-trang");
    if (broken)
      await page.route(/\/api\/v1\/contacts\/[^/]+\/erase$/, async (route) => {
        const res = await route.fetch();
        const { others: _others, ...rest } = (await res.json()) as Record<string, unknown>;
        await route.fulfill({ response: res, json: rest });
      });
    await openErase(page, NAME.Z);
    await confirmErase(page, day(0));
    if (broken) return expect(box(page)).toContainText(SAID.still(NAME.E));
    // The whole notice: nothing in it says that Z is still at E.
    await expect(notice(page, SAID.thisOne)).toHaveText(SAID.thisOne);
    await expect(notice(page, SAID.done)).toHaveCount(0);
    await expect(box(page)).toHaveCount(0);
    await shot(page, info, "nguoi-khac-xong");
    expect(await marked(w)).toEqual([w.id.E]);
    await openContacts(page);
    await expect(notice(page, SAID.still(NAME.E))).toHaveCount(1);
  });

test("E is merged into K: K is named and never E, in both schemes, and K erased ends it", async ({
  page,
}, info) => {
  only(info, "360", "1440");
  const w = await world(info, "da-gop");
  await signInWithCode(page, w.email);
  await eraseD(page, w);
  const merged = await page.request.post(`/api/v1/contacts/${w.id.K}/merge`, {
    data: { from: w.id.E, version: await versionOf(w.id.K) },
  });
  expect(merged.status()).toBe(200);
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await openContacts(page);
    await expect(notice(page, SAID.still(NAME.K)), "K is not named").toHaveCount(1);
    await expect(page.locator("body"), "the merged contact is named").not.toContainText(NAME.E);
    await shot(page, info, `da-gop-${colorScheme}`);
    expect(
      await page.evaluate(() => {
        const doc = document.documentElement;
        const spills = [...document.querySelectorAll("[data-sonner-toast]")].some((el) => {
          const r = el.getBoundingClientRect();
          return r.left < -1 || r.right > doc.clientWidth + 1;
        });
        return doc.scrollWidth > doc.clientWidth + 1 || spills;
      }),
      "overflow",
    ).toBe(false);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .include("[data-sonner-toaster]")
      .analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  }
  await openErase(page, NAME.K);
  await confirmErase(page, day(0));
  await expect(notice(page, SAID.done)).toHaveCount(1);
  await openContacts(page);
  await expect(notice(page, "Người này còn ở")).toHaveCount(0);
  expect(await marked(w)).toEqual([]);
});
