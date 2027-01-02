// The Nạp tệp screen in the browser (row 11, nhap-excel) on this lane's Postgres:
//   hinh dang             — NT-A E5: a workbook of three sheets, its header under a title row, the step bar's last step.
//   ghep cot theo chuan   — NT-B E7: the column step by standard field on a real-shaped file, by keyboard, to Áp.
//   DB_LANE=d DB_PORT=5571 npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap-excel.spec.ts
// People sign in through the shared sign-in function of row 9b (dang-nhap-vai.ts); this file never signs in by itself.
//   tep khong len may chu — E2: the file is read in the page; only JSON {headers, rows} reaches /api/v1/imports/preview.
//   trang thai            — E16: every state of the screen at the width it belongs to, a text assertion each, axe light
//                           and dark on every cell.
//   bang hang trong       — E15: the inventory's Nạp tệp link and button for importers only, imported listings on it.
//   nhan rieng tren bang hang — E21: the header «Block» an import learns is the inventory's tower header.
//   ban phim              — E16: Tab, arrows, Space and Enter take gon.xlsx through the five steps to Xong.
//   nut tiep khong khoa   — ap-0312 E3: Tiếp and Áp stay pressable and say what is missing, nothing is written.
//   nguoi giu trong than  — ap-0312 E7: the team lead's list agent picker is in the step body, label above.
//   chan buoc             — decision:commit-place-by-container: on a wide screen the step buttons sit in one row at the
//                           right end of the footer, never stacked in its middle.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Cookie, type Page, type Request, type Route } from "@playwright/test";
import pg from "pg";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import type { Role } from "../../src/generated/ontology";
import { sampleCatalog } from "../../src/modules/catalog";
import { TARGET_CONCEPT, type LearnedItem } from "../../src/modules/imports";
import { catalogLoadStatements } from "../../src/modules/catalog/load-sql";
import * as copy from "../../src/modules/imports/ui/copy";
import { FILE_WORDS } from "../../src/modules/imports/ui/file-words";
import { waitReady } from "../../tools/e2e_templates/runner";

import { label } from "../../src/modules/company-config";
import { regionReady } from "../e2e/phone-list";
import { chupAnh, suaTrang } from "../e2e/sua-trang";

import { manyNumbers, xlsxOf } from "../fixtures/nhap-excel/xlsx-sinh";
import { signInWithCode } from "./dang-nhap-vai";
import { keepWaiting } from "./giu-cot";
import { laneVar } from "../support/lane";

// A namespace import, so the NT-B case loads on the code before the row (red before) and fails at the step, not at a
// name the old copy module lacks.
const { IMPORT_COPY: C, PROBLEM_WORDS, STEP_WORDS } = copy;
const M = copy.MAPPING_COPY;

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;
// Read when a test connects, not when the file loads: `playwright --list` loads this file with no lane set.
const ownerUrl = () =>
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/dang_nhap_e2e_${RUN}`;
const FIX = join(process.cwd(), "tests", "fixtures", "nhap-excel");
const COMPANY = "[Sàn thử nạp tệp]";
const personOf = (role: Role) => ({
  name: `[Tên] Nạp tệp ${role}`,
  email: `nhap-excel-${role.toLowerCase()}-${RUN}@example.test`,
});
const PEOPLE: Role[] = ["ListAgent", "BuyerAgent", "TeamLead"];

let made: Promise<void> | null = null;
/** The company of this file with one importer and one buyer agent, and the shared catalog; made once per run. */
function makeWorld(): Promise<void> {
  made ??= (async () => {
    const db = new pg.Client({ connectionString: ownerUrl() });
    await db.connect();
    try {
      const have = await db.query("select 1 from companies where name = $1", [COMPANY]);
      if (have.rowCount) return;
      const id = (
        await db.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
          COMPANY,
        ])
      ).rows[0]!.id;
      for (const role of PEOPLE) {
        const p = personOf(role);
        const user = (
          await db.query<{ id: string }>(
            "insert into identity.users (email, name) values ($1, $2) returning id",
            [p.email, p.name],
          )
        ).rows[0]!.id;
        await db.query(
          "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
          [id, user, p.name, [role]],
        );
      }
      const catalog = await db.query("select 1 from catalog_aliases limit 1");
      if (!catalog.rowCount)
        for (const st of catalogLoadStatements(sampleCatalog())) await db.query(st.text, st.values);
    } finally {
      await db.end();
    }
  })();
  return made;
}

const desktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 768;

// One sign-in per role per worker: the code request is limited to five per email in fifteen minutes (identity
// constants), and every case of this file opens the screen. Later cases reuse the session's cookies.
const signedIn = new Map<Role, Cookie[]>();

async function openScreen(page: Page, role: Role = "ListAgent") {
  await makeWorld();
  const kept = signedIn.get(role);
  if (kept) await page.context().addCookies(kept);
  else {
    await signInWithCode(page, personOf(role).email);
    signedIn.set(role, await page.context().cookies());
  }
  await page.goto("/nhap-tep");
  await waitReady(page);
}

/** Chooses a file of the fixture folder, or a made-up one, on the file input of step 1. */
async function choose(page: Page, name: string, body?: string) {
  const input = page.getByLabel(C.drop);
  if (body === undefined) await input.setInputFiles(join(FIX, name));
  else
    await input.setInputFiles({ name, mimeType: "text/plain", buffer: Buffer.from(body, "utf8") });
}

const next = (page: Page) => page.getByRole("button", { name: new RegExp(`^${C.next}`) });
/** The chosen file has been read and marked: «Tiếp» no longer waits on it (it is never disabled for it, ap-0312). */
const fileRead = (page: Page) =>
  expect(page.locator('[data-tep="da-doc"]')).toBeVisible({ timeout: 10_000 });

async function toPreview(page: Page) {
  await next(page).click();
  await keepWaiting(page);
  for (let i = 0; i < 2; i += 1) await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible();
}

async function seriousAxe(page: Page): Promise<string[]> {
  // Measure the settled screen: a colour transition caught half way (the step bar's active step) reads as low contrast.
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

/** Both colour schemes of one cell: the state's words stay and axe finds nothing serious. */
async function lightAndDark(page: Page, cell: string, words: ReturnType<Page["locator"]>) {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await expect(words, `${cell} ${scheme}`).toBeVisible();
    expect(await seriousAxe(page), `axe ${cell} ${scheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test.describe.configure({ mode: "serial" });

test("tep khong len may chu: the file is read in the page, only JSON rows reach the server", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "one width: the data case runs at 1440");
  await openScreen(page);
  const sent: Request[] = [];
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/v1")) sent.push(r);
  });
  // Wrong file: says why, offers another file, and nothing goes to the server.
  await choose(page, "a.pdf", "%PDF-1.4");
  await expect(page.locator('[data-state="tep-loi"]')).toContainText(PROBLEM_WORDS["wrong-type"]);
  await expect(page.getByRole("button", { name: C.chooseAgain })).toBeVisible();
  expect(sent.map((r) => r.url())).toEqual([]);
  // The right file: at least one preview call, each one JSON of headers and rows, never the file's bytes.
  await choose(page, "gon.xlsx");
  await fileRead(page);
  const previews = sent.filter((r) => r.url().endsWith("/api/v1/imports/preview"));
  expect(previews.length).toBeGreaterThan(0);
  const xlsx = readFileSync(join(FIX, "gon.xlsx"));
  for (const r of sent) {
    const type = r.headers()["content-type"] ?? "";
    expect(type, "file body left the browser").not.toContain("multipart");
    const body = r.postDataBuffer();
    if (body) {
      expect(body.subarray(0, 2).toString("latin1"), "file body left the browser").not.toBe("PK");
      expect(body.includes(xlsx.subarray(0, 64)), "file body left the browser").toBe(false);
    }
  }
  for (const r of previews) {
    const json = r.postDataJSON() as { headers: string[]; rows: string[][] };
    expect(json.headers[0]).toBe("Mã căn");
    expect(json.rows.length).toBe(3);
  }
});

