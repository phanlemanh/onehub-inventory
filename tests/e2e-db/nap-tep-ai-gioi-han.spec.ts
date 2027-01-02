// Row NT-K (nap-tep-ai-gioi-han-goi), E4: a company that has spent its guesses of the day still imports a file, on this
// lane's Postgres.
//   IMPORT_AI_CALLS_PER_DAY=1 NAP_TEP_AI_GIA=evals/nap-tep-ai/gia-man.json DB_LANE=a DB_PORT=5583 \
//     npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-ai-gioi-han.spec.ts --project=1440
// Two ways to the answers, and they prove different things (as in nap-tep-ai.spec.ts):
//   through the server — NAP_TEP_AI_GIA names the fake answer file and the server allows one call a day: the server itself
//                    answers 200 and then 429. The grading run (rang/chay.sh E4) goes this way.
//   screen only    — without the variable, as in `make ci-db`, the browser answers the door with 200 and then 429. It proves
//                    what the screen does with a 429 and nothing about the count; the case says so in its name.
// No call leaves the machine either way.
//   het luot       — the first file gets its guesses; the second meets 429, shows no guess and no notice, and goes through
//                    every step to Áp; its units stand on the inventory.
//   doi chung      — a preview that fails does raise the banner, so the count of none above can see one.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, test, type Cookie, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import type { Role } from "../../src/generated/ontology";
import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import type { Suggestion } from "../../src/modules/imports/suggestion";
import { IMPORT_COPY as C, MAPPING_COPY as M } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";

import { regionReady } from "../e2e/phone-list";
import { laneVar } from "../support/lane";
import { signInWithCode } from "./dang-nhap-vai";
import { keepWaiting } from "./giu-cot";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const COMPANY = "[Sàn thử hết lượt đoán]";
const PERSON = { name: "[Tên] Hết lượt", email: `nap-tep-ai-het-luot-${RUN}@example.test` };
const ROLE: Role = "ListAgent";
const THROUGH_SERVER = Boolean(process.env["NAP_TEP_AI_GIA"]);
const WAY = THROUGH_SERVER ? "" : " (screen only: the browser answers the door)";
const DOOR = "**/api/v1/imports/suggest";

// The first file has the columns evals/nap-tep-ai/gia-man.json answers for.
const FIRST = [
  "Mã căn,Cột 2,Hg,Phí QL,Ghi chú,Số liệu",
  'A1-01,"45,5",Đông,15000,gọi trước,Chờ sổ',
  'A1-02,"52,3",Tây,12000,,Đã có sổ',
  'B2-05,"38,7",Nam,18000,đang ở,Chờ sổ',
].join("\n");
// The second file: two units of the sample catalog, two columns no tier knows (Hg, Phí QL) and one the name tier only
// half knows (Số liệu), whose question the person answers by hand.
const SECOND = [
  "Mã căn,Toà,Giá chào,Trạng thái,Hg,Phí QL,Số liệu",
  "S1.01-0905,Sapphire 1,4650000000,Đang bán,Đông,15000,Chờ sổ",
  "S1.01-0906,Sapphire 1,3900000000,Đang bán,Tây,12000,Đã có sổ",
].join("\n");

/** The door's reply for the first file, when the browser gives it: the raw answers, with the choices a field names. */
function doorReply(): Suggestion[] {
  const path = join(process.cwd(), "evals", "nap-tep-ai", "gia-man.json");
  return (JSON.parse(readFileSync(path, "utf8")) as Suggestion[]).map((r) =>
    "custom" in r.meaning ? { ...r, meaning: { custom: { ...r.meaning.custom, options: [] } } } : r,
  );
}

let made: Promise<void> | null = null;
/** The company of this file with one importer, and the shared catalog; made once per run. */
function makeWorld(): Promise<void> {
  made ??= (async () => {
    const db = new pg.Client({ connectionString: ownerUrl() });
    await db.connect();
    try {
      const have = await db.query("select 1 from companies where name = $1", [COMPANY]);
      if (have.rowCount) return;
      const insert = async (text: string, values: unknown[]) =>
        (await db.query<{ id: string }>(text, values)).rows[0]!.id;
      const company = await insert("insert into companies (name) values ($1) returning id", [
        COMPANY,
      ]);
      const user = await insert(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [PERSON.email, PERSON.name],
      );
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [company, user, PERSON.name, [ROLE]],
      );
      const catalog = await db.query("select 1 from catalog_aliases limit 1");
      if (!catalog.rowCount)
        for (const st of catalogLoadStatements(sampleCatalog())) await db.query(st.text, st.values);
    } finally {
      await db.end();
    }
  })();
  return made;
}

