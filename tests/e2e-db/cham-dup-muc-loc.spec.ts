// Row NQ-B (canh-mot-khoi-mot-kieu), AC-11, on this lane's Postgres: a saved view is open on a phone and a status is picked
// by a double tap. The first tap picks it and closes the menu, and «Lưu thay đổi» comes up under the toolbar, where the menu
// was; the second must not overwrite the view (src/components/candidate/second-press.ts). Where the two places do not meet at
// a width there is nothing to press by mistake: the case says so and is skipped, never forced. Test data only.
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts --project=360 --project=414 tests/e2e-db/cham-dup-muc-loc.spec.ts
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { dungYen, readFirst } from "../e2e/dung-yen";
import { pacedMouse, slowed } from "../e2e/hai-cu";
import { regionReady } from "../e2e/phone-list";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { seedSampleInventory } from "../db/can-mau";
import { signInWithCode } from "./dang-nhap-vai";

/** From a quick double tap to a slow one. */
const GAPS = [90, 157, 250, 400];
const KEPT = "Active";

let db: pg.Client;
test.beforeAll(async () => {
  db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
});
test.afterAll(() => db.end());

/** A brokerage of one agent, with the sample units. */
async function agent(tag: string): Promise<string> {
  const one = async (sql: string, values: unknown[]) =>
    (await db.query<{ id: string }>(sql, values)).rows[0]!.id;
  const email = `cham-dup-${tag}-${Date.now()}@example.test`;
  const name = "[Tên] LA";
  const company = await one("insert into companies (name) values ($1) returning id", [
    `[MAU chạm đúp ${tag}]`,
  ]);
  const id = await one("insert into identity.users (email, name) values ($1, $2) returning id", [
    email,
    name,
  ]);
  await db.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
    [company, id, name],
  );
  await seedSampleInventory(db, company, { id, name });
  return email;
}

const bySlot = (page: Page, slot: string) =>
  page.locator(`[data-slot="${slot}"]`).filter({ visible: true }).first();

test("a double tap on a status never overwrites the open view", async ({ page }, info) => {
  test.skip(!["360", "414"].includes(info.project.name), "360 and 414");
  test.setTimeout(120_000);
  await slowed(page, info);
  await signInWithCode(page, await agent(info.project.name));
  await page.goto("/inventory");
  await regionReady(page);
  const saved = await page.evaluate(async (status) => {
    const view = {
      filters: { "Listing.standardStatus": [status] },
      sort: [],
      grouped: false,
      hidden: [],
    };
    const answer = await fetch("/api/v1/saved-views", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ screen: "inventory", name: "[MAU] Chạm đúp", view }),
    });
    return { status: answer.status, body: (await answer.json()) as { view?: { id: string } } };
  }, KEPT);
  expect(saved.status, JSON.stringify(saved.body)).toBeLessThan(300);

  const overwrites: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && new URL(r.url()).pathname.startsWith("/api/v1/saved-views/"))
      overwrites.push(r.url());
  });
  const save = bySlot(page, "save-view-changes");
  const openView = async () => {
    await page.goto(`/inventory?view=${saved.body.view!.id}`);
    await regionReady(page);
    await pageReady(page);
    // The badge of the dev server lies over the foot of the page on a phone.
    await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
    await expect(save, "the view opens unchanged").toHaveCount(0);
  };
  const openMenu = async () => {
    await bySlot(page, "status-menu").click();
    await expect(page.getByRole("menu")).toBeVisible();
    await dungYen(page);
  };
  const others = page.locator(`[role="menuitemradio"]:not([data-status="${KEPT}"])`);

  // Where «Lưu thay đổi» comes up once a status is picked, and which entry of the menu lies over it.
  await openView();
  await openMenu();
  await others.first().click();
  await expect(save).toBeVisible();
  await dungYen(page);
  const at = (await save.boundingBox())!;
  await openView();
  await openMenu();
  let spot: { x: number; y: number } | null = null;
  for (const entry of await others.all()) {
    const box = (await entry.boundingBox())!;
    const [left, right] = [Math.max(at.x, box.x), Math.min(at.x + at.width, box.x + box.width)];
    const [top, foot] = [Math.max(at.y, box.y), Math.min(at.y + at.height, box.y + box.height)];
    if (right - left >= 4 && foot - top >= 4) {
      spot = { x: (left + right) / 2, y: (top + foot) / 2 };
      break;
    }
  }
  test.skip(
    spot === null,
    `no entry of the menu lies over «Lưu thay đổi» at ${info.project.name}: ${JSON.stringify(at)}`,
  );
  const { x, y } = spot!;

  for (const gap of GAPS) {
    await openView();
    await openMenu();
    const press = await pacedMouse(page);
    await press({ x, y });
    await page.waitForTimeout(gap);
    await press({ x, y }, gap);
    await expect(save, "the first tap did not pick a status").toBeVisible();
    // The next press is one of its own, and an overwrite that left has been seen by then.
    await readFirst(page);
    expect(overwrites, `the second tap overwrote the view, ${gap} ms apart`).toEqual([]);
  }
  await page.mouse.click(x, y);
  await expect
    .poll(() => overwrites.length, { message: "a press of its own on «Lưu thay đổi» is lost" })
    .toBe(1);
});
