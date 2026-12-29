// Row NQ-B (canh-mot-khoi-mot-kieu), E7, on this lane's Postgres: the button at the head of every screen that has one,
// measured in the real browser at 1440, signed in as a person who sees it. The list of screens and the comparison are in
// tests/mot-khoi-mot-kieu/head-rule.ts; head.test.ts holds that the list is whole and that each direction goes red.
//   DB_LANE=<lane> DB_PORT=<port> npx playwright test -c playwright.db.config.ts tests/e2e-db/mot-khoi-mot-kieu.spec.ts
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import type { Role } from "../../src/generated/ontology";
import { pageReady, suaTrang } from "../e2e/sua-trang";
import { debtsOf } from "../mot-khoi-mot-kieu/declared";
import {
  HEAD_SCREENS,
  headProblems,
  NO_HEAD_BUTTON,
  type HeadRead,
  type HeadScreen,
} from "../mot-khoi-mot-kieu/head-rule";
import { signInWithCode } from "./dang-nhap-vai";

// eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "1440", "measured at 1440 only");
});

const RUN = `${process.env["E2E_DB_RUN"] ?? process.pid}-${process.env["TEST_WORKER_INDEX"] ?? 0}`;
const PEOPLE: readonly Role[] = ["ListAgent", "BuyerAgent", "CompanyAdmin"];
const emailOf = (role: Role) => `nqb-${role.toLowerCase()}-${RUN}@example.test`;
const stateOf = (role: Role) => join(tmpdir(), `onehub-e2e-db-nqb-${role}-${RUN}.json`);

/** One company with the two people who see the six screens. Every name is made up. */
async function makeCompany(): Promise<void> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    const one = async (text: string, values: unknown[]) =>
      (await db.query<{ id: string }>(text, values)).rows[0]!.id;
    const company = await one("insert into companies (name) values ($1) returning id", [
      "[Sàn thử một khối một kiểu]",
    ]);
    for (const role of PEOPLE) {
      const user = await one(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [emailOf(role), `[Tên] ${role}`],
      );
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [company, user, `[Tên] ${role}`, [role]],
      );
    }
  } finally {
    await db.end();
  }
}

/** The buttons at the head of the screen open now, as a person sees them. */
const readHead = (page: Page): Promise<HeadRead["buttons"]> =>
  page
    .locator('[data-slot="page-header-action"]')
    .locator("button, a[href]")
    .evaluateAll((all) =>
      all
        .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 0)
        .map((el) => ({
          height: Math.round(el.getBoundingClientRect().height * 10) / 10,
          icon: el.querySelector("svg, img") !== null,
        })),
    );

async function open(page: Page, screen: HeadScreen): Promise<void> {
  const answer = await page.goto(screen.path);
  expect(answer?.status(), screen.path).toBe(200);
  expect(new URL(page.url()).pathname, `${screen.name} opens at its own address`).toBe(screen.path);
  await expect(page.locator('[data-slot="page-header"] h1')).toBeVisible();
  await pageReady(page);
}

test("E7 · every button at a screen's head is one size, words only", async ({ browser }) => {
  test.setTimeout(300_000);
  await makeCompany();
  const pages = {} as Record<Role, Page>;
  for (const role of PEOPLE) {
    const first = await browser.newContext();
    await signInWithCode(await first.newPage(), emailOf(role));
    await first.storageState({ path: stateOf(role) });
    await first.close();
    const context = await browser.newContext({
      storageState: stateOf(role),
      viewport: { width: 1440, height: 900 },
    });
    pages[role] = await context.newPage();
  }

  const reads: HeadRead[] = [];
  for (const screen of HEAD_SCREENS) {
    const page = pages[screen.role];
    await open(page, screen);
    // The settings places load their part before they draw its button.
    await expect
      .poll(async () => (await readHead(page)).length, { message: screen.name })
      .not.toBe(0);
    const buttons = await readHead(page);
    console.log(`${screen.name}: ${buttons.map((b) => b.height).join(", ")}`);
    reads.push({ screen, buttons });
  }
  expect(reads).toHaveLength(HEAD_SCREENS.length);
  expect(headProblems(reads, debtsOf("head"))).toEqual([]);

  for (const screen of NO_HEAD_BUTTON) {
    const page = pages[screen.role];
    await open(page, screen);
    await expect(page.locator('[data-slot="data-region"][data-hydrated]').first()).toBeVisible();
    expect(await readHead(page), `screen not measured: ${screen.path}`).toEqual([]);
  }

  // Red on the page itself: a taller button with a picture in it is read as what it is.
  const contacts = HEAD_SCREENS.find((s) => s.path === "/contacts")!;
  const page = pages[contacts.role];
  await open(page, contacts);
  await suaTrang(page.locator('[data-slot="create-contact"]').first(), (el) => {
    // The button moves to its new height over time: without this the old one is read.
    el.style.transition = "none";
    el.style.height = "32px";
    el.append(document.createElementNS("http://www.w3.org/2000/svg", "svg"));
  });
  expect(
    headProblems([{ screen: contacts, buttons: await readHead(page) }], debtsOf("head")),
  ).toEqual([
    `${contacts.name}: header button 32, expected 28`,
    `${contacts.name}: icon in header button`,
  ]);
});