let cookies: Cookie[] | null = null;
async function openScreen(page: Page): Promise<void> {
  await makeWorld();
  if (cookies) await page.context().addCookies(cookies);
  else {
    await signInWithCode(page, PERSON.email);
    cookies = await page.context().cookies();
  }
  await page.goto("/nhap-tep");
  await waitReady(page);
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
const marks = (step: Locator) => step.locator('[data-source="may-doan"]');
const banner = (page: Page) => page.locator('[data-state^="banner-"]');

/** Chooses a file and goes to the column step; gives the step and the door's answer about that file. */
async function columnStep(page: Page, name: string, text: string) {
  await page.getByLabel(C.drop).setInputFiles({
    name,
    mimeType: "text/csv",
    buffer: Buffer.from(text, "utf8"),
  });
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });
  const answered = page.waitForResponse(DOOR);
  await next(page).click();
  const step = page.locator('[data-slot="ghep-cot-chuan"]');
  await expect(step).toBeVisible({ timeout: 10_000 });
  const answer = await answered;
  // A reply the browser made up itself has no server address.
  if (THROUGH_SERVER)
    expect(await answer.serverAddr(), "E4: no server gave the answer").not.toBeNull();
  return { step, answer };
}

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
  test.skip(test.info().project.name !== "1440", "one width: the count does not depend on it");
  if (THROUGH_SERVER) return;
  let asked = 0;
  await page.route(DOOR, (route) => {
    asked += 1;
    return asked === 1
      ? route.fulfill({ json: { suggestions: doorReply() } })
      : route.fulfill({ status: 429, json: { error: "rate-limited" } });
  });
});

test(`het luot${WAY}: the first file gets its guesses, the second meets 429 and still goes to Áp with no notice`, async ({
  page,
}) => {
  test.setTimeout(180_000);
  await openScreen(page);
  const first = await columnStep(page, "con-luot.csv", FIRST);
  expect(first.answer.status(), "E4: the first file").toBe(200);
  await expect(marks(first.step).first()).toContainText(M.guessTag);

  await page.goto("/nhap-tep");
  await waitReady(page);
  const { step, answer } = await columnStep(page, "het-luot.csv", SECOND);
  expect(answer.status(), "E4: the second file did not meet the limit").toBe(429);
  expect(await answer.json()).toEqual({ error: "rate-limited" });
  // The person answers the one question of the step by hand, as before there were guesses, and keeps what waits.
  const hint = step.locator('[data-col="6"]');
  await hint.getByRole("button", { name: M.yes }).click();
  await keepWaiting(page);
  await expect(step.locator('[data-slot="con-cau"]')).toHaveText(M.open(0));
  // After a preview came back, so after the screen took the 429 in: no guess, no banner, no alert with words (Next's own
  // route announcer is an empty alert).
  await expect(marks(step)).toHaveCount(0);
  await expect(banner(page)).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);

  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp 2 dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(2), { timeout: 60_000 });
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  const rows = page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');
  await expect(rows).toHaveCount(2);
  // Row BH-2: each imported row lands on a catalog unit and shows that unit's whole code, the one the file wrote
  // («S1.01-0905»), never its bare number alone.
  const codes = SECOND.split("\n")
    .slice(1)
    .map((line) => line.split(",")[0]!);
  expect(codes).toEqual(["S1.01-0905", "S1.01-0906"]);
  for (const code of codes)
    await expect(
      rows.filter({
        has: page.locator("[data-record-open]", {
          hasText: new RegExp(`^${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
        }),
      }),
    ).toHaveCount(1);
});

test("doi chung: a preview that fails raises the banner the case above counts none of", async ({
  page,
}) => {
  await openScreen(page);
  // Another file shape than the import above learned, so its question is asked again.
  const { step } = await columnStep(page, "doi-chung.csv", FIRST);
  await expect(banner(page)).toHaveCount(0);
  await page.route("**/api/v1/imports/preview", (route) =>
    route.fulfill({ status: 500, json: { error: "server-error" } }),
  );
  await step.getByRole("button", { name: M.yes }).first().click();
  await expect(banner(page)).toHaveCount(1);
});