/** The offline state of a dropped request: the banner is on the screen, or the state is named as missing. */
async function offlineFault(page: Page): Promise<string | null> {
  return (await page.locator('[data-state="banner-offline"]').count()) > 0
    ? null
    : "offline state missing: ST-nhap-tep-mat-mang";
}

/** ST-inventory-trong-nap: the empty inventory of a role that imports leads to Nạp tệp, in light and dark, axe clean. */
async function inventoryEmptyCell(page: Page): Promise<string> {
  await emptyInventory();
  await openInventoryAs(page, "ListAgent");
  const empty = page.locator('[data-slot="region-state"][data-kind="empty"]').first();
  await lightAndDark(
    page,
    "ST-inventory-trong-nap",
    empty.getByRole("link", { name: FRAME_COPY_IMPORT }),
  );
  return "ST-inventory-trong-nap";
}

test("trang thai: every state of the screen at its widths, light and dark, axe clean", async ({
  page,
}) => {
  test.setTimeout(240_000);
  if (!desktop(page)) {
    // Below 768 px the screen says it is for a computer, nothing else.
    await openScreen(page);
    await lightAndDark(page, "ST-nhap-tep-dien-thoai", page.locator('[data-state="dien-thoai"]'));
    await expect(page.locator('[data-state="dien-thoai"]')).toHaveText(C.phone);
    await expect(page.getByLabel(C.drop)).toBeHidden();
    await inventoryEmptyCell(page);
    return;
  }
  const cells: string[] = [];
  const cell = async (id: string, words: ReturnType<Page["locator"]>) => {
    await lightAndDark(page, id, words);
    cells.push(id);
  };

  // ST-nhap-tep-khong-quyen: the buyer agent sees «not allowed», no file area.
  await openScreen(page, "BuyerAgent");
  await cell("ST-nhap-tep-khong-quyen", page.getByText(FRAME_COPY.forbidden.title));
  await expect(page.getByLabel(C.drop)).toHaveCount(0);
  await page.context().clearCookies();

  // ST-nhap-tep-mac-dinh.
  await openScreen(page);
  // Row NT-P (AC-1): the empty step is the drop zone with its «Chọn tệp» button.
  await cell(
    "ST-nhap-tep-mac-dinh",
    page.getByRole("button", { name: FILE_WORDS.choose, exact: true }),
  );
  // The control of the buyer agent's «no file area» above: the same locator finds the file area here.
  await expect(page.getByLabel(C.drop)).toHaveCount(1);

  // ST-nhap-tep-tep-loi and ST-nhap-tep-tep-rong.
  await choose(page, "a.pdf", "%PDF-1.4");
  await cell("ST-nhap-tep-tep-loi", page.getByText(PROBLEM_WORDS["wrong-type"]));
  await choose(page, "rong.csv", "Mã căn,Toà\n");
  await cell("ST-nhap-tep-tep-rong", page.getByText(PROBLEM_WORDS["header-only"]));

  // ST-nhap-tep-dang-doc: the server's answer is held back long enough to read the state in both schemes.
  await page.route("**/api/v1/imports/preview", async (r) => {
    await new Promise((ok) => setTimeout(ok, 8_000));
    await r.continue();
  });
  await choose(page, "gon.xlsx");
  // From one second on, a placeholder laid out like the column table (design/states.md, Chờ tải).
  await expect(page.locator('[data-slot="region-skeleton"][data-shown="true"]')).toBeVisible();
  await cell("ST-nhap-tep-dang-doc", page.getByText(C.reading));
  await fileRead(page);
  await page.unroute("**/api/v1/imports/preview");

  // ST-nhap-tep-mat-mang: the network drops on the next preview; nothing is written, the choices stay.
  await page.route("**/api/v1/imports/preview", (r) => r.abort("internetdisconnected"));
  await page.getByLabel(C.drop).setInputFiles(join(FIX, "gon.xlsx"));
  await cell("ST-nhap-tep-mat-mang", page.locator('[data-state="banner-offline"]'));
  await expect(page.locator('[data-state="banner-offline"]')).toContainText(C.offline);
  expect(await offlineFault(page)).toBeNull();
  await page.unroute("**/api/v1/imports/preview");
  await page.getByRole("button", { name: C.retry }).click();
  await expect(page.locator('[data-state="banner-offline"]')).toHaveCount(0);
  // Break, in the test: with no banner on the screen — what a screen that swallows the dropped request shows — the
  // check names the state.
  expect(await offlineFault(page)).toBe("offline state missing: ST-nhap-tep-mat-mang");

  // ST-nhap-tep-xung-dot: the company layer changed since the preview.
  await toPreview(page);
  await page.route("**/api/v1/imports", (r) =>
    r.request().method() === "POST"
      ? r.fulfill({ status: 409, json: { error: "counts-changed" } })
      : r.continue(),
  );
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.apply(3, 0) }).click();
  await cell("ST-nhap-tep-xung-dot", page.getByText(C.changed));
  await page.unroute("**/api/v1/imports");

  // ST-nhap-tep-xong: the import is written; the count is the server's.
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.apply(3, 0) }).click();
  await cell("ST-nhap-tep-xong", page.locator('[data-state="xong"]'));
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3));

  // ST-nhap-tep-hoan-tac-loi: the undo fails on the server; the screen says so and keeps the import.
  await page.route("**/api/v1/imports/*/undo", (r) =>
    r.fulfill({ status: 500, json: { error: "internal" } }),
  );
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.undo }).click();
  await cell("ST-nhap-tep-hoan-tac-loi", page.getByText(C.undoFailed));
  await page.unroute("**/api/v1/imports/*/undo");
  // «Thử lại» beside the sentence runs the undo again (not the preview).
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.locator('[data-state="hoan-tac-loi"]').getByRole("button", { name: C.retry }).click();
  await expect(page.getByText(C.undone)).toBeVisible();

  // ST-nhap-tep-cho-nguoi: a sheet with questions shows how many are left on the step bar.
  await choose(page, "sheet.csv");
  await fileRead(page);
  await next(page).click();
  await cell("ST-nhap-tep-cho-nguoi", next(page));
  await expect(next(page)).toHaveText(/\(\d+\)$/);
  expect(Number(/\((\d+)\)$/.exec((await next(page).textContent()) ?? "")?.[1])).toBeGreaterThan(0);

  // ST-nhap-tep-con-chan: the dirty file without choices cannot be applied.
  await page.goto("/nhap-tep");
  await waitReady(page);
  await choose(page, "ban.xlsx");
  await fileRead(page);
  await toPreview(page);
  await cell("ST-nhap-tep-con-chan", page.getByRole("button", { name: /^Còn \d+ chỗ chặn$/ }));
  // Áp stays pressable (ledger row submit-not-disabled): the press writes nothing and says the blocks come first.
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp / }).click();
  await expect(page.locator('[data-slot="form-missing"]')).toHaveText(/^Còn \d+ chỗ chặn — /);
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible();

  // The recent imports list holds this run's undone import.
  await page.goto("/nhap-tep");
  await waitReady(page);
  await expect(page.locator('[data-state="gan-day"]')).toContainText("gon.xlsx");

  cells.push(await inventoryEmptyCell(page));

  // 11 states of the screen at this width plus the inventory's way in: 12 cells, each in light and dark (24 axe scans).
  expect(cells.sort()).toEqual(
    [
      "ST-inventory-trong-nap",
      "ST-nhap-tep-con-chan",
      "ST-nhap-tep-cho-nguoi",
      "ST-nhap-tep-dang-doc",
      "ST-nhap-tep-hoan-tac-loi",
      "ST-nhap-tep-khong-quyen",
      "ST-nhap-tep-mac-dinh",
      "ST-nhap-tep-mat-mang",
      "ST-nhap-tep-tep-loi",
      "ST-nhap-tep-tep-rong",
      "ST-nhap-tep-xong",
      "ST-nhap-tep-xung-dot",
    ].sort(),
  );
});

