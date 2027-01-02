// Row nap-tep-gia-kbp-giu-nghia-phi, AC-1 and AC-4 in a browser over Postgres: a person who presses nothing imports «Giá KBP»
// twice, then «Giá BP»; the board keeps «Giá chào» as the name of the price column, and «Về tay» of each unit is the sum its own file
// says. With the box ticked the column takes that name, as before. `KBP_ANH=1` takes the pictures of the ui-check.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Cookie, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { defaultFeeSchedule, label, netToSeller } from "../../src/modules/company-config";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { formatMoney } from "../../src/lib/format";
import { waitReady } from "../../tools/e2e_templates/runner";
import { dungYen } from "../e2e/dung-yen";
import { chupAnh } from "../e2e/sua-trang";

import { signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const DB_PORT = process.env["DB_PORT"] ?? "5563";
const OWNER_URL = `postgres://postgres:local-only@127.0.0.1:${DB_PORT}/dang_nhap_e2e_${RUN}`;
const SHOTS =
  process.env["KBP_ANH"] === "1" ? "_acceptance/nap-tep-gia-kbp-giu-nghia-phi/evidence" : null;
const PRICE_COL = "Listing.listPrice";
const NET_COL = "custom.netToSeller";

async function sql<T extends pg.QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<T[]> {
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  try {
    return (await db.query<T>(text, values)).rows;
  } finally {
    await db.end();
  }
}

/** A company of its own for each case, with one person who imports for themselves. */
async function makeWorld(key: string) {
  const name = `[Sàn thử giá KBP ${key}]`;
  const email = `gia-kbp-${key}-${RUN}@example.test`;
  const [company] = await sql<{ id: string }>(
    "insert into companies (name) values ($1) returning id",
    [name],
  );
  const [user] = await sql<{ id: string }>(
    "insert into identity.users (email, name) values ($1, $2) returning id",
    [email, "[Tên] Giá KBP"],
  );
  await sql(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [company!.id, user!.id, "[Tên] Giá KBP", ["ListAgent"]],
  );
  if (!(await sql("select 1 from catalog_aliases limit 1")).length)
    for (const st of catalogLoadStatements(sampleCatalog())) await sql(st.text, st.values);
  return { id: company!.id, email };
}
const catalogCodes = async (n: number) =>
  (
    await sql<{ value: string }>(
      `select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit $1`,
      [n],
    )
  ).map((r) => r.value);

const priceOf = (k: number) => 3_000_000_000 + k * 10_000_000;
const PER_FILE = 3;
const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
const nameBox = (page: Page, header: string) =>
  page.getByRole("checkbox", { name: C.learnLabel(header) });

async function toColumnStep(page: Page, codes: string[], from: number, header: string) {
  await page.goto("/nhap-tep");
  await waitReady(page);
  const lines = codes.slice(from, from + PER_FILE).map((code, k) => `${code},${priceOf(from + k)}`);
  await page.getByLabel(C.drop).setInputFiles({
    name: "gia.csv",
    mimeType: "text/csv",
    buffer: Buffer.from([`Mã căn,${header}`, ...lines].join("\n"), "utf8"),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
  await next(page).click();
  await expect(page.locator('[data-slot="ghep-cot-chuan"]')).toBeVisible({ timeout: 10_000 });
}

/** From the column step to the end, with no press but the ones that carry the import on. */
async function finish(page: Page) {
  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
  const apply = page.getByRole("button", { name: /^Áp / });
  await apply.waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await apply.click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 60_000 });
}

async function openBoard(page: Page) {
  await page.goto("/inventory");
  await waitReady(page);
  await page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]').first().waitFor();
}

/** «Về tay» of the listings at these places of the walk, as the board draws it, beside the sum worked out from the file. */
async function expectNets(
  page: Page,
  company: string,
  from: number,
  fee: "Excluded" | "Included",
  what: string,
) {
  for (let k = from; k < from + PER_FILE; k += 1) {
    const [listing] = await sql<{ id: string }>(
      "select id::text from listings where company_id = $1 and list_price = $2",
      [company, priceOf(k)],
    );
    const net = netToSeller(priceOf(k), fee, defaultFeeSchedule());
    const cell = page.locator(`tr[data-row-id="${listing!.id}"] td[data-col-id="${NET_COL}"]`);
    await expect(cell, what).toContainText(formatMoney(net!));
  }
}

const computer = () => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is for a computer (below 768 it says so)",
  );
  test.setTimeout(280_000);
  return width;
};
const signedIn = new Map<string, Cookie[]>();
async function signIn(page: Page, email: string) {
  const have = signedIn.get(email);
  if (have) return page.context().addCookies(have);
  await signInWithCode(page, email);
  signedIn.set(email, await page.context().cookies());
}

