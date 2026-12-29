// Row NQ-B (canh-mot-khoi-mot-kieu), AC-11, with a real mouse and with a finger on this lane's Postgres: the second press
// of a double click never erases a person. It comes on the very button that erases, right after the first press opened the
// box, and again right after the box went on to the next person with the same number. A press made once the box could be
// read erases, so the guard does not lock the button. Test data only.
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts tests/e2e-db/xoa-bam-dup.spec.ts
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import { answerable, dungYen } from "../e2e/dung-yen";
import { comesUp, pacedFinger, pacedMouse, slowed } from "../e2e/hai-cu";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";

const FIRST = "[Tên] Chủ đang dùng";
const NEXT = "[Tên] Chủ đã gỡ";
const PHONE = "0900000017";
const ERASE = label("EraseContactPersonalData");
/** Between the two presses of a double click, from a quick one to a slow one. */
const BETWEEN_MS = [80, 157, 250];

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(() => db.end());

/** A brokerage with a team lead, a person in use and the same person's removed contact, by one number. */
async function world(tag: string): Promise<{ company: string; email: string }> {
  const one = async (sql: string, values: unknown[]) =>
    (await db.query<{ id: string }>(sql, values)).rows[0]!.id;
  const email = `bam-dup-${tag}-${Date.now()}@example.test`;
  const company = await one("insert into companies (name) values ($1) returning id", [
    `[MAU bấm đúp ${tag}]`,
  ]);
  const lead = await one("insert into identity.users (email, name) values ($1, $2) returning id", [
    email,
    "[Tên] Trưởng nhóm",
  ]);
  await db.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Trưởng nhóm', '{TeamLead}')",
    [company, lead],
  );
  for (const [name, removed] of [
    [FIRST, false],
    [NEXT, true],
  ] as const)
    await db.query(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, owner_member,
         removed_at, removed_by)
       values ($1, $2, '{Seller}', $3, $3, $4, $4, case when $5 then now() end,
         case when $5 then $4::uuid end)`,
      [company, name, PHONE, lead, removed],
    );
  return { company, email };
}
/** The names the brokerage still holds. */
const names = async (company: string) =>
  (
    await db.query<{ full_name: string }>(
      "select full_name from contacts where company_id = $1 and full_name in ($2, $3)",
      [company, FIRST, NEXT],
    )
  ).rows
    .map((r) => r.full_name)
    .sort();

/** The middle of `el`. What is pressed there has to be `el` itself. */
async function spotOf(el: Locator): Promise<{ x: number; y: number }> {
  const hit = await el.evaluate((node) => {
    const b = node.getBoundingClientRect();
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    return { x, y, on: node.contains(document.elementFromPoint(x, y)) };
  });
  expect(hit.on, "something else lies over what is pressed").toBe(true);
  return hit;
}
async function neverErases(
  page: Page,
  info: TestInfo,
  tag: string,
  hand: typeof pacedMouse,
): Promise<void> {
  test.setTimeout(90_000);
  await slowed(page, info);
  const w = await world(tag);
  await signInWithCode(page, w.email);
  await page.goto("/contacts");
  await regionReady(page);
  await pageReady(page);
  // The badge of the dev server lies over the foot of a box on a phone.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname.endsWith("/erase")) sent.push(r.url());
  });
  const box = page.locator('[data-slot="contact-erase"]');
  const erase = box.getByRole("button", { name: ERASE });
  /** Long enough for a request that left to be seen. */
  const settled = () => page.waitForTimeout(OWN_PRESS_MS + 200);

  for (const gap of BETWEEN_MS) {
    if (await box.count()) {
      await page.keyboard.press("Escape");
      await expect(box).toHaveCount(0);
    }
    await page
      .getByRole("button", { name: `Việc với ${FIRST}` })
      .locator("visible=true")
      .first()
      .click();
    await expect(page.getByRole("menu")).toBeVisible();
    await dungYen(page);
    const press = await hand(page);
    await press(await spotOf(page.getByRole("menuitem", { name: ERASE })));
    await erase.waitFor();
    await page.waitForTimeout(gap);
    await press(await spotOf(erase), gap);
    await settled();
    expect(sent, `the second press erased a person nobody had read about, ${gap} ms`).toEqual([]);
    await expect(box).toContainText(FIRST);
  }
  expect(await names(w.company)).toEqual([FIRST, NEXT].sort());

  await answerable(erase);
  const next = await comesUp(page, '[data-slot="contact-erase"]', NEXT);
  await (
    await hand(page)
  )(await spotOf(erase));
  // Timed from when the next person came up, not from when the machine gets round to the second press.
  const again = await hand(page, await next());
  await page.waitForTimeout(BETWEEN_MS[0]!);
  await again(await spotOf(erase), BETWEEN_MS[0]);
  await settled();
  expect(sent, "the second press erased the next person too").toHaveLength(1);
  await expect(box).toContainText(NEXT);
  expect(await names(w.company)).toEqual([NEXT]);

  await answerable(erase);
  await (
    await hand(page)
  )(await spotOf(erase));
  await expect(box).toHaveCount(0);
  expect(sent).toHaveLength(2);
  expect(await names(w.company)).toEqual([]);
}

test("a double click never erases the person the box has just come up with", async ({
  page,
}, info) => {
  test.skip(!["360", "414", "1440"].includes(info.project.name), "360, 414 and 1440");
  await neverErases(page, info, info.project.name, pacedMouse);
});

test.describe("with a finger", () => {
  test.use({ hasTouch: true });
  test("a double tap never erases the person the box has just come up with", async ({
    page,
  }, info) => {
    test.skip(!["360", "414"].includes(info.project.name), "360 and 414");
    await neverErases(page, info, `${info.project.name}-ngon-tay`, pacedFinger);
  });
});