test("ban phim: Tab, arrows, Space and Enter take gon.xlsx to Xong", async ({ page }) => {
  test.skip(test.info().project.name !== "1440", "one width: the keyboard case runs at 1440");
  await openScreen(page);
  await page.getByLabel(C.drop).setInputFiles(join(FIX, "gon.xlsx"));
  await fileRead(page);
  // From here on only keys: focus the next button by Tab and press Enter until the apply button, then Space.
  const tabTo = async (name: RegExp) => {
    for (let i = 0; i < 60; i += 1) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => document.activeElement?.textContent ?? "");
      if (name.test(focused.trim())) return;
    }
    throw new Error(`keyboard never reached ${name}`);
  };
  for (const w of STEP_WORDS.slice(1, 4)) {
    await tabTo(new RegExp(`^${C.next}`));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("tab", { selected: true })).toContainText(w);
  }
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await tabTo(/^Áp /);
  await page.keyboard.press("Space");
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3));
  // Leave the company as it was for the other widths.
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.undo }).click();
  await expect(page.getByText(C.undone)).toBeVisible();
});

test("chan buoc: Quay lại and Tiếp share one row at the right end of the footer", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is used on a computer; a phone is told so",
  );
  await openScreen(page);
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await next(page).click();
  const back = page.getByRole("button", { name: C.back, exact: true });
  await expect(back).toBeVisible();
  const footer = page.locator('[data-slot="frame-panel-footer"]').filter({ has: back });
  const [b, n, f] = await Promise.all([
    back.boundingBox(),
    next(page).boundingBox(),
    footer.boundingBox(),
  ]);
  if (!b || !n || !f) throw new Error("the footer or one of its buttons has no box");
  expect(Math.abs(b.y + b.height / 2 - (n.y + n.height / 2)), "one row").toBeLessThan(2);
  expect(b.x + b.width, "Quay lại before Tiếp").toBeLessThanOrEqual(n.x);
  expect(f.x + f.width - (n.x + n.width), "Tiếp at the right end").toBeLessThan(40);
});

/** Listings of this file's company, counted in the database (there is no list endpoint under /api/v1). */
async function listingCount(): Promise<number> {
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const { rows } = await db.query<{ n: string }>(
      "select count(*) as n from listings where company_id = (select id from companies where name = $1)",
      [COMPANY],
    );
    return Number(rows[0]?.n ?? 0);
  } finally {
    await db.end();
  }
}

// ap-quyet-dinh-thiet-ke-0312 AC-2 (E3), ledger row submit-not-disabled: «Tiếp» and «Áp» are never disabled for a
// missing choice; pressed early they write nothing and say what is missing under the place.
test("nut tiep khong khoa: Tiếp before a file and Áp before the list agent say what is missing", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is used on a computer; a phone is told so",
  );
  await page.context().clearCookies();
  await openScreen(page);
  await expect(next(page), "Tiep is disabled before a file is chosen").toBeEnabled();
  await next(page).click();
  await expect(page.locator('[data-slot="field-missing"]')).toHaveText(C.chooseFileFirst);
  await expect(page.locator('[data-tep="chua-chon"]'), "the step did not change").toBeVisible();

  await page.context().clearCookies();
  await openScreen(page, "TeamLead");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  const before = await listingCount();
  const apply = page.getByRole("button", { name: /^Áp/ });
  await expect(apply).toBeEnabled();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await apply.click();
  const line = page.locator('[data-slot="field-missing"]');
  await expect(line).toHaveText(C.chooseAgentFirst);
  const [picker, said] = await Promise.all([
    page.getByRole("combobox", { name: C.pickAgent }).boundingBox(),
    line.boundingBox(),
  ]);
  if (!picker || !said) throw new Error("the picker or its line has no box");
  expect(said.y, "the line sits under the picker").toBeGreaterThanOrEqual(
    picker.y + picker.height - 1,
  );
  await expect(page.locator('[data-state="xong"]')).toHaveCount(0);
  expect(await listingCount(), "no listing written").toBe(before);
});

// ap-quyet-dinh-thiet-ke-0312 AC-5 (E7), ledger row decision:form-field-layout: the team lead's list agent picker is a field
// of the preview step body, label above it; the footer holds only the step buttons.
test("nguoi giu trong than: the list agent picker is in the step body, label above, footer only buttons", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is used on a computer; a phone is told so",
  );
  await page.context().clearCookies();
  await openScreen(page, "TeamLead");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  const picker = page.getByRole("combobox", { name: C.pickAgent });
  await expect(picker).toBeVisible();
  const where = await picker.evaluate((el) => ({
    body: el.closest('[data-slot="frame-panel"]') !== null,
    footer: el.closest('[data-slot="frame-panel-footer"]') !== null,
  }));
  expect(where.footer, "agent picker sits in the footer").toBe(false);
  expect(where.body, "agent picker is in the step body").toBe(true);
  const fieldLabel = page.locator('label[for="chon-dau-chu"]');
  const [l, f] = await Promise.all([fieldLabel.boundingBox(), picker.boundingBox()]);
  if (!l || !f) throw new Error("the label or the picker has no box");
  expect(l.y + l.height, "label above the field").toBeLessThanOrEqual(f.y + 1);
  const footer = page.locator('[data-slot="frame-panel-footer"]').last();
  const notButtons = await footer.evaluate(
    (el) =>
      [...el.querySelectorAll("*")].filter(
        (n) =>
          n.closest("button") === null &&
          !n.querySelector("button") &&
          n.getAttribute("data-slot") !== "permitted-action",
      ).length,
  );
  expect(notButtons, "footer holds only buttons").toBe(0);

  await page.context().clearCookies();
  await openScreen(page, "ListAgent");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  await expect(
    page.getByRole("combobox", { name: C.pickAgent }),
    "a list agent imports for themself",
  ).toHaveCount(0);
});

