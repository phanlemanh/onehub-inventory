// E7 of NT-C3 (nap-tep-tach-o-nhieu-nghia; AC-7) on this lane's Postgres: a list agent opens the step of values and codes
// on the fixture of cells that mean several things. Each group of split cells says which part goes to which field and
// which to the note; the sale proposal carries the «cần người» mark and its two buttons; the whole step is answered and
// applied by keyboard; no words go past their box (measured by size, not by picture); axe finds nothing serious, in light
// and in dark.
//   make db-up DB_LANE=a DB_PORT=5583 && bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E7
// Below 768 px the screen says the import is for a computer and draws no step (import-wizard.tsx, data-state
// «dien-thoai»): at 360 and 414 this spec measures that screen, the only one a phone gets.
// With TACH_O_ANH=1 it takes the design pass's pictures at the four widths, light and dark, into the record's evidence.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import pg from "pg";

import { sampleCatalog } from "../../src/modules/catalog";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import { fold } from "../../src/modules/company-config";
import { readTable } from "../../src/modules/imports";
import { IMPORT_COPY as C } from "../../src/modules/imports/ui/copy";
import { waitReady } from "../../tools/e2e_templates/runner";
import { chupAnh, suaTrang } from "../e2e/sua-trang";
import { laneVar } from "../support/lane";
import { handGroups, type HandCell } from "../support/nhom-tay-tach-o";
import { signInWithCode } from "./dang-nhap-vai";
import { keepWaiting } from "./giu-cot";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const DIR = join(process.cwd(), "tests/fixtures/nhap-excel/o-nhieu-nghia");
const FILE = join(DIR, "o-nhieu-nghia.xlsx");
const HAND = JSON.parse(readFileSync(join(DIR, "dap-an.json"), "utf8")) as {
  cells: HandCell[];
  rows: { row: number; proposal: string | null }[];
  counts: { deposit: number };
};
const SCHEMES = ["light", "dark"] as const;
const COMPUTER = ["1024", "1440"];

/**
 * A company of this test's own at this width with one list agent, and the shared catalog. The stamp names the test, the
 * width and the moment, as the other specs of this folder do: with TACH_O_ANH=1 two tests seed at one width in one run,
 * and an address made of the width alone was taken by the first (users_email_key, Part B on M6-01).
 */
async function makeAgent(tag: string, width: string): Promise<string> {
  const stamp = `${tag}-${width}-${RUN}-${Date.now()}`;
  const email = `tach-o-${stamp}@example.test`;
  const name = `[Tên] Tách ô ${width}`;
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  const idOf = async (text: string, values: unknown[]) =>
    (await db.query<{ id: string }>(text, values)).rows[0]!.id;
  try {
    const company = await idOf("insert into companies (name) values ($1) returning id", [
      `[Sàn thử tach-o ${stamp}]`,
    ]);
    const user = await idOf(
      "insert into identity.users (email, name) values ($1, $2) returning id",
      [email, name],
    );
    await db.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
      [company, user, name],
    );
    const catalog = await db.query("select 1 from catalog_aliases limit 1");
    if (!catalog.rowCount)
      for (const s of catalogLoadStatements(sampleCatalog())) await db.query(s.text, s.values);
  } finally {
    await db.end();
  }
  return email;
}

/** The rows a code the file repeats leaves out (row 24 makes no listing): they show nothing. */
async function leftRows(): Promise<Set<number>> {
  const t = await readTable(new Blob([readFileSync(FILE)]), FILE);
  if (!t.ok) throw new Error(`${FILE}: ${t.problem}`);
  const seen = new Set<string>();
  const left = new Set<number>();
  t.rows.forEach((r, i) => {
    const code = fold(r[0] ?? "");
    if (seen.has(code)) left.add(i + 1);
    seen.add(code);
  });
  return left;
}

/** The rows the hand answers give a sale proposal, less a row the file leaves out. */
async function soldRows(): Promise<number> {
  const left = await leftRows();
  return HAND.rows.filter((r) => r.proposal === "sold" && !left.has(r.row)).length;
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
async function seriousAxe(page: Page): Promise<string[]> {
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal")
    .analyze();
  return violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}
/** The words of the blocks that are wider than the box that holds them, and a page that scrolls sideways. */
const overflowing = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((blocks) => [
    ...blocks
      .flatMap((b) => [b, ...b.querySelectorAll("legend, h2, p, ul, li, span, div, button")])
      .filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth)
      .map((el) => `${el.tagName.toLowerCase()} «${(el.textContent ?? "").slice(0, 60)}»`),
    ...(document.documentElement.scrollWidth > document.documentElement.clientWidth
      ? [`page ${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth}`]
      : []),
  ]);