test("gia kbp: nothing pressed, two files of «Giá KBP» and one of «Giá BP»", async ({ page }) => {
  const width = computer();
  const w = await makeWorld(`a${width}`);
  const codes = await catalogCodes(3 * PER_FILE);
  await signIn(page, w.email);
  const price = page.locator(`th[data-col-id="${PRICE_COL}"]`);

  await toColumnStep(page, codes, 0, "Giá KBP");
  await expect(nameBox(page, "Giá KBP"), "the box of the fee header is ticked").not.toBeChecked();
  await expect(nameBox(page, "Mã căn")).toBeChecked();
  await finish(page);
  await toColumnStep(page, codes, PER_FILE, "Giá KBP");
  await finish(page);
  await openBoard(page);
  await expect(price, "the price column took the header's name").toContainText(label("ListPrice"));
  await expectNets(page, w.id, 0, "Excluded", "Về tay is wrong after the first import");
  await expectNets(page, w.id, PER_FILE, "Excluded", "Về tay is empty after the second import");

  await toColumnStep(page, codes, 2 * PER_FILE, "Giá BP");
  await expect(nameBox(page, "Giá BP"), "the box of the fee header is ticked").not.toBeChecked();
  await finish(page);
  await openBoard(page);
  await expect(price).toContainText(label("ListPrice"));
  await expectNets(page, w.id, 2 * PER_FILE, "Included", "Về tay of «Giá BP» is not its own");
  await expectNets(page, w.id, 0, "Excluded", "the third import changed the first");
});

test("gia kbp: the box ticked gives the price column that name, and «Giá BP» does not change it", async ({
  page,
}) => {
  const width = computer();
  const w = await makeWorld(`b${width}`);
  const codes = await catalogCodes(2 * PER_FILE);
  await signIn(page, w.email);
  const price = page.locator(`th[data-col-id="${PRICE_COL}"]`);

  await toColumnStep(page, codes, 0, "Giá KBP");
  await nameBox(page, "Giá KBP").click();
  await expect(nameBox(page, "Giá KBP")).toBeChecked();
  await expect(next(page)).toBeEnabled();
  await finish(page);
  await openBoard(page);
  await expect(price, "the ticked box gave no name").toContainText("Giá KBP");
  await expectNets(page, w.id, 0, "Excluded", "a press on the box lost the fee condition");

  await toColumnStep(page, codes, PER_FILE, "Giá BP");
  await expect(nameBox(page, "Giá BP"), "the box of the fee header is ticked").not.toBeChecked();
  await finish(page);
  await openBoard(page);
  await expect(price).toContainText("Giá KBP");
  await expectNets(page, w.id, PER_FILE, "Included", "Về tay of «Giá BP» is not its own");
});

test("anh kbp: the column step and the board, light and dark", async ({ page }) => {
  test.skip(!SHOTS, "pictures are taken by chay.sh E7");
  const width = computer();
  const w = await makeWorld(`c${width}`);
  const codes = await catalogCodes(PER_FILE);
  await signIn(page, w.email);
  const shoot = async (what: string) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.waitForFunction(
        (dark) => document.documentElement.classList.contains("dark") === dark,
        scheme === "dark",
      );
      await dungYen(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .exclude("nextjs-portal")
        .analyze();
      const serious = violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
      expect(
        serious.map((v) => v.id),
        `${what}: axe ${scheme}`,
      ).toEqual([]);
      await chupAnh(page, { path: `${SHOTS}/E7-${what}-${width}-${scheme}.png`, fullPage: true });
    }
    await page.emulateMedia({ colorScheme: "light" });
  };
  await toColumnStep(page, codes, 0, "Giá KBP");
  const words = page.locator("label", { has: nameBox(page, "Giá KBP") });
  await expect(words).toBeVisible();
  const isCut = await words.evaluate((e) => e.scrollWidth > e.clientWidth + 1);
  expect(isCut, "the sentence beside the box is cut").toBe(false);
  await shoot("ghep-cot");
  await finish(page);
  await openBoard(page);
  await expectNets(page, w.id, 0, "Excluded", "Về tay is empty");
  // At 1024 the two columns the picture is for stand past the right edge: bring the one after them in, so that neither is under
  // the columns that stay put nor under the fade of the edge, and say so before the picture.
  await page
    .locator(`th[data-col-id="${NET_COL}"] + th`)
    .evaluate((e) => e.scrollIntoView({ block: "nearest", inline: "end" }));
  for (const col of [PRICE_COL, NET_COL]) {
    const isSeen = await page.locator(`th[data-col-id="${col}"]`).evaluate((e) => {
      const { left, right, top } = e.getBoundingClientRect();
      const at = (x: number) => e.contains(document.elementFromPoint(x, top + 12));
      return at(left + 8) && at(right - 8);
    });
    expect(isSeen, `${col} is not in the picture`).toBe(true);
  }
  await shoot("bang-hang");
});