test("chu dai: a long value keeps the page in its width and is read in full", async ({ page }) => {
  test.skip(test.info().project.name !== "1024", "one width: the narrowest the screen is used at");
  await openScreen(page);
  const long = `S1.01-0905 ${"[Tên] ghi chú rất dài của chủ nhà ".repeat(6)}`.trim();
  await choose(page, "dai.csv", `Mã căn,Toà\n"${long}",S1\n`);
  await fileRead(page);
  // The page fits (true), or the first leaf sticking out is named.
  const fits = () =>
    page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= w) return true;
      // The deepest box that sticks out while none of its children do: the one that pushes the page wider.
      const out = [...document.querySelectorAll("main *")].find(
        (e) =>
          e.getBoundingClientRect().right > w + 1 &&
          !e.closest("header") &&
          [...e.children].every((k) => k.getBoundingClientRect().right <= w + 1),
      );
      if (!out) return false;
      const chain: string[] = [];
      for (let e: Element | null = out; e && chain.length < 8; e = e.parentElement)
        chain.push(
          `${e.tagName.toLowerCase()}[${Math.round(e.getBoundingClientRect().right)}] ${String(e.getAttribute("class") ?? "").slice(0, 60)}`,
        );
      return chain.join(" < ");
    });
  for (let i = 0; i < 3; i += 1) {
    expect(await fits(), `page wider than the screen on step ${i + 2}`).toBe(true);
    if (!(await next(page).isEnabled())) break;
    await next(page).click();
  }
  expect(await fits(), "page wider than the screen").toBe(true);
  // Read in full: the whole value is on the page as text or as the cell's title, never cut away.
  const whole = await page.evaluate(
    (v) =>
      document.body.innerText.includes(v) ||
      [...document.querySelectorAll("[title]")].some((e) => e.getAttribute("title") === v),
    long,
  );
  expect(whole, "long value cut away").toBe(true);
});

/** Every number the preview step shows equals the server's answer, or the first that differs is named. */
async function screenCountsFault(
  page: Page,
  body: Record<string, unknown>,
): Promise<string | null> {
  const counts = body["counts"] as Record<string, number>;
  for (const m of ["keep", "fixed", "ask", "block"]) {
    const shown = Number(
      await page.locator(`[data-state="dem-dau"] [data-mark="${m}"]`).textContent(),
    );
    if (shown !== counts[m])
      return `screen counts differ from server: ${m} ${shown} != ${counts[m]}`;
  }
  return null;
}

test("so tren man bang so may chu: the preview and Xong show the server's numbers", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "one width: the numbers do not depend on it");
  await openScreen(page);
  // The person's answers for ban.xlsx, as the database case gives them, with the new field left out (its cells are
  // sent by the screen's own choice); the test hands them to the server in place of clicks on every question.
  const answers = JSON.parse(readFileSync(join(FIX, "lua-chon.json"), "utf8")) as {
    columns: Record<string, unknown>;
  };
  answers.columns["7"] = { target: { skip: true } };
  let preview: Record<string, unknown> | null = null;
  let learned: LearnedItem[] = [];
  const withAnswers = (r: Route) => {
    const sent = JSON.parse(r.request().postData() ?? "{}") as Record<string, unknown>;
    return JSON.stringify({ ...sent, choices: answers });
  };
  await page.route("**/api/v1/imports/preview", async (r) => {
    const res = await r.fetch({ postData: withAnswers(r) });
    preview = (await res.json()) as Record<string, unknown>;
    await r.fulfill({ response: res, json: preview });
  });
  await page.route("**/api/v1/imports", (r) =>
    r.request().method() === "POST" ? r.continue({ postData: withAnswers(r) }) : r.continue(),
  );
  await page.route("**/api/v1/imports/*/batches", async (r) => {
    const res = await r.fetch({ postData: withAnswers(r) });
    const json = (await res.json()) as { learned?: LearnedItem[] };
    if (json.learned) learned = json.learned;
    await r.fulfill({ response: res, json });
  });

  await choose(page, "ban.xlsx");
  await fileRead(page);
  await toPreview(page);
  const last = preview as unknown as Record<string, unknown>;
  expect(await screenCountsFault(page, last)).toBeNull();
  const createCount = last["createCount"] as number;
  const keptCount = last["keptCount"] as number;
  expect(createCount, "ban.xlsx with the answers creates listings").toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: C.apply(createCount, keptCount) })).toBeEnabled();

  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: C.apply(createCount, keptCount) }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(createCount));
  if (keptCount > 0)
    await expect(page.locator('[data-state="giu-chu-goc"]')).toHaveText(C.keptCells(keptCount));
  const shownLearned = await page.locator('[data-state="vua-hoc"] li').allTextContents();
  expect(learned.length, "the answers teach the company something").toBeGreaterThan(0);
  // Each item said in words: the concept's label and the name the person gave it, never the server's machine word.
  expect(shownLearned).toEqual(learned.map(C.learnedItem));
  expect(shownLearned.every((w) => w.includes(": "))).toBe(true);

  // Break: an answer whose «ask» count is one more than its cells — a screen counting its own cells would show the
  // cells' number; this one must show the server's.
  await page.unroute("**/api/v1/imports/preview");
  await page.route("**/api/v1/imports/preview", async (r) => {
    const res = await r.fetch({ postData: withAnswers(r) });
    const json = (await res.json()) as Record<string, unknown>;
    const counts = json["counts"] as Record<string, number>;
    preview = { ...json, counts: { ...counts, ask: counts["ask"]! + 1 } };
    await r.fulfill({ response: res, json: preview });
  });
  await page.goto("/nhap-tep");
  await waitReady(page);
  await choose(page, "ban.xlsx");
  await fileRead(page);
  await toPreview(page);
  expect(await screenCountsFault(page, preview as unknown as Record<string, unknown>)).toBeNull();
});

// ---- S4-r1 t9 · a team lead imports for a list agent chosen on the screen (Hỏi-7) -------------------------------------

test("truong nhom nap ho: Áp waits for the list agent, and the listings are kept by the one chosen", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "one width: the choice does not depend on it");
  await makeWorld();
  await emptyInventory();
  await page.context().clearCookies();
  await openScreen(page, "TeamLead");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  const apply = page.getByRole("button", { name: /^Áp/ });
  // Pressed before the list agent is chosen: nothing is written, the line under the picker says so.
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await apply.click();
  await expect(page.locator('[data-slot="field-missing"]')).toHaveText(C.chooseAgentFirst);
  await page.getByRole("combobox", { name: C.pickAgent }).click();
  await page.getByRole("option", { name: personOf("ListAgent").name }).click();
  await apply.waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await apply.click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible();
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const { rows } = await db.query<{ email: string }>(
      `select distinct u.email from listings l join identity.users u on u.id = l.list_agent_user_id
        where l.company_id = (select id from companies where name = $1)`,
      [COMPANY],
    );
    expect(rows.map((r) => r.email)).toEqual([personOf("ListAgent").email]);
  } finally {
    await db.end();
  }
  await emptyInventory();
});

// ---- Row 11a (nhap-tep-khi-may-chu-loi) · the list of list agents fails, says so and is tried again -----------------

