// VP11-2 chuan-hoa-he-design-2 on this lane's Postgres: the company layer edits its text cells in place (AC-8, E10)
// and the pencil's hint shows there (AC-10, E13, company layer side).
//   DB_LANE=vp112 DB_PORT=5591 npx playwright test -c playwright.db.config.ts tests/e2e-db/chuan-hoa-tuy-chinh.spec.ts
// One company (chuan-hoa-san.ts), signed in as the company admin, or as the buyer's agent who may read the layer but
// not edit it. Each case reads the values it starts from in the database, so each also stands alone when run with -g.
// Each verdict runs on what the page did (green) and on what the broken rule would have done (red, pinned message).
import { expect, test, type Browser, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import {
  layerPartHref,
  PROBLEM_COPY,
  type ShownPart,
} from "../../src/modules/company-config/ui/copy";
import type { Role } from "../../src/generated/ontology";

import { checkHint, EDIT_HINT, hintOf } from "../e2e/support/goi-y-but-chi";
import {
  CHUAN_HOA_COMPANY,
  chuanHoaState,
  keepChuanHoaSessions,
  LAYER_SEED,
  makeChuanHoaCompany,
  owner,
} from "./chuan-hoa-san";

const BODY = '[data-slot="data-region-body"]';
const editor = (page: Page) => page.locator('[data-slot="cell-editor"]');
const refusalLine = (page: Page) => page.locator('[data-slot="cell-edit-line"][role="alert"]');
const toast = (page: Page) => page.locator("[data-sonner-toast]");

/** The cell of one row (by its id) and one column (by its field). */
const cellOf = (page: Page, rowId: string, field: string) =>
  page.locator(`${BODY} tbody tr[data-row-id="${rowId}"] td[data-col-id="${field}"]`).first();

async function as(browser: Browser, role: Role): Promise<Page> {
  const context = await browser.newContext({
    storageState: chuanHoaState(role),
    viewport: { width: 1440, height: 900 },
  });
  return context.newPage();
}

/** Opens one part of the company layer and waits for its rows. */
async function openPart(page: Page, part: ShownPart): Promise<void> {
  await page.goto(layerPartHref(part));
  await expect(page.locator(`[data-part="${part}"][data-state="ready"]`)).toBeVisible();
}

/** Selects a cell by its edge, as a person does, and presses Enter. */
async function enterOn(page: Page, rowId: string, field: string): Promise<void> {
  const cell = cellOf(page, rowId, field);
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  await page.keyboard.press("Enter");
}

const companyId = async () =>
  (await owner<{ id: string }>("select id from companies where name = $1", [CHUAN_HOA_COMPANY]))[0]
    ?.id;

/** The layer's rows of this company, read as the database owner. */
async function seed() {
  const company = (await companyId())!;
  const one = async (sql: string) => (await owner<{ id: string; v: string }>(sql, [company]))[0]!;
  return {
    label: await one("select id, label as v from company_labels where company_id = $1"),
    field: await one(
      "select code as id, name as v from company_fields where company_id = $1 and code = 'huong_ban_cong'",
    ),
    other: await one(
      "select code as id, name as v from company_fields where company_id = $1 and code = 'loai_so'",
    ),
    alias: await one("select id, value as v from company_value_aliases where company_id = $1"),
    template: await one("select id, name as v from company_import_templates where company_id = $1"),
  };
}

/** A new value for a text cell: the old one with « mới» added, or taken off again. */
const changed = (v: string) => (v.endsWith(" mới") ? v.slice(0, -4) : `${v} mới`);

/** AC-8: after a reload the cell shows the value the server keeps. */
function checkKept(field: string, want: string, got: string): void {
  if (got.trim() !== want) throw new Error(`value gone after reload: ${field}`);
}

/** AC-8: a role that may not edit the layer sees no pencil and Enter opens no editor. */
function checkViewer(seen: { pencil: boolean; editor: boolean }): void {
  if (seen.editor) throw new Error("viewer opened an editor");
  if (seen.pencil) throw new Error("viewer sees the pencil");
}

/** AC-10 on the company layer: 2 cases. */
function checkCount(n: number): void {
  if (n !== 2) throw new Error(`measured ${n} of 2 cases`);
}

test.describe.configure({ mode: "serial" });

test.describe("chuan hoa tuy chinh", () => {
  test.skip(
    () => test.info().project.name !== "1440",
    "one width: the company layer is measured at 1440",
  );

  test.beforeAll(async ({ browser }, info) => {
    if (info.project.name !== "1440") return;
    // A worker that starts again after a failure finds the company made: it keeps it and signs in again.
    if (!(await companyId())) await makeChuanHoaCompany();
    await keepChuanHoaSessions(browser);
  });

  test.describe("AC-8 · company layer edits in the cell", () => {
    test("the four text cells save with Enter and keep their value after a reload", async ({
      browser,
    }) => {
      const page = await as(browser, "CompanyAdmin");
      const s = await seed();
      const statusText = (v: string) => label(`Status${v}` as Parameters<typeof label>[0]);
      const aliasTo = s.alias.v === "Hold" ? "Active" : "Hold";
      const cases: {
        part: ShownPart;
        rowId: string;
        field: string;
        to: string;
        shown: string;
        stored: () => Promise<string>;
      }[] = [
        {
          part: "labels",
          rowId: s.label.id,
          field: "CompanyLabel.label",
          to: changed(s.label.v),
          shown: changed(s.label.v),
          stored: async () => (await seed()).label.v,
        },
        {
          part: "fields",
          rowId: s.field.id,
          field: "CustomField.name",
          to: changed(s.field.v),
          shown: changed(s.field.v),
          stored: async () => (await seed()).field.v,
        },
        {
          part: "aliases",
          rowId: s.alias.id,
          field: "CompanyValueAlias.value",
          to: aliasTo,
          shown: statusText(aliasTo),
          stored: async () => (await seed()).alias.v,
        },
        {
          part: "templates",
          rowId: s.template.id,
          field: "ImportTemplate.name",
          to: changed(s.template.v),
          shown: changed(s.template.v),
          stored: async () => (await seed()).template.v,
        },
      ];
      let measured = 0;
      for (const c of cases) {
        await openPart(page, c.part);
        await enterOn(page, c.rowId, c.field);
        // The editor's control: a text box, or for a spelling the list of values (it hangs over the cell, so the
        // editor's own box may be empty).
        await expect(
          editor(page).locator('input, [role="listbox"]').first(),
          `${c.part}: Enter opened no editor`,
        ).toBeVisible();
        if (c.part === "aliases") {
          await editor(page).getByRole("option", { name: c.shown, exact: true }).click();
        } else {
          const input = editor(page).getByRole("textbox");
          await expect(input).toBeFocused();
          await input.fill(c.to);
          await page.keyboard.press("Enter");
        }
        await expect(toast(page).filter({ hasText: "Đã lưu" }).first()).toBeVisible();
        await expect(editor(page)).toHaveCount(0);
        await expect.poll(c.stored, { message: `${c.part}: nothing stored` }).toBe(c.to);
        await openPart(page, c.part);
        checkKept(c.field, c.shown, await cellOf(page, c.rowId, c.field).innerText());
        measured += 1;
      }
      expect(measured, "measured fewer than the four cells").toBe(4);
      await page.context().close();
    });

    test("Esc writes nothing; clicking away saves like Enter", async ({ browser }) => {
      const page = await as(browser, "CompanyAdmin");
      const s = await seed();
      await openPart(page, "labels");
      await enterOn(page, s.label.id, "CompanyLabel.label");
      await editor(page).getByRole("textbox").fill(changed(s.label.v));
      await page.keyboard.press("Escape");
      await expect(editor(page)).toHaveCount(0);
      await openPart(page, "labels");
      checkKept(
        "CompanyLabel.label",
        s.label.v,
        await cellOf(page, s.label.id, "CompanyLabel.label").innerText(),
      );
      expect((await seed()).label.v, "Esc wrote the value").toBe(s.label.v);

      await openPart(page, "templates");
      await enterOn(page, s.template.id, "ImportTemplate.name");
      await editor(page).getByRole("textbox").fill(changed(s.template.v));
      // Away: another cell of the grid.
      await cellOf(page, s.template.id, "custom.columns").click({ position: { x: 3, y: 3 } });
      await expect(toast(page).filter({ hasText: "Đã lưu" }).first()).toBeVisible();
      await expect.poll(async () => (await seed()).template.v).toBe(changed(s.template.v));
      await openPart(page, "templates");
      checkKept(
        "ImportTemplate.name",
        changed(s.template.v),
        await cellOf(page, s.template.id, "ImportTemplate.name").innerText(),
      );
      await page.context().close();
    });

    test("a name another field has keeps the editor with the server's sentence under the cell", async ({
      browser,
    }) => {
      const page = await as(browser, "CompanyAdmin");
      const s = await seed();
      await openPart(page, "fields");
      await enterOn(page, s.field.id, "CustomField.name");
      const input = editor(page).getByRole("textbox");
      await input.fill(s.other.v);
      await page.keyboard.press("Enter");
      await expect(refusalLine(page)).toHaveText(PROBLEM_COPY["name-taken"]!.text);
      await expect(editor(page)).toBeVisible();
      await expect(input).toHaveValue(s.other.v);
      expect((await seed()).field.v, "a refused name was stored").toBe(s.field.v);
      await page.keyboard.press("Escape");
      await expect(editor(page)).toHaveCount(0);
      await page.context().close();
    });

    test("a role that may not edit the layer sees no pencil and Enter opens nothing", async ({
      browser,
    }) => {
      const page = await as(browser, "BuyerAgent");
      const s = await seed();
      await openPart(page, "fields");
      const cell = cellOf(page, s.field.id, "CustomField.name");
      await cell.hover();
      await enterOn(page, s.field.id, "CustomField.name");
      await editor(page)
        .waitFor({ state: "visible", timeout: 1_500 })
        .catch(() => {});
      checkViewer({
        pencil: (await cell.locator('[data-slot="cell-pencil"]').count()) > 0,
        editor: await editor(page).isVisible(),
      });
      await page.context().close();
    });

    test("«…» → «Sửa» of a single choice field still opens the dialog with its choices", async ({
      browser,
    }) => {
      const page = await as(browser, "CompanyAdmin");
      await openPart(page, "fields");
      await page.locator('[data-row-actions-for="hang_can"] [data-slot="row-actions"]').click();
      await page.getByRole("menuitem", { name: label("Edit") }).click();
      const dialog = page.locator('[data-slot="field-dialog"]');
      await expect(dialog).toBeVisible();
      await expect(dialog.getByLabel(/^Lựa chọn/)).toHaveValue(LAYER_SEED.choices.join("\n"));
      await page.context().close();
    });

    test("the checks fail on a value gone after a reload and on a viewer's editor", () => {
      expect(() => checkKept("CustomField.name", "Hướng ban công mới", "Hướng ban công")).toThrow(
        "value gone after reload: CustomField.name",
      );
      expect(() => checkViewer({ pencil: false, editor: true })).toThrow("viewer opened an editor");
    });
  });

  test.describe("AC-10 · pencil hint in the company layer", () => {
    test("the admin sees the hint by the pencil; the buyer's agent sees neither", async ({
      browser,
    }) => {
      const s = await seed();
      let measured = 0;
      for (const [role, want] of [
        ["CompanyAdmin", "editable"],
        ["BuyerAgent", "no-role"],
      ] as const) {
        const page = await as(browser, role);
        await openPart(page, "fields");
        const cell = cellOf(page, s.field.id, "CustomField.name");
        checkHint(want, await hintOf(page, cell), "company layer", role);
        measured += 1;
        await page.context().close();
      }
      checkCount(measured);
    });

    test("the check fails on a hint nobody sees", () => {
      expect(() =>
        checkHint("editable", { pencil: true, tooltip: null, gap: null }, "company layer"),
      ).toThrow("no visible hint after hover (company layer)");
      expect(() =>
        checkHint("no-role", { pencil: false, tooltip: EDIT_HINT, gap: null }, "company layer"),
      ).toThrow("hint shown to a role that cannot edit");
      expect(() => checkCount(1)).toThrow("measured 1 of 2 cases");
    });
  });
});
