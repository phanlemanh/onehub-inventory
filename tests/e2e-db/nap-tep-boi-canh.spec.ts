// Row NT-D (nap-tep-boi-canh-va-bo-sung), E12 and the five pictures E13 reads, on this lane's Postgres, signed in for real.
// A list agent opens a file that names no project in full, settles what it is about and what the machine supplies by
// keyboard, applies it, and reads the unit back; the next file is filled in from what this one settled.
// The file and every expected word are «man» of tests/fixtures/nhap-excel/boi-canh/dap-an.json, written before any run.
//   make db-up DB_LANE=ntg DB_PORT=5640 && bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E12
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";

import { writeCatalog } from "../../db/scripts/nap-danh-muc";
import { mintKey, readCatalogFile } from "../../src/modules/catalog";
import { label } from "../../src/modules/company-config";
import {
  ABOUT_COPY as A,
  IMPORT_COPY as C,
  STEP_WORDS,
  SUPPLEMENT_COPY as S,
} from "../../src/modules/imports/ui/copy";

import { dungYen } from "../e2e/dung-yen";
import { chupAnh, pageReady, themKieu } from "../e2e/sua-trang";
import { xlsxOf } from "../fixtures/nhap-excel/xlsx-sinh";
import { closeOwner, openInventory, owner, rows, signedIn, type World } from "./them-can-san";
import { keepWaiting } from "./giu-cot";

test.afterAll(closeOwner);

interface Shown {
  line?: string;
  value: string;
  cells?: string;
  mark: string;
}
const KEY = (
  JSON.parse(readFileSync("tests/fixtures/nhap-excel/boi-canh/dap-an.json", "utf8")) as {
    man: {
      file: string;
      sheet: string;
      rows: string[][];
      boi_canh: Shown[];
      con_cau_1: number;
      bo_sung: Shown[];
      con_cau_2: number;
      can: { code: string; project: string; complex: string; kind: string; stories: string };
      tep_sau: { file: string; rows: string[][] };
    };
  }
).man;
const PROJECTS = [
  { slug: "mau-ntd-song-mau", name: "Khu đô thị Sông Mẫu" },
  { slug: "mau-ntd-doi-mau", name: "Khu đô thị Đồi Mẫu" },
];
const SUPPLIED = label("SourceSupplemented");

let made = 0;
/** A company with one list agent and no listing; the two projects are the catalog's, by name only. */
async function company(info: TestInfo): Promise<World> {
  for (const project of PROJECTS) {
    const read = readCatalogFile({ project, rows: [] }, "test", {
      mint: (prefix) => mintKey(prefix, 1_700_000_000_000, Array(16).fill(7)),
      firstSeen: "2026-12-01T00:00:00.000Z",
    });
    if (!read.ok) throw new Error("the name file was refused");
    await writeCatalog(owner(), read.catalog);
  }
  made += 1;
  const stamp = `${info.project.name}-${made}-${Date.now().toString(36)}`;
  const name = `[Sàn thử bối cảnh ${stamp}]`;
  const one = async (text: string, values: unknown[]) =>
    (await rows<{ id: string }>(text, values))[0]!.id;
  const companyId = await one("insert into companies (name) values ($1) returning id", [name]);
  const email = `boi-canh-${stamp}@example.test`;
  const person = "[Tên] Đầu chủ";
  const userId = await one(
    "insert into identity.users (email, name) values ($1, $2) returning id",
    [email, person],
  );
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent}')",
    [companyId, userId, person],
  );
  const idOf = () => {
    throw new Error("this company has no sample listing");
  };
  return { companyId, name, people: { ListAgent: { userId, email, name: person } }, idOf, stamp };
}

const about = (page: Page) => page.locator('[data-slot="tep-noi-ve-dau"]').first();
const supply = (page: Page) => page.locator('[data-slot="may-bo-sung"]').first();
const line = (page: Page, id: string) => about(page).locator(`[data-line="${id}"]`);
const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });

const onPhone = (info: { project: { name: string } }) => Number(info.project.name) < 768;

async function openFile(page: Page, name: string, table: readonly string[][]): Promise<void> {
  await page.goto("/nhap-tep");
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  await page.getByLabel(C.drop).setInputFiles({
    name,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: Buffer.from(xlsxOf([{ name: KEY.sheet, rows: table }])),
  });
  await expect(about(page)).toBeVisible({ timeout: 30_000 });
}

/** Presses a control as a person at the keyboard does. */
async function enter(page: Page, control: Locator): Promise<void> {
  // A step waits for the last answer of the server before its button can be pressed.
  await expect(control).toBeEnabled();
  await control.focus();
  await expect(control).toBeFocused();
  await page.keyboard.press("Enter");
}