test("danh sach dau chu loi: a server error and a dropped connection say so with Thử lại; the retry writes for the agent chosen", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is used on a computer; a phone is told so",
  );
  test.setTimeout(180_000);
  // Pictures go into the record only on a capture run (rang/chay.sh anh), never on a grading run.
  const shot = async (name: string) => {
    if (process.env["DAU_CHU_LOI_ANH"] !== "1") return;
    await chupAnh(page, {
      path: join("_acceptance", "nhap-tep-khi-may-chu-loi", "evidence", `${name}.png`),
      fullPage: true,
    });
  };
  await makeWorld();
  await emptyInventory();
  await page.context().clearCookies();
  let answer: "server" | "offline" | "real" = "server";
  await page.route("**/api/v1/imports/list-agents", (r) =>
    answer === "server"
      ? r.fulfill({ status: 500, json: { error: "server-error" } })
      : answer === "offline"
        ? r.abort("internetdisconnected")
        : r.continue(),
  );
  await openScreen(page, "TeamLead");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  const failed = page.locator('[data-state="dau-chu-loi"]');
  const retry = page.getByRole("button", { name: C.retry });
  await expect(failed).toHaveText(
    new RegExp(C.agentsFailed(false).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
  );
  await expect(failed).toHaveAttribute("role", "alert");
  await expect(retry).toBeVisible();
  await expect(page.getByRole("combobox", { name: C.pickAgent })).toHaveCount(0);
  await lightAndDark(page, "ST-nhap-tep-dau-chu-loi", failed);
  if (width === "1024") await shot("may-chu-loi-1024-sang");
  if (width === "1440") {
    await page.emulateMedia({ colorScheme: "dark" });
    await shot("may-chu-loi-1440-toi");
    await page.emulateMedia({ colorScheme: "light" });
  }

  // AC-5: Áp while the list failed writes nothing and takes the focus to Thử lại.
  const before = await listingCount();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp/ }).click();
  await expect(retry).toBeFocused();
  expect(await listingCount(), "no listing written").toBe(before);

  // AC-2: the connection drops on the retry.
  answer = "offline";
  await retry.click();
  await expect(failed).toContainText(C.agentsFailed(true));
  await lightAndDark(page, "ST-nhap-tep-dau-chu-mat-mang", failed);
  if (width === "1024") await shot("mat-mang-1024-sang");
  if (width === "1440") {
    await page.emulateMedia({ colorScheme: "dark" });
    await shot("mat-mang-1440-toi");
    await page.emulateMedia({ colorScheme: "light" });
  }

  // AC-3: the retry reaches the real server; the picker comes back on the same step and the import writes for the agent.
  answer = "real";
  await retry.click();
  const picker = page.getByRole("combobox", { name: C.pickAgent });
  await expect(picker).toBeVisible();
  await expect(failed).toHaveCount(0);
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible();
  // The Áp pressed while the list failed does not mark the picker missing once it is back.
  await expect(page.locator('[data-slot="field-missing"]')).toHaveCount(0);
  await expect(picker).not.toHaveAttribute("aria-invalid", "true");
  if (width === "1440") await shot("thu-lai-xong-1440-sang");
  await picker.click();
  await page.getByRole("option", { name: personOf("ListAgent").name }).click();
  await page.getByRole("button", { name: /^Áp/ }).waitFor();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp/ }).click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible();
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const { rows } = await db.query<{ email: string }>(
      `select distinct u.email from listings l join identity.users u on u.id = l.list_agent_user_id
        where l.company_id = (select id from companies where name = $1)`,
      [COMPANY],
    );
    expect(rows.map((r) => r.email)).toEqual([personOf("ListAgent").email]);
  } finally {
    await db.end();
  }
  await page.unroute("**/api/v1/imports/list-agents");
  await emptyInventory();
});

// ---- Row 11b (nhap-tep-qua-nhieu-dong) · a file of too many rows is reported at once, never left busy --------------

test("qua nhieu dong: a .csv of 200,000 rows and a .xlsx of 1,600,000 rows say too many rows at once; gon.xlsx then reads", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is used on a computer; a phone is told so",
  );
  test.setTimeout(180_000);
  // Pictures go into the record only on a capture run (rang/chay.sh anh), never on a grading run.
  const shot = async (name: string) => {
    if (process.env["QUA_NHIEU_DONG_ANH"] !== "1") return;
    await chupAnh(page, {
      path: join("_acceptance", "nhap-tep-qua-nhieu-dong", "evidence", `${name}.png`),
      fullPage: true,
    });
  };
  const csv = `Mã căn\n${Array.from({ length: 200_000 }, (_, i) => `X-${i}`).join("\n")}\n`;
  const xlsx = Buffer.from(xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(1_600_000) }]));
  expect(xlsx.length, "the .xlsx stays under the file limit").toBeLessThan(10 * 1024 * 1024);
  const previews: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/v1/imports/preview")) previews.push(r.url());
  });
  await openScreen(page, "ListAgent");
  const problem = page.locator('[data-state="tep-loi"]');
  const tooMany = PROBLEM_WORDS["too-many-rows"];
  /** The step says too many rows within five seconds and is no longer busy. */
  const saysTooMany = async (words = tooMany) => {
    await expect(problem).toContainText(words, { timeout: 5_000 });
    await expect(problem).toHaveAttribute("role", "alert");
    await expect(problem.getByRole("button", { name: C.chooseAgain })).toBeVisible();
    await expect(page.getByText(C.reading)).toHaveCount(0);
    // Row NT-P (AC-3): the drop zone and its «Chọn tệp» button are back.
    await expect(page.getByRole("button", { name: FILE_WORDS.choose, exact: true })).toBeVisible();
    await expect(page.locator('[data-slot="data-region"]')).toHaveCount(0);
    await expect(page.getByRole("tab", { selected: true })).toContainText(STEP_WORDS[0]);
  };

  // AC-1: a .csv of 200,000 short rows.
  await choose(page, "nhieu.csv", csv);
  await saysTooMany();
  await lightAndDark(page, "ST-nhap-tep-qua-nhieu-dong", problem);
  if (width === "1024") await shot("qua-nhieu-dong-1024-sang");
  if (width === "1440") {
    await page.emulateMedia({ colorScheme: "dark" });
    await shot("qua-nhieu-dong-1440-toi");
    await page.emulateMedia({ colorScheme: "light" });
  }

  // AC-2: a .xlsx of 1,600,000 rows, near the file limit.
  await page.getByLabel(C.drop).setInputFiles({
    name: "rat-nhieu.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    buffer: xlsx,
  });
  await saysTooMany(
    "Trang «Bảng hàng» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.",
  );
  await lightAndDark(page, "ST-nhap-tep-qua-nhieu-dong xlsx", problem);
  if (width === "1440") await shot("qua-nhieu-dong-xlsx-1440-sang");
  expect(previews, "no preview call for a file past the limit").toEqual([]);

  // AC-6: a good file then reads and goes on; the counter sees its one preview call.
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await expect(problem).toHaveCount(0);
  expect(previews.length, "preview call counter").toBe(1);
  await next(page).click();
  await expect(page.getByRole("tab", { selected: true })).toContainText(STEP_WORDS[1]);
});

// ---- E15 · the inventory's way in, and the imported listings on it (AC-11) -------------------------------------------

/** Clears this file's company of listings (the cases before it leave some), so the inventory opens empty. */
/**
 * Row NT-B: the company as on its first import — no template, custom field, label or spelling learned by an earlier
 * case — so a case that meets the yellow row or the folded counts does not depend on the cases run before it.
 */
async function firstImport(): Promise<void> {
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const company = "(select id from companies where name = $1)";
    for (const table of [
      "company_import_templates",
      "company_fields",
      "company_labels",
      "company_value_aliases",
      "company_catalog_aliases",
    ])
      await db.query(
        `update ${table} set retired_at = now() where company_id = ${company} and retired_at is null`,
        [COMPANY],
      );
  } finally {
    await db.end();
  }
}

async function emptyInventory(): Promise<void> {
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    const company = "(select id from companies where name = $1)";
    await db.query(`delete from listing_units where company_id = ${company}`, [COMPANY]);
    await db.query(`delete from listing_pending_units where company_id = ${company}`, [COMPANY]);
    await db.query(`delete from listings where company_id = ${company}`, [COMPANY]);
    await db.query(
      `update company_pending_units set retired_at = now() where company_id = ${company} and retired_at is null`,
      [COMPANY],
    );
  } finally {
    await db.end();
  }
}

