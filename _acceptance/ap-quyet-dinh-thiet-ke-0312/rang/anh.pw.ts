// Frames of record ap-quyet-dinh-thiet-ke-0312 for the picture evals (E6, E11), on the lane's database.
// Not a test of the suite (hence not *.spec.ts): rang/chup.sh copies it into tests/e2e-db/ of a checkout (this branch, or the commit before
// the round), runs it at 1440 with AP_ANH_OUT=<folder> and AP_ANH_SAU=1 on the branch, then removes the copy. It runs in
// both trees, so every step that the earlier code lacks is skipped with a note instead of failing.
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Browser, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { IMPORT_COPY } from "../../src/modules/imports/ui/copy";
import { layerPartHref } from "../../src/modules/company-config/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { SHEET_BUTTON } from "../../tools/e2e_templates/settle";
import { seedSampleInventory } from "../db/can-mau";
import { regionReady } from "../e2e/phone-list";
import { suaTrang } from "../e2e/sua-trang";

import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const OUT = process.env["AP_ANH_OUT"] ?? "anh";
const SAU = process.env["AP_ANH_SAU"] === "1";
const ROLES = ["ListAgent", "TeamLead", "CompanyAdmin"] as const;
type R = (typeof ROLES)[number];
const person = (role: R) => ({
  name: `[Tên] Ảnh ${ROLES.indexOf(role) + 1}`,
  email: `ap-0312-anh-${role.toLowerCase()}-${RUN}@example.test`,
});
const notes: string[] = [];

async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

async function makeWorld() {
  const name = "[Sàn thử ảnh áp 03/12]";
  if ((await owner("select id from companies where name = $1", [name])).length > 0) return;
  const id = (
    await owner<{ id: string }>("insert into companies (name) values ($1) returning id", [name])
  )[0]!.id;
  for (const role of ROLES) {
    const p = person(role);
    const user = (
      await owner<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [p.email, p.name],
      )
    )[0]!.id;
    await owner(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [id, user, p.name, [role]],
    );
  }
  if ((await owner("select 1 from catalog_aliases limit 1")).length === 0)
    for (const st of catalogLoadStatements(sampleCatalog())) await owner(st.text, st.values);
  await seedSampleInventory({ query: (text, values) => owner(text, values ?? []) }, id);
}

async function as(
  browser: Browser,
  role: R,
  width: number,
  height: number,
  colorScheme: "light" | "dark" = "light",
): Promise<Page> {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme });
  const page = await context.newPage();
  await signInWithCode(page, person(role).email);
  return page;
}

async function shot(page: Page, file: string) {
  mkdirSync(join(OUT, file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "."), {
    recursive: true,
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT, file) });
}

async function step(what: string, run: () => Promise<void>) {
  try {
    await run();
  } catch (err) {
    notes.push(`${what}: ${err instanceof Error ? err.message.split("\n")[0] : String(err)}`);
  }
}

async function inventory(page: Page) {
  await page.goto("/inventory");
  await expect(page.locator('[hidden][id^="S:"]')).toHaveCount(0);
  await regionReady(page);
}