/** The split groups, the proposal and every value question of the step. */
const STEP = '[data-slot="cach-tach"], [data-slot="de-xuat"], fieldset';

/** Light and dark: nothing serious for axe and no words past their box. */
async function settledInBothSchemes(page: Page, step: string, selector = STEP) {
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await seriousAxe(page), `axe ${step} ${scheme}`).toEqual([]);
    expect(await overflowing(page, selector), `overflow ${step} ${scheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/**
 * The red side of both measures on the page as it runs, with no second build (S4 round 4, rule 56): the overflow measure
 * reads real boxes (some element of the step is wider than 0), and it names a copy of the step's first block held to a
 * fixed narrow width; axe names a copy of a button with its words taken out. Each copy is removed before the test goes
 * on, so the page measured afterwards is the page the app drew.
 */
async function redControls(page: Page, step: string, selector: string, button: Locator) {
  const sized = await page
    .locator(selector)
    .evaluateAll(
      (blocks) =>
        blocks
          .flatMap((b) => [b, ...b.querySelectorAll("legend, h2, p, ul, li, span, div, button")])
          .filter((el) => el.clientWidth > 0).length,
    );
  expect(sized, `the overflow measure reads no box: ${step}`).toBeGreaterThan(0);
  const removeCopies = () =>
    suaTrang(page, () =>
      document.querySelectorAll("[data-red-control]").forEach((el) => el.remove()),
    );
  const narrow = await suaTrang(page.locator(selector).first(), (b) => {
    const copy = b.cloneNode(true) as HTMLElement;
    copy.setAttribute("data-red-control", "overflow");
    copy.style.width = "40px";
    copy.style.whiteSpace = "nowrap";
    b.after(copy);
    return `${b.tagName.toLowerCase()} «${(b.textContent ?? "").slice(0, 60)}»`;
  });
  try {
    expect(
      await overflowing(page, selector),
      `the overflow measure misses a block of fixed width: ${step}`,
    ).toContain(narrow);
  } finally {
    await removeCopies();
  }
  await suaTrang(button, (b) => {
    const copy = (
      b.tagName === "BUTTON" ? b.cloneNode(false) : document.createElement("button")
    ) as HTMLElement;
    for (const a of ["id", "aria-label", "aria-labelledby", "title"]) copy.removeAttribute(a);
    copy.setAttribute("type", "button");
    copy.setAttribute("data-red-control", "axe");
    b.after(copy);
  });
  try {
    expect(
      (await seriousAxe(page)).filter((v) => v.startsWith("button-name:")),
      `axe misses a button with no name: ${step}`,
    ).not.toEqual([]);
  } finally {
    await removeCopies();
  }
  expect(await page.locator("[data-red-control]").count(), "a control copy left on the page").toBe(
    0,
  );
}

/** Opens the fixture and goes to the step of values and codes. */
async function openAt3(page: Page) {
  await page.goto("/nhap-tep");
  await waitReady(page);
  await page.getByLabel(C.drop).setInputFiles(FILE);
  await expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 30_000 });
  await next(page).click();
  await keepWaiting(page);
  await next(page).click();
}

/** Presses a control from the keyboard: focus it as Tab would, then Enter. */
async function pressByKeyboard(page: Page, name: string | RegExp) {
  const control = page.getByRole("button", { name });
  await control.focus();
  await expect(control).toBeFocused();
  await page.keyboard.press("Enter");
}

test("each split group says where its parts go; the proposal is answered and applied by keyboard", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(!COMPUTER.includes(width), "the steps are drawn from 768 px: 1024 and 1440");
  test.setTimeout(420_000);
  await signInWithCode(page, await makeAgent("luong", width));
  await openAt3(page);

  // Group by group (S4 round 2, t5): every group of the hand answers shows, each with exactly its parts and their places
  // — the field a part reads into, the note, the proposal — and no other group shows.
  const groups = page.locator('[data-slot="nhom-tach"]');
  await expect(groups.first()).toBeVisible();
  const left = await leftRows();
  const shown = await groups.evaluateAll((gs) =>
    gs.map((g) =>
      JSON.stringify([...g.querySelectorAll("li")].map((li) => li.textContent ?? "").sort()),
    ),
  );
  expect(shown.sort(), "the groups the step shows, each with its parts").toEqual(
    handGroups(HAND.cells, (row) => !left.has(row)),
  );
  await expect(page.getByText(C.depositCells(HAND.counts.deposit))).toBeVisible();

  const proposal = page.locator('[data-slot="de-xuat"]');
  await expect(proposal).toHaveCount(1);
  await expect(proposal.locator("legend")).toHaveText(C.proposalAsk(await soldRows()));
  await expect(proposal.getByText(C.needsPerson, { exact: true })).toBeVisible();
  const accept = proposal.getByRole("button", { name: C.acceptProposal });
  const refuse = proposal.getByRole("button", { name: C.refuseProposal });
  await expect(accept).toHaveAttribute("aria-pressed", "false");
  await expect(refuse).toHaveAttribute("aria-pressed", "false");
  await settledInBothSchemes(page, "groups");
  await redControls(page, "groups", STEP, accept);

  /** The control the keyboard moved to is focused as by a key, the state that draws the button's focus ring. */
  const keyFocused = (control: Locator) => control.evaluate((el) => el.matches(":focus-visible"));

  // By keyboard, in light: Enter on «Nhận», Tab to «Bỏ» and Enter, Shift+Tab back and Enter: the last word holds.
  await pressByKeyboard(page, C.acceptProposal);
  await expect(accept).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
  await page.keyboard.press("Tab");
  await expect(refuse).toBeFocused();
  expect(await keyFocused(refuse), "focus ring by keyboard, light").toBe(true);
  await page.keyboard.press("Enter");
  await expect(refuse).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
  await page.keyboard.press("Shift+Tab");
  await expect(accept).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(accept).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });

  // And in dark (S4 round 4, the keyboard path in both schemes): from «Nhận» taken, Enter on «Bỏ», Shift+Tab back to
  // «Nhận» and Enter: the last word holds again.
  await page.emulateMedia({ colorScheme: "dark" });
  await pressByKeyboard(page, C.refuseProposal);
  await expect(refuse).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
  await expect(accept).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Shift+Tab");
  await expect(accept).toBeFocused();
  expect(await keyFocused(accept), "focus ring by keyboard, dark").toBe(true);
  await page.keyboard.press("Enter");
  await expect(accept).toHaveAttribute("aria-pressed", "true", { timeout: 15_000 });
  await expect(refuse).toHaveAttribute("aria-pressed", "false");
  await page.emulateMedia({ colorScheme: "light" });

  // A row whose status column says otherwise shows both sides and offers no typed answer.
  const contested = page.locator("fieldset").filter({ hasText: C.againstCell });
  await expect(contested.first()).toBeVisible();
  await expect(contested.getByRole("textbox")).toHaveCount(0);
  await settledInBothSchemes(page, "after yes");

  await pressByKeyboard(page, new RegExp(`^${C.next}`));
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await pressByKeyboard(page, /^Áp \d+ dòng/);
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
});

test("below 768 px the screen says the import is for a computer, with nothing past its box", async ({
  page,
}, info) => {
  const width = info.project.name;
  test.skip(COMPUTER.includes(width), "the phone's screen: 360 and 414");
  test.setTimeout(180_000);
  await signInWithCode(page, await makeAgent("dien-thoai", width));
  await page.goto("/nhap-tep");
  await waitReady(page);
  await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
  await expect(page.getByLabel(C.drop)).toBeHidden();
  await settledInBothSchemes(page, "phone", '[data-state="dien-thoai"]');
  // No button on this screen: the axe control adds an empty one after the sentence.
  await redControls(
    page,
    "phone",
    '[data-state="dien-thoai"]',
    page.locator('[data-state="dien-thoai"]'),
  );
});

test("pictures of the step at the four widths, light and dark", async ({ page }, info) => {
  const width = info.project.name;
  test.skip(process.env["TACH_O_ANH"] !== "1", "pictures only with TACH_O_ANH=1");
  test.setTimeout(240_000);
  await signInWithCode(page, await makeAgent("anh", width));
  if (COMPUTER.includes(width)) await openAt3(page);
  else {
    await page.goto("/nhap-tep");
    await waitReady(page);
  }
  const evidence = join(process.cwd(), "_acceptance/nap-tep-tach-o-nhieu-nghia/evidence");
  mkdirSync(evidence, { recursive: true });
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.evaluate(() => window.scrollTo(0, 0));
    const tail = scheme === "light" ? "sang" : "toi";
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const pageWidth = page.viewportSize()?.width ?? Number(width);
    // The step is about 4,000 px tall at 1024 and 1440: one frame of it passes the repository's 500 KB limit on an added
    // file, so the page is cut into frames of FRAME_PX, named so that the E12 glob `tach-*-<tail>.png` reads them all.
    for (let i = 0, top = 0; top < height; i++, top += FRAME_PX) {
      await chupAnh(page, {
        path: join(
          evidence,
          i === 0 ? `tach-o-${width}-${tail}.png` : `tach-o-${width}-p${i + 1}-${tail}.png`,
        ),
        fullPage: true,
        clip: { x: 0, y: top, width: pageWidth, height: Math.min(FRAME_PX, height - top) },
      });
    }
  }
});

/** The height of one picture frame: about 270 KB at 1440 wide, under the repository's 500 KB limit on an added file. */
const FRAME_PX = 2000;