/** The import entries of the inventory a role must not have: rendered at all (hidden or not) counts. */
async function importEntryFault(page: Page, role: Role): Promise<string | null> {
  const n = await page.locator('main a[href="/nhap-tep"]').count();
  return n > 0 ? `import button rendered for ${role}` : null;
}

async function openInventoryAs(page: Page, role: Role) {
  await page.context().clearCookies();
  await openScreen(page, role);
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
}

// A file with one code the catalog does not have: it becomes a pending unit, shown by the file's code and tower.
const FRAME_COPY_IMPORT = label("ImportScreen");
const PENDING_CODE = "ZZ-99.01";
const PENDING_TOWER = "Toà của tệp";
const E15_FILE = [
  "Mã căn,Toà,Giá chào,Trạng thái",
  "S1.01-0905,Sapphire 1,4650000000,Đang bán",
  "S1.01-0906,Sapphire 1,3900000000,Đang bán",
  `${PENDING_CODE},${PENDING_TOWER},2100000000,Đang bán`,
].join("\n");

test("bang hang trong: one Nạp tệp link in the empty sentence and an outline button, for importers only; the imported listings on the inventory", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "one width: the entry does not depend on it");
  await makeWorld();
  await emptyInventory();
  const empty = page.locator('[data-slot="region-state"][data-kind="empty"]').first();

  // Đầu khách: the empty inventory, with neither the link nor the button — not drawn, not merely hidden.
  await openInventoryAs(page, "BuyerAgent");
  await expect(empty).toBeVisible();
  expect(await importEntryFault(page, "BuyerAgent")).toBeNull();
  // Break, in the test: an entry hidden by CSS instead of not drawn is caught.
  await suaTrang(page, () => {
    const a = document.createElement("a");
    a.href = "/nhap-tep";
    a.style.display = "none";
    document.querySelector('[data-slot="page-header"]')?.append(a);
  });
  expect(await importEntryFault(page, "BuyerAgent")).toBe("import button rendered for BuyerAgent");

  // Đầu chủ (the positive control): exactly one link in the empty sentence, no button there; the outline button above.
  await openInventoryAs(page, "ListAgent");
  await expect(empty).toBeVisible();
  const links = empty.getByRole("link");
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveText(FRAME_COPY_IMPORT);
  await expect(links.first()).toHaveAttribute("href", "/nhap-tep");
  await expect(empty.getByRole("button")).toHaveCount(0);
  // The head holds one button (VP10-4, Hỏi-2, page-head.ts): row 12 filled the draft's save slot, so it adds a unit and
  // the import entry is the link in the empty sentence.
  const head = page.locator('[data-slot="page-header-action"]');
  await expect(head.locator('[data-slot="create-listing"]')).toHaveText(label("CreateListing"));
  await expect(head.locator('a[href="/nhap-tep"]')).toHaveCount(0);
  expect(await seriousAxe(page), "axe inventory empty").toEqual([]);

  // Through the link, the five steps, then back on the inventory: three listings, the pending one by its code.
  await links.first().click();
  await page.waitForURL("**/nhap-tep");
  await waitReady(page);
  await choose(page, "bang-hang.csv", E15_FILE);
  await fileRead(page);
  await toPreview(page);
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp 3 dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3));
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  const rows = page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]');
  await expect(rows).toHaveCount(3);
  const pending = rows.filter({
    has: page.locator("[data-record-open]", { hasText: new RegExp(`^${PENDING_CODE}$`) }),
  });
  await expect(pending).toHaveCount(1);
  await expect(pending.locator('td[data-col-id="Listing.buildingName"]')).toHaveText(PENDING_TOWER);
  await emptyInventory();
});

// ---- E21 · a header learned by an import is the inventory's header (AC-3) --------------------------------------------

/**
 * Retires this file's company's own labels, so the inventory starts from the standard headers; with `templates`, its
 * import templates too, so the same file shape asks its column questions again.
 */
async function retireLabels(templates = false): Promise<void> {
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  try {
    for (const t of templates ? ["company_labels", "company_import_templates"] : ["company_labels"])
      await db.query(
        `update ${t} set retired_at = now()
          where company_id = (select id from companies where name = $1) and retired_at is null`,
        [COMPANY],
      );
  } finally {
    await db.end();
  }
}

const towerHeader = (page: Page) =>
  page
    .locator(
      'thead th[data-col-id="Listing.buildingName"] [data-slot="sheet-header"] > :first-child',
    )
    .first();

/** The inventory's tower header against the one the import should have taught; null when they agree. */
async function learnedHeaderFault(page: Page, want: string): Promise<string | null> {
  const got = ((await towerHeader(page).textContent()) ?? "").trim();
  return got === want ? null : `inventory header is not the learned label: ${got} != ${want}`;
}

const BLOCK_FILE = E15_FILE.replace("Mã căn,Toà,", "Mã căn,Block,");

async function importBlockFile(page: Page, learn: boolean) {
  await page.goto("/nhap-tep");
  await waitReady(page);
  await choose(page, "block.csv", BLOCK_FILE);
  await fileRead(page);
  await next(page).click();
  const box = page.getByRole("checkbox", { name: C.learnLabel("Block") });
  await expect(box).toBeChecked();
  if (!learn) await box.uncheck();
  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp 3 dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3));
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
}

test("nhan rieng tren bang hang: the header «Block» an import learns is the inventory's tower header", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "1440", "one width: the header does not depend on it");
  await makeWorld();
  const standard = label("Building");
  // Unticked: nothing is learned, the inventory keeps the standard word (the control).
  await emptyInventory();
  await retireLabels(true);
  await page.context().clearCookies();
  await openScreen(page);
  await importBlockFile(page, false);
  expect(await learnedHeaderFault(page, standard)).toBeNull();
  // Ticked by default: the company learns «Block», and the inventory's tower column says it.
  await emptyInventory();
  await retireLabels(true);
  await importBlockFile(page, true);
  expect(await learnedHeaderFault(page, "Block")).toBeNull();
  // Break, in the test: the learned label taken back in the database mid-way is caught on the next read.
  await retireLabels();
  await page.reload();
  await waitReady(page);
  await regionReady(page);
  expect(await learnedHeaderFault(page, "Block")).toBe(
    `inventory header is not the learned label: ${standard} != Block`,
  );
  await emptyInventory();
});

// ---- E18, E19 · pictures for the graders who look at the screens (AC-12, AC-11) ---------------------------------------

// Only when a folder is named: a grading round's look at the screens (evals E18, E19) runs these, CI does not.
const SHOTS = process.env["NHAP_EXCEL_CHUP"];

async function shot(page: Page, name: string) {
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
  await chupAnh(page, { path: join(SHOTS!, `${name}.png`), fullPage: true });
}

test("chup nhap-tep: every step of ban.xlsx and gon.xlsx to Xong, for the grader", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(!SHOTS || !["1440", "1024"].includes(width), "pictures for a grading round only");
  test.setTimeout(180_000);
  await emptyInventory();
  await openScreen(page);
  await shot(page, `nhap-tep-tai-${width}`);
  // ban.xlsx as it comes: the column step with its questions and its blocked column, then each step the screen opens.
  await choose(page, "ban.xlsx");
  await fileRead(page);
  await shot(page, `nhap-tep-da-chon-${width}`);
  for (const step of ["ghep-cot", "gia-tri-va-ma", "xem-truoc-ban"]) {
    if (!(await next(page).isEnabled())) break;
    await next(page).click();
    await shot(page, `nhap-tep-${step}-${width}`);
  }
  // gon.xlsx to Xong: the preview with its four counts, then what was added and learned, with Hoàn tác.
  await page.goto("/nhap-tep");
  await waitReady(page);
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  await shot(page, `nhap-tep-xem-truoc-${width}`);
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp/ }).click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible();
  await shot(page, `nhap-tep-xong-${width}`);
  await emptyInventory();
});