/** The lines of a block as a person reads them: the value, the cells, the mark. */
async function reads(block: Locator, want: readonly Shown[]): Promise<void> {
  const lines = block.locator("[data-line]");
  await expect(lines).toHaveCount(want.length);
  for (const [i, w] of want.entries()) {
    const at = lines.nth(i);
    if (w.line) await expect(at).toHaveAttribute("data-line", w.line);
    if (w.line === "project") await expect(at.getByRole("combobox")).toHaveValue(w.value);
    else await expect(at).toContainText(w.value);
    if (w.cells) await expect(at).toContainText(w.cells);
    await expect(at.locator('[data-slot="badge"]')).toHaveText([w.mark]);
  }
}
const asks = (block: Locator, n: number) =>
  expect(block.locator('[data-slot="con-cau"]')).toHaveText(
    n ? `Còn ${n} câu` : "Không còn câu nào",
  );

/** Light and dark: nothing serious for axe, and the page does not scroll sideways. */
async function holds(page: Page, where: string): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .exclude("nextjs-portal")
      .analyze();
    const serious = violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(serious, `${where} ${colorScheme}`).toEqual([]);
    const over = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(over, `${where} ${colorScheme} scrolls sideways`).toBeLessThanOrEqual(0);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** No word of a block is cut: its table does not scroll inside itself, and every button is whole within it. */
async function whole(block: Locator, where: string): Promise<void> {
  const cut = await block.locator('[role="table"]').evaluateAll((tables) =>
    tables.flatMap((t) => {
      const right = t.getBoundingClientRect().right;
      return [
        ...(t.scrollWidth > t.clientWidth ? [`table ${t.scrollWidth} > ${t.clientWidth}`] : []),
        ...[...t.querySelectorAll("button")]
          .filter((b) => b.getBoundingClientRect().right > right)
          .map((b) => `button «${b.textContent}»`),
      ];
    }),
  );
  expect(cut, `${where} cuts`).toEqual([]);
}

async function listingOf(w: World, code: string): Promise<string> {
  const [found] = await rows<{ id: string }>(
    `select x.listing_id::text as id from listing_pending_units x join company_pending_units p on p.id = x.pending_unit_id
      where p.company_id = $1 and p.raw_code = $2`,
    [w.companyId, code],
  );
  if (!found) throw new Error(`no listing of ${code}`);
  return found.id;
}

const record = (page: Page) => page.locator('[data-slot="record-panel"][data-record-id]');
async function openRecord(page: Page, listing: string): Promise<void> {
  await openInventory(page, `?record=${listing}`);
  await expect(record(page)).toHaveAttribute("data-record-id", listing);
}

/** The whole import by keyboard, from the chosen file to «Xong». */
async function apply(page: Page): Promise<void> {
  await keepWaiting(page);
  await enter(page, next(page));
  await enter(page, next(page));
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await enter(page, page.getByRole("button", { name: /^Áp/ }));
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 60_000 });
}