test("anh ap-0312", async ({ browser }) => {
  test.skip(test.info().project.name !== "1440", "one run");
  test.setTimeout(600_000);
  await makeWorld();
  const tree = SAU ? "sau" : "truoc";

  for (const scheme of ["light", "dark"] as const) {
    const page = await as(browser, "ListAgent", 360, 800, scheme);
    await step(`bang-hang-360-${scheme}`, async () => {
      await inventory(page);
      await page.locator('[data-slot="phone-card"]').first().waitFor();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.locator('[data-slot="phone-card"]').last().scrollIntoViewIfNeeded();
      await page.mouse.move(180, 400);
      await page.mouse.wheel(0, 20_000);
      await shot(page, `${tree}/bang-hang-360-${scheme}.png`);
    });
    await step(`ho-so-360-${scheme}`, async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator("[data-record-open]").first().click();
      await expect(page.locator('[data-slot="record-panel"]')).toBeVisible();
      await shot(page, `${tree}/ho-so-360-${scheme}.png`);
      if (SAU && scheme === "light") {
        // The red frame: the bar forced to show over the full-screen record. The record stacks above the bar (50 over
        // 30), so the break is the hiding rule gone and the bar lifted above it: then it covers the record's bottom row.
        await suaTrang(page, () => {
          document.body.removeAttribute("data-record-full");
          const bar = document.querySelector<HTMLElement>('[data-slot="app-shell-bottom-bar"]');
          if (bar) bar.style.zIndex = "60";
        });
        await shot(page, "pha/thanh-duoi-che-ho-so-360.png");
      }
      await page.keyboard.press("Escape");
      await expect(page.locator('[data-slot="record-panel"]')).toHaveCount(0);
    });
    await step(`ngan-360-${scheme}`, async () => {
      await page.getByRole("button", { name: SHEET_BUTTON }).first().click();
      await expect(page.locator('[data-mobile="true"]')).toBeVisible();
      await page.waitForTimeout(500);
      await shot(page, `${tree}/ngan-360-${scheme}.png`);
    });
    await page.context().close();
  }

  const lead = await as(browser, "TeamLead", 1440, 900);
  await step("nap-tep-xem-truoc-1440", async () => {
    await lead.goto("/nhap-tep");
    await waitReady(lead);
    await lead.getByLabel(IMPORT_COPY.drop).setInputFiles(join("tests", "fixtures", "nhap-excel", "gon.xlsx"));
    const next = lead.getByRole("button", { name: new RegExp(`^${IMPORT_COPY.next}`) });
    for (let i = 0; i < 3; i += 1) {
      await expect(next).toBeEnabled({ timeout: 15_000 });
      await next.click();
    }
    await expect(lead.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 15_000 });
    await shot(lead, `${tree}/nap-tep-xem-truoc-1440.png`);
  });
  await lead.context().close();

  const agent = await as(browser, "ListAgent", 1440, 900);
  await step("bang-hang-nhan-1440", async () => {
    await inventory(agent);
    await shot(agent, `${tree}/bang-hang-nhan-1440.png`);
  });
  if (SAU)
    await step("nut-goc-nhin", async () => {
      const opener = agent.locator('[data-slot="save-view"]');
      await opener.click();
      await expect(agent.getByRole("dialog")).toBeVisible();
      await shot(agent, "sau/nut-goc-nhin.png");
    });
  await agent.context().close();

  const admin = await as(browser, "CompanyAdmin", 1440, 900);
  for (const [part, file] of [
    ["labels", "nut-nhan-rieng"],
    ["fields", "nut-truong-rieng"],
    ["aliases", "nut-cach-viet"],
  ] as const) {
    await step(file, async () => {
      await admin.goto(layerPartHref(part as never));
      await waitReady(admin);
      await expect(admin.locator(`[data-part="${part}"][data-state]`).first()).toBeVisible();
      const opener = admin
        .locator(`[data-part="${part}"]`)
        .getByRole("button", { name: /^Thêm/ })
        .first();
      await opener.click();
      const dialog = admin.getByRole("dialog");
      await expect(dialog).toBeVisible();
      if (part === "labels") {
        await dialog.getByRole("textbox").first().fill("[Chữ] Tòa");
        if (SAU) await shot(admin, "sau/nut-nhan-rieng.png");
        await admin.keyboard.press("Escape");
        await shot(admin, `${tree}/nhan-bo-thay-doi-1440.png`);
      } else if (SAU) await shot(admin, `sau/${file}.png`);
    });
  }
  await admin.context().close();
  console.log(`anh ap-0312 (${tree}): ${notes.length} steps skipped`);
  for (const n of notes) console.log(`  skipped ${n}`);
});