test("chup dau chu: a team lead's preview with the list agent picker, closed and open, for the grader", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(!SHOTS || !["1440", "1024"].includes(width), "pictures for a grading round only");
  await makeWorld();
  await emptyInventory();
  await page.context().clearCookies();
  await openScreen(page, "TeamLead");
  await choose(page, "gon.xlsx");
  await fileRead(page);
  await toPreview(page);
  await shot(page, `nhap-tep-dau-chu-${width}`);
  await page.getByRole("combobox", { name: C.pickAgent }).click();
  await expect(page.getByRole("option").first()).toBeVisible();
  await shot(page, `nhap-tep-dau-chu-mo-${width}`);
});

test("chup bang hang: the empty inventory, then the E15 file on it, for the grader", async ({
  page,
}) => {
  test.skip(!SHOTS || test.info().project.name !== "1440", "pictures for a grading round only");
  await makeWorld();
  await emptyInventory();
  await openInventoryAs(page, "ListAgent");
  await shot(page, "inventory-trong-1440");
  await page.goto("/nhap-tep");
  await waitReady(page);
  await choose(page, "bang-hang.csv", E15_FILE);
  await fileRead(page);
  await toPreview(page);
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await page.getByRole("button", { name: /^Áp 3 dòng/ }).click();
  await expect(page.locator('[data-state="xong"]')).toContainText(C.done(3));
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  await shot(page, "inventory-sau-nhap-1440");
  await openInventoryAs(page, "BuyerAgent");
  await shot(page, "inventory-dau-khach-1440");
  await emptyInventory();
});

// ---- Row NT-A (nap-tep-doc-dung-hinh-dang), E5 and the pictures E6 reads -----------------------------------------

/** How far the last step's button ends from the row's right edge, and how much the four connectors differ, in px. */
async function stepBar(page: Page) {
  return page.evaluate(() => {
    const nav = document.querySelector('[data-slot="stepper-nav"]')!;
    const items = [...nav.querySelectorAll('[data-slot="stepper-item"]')];
    const lastButton = items.at(-1)!.querySelector("button")!.getBoundingClientRect();
    const seps = [...nav.querySelectorAll('[data-slot="stepper-separator"]')].map(
      (s) => s.getBoundingClientRect().width,
    );
    return {
      gap: Math.abs(nav.getBoundingClientRect().right - lastButton.right),
      spread: Math.max(...seps) - Math.min(...seps),
      connectors: seps.length,
    };
  });
}

const readBlock = (page: Page) => page.locator('[data-slot="doc-tu-tep"]');
// Row NT-P (AC-4): the quick preview is a table; a row's marks ride on its sheet-row number, its button on its own row.
const previewMark = (page: Page, sheetRow: number) =>
  readBlock(page).locator(`[data-dong="${sheetRow}"]`);
const previewRow = (page: Page, sheetRow: number) =>
  readBlock(page)
    .locator("tbody tr")
    .filter({ has: page.locator(`[data-dong="${sheetRow}"]`) });

test("hinh dang: nhieu-trang.xlsx reads its units sheet and header row, the header changes by keyboard, the step bar ends at the row's edge", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is for a computer (below 768 it says so); the step bar is measured at the two desktop widths",
  );
  test.setTimeout(180_000);
  await openScreen(page);
  // Its own company layer: no template or label an earlier test left decides where a column lands (S4 re-pin, 12/12).
  await retireLabels(true);
  const bar = await stepBar(page);
  expect(bar.connectors).toBe(4);
  expect(bar.gap, "last step stretches").toBeLessThanOrEqual(1);
  expect(bar.spread, "connectors differ").toBeLessThanOrEqual(1);
  // Control on the same page: the last step stretched again, as before this row, is caught by the same measure. At
  // 1024 the five labels already fill the row, so a stretched last step leaves no gap there: the control runs at 1440.
  if (width === "1440") {
    await suaTrang(page, () =>
      [...document.querySelectorAll('[data-slot="stepper-item"]')].at(-1)!.classList.add("flex-1"),
    );
    expect((await stepBar(page)).gap, "last step stretches").toBeGreaterThan(1);
  }
  await page.reload();
  await waitReady(page);

  await choose(page, "hinh-dang/nhieu-trang.xlsx");
  const third = readBlock(page).getByRole("button", { name: C.sheetButton("Quỹ hàng", 1500) });
  await expect(third).toHaveAttribute("aria-pressed", "true", { timeout: 10_000 });
  await expect(previewMark(page, 4)).toHaveAttribute("data-tieu-de", "true");
  // Every preview row keeps one line: a long header cell is cut with «…», it does not wrap and push its row taller than
  // the others (seen at 1024 before the fix of NT-A; the table of row NT-P keeps the same promise).
  const offLine = async () =>
    page.locator('[data-slot="xem-nhanh"] tbody tr').evaluateAll((rows) => {
      const heights = rows.map((row) => row.getBoundingClientRect().height);
      const least = Math.min(...heights);
      return rows
        .filter((_, i) => heights[i]! > least + 1)
        .map((row) => row.querySelector("[data-dong]")?.getAttribute("data-dong"));
    });
  expect(await offLine(), "a preview row wraps onto a second line").toEqual([]);
  await expect(previewRow(page, 4).getByText(C.headerBadge)).toBeVisible();
  await fileRead(page);
  await lightAndDark(page, "ST-nhap-tep-da-doc", readBlock(page));

  await next(page).click();
  // Row NT-B: the column step is the table by standard field (it was one list item per column before).
  const mapping = page.locator('[data-slot="ghep-cot-chuan"]');
  await expect(mapping).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: C.back }).click();
  // Keyboard: from the row above the header, Tab passes the header row (it has no button) to the next row's button,
  // and Enter makes that row the header.
  await previewRow(page, 3).getByRole("button").focus();
  await page.keyboard.press("Tab");
  await expect(previewRow(page, 5).getByRole("button")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(previewMark(page, 5)).toHaveAttribute("data-tieu-de", "true");
  await fileRead(page);
  await next(page).click();
  // The step reads the file from row 5 now: «Q-0001» is a column's name, one the unit row can take (S4 re-pin, 12/12).
  // A name shows only in a row's picker or in the folded custom fields, never as row text, so the check opens the
  // unit row's picker; from the old header row «Q-0001» is a value and no picker offers it.
  await mapping
    .getByRole("combobox", { name: `${M.heads[1]}: ${label(TARGET_CONCEPT.unitCode)}` })
    .click();
  await expect(page.getByRole("option", { name: "Q-0001", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
});

const HINH_DANG_ANH = process.env["HINH_DANG_ANH"];
test("hinh dang anh: the pictures of the block, the merge offer and the error line, for the grader", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !HINH_DANG_ANH || !["1024", "1440"].includes(width),
    "pictures for a grading round only",
  );
  test.setTimeout(180_000);
  // The scope gate's two layouts of the sheet chooser (Hỏi-2) are drawn by one run each, «A» or «B» in HINH_DANG_LOI;
  // a grading round leaves it empty.
  const loi = process.env.HINH_DANG_LOI ? `-${process.env.HINH_DANG_LOI}` : "";
  const snap = async (name: string, scheme: "light" | "dark") => {
    if (process.env["HINH_DANG_ANH"] === undefined) return;
    const dir = join(process.cwd(), "_acceptance/nap-tep-doc-dung-hinh-dang/evidence");
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== "running"),
    );
    await chupAnh(page, { path: join(dir, `${name}.png`), fullPage: true });
    await page.emulateMedia({ colorScheme: "light" });
  };
  await emptyInventory();
  await openScreen(page);
  await choose(page, "hinh-dang/nhieu-trang.xlsx");
  await fileRead(page);
  if (width === "1440") await snap(`doc-tu-tep${loi}-1440-sang`, "light");
  else await snap(`doc-tu-tep${loi}-1024-toi`, "dark");
  if (width !== "1440" || loi === "-B") return;
  await readBlock(page)
    .getByRole("button", { name: C.sheetButton("Đã bán T11", 40) })
    .click();
  await fileRead(page);
  await snap("goi-y-gop-1440-sang", "light");
  await page.goto("/nhap-tep");
  await waitReady(page);
  // Two unit codes of the sample catalog, so the preview asks nothing and only the errors stand out.
  const db = new pg.Client({ connectionString: ownerUrl() });
  await db.connect();
  const codes = (
    await db
      .query<{ value: string }>(
        "select value from catalog_aliases where kind = 'ma_goc' and left(object_key, 4) = 'unt_' order by value limit 2",
      )
      .finally(() => db.end())
  ).rows.map((r) => r.value);
  await choose(
    page,
    "o-loi.csv",
    `Mã căn,Giá,DT\n${codes[0]},#REF!,70\n${codes[1]},4650000000,#N/A\n`,
  );
  await fileRead(page);
  await toPreview(page);
  await expect(page.locator('[data-state="o-loi"]')).toHaveText(C.formulaErrors(2));
  await snap("o-loi-1440-sang", "light");
});