test("AC-2 · the browser: a file settled by keyboard is applied, read back, and remembered", async ({
  browser,
}, info) => {
  test.skip(onPhone(info), "the steps are drawn from 768 px");
  test.setTimeout(240_000);
  const w = await company(info);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openFile(page, KEY.file, KEY.rows);
  await reads(about(page), KEY.boi_canh);
  await asks(about(page), KEY.con_cau_1);
  await expect(about(page)).toContainText(A.groups(1, KEY.rows[2]![0]!));
  await holds(page, "step 1");
  await whole(about(page), "step 1");

  // «Dự án khác», the first letters, the arrow and Enter: the shared field, no mouse.
  await enter(page, line(page, "project").getByRole("button", { name: A.otherProject }));
  const field = line(page, "project").getByRole("combobox");
  await expect(field).toBeFocused();
  await page.keyboard.type("Sông M");
  const option = page.getByRole("option", { name: new RegExp(KEY.can.project) }).first();
  await expect(option).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(field).toHaveValue(KEY.can.project);
  await asks(about(page), 0);
  await enter(page, next(page));

  await expect(supply(page)).toBeVisible();
  await reads(supply(page), KEY.bo_sung);
  await asks(supply(page), KEY.con_cau_2);
  await holds(page, "step 2");
  await whole(supply(page), "step 2");
  // The words of a group row are no example of a unit code.
  await expect(page.getByRole("row", { name: /LK01-01/ })).not.toContainText(KEY.rows[2]![0]!);
  await enter(page, supply(page).getByRole("button", { name: S.take, exact: true }));
  await enter(page, supply(page).getByRole("button", { name: S.change(KEY.can.kind) }));
  await asks(supply(page), 0);
  await keepWaiting(page);

  await enter(page, next(page));
  await enter(page, next(page));
  await expect(page.locator("[data-dong-chu]").first()).toHaveText(KEY.rows[2]![0]!);
  await expect(page.locator('[role="listitem"] [data-bo-sung="project"]').first()).toHaveText(
    KEY.can.project,
  );
  await holds(page, "step 4");
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await enter(page, page.getByRole("button", { name: /^Áp/ }));
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 60_000 });

  // Everything is read after a fresh load.
  const listing = await listingOf(w, KEY.can.code);
  await openInventory(page);
  for (const [name, field, want] of [
    ["project", "Listing.subdivisionName", KEY.can.project],
    ["phân khu", "Listing.complexName", KEY.can.complex],
  ] as const) {
    const cell = page.locator(`tr[data-row-id="${listing}"] td[data-col-id="${field}"]`);
    const got = (await cell.innerText()).trim();
    if (got !== want) throw new Error(`${name} of ${KEY.can.code} reads ${got}, expected ${want}`);
  }
  await openRecord(page, listing);
  const says = (field: string) => record(page).locator(`[data-field="${field}"]`).first();
  await expect(says("Listing.subdivisionName")).toContainText(KEY.can.project);
  await expect(says("Listing.subdivisionName")).toContainText(SUPPLIED);
  await expect(says("Unit.complexName")).toContainText(KEY.can.complex);
  await expect(says("Unit.complexName")).toContainText(label("SourceFile"));
  await expect(says("Unit.propertySubType")).toContainText(KEY.can.kind);
  await expect(says("Unit.propertySubType")).toContainText(SUPPLIED);
  await holds(page, "record");

  // The next file says no project: the block fills in what the last import settled, and asks whether it is the one.
  await openFile(page, KEY.tep_sau.file, KEY.tep_sau.rows);
  await expect(line(page, "project").getByRole("combobox")).toHaveValue(KEY.can.project);
  await expect(line(page, "project")).toContainText(A.source["work-area"]);
  await asks(about(page), 1);
  await enter(page, line(page, "project").getByRole("button", { name: A.yes, exact: true }));
  await asks(about(page), 0);
  // The first step reads the file again before it changes. A person on the keyboard keeps their place meanwhile, and a
  // second press while it reads neither reads twice nor skips a step.
  await expect(next(page)).toBeEnabled();
  let readings = 0;
  await page.route("**/api/v1/imports/preview", async (route) => {
    readings += 1;
    await new Promise((done) => setTimeout(done, 1_500));
    await route.continue();
  });
  await next(page).focus();
  await page.keyboard.press("Enter");
  await expect(next(page)).toBeDisabled();
  await expect(next(page), "the focus is lost while the file is read").toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("tab", { selected: true })).toContainText(STEP_WORDS[1]);
  await expect(next(page), "the focus is lost when the step changes").toBeFocused();
  expect(readings, "a second press read the file again").toBe(1);
  await page.unroute("**/api/v1/imports/preview");
  await expect(supply(page)).toContainText(KEY.can.project);
  await apply(page);
  await openRecord(page, await listingOf(w, KEY.tep_sau.rows[1]![0]!));
  await expect(says("Listing.subdivisionName")).toContainText(KEY.can.project);
  await context.close();
});

test("AC-2 · the browser: a phone is told to use a computer", async ({ browser }, info) => {
  test.skip(!onPhone(info), "the phone's screen");
  const w = await company(info);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await page.goto("/nhap-tep");
  await pageReady(page);
  await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
  await expect(page.getByLabel(C.drop)).toBeHidden();
  await expect(about(page)).toHaveCount(0);
  await holds(page, "phone");
  await context.close();
});

test("pictures · the two blocks and the record", async ({ browser }, info) => {
  test.skip(process.env["BOI_CANH_ANH"] !== "1", "pictures only for rang/chay.sh anh");
  test.setTimeout(180_000);
  const w = await company(info);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  const [scheme, tail] =
    info.project.name === "1440" ? (["light", "sang"] as const) : (["dark", "toi"] as const);
  const EVIDENCE = "_acceptance/nap-tep-boi-canh-va-bo-sung/evidence";
  mkdirSync(EVIDENCE, { recursive: true });
  const take = async (name: string) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await dungYen(page);
    await chupAnh(page, {
      path: join(EVIDENCE, `${name}-${info.project.name}-${tail}.png`),
      fullPage: true,
    });
  };
  await page.emulateMedia({ colorScheme: scheme });
  await openFile(page, KEY.file, KEY.rows);
  await take("boi-canh");
  await enter(page, line(page, "project").getByRole("button", { name: A.yes, exact: true }));
  await enter(page, next(page));
  await expect(supply(page)).toBeVisible();
  await take("bo-sung");
  if (info.project.name === "1440") {
    await apply(page);
    await openRecord(page, await listingOf(w, KEY.can.code));
    // The project and its source stand below the unit's own values.
    await record(page)
      .locator('[data-field="Listing.subdivisionName"]')
      .first()
      .scrollIntoViewIfNeeded();
    await take("ho-so");
  }
  await context.close();
});