// Row NT-B, E7: the column step by standard field on dang-that.xlsx, at the two desktop widths — four heads within 10
// seconds, the yellow rows within the answer key's count, «Đúng» by keyboard drops the count, the owner's folded row
// opens by keyboard, no text runs out of a cell, light and dark axe clean, then Áp and the listings on the inventory.
test("ghep cot theo chuan: dang-that.xlsx through the column step by keyboard to Áp", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !["1024", "1440"].includes(width),
    "the screen is for a computer (below 768 it says so)",
  );
  test.setTimeout(300_000);
  const key = (
    JSON.parse(readFileSync(join(FIX, "ghep-cot", "dap-an.json"), "utf8")) as Record<
      string,
      { yellowRows?: number }
    >
  )["dang-that.xlsx"]!;
  await emptyInventory();
  await firstImport();
  await openScreen(page);
  await choose(page, "ghep-cot/dang-that.xlsx");
  await fileRead(page);
  await next(page).click();
  const step = page.locator('[data-slot="ghep-cot-chuan"]');
  await expect(step).toBeVisible({ timeout: 10_000 });
  await expect(step.getByRole("columnheader")).toHaveText([...M.heads]);
  // The questions of the table; the columns that wait for «Giữ» have a block of their own under it.
  const yellow = step.locator('[data-state="can-nguoi"]:not([data-slot="cot-chua-vao"] *)');
  expect(await yellow.count()).toBeLessThanOrEqual(key.yellowRows!);
  const asks = async () =>
    Number(/\d+/.exec((await step.locator('[data-slot="con-cau"]').textContent()) ?? "")?.[0] ?? 0);
  const before = await asks();
  // No text runs out of a cell of the four-column table.
  const over = await step
    .locator('[role="cell"]')
    .evaluateAll((cells) =>
      cells.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.textContent),
    );
  expect(over, "text runs out of its cell").toEqual([]);
  await lightAndDark(page, "ghep-cot-chuan", step);
  if (before > 0) {
    // Keyboard: Tab from the step's first control to the first yellow row's «Đúng», then Enter.
    const yes = yellow.first().getByRole("button", { name: M.yes });
    await step.getByRole("combobox").first().focus();
    for (let i = 0; i < 60 && !(await yes.evaluate((b) => b === document.activeElement)); i += 1)
      await page.keyboard.press("Tab");
    await expect(yes).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(asks).toBe(before - 1);
  }
  const owner = step.locator('[data-slot="goi-cot"]').last();
  await owner.focus();
  await page.keyboard.press("Enter");
  await expect(owner).toHaveAttribute("aria-expanded", "true");
  await keepWaiting(page);
  await next(page).click();
  await next(page).click();
  await expect(page.locator('[data-state="dem-dau"]')).toBeVisible({ timeout: 60_000 });
  const apply = page.getByRole("button", { name: new RegExp(`^Áp `) });
  await expect(apply).toBeEnabled();
  await page.waitForTimeout(700); // longer than OWN_PRESS_MS: a press on a button that came up just now is dropped
  await apply.click();
  await expect(page.locator('[data-state="xong"]')).toBeVisible({ timeout: 180_000 });
  await page.goto("/inventory");
  await waitReady(page);
  await regionReady(page);
  await expect(
    page.locator('[data-slot="data-region-body"] tbody tr[data-row-id]').first(),
  ).toBeVisible();
});

// Row NT-B: the column step by what the product needs to know, on a file of the real file's shape. GHEP_COT_ANH takes
// the pictures of the scope gate and of the grader; a grading run of E7 takes none.
const GHEP_COT_ANH = process.env["GHEP_COT_ANH"];
test("ghep cot theo chuan anh: the column step of a real-shaped file, for the gate and the grader", async ({
  page,
}) => {
  const width = test.info().project.name;
  test.skip(
    !GHEP_COT_ANH || !["1024", "1440"].includes(width),
    "pictures for a gate or grading round only",
  );
  test.setTimeout(180_000);
  if (process.env["GHEP_COT_ANH"] === undefined) return;
  const dir = join(process.cwd(), "_acceptance/nap-tep-ghep-cot-theo-chuan/evidence");
  mkdirSync(dir, { recursive: true });
  const snap = async (name: string, scheme: "light" | "dark") => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== "running"),
    );
    // Same width, a window tall enough for the whole step: a full-page picture of a long page puts the frame's
    // sticky bar in the middle of it.
    await page.setViewportSize({ width: Number(width), height: 2200 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const bottom = await page
      .getByRole("button", { name: new RegExp(`^${C.next}`) })
      .evaluate((b) => b.getBoundingClientRect().bottom);
    await chupAnh(page, {
      path: join(dir, `${name}.png`),
      clip: { x: 0, y: 0, width: Number(width), height: Math.ceil(bottom) + 24 },
    });
    await page.emulateMedia({ colorScheme: "light" });
  };
  await emptyInventory();
  await firstImport();
  await openScreen(page);
  await choose(page, "ghep-cot/dang-that.xlsx");
  await fileRead(page);
  await next(page).click();
  const step = page.locator('[data-slot="ghep-cot-chuan"]');
  await expect(step).toBeVisible({ timeout: 10_000 });
  if (width === "1440") await snap("ghep-cot-1440-sang", "light");
  else await snap("ghep-cot-1024-toi", "dark");
  if (width !== "1440") return;
  // Open every folded row; each click re-renders the list, so take the first closed one each time.
  const closed = step.locator('[data-slot="goi-cot"][aria-expanded="false"]');
  while ((await closed.count()) > 0) await closed.first().click();
  await snap("ghep-cot-mo-goi-1440-sang", "light");
});
