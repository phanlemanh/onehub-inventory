// VP10-4 khuon-tao-moi-va-luat-truong (_acceptance/khuon-tao-moi-va-luat-truong, evals.yaml): one «Sửa» for the whole
// unit record (E5), one «Lưu» (E6), leaving the edit state (E7) and the field rules T1–T4, T6–T10 on the edit state
// (E8), on the sample company of /inventory (no database: the sample save door in memory, which counts every request it
// gets in window.__sampleSaves outside production). What needs a server — the PATCH itself, a reload that reads the
// database, a part the server refuses — is measured on Postgres in tests/e2e-db/khuon-tao-moi.spec.ts («một Lưu»).
// Every check is a verdict on what the page measured; its break case runs the verdict on a broken copy and pins the
// message.
//   KHUON_ANH=1 also writes the after pictures sau/ho-so-sua-* at the four widths, light and dark (-toi).
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { label } from "../../src/modules/company-config";
import {
  boxOf,
  copyOf,
  footLineProblems,
  leaveProblems,
  measureFrame,
  measureRead,
  oneRequestProblems,
  partsOf,
  t1,
  t10,
  t2,
  t3,
  t4,
  t6,
  t7,
  t8,
  t9,
  type Frame,
  type ReadRows,
} from "./khuon-do";
import { isPhone, regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const PHONE = new Set(["360", "414"]);
/** Sample listings (src/modules/listings/sample.ts): open and newest of unit 1101; sold (0606); incomplete (1202). */
const OPEN = "4d415500-0001-4000-8000-000000000002";
const SOLD = "4d415500-0001-4000-8000-000000000009";
const INCOMPLETE = "4d415500-0001-4000-8000-000000000003";
const EDIT = label("Edit");
const READ_ONLY = [label("Building"), label("Subdivision"), label("UnitKind")];

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');
const foot = (page: Page) => page.locator('[data-slot="record-edit-foot"]');
const leave = (page: Page) => page.locator('[data-slot="record-leave"]');
const input = (page: Page, key: string) => page.locator(`#record-edit-${key}`);
const readValue = (page: Page, field: string) =>
  panel(page).locator(`[data-field="${field}"] dd`).first();

async function openRecord(page: Page, id = OPEN, role: Role = "ListAgent"): Promise<void> {
  await page.goto(`/inventory?role=${role}&record=${id}`);
  await regionReady(page);
  await pageReady(page);
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
  // The dev server's own indicator sits at the bottom right, over «Lưu»; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

/** The after picture of the edit state (KHUON_ANH=1), light then dark. */
async function proof(page: Page, file: string): Promise<void> {
  if (process.env["KHUON_ANH"] !== "1") return;
  const dir = join(ROOT, "_acceptance/khuon-tao-moi-va-luat-truong/evidence/sau");
  mkdirSync(dir, { recursive: true });
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForTimeout(300);
  await chupAnh(page, { path: join(dir, file) });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForTimeout(300);
  await chupAnh(page, { path: join(dir, file.replace(/\.png$/, "-toi.png")) });
  await page.emulateMedia({ colorScheme: "light" });
}

async function startEdit(page: Page): Promise<void> {
  await panel(page).locator('[data-slot="record-edit"]').click();
  await expect(foot(page)).toBeVisible();
  await expect(panel(page).locator('[data-slot="listing-record"]')).toHaveAttribute(
    "data-record-mode",
    "edit",
  );
}

/** The requests the sample save door got (use-listing-cell-edit.tsx, outside production). */
const saves = (page: Page) =>
  page.evaluate(() => {
    const log = (window as unknown as { __sampleSaves?: { change: Record<string, unknown> }[] })
      .__sampleSaves;
    return (log ?? []).map((r) => r.change);
  });
const clearSaves = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { __sampleSaves?: unknown[] }).__sampleSaves = [];
  });

// ---- E5 · one «Sửa» ---------------------------------------------------------------------------------------------------

interface EditShape {
  /** Buttons named «Sửa» in the record. */
  sua: number;
  /** Of them, in the head of the unit part or the open listing part. */
  inSections: number;
  outline: boolean;
  atBodyHead: boolean;
}

const readEditButtons = (page: Page): Promise<EditShape> =>
  panel(page).evaluate((p, word) => {
    const named = [...p.querySelectorAll("button")].filter(
      (b) => b.getClientRects().length > 0 && (b.textContent ?? "").trim() === word,
    );
    const one = p.querySelector('[data-slot="record-edit"]');
    const summary = p.querySelector('[data-slot="record-summary"]');
    return {
      sua: named.length,
      inSections: named.filter((b) =>
        b.closest('[data-slot="listing-unit"], [data-slot="listing-offer"]'),
      ).length,
      outline:
        one !== null &&
        !/(^|\s)bg-primary(\s|$)/.test(one.className) &&
        parseFloat(getComputedStyle(one).borderTopWidth) >= 1,
      atBodyHead:
        one !== null &&
        summary !== null &&
        one.getBoundingClientRect().y <= summary.getBoundingClientRect().y,
    };
  }, EDIT);

function editButtonProblems(e: EditShape): string[] {
  if (e.sua !== 1) return [`record holds ${e.sua} «${EDIT}» buttons, wants 1`];
  const out: string[] = [];
  if (e.inSections > 0) out.push(`«${EDIT}» at a section head`);
  if (!e.outline) out.push(`«${EDIT}» is not the outline button`);
  if (!e.atBodyHead) out.push(`«${EDIT}» is not at the head of the body`);
  return out;
}

interface EditState {
  inputs: { key: string; x: number }[];
  frame: Frame;
  cancel: string;
  save: string;
  /** Dialogs open besides the record panel itself (a phone draws the panel as a dialog). */
  dialogs: number;
}

const readEditState = async (page: Page): Promise<EditState> => ({
  inputs: await panel(page)
    .locator("[data-edit-field]")
    .evaluateAll((els) =>
      els
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => ({
          key: e.getAttribute("data-edit-field") ?? "",
          x: e.getBoundingClientRect().x,
        })),
    ),
  frame: await measureFrame(page),
  cancel: ((await page.locator('[data-slot="record-edit-cancel"]').textContent()) ?? "").trim(),
  save: ((await page.locator('[data-slot="record-edit-save"]').textContent()) ?? "").trim(),
  dialogs: await page.locator('[role="dialog"], [role="alertdialog"]').evaluateAll(
    (els) =>
      // The record panel itself is a dialog: a screen on a phone, a non-modal aside from 768 px.
      els.filter(
        (e) =>
          e.checkVisibility() &&
          e.getAttribute("data-slot") !== "record-panel" &&
          e.querySelector('[data-slot="record-panel"]') === null,
      ).length,
  ),
});

function editStateProblems(s: EditState, read: ReadRows): string[] {
  const out: string[] = [];
  if (s.inputs.length !== 10) out.push(`edit state has ${s.inputs.length} inputs, wants 10`);
  for (const i of s.inputs)
    if (Math.abs(i.x - read.valueX) > 1) out.push(`${i.key} off the read record's value column`);
  for (const l of s.frame.lines)
    if (READ_ONLY.includes(l.label) && l.inputs.length > 0) out.push(`${l.label} is an input`);
  for (const name of READ_ONLY)
    if (!s.frame.lines.some((l) => l.label === name && l.readOnly && l.text !== ""))
      out.push(`${name} does not read as text`);
  if (s.cancel !== "Thôi") out.push(`foot reads «${s.cancel}», wants «Thôi»`);
  if (s.save !== "Lưu") out.push(`foot reads «${s.save}», wants «Lưu»`);
  if (s.dialogs > 0) out.push(`${s.dialogs} dialogs open in the edit state`);
  return out;
}

test.describe("một Sửa", () => {
  test("one outline «Sửa» at the head of the body; ten inputs in place, on the read record's value column", async ({
    page,
  }, info) => {
    await openRecord(page);
    expect(editButtonProblems(await readEditButtons(page))).toEqual([]);
    const read = await measureRead(page);
    await startEdit(page);
    expect(editStateProblems(await readEditState(page), read)).toEqual([]);
    await proof(page, `ho-so-sua-${info.project.name}.png`);
  });

  test("a sold unit: no «Sửa», one reason line", async ({ page }) => {
    await openRecord(page, SOLD);
    expect((await readEditButtons(page)).sua).toBe(0);
    const why = panel(page).locator('[data-slot="record-edit-locked"]');
    await expect(why).toBeVisible();
    expect(((await why.textContent()) ?? "").trim()).not.toBe("");
  });

  test("the company admin: no «Sửa»", async ({ page }) => {
    await openRecord(page, OPEN, "CompanyAdmin");
    expect((await readEditButtons(page)).sua).toBe(0);
    await expect(panel(page).locator('[data-slot="record-edit-locked"]')).toHaveCount(0);
  });

  test("«Còn thiếu: <dòng>» enters the edit state with the focus on that line's input", async ({
    page,
  }) => {
    await openRecord(page, INCOMPLETE);
    const missing = panel(page).locator('[data-slot="missing-part"]').first();
    const part = (await missing.getAttribute("data-part")) ?? "";
    await missing.click();
    await expect(foot(page)).toBeVisible();
    await expect(input(page, part)).toBeFocused();
  });

  test("chiều đỏ: the unit part keeps its own «Sửa»", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openRecord(page);
    await suaTrang(
      panel(page).locator('[data-slot="listing-unit"] [data-slot="record-section-header"]').first(),
      (el: Element) => {
        const one = document.querySelector('[data-slot="record-edit"]')!;
        el.append(one.cloneNode(true));
      },
    );
    expect(editButtonProblems(await readEditButtons(page))).toEqual([
      "record holds 2 «Sửa» buttons, wants 1",
    ]);
  });

  test("chiều đỏ: Toà drawn as an input", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openRecord(page);
    const read = await measureRead(page);
    await startEdit(page);
    await suaTrang(
      panel(page).locator(
        '[data-slot="record-field"][data-field="Listing.buildingName"] [data-slot="record-field-text"]',
      ),
      (el: Element) => {
        const box = document.createElement("input");
        box.value = el.textContent ?? "";
        el.replaceChildren(box);
      },
    );
    const state = await readEditState(page);
    // The broken line has no text left beside its input: only the input is what this break names.
    state.frame.lines = state.frame.lines.map((l) =>
      l.label === label("Building") ? { ...l, text: "S1.01" } : l,
    );
    expect(editStateProblems(state, read)).toEqual([`${label("Building")} is an input`]);
  });
});

// ---- E6 · one «Lưu» on the sample door ---------------------------------------------------------------------------

/** The price, one attribute and one detail changed; «Lưu». */
async function changeThree(page: Page): Promise<void> {
  await input(page, "listPrice").fill("3,15 tỷ");
  await input(page, "bedroomsTotal").fill("3");
  await input(page, "financing").fill("Vay 70% [MAU]");
}

test.describe("một Lưu", () => {
  test.beforeEach(({ browserName }, info) => {
    void browserName;
    test.skip(!["360", "1440"].includes(info.project.name), "1440 and 360");
  });

  test("one «Lưu» is one request with the three parts; record and row show them; «Hoàn tác» is one request back", async ({
    page,
  }) => {
    await openRecord(page);
    const price = panel(page).locator('[data-slot="record-price"]');
    const before = {
      price: ((await price.textContent()) ?? "").trim(),
      bedrooms: ((await readValue(page, "Unit.bedroomsTotal").textContent()) ?? "").trim(),
      financing: ((await readValue(page, "Listing.financing").textContent()) ?? "").trim(),
    };
    await startEdit(page);
    await changeThree(page);
    await clearSaves(page);
    await page.locator('[data-slot="record-edit-save"]').click();
    await expect(foot(page)).toBeHidden();
    const sent = await saves(page);
    expect(oneRequestProblems(sent)).toEqual([]);
    expect(Object.keys(sent[0]!).sort()).toEqual([
      "details",
      "field",
      "listPrice",
      "unitAttributes",
    ]);
    await expect(price).toHaveText("3,15 tỷ");
    // A value the company typed carries its mark («Sàn gõ», row 3h) after the number.
    await expect(readValue(page, "Unit.bedroomsTotal")).toHaveText(/^3(\D|$)/);
    await expect(readValue(page, "Listing.financing")).toHaveText("Vay 70% [MAU]");
    const row = isPhone(page)
      ? page.locator(`[data-slot="phone-card"][data-row-id="${OPEN}"]`)
      : page.locator(`[id$="${OPEN}-Listing_listPrice"]`).first();
    await expect(row, "grid row").toContainText("3,15 tỷ");
    await clearSaves(page);
    await page.locator("[data-sonner-toast]").getByRole("button", { name: "Hoàn tác" }).click();
    await expect(price).toHaveText(before.price);
    expect(oneRequestProblems(await saves(page), "undo")).toEqual([]);
    await expect(readValue(page, "Unit.bedroomsTotal")).toHaveText(before.bedrooms);
    await expect(readValue(page, "Listing.financing")).toHaveText(before.financing);
    await expect(row, "grid row after undo").toContainText(before.price);
  });

  test("no network: one line right above the foot's buttons, every input keeps its text, still editing", async ({
    page,
    context,
  }) => {
    await openRecord(page);
    await startEdit(page);
    await changeThree(page);
    await context.setOffline(true);
    await page.locator('[data-slot="record-edit-save"]').click();
    const line = page.locator('[data-slot="record-edit-error"]');
    await expect(line).toBeVisible();
    await expect(line).toHaveAttribute("role", "alert");
    expect(
      footLineProblems(
        boxOf(await line.boundingBox()),
        boxOf(await page.locator('[data-slot="record-edit-cancel"]').boundingBox())!,
      ),
    ).toEqual([]);
    await expect(foot(page)).toBeVisible();
    await expect(input(page, "listPrice")).toHaveValue("3,15 tỷ");
    await expect(input(page, "bedroomsTotal")).toHaveValue("3");
    await expect(input(page, "financing")).toHaveValue("Vay 70% [MAU]");
    await context.setOffline(false);
  });

  test("chiều đỏ: a save split in three requests", ({ browserName }) => {
    void browserName;
    expect(
      oneRequestProblems([
        { field: "listPrice" },
        { field: "unitAttributes" },
        { field: "details" },
      ]),
    ).toEqual(["save sent 3 requests, wants 1"]);
  });

  test("chiều đỏ: the save failure drawn under the foot's buttons", ({ browserName }) => {
    void browserName;
    expect(
      footLineProblems({ x: 0, y: 760, w: 300, h: 20 }, { x: 0, y: 700, w: 80, h: 36 }),
    ).toEqual(["save failure not right above the foot's buttons"]);
  });
});

// ---- E7 · leaving the edit state --------------------------------------------------------------------------------

/** A listing in the middle of the sample, so «Trước» and «Sau» both lead somewhere; and another one to open. */
const MIDDLE = INCOMPLETE;
const OTHER = "4d415500-0001-4000-8000-000000000004";
type Exit = "Đóng" | "Esc" | "Trước" | "Sau" | "mã căn" | "Thôi";

async function exitBy(page: Page, by: Exit): Promise<void> {
  const head = panel(page).locator('[data-slot="record-panel-header"]');
  if (by === "Đóng") await page.locator('[data-slot="record-panel-close"]').click();
  else if (by === "Esc") await page.keyboard.press("Escape");
  else if (by === "Trước" || by === "Sau")
    await head.getByRole("button", { name: by, exact: true }).click();
  else if (by === "mã căn")
    await page.locator(`tbody tr[data-row-id="${OTHER}"] [data-record-open]`).first().click();
  else await page.locator('[data-slot="record-edit-cancel"]').click();
}

/**
 * Whether the person left the edit state of MIDDLE: the panel closed, another record opened, or the record reads. Read in
 * one go: the panel closes by itself between two reads, and an attribute asked of a panel that is gone waits for one.
 */
const leftEdit = (page: Page): Promise<boolean> =>
  page.evaluate((middle) => {
    /** The one element of a slot, if it shows; two of them are an error, as they are to a locator. */
    const slotInView = (slot: string) => {
      const [first, ...more] = document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`);
      if (more.length > 0) throw new Error(`leftEdit: ${more.length + 1} ${slot} on the page`);
      const box = first?.getBoundingClientRect();
      return first &&
        box!.width > 0 &&
        box!.height > 0 &&
        getComputedStyle(first).visibility === "visible"
        ? first
        : null;
    };
    if (slotInView("record-leave")) return false;
    return (
      slotInView("record-panel")?.dataset["recordId"] !== middle || !slotInView("record-edit-foot")
    );
  }, MIDDLE);

test.describe("rời khi đang sửa", () => {
  for (const by of ["Đóng", "Esc", "Trước", "Sau", "mã căn", "Thôi"] as const) {
    test(`${by}: with a change asks «Bỏ thay đổi?»; «Ở lại» keeps the text; without a change leaves at once`, async ({
      page,
    }, info) => {
      const phone = PHONE.has(info.project.name);
      test.skip(
        !["360", "1440"].includes(info.project.name) || (phone && by !== "Đóng" && by !== "Thôi"),
        "six ways at 1440; Đóng and «Thôi» at 360",
      );
      await openRecord(page, MIDDLE);
      await startEdit(page);
      await input(page, "listPrice").fill("9,99 tỷ");
      if (by === "Esc") await input(page, "listPrice").focus();
      await exitBy(page, by);
      await expect(leave(page)).toBeVisible();
      expect(
        leaveProblems({
          by,
          changed: true,
          asked: await leave(page).isVisible(),
          left: await leftEdit(page),
        }),
      ).toEqual([]);
      await expect(leave(page)).toContainText("Bỏ thay đổi?");
      await expect(page.locator('[data-slot="record-leave-drop"]')).toHaveText("Bỏ thay đổi");
      await expect(page.locator('[data-slot="record-leave-stay"]')).toHaveText("Ở lại");
      await page.locator('[data-slot="record-leave-stay"]').click();
      await expect(leave(page)).toBeHidden();
      await expect(input(page, "listPrice")).toHaveValue("9,99 tỷ");
      await expect(panel(page)).toHaveAttribute("data-record-id", MIDDLE);

      await openRecord(page, MIDDLE);
      await startEdit(page);
      if (by === "Esc") await input(page, "listPrice").focus();
      await exitBy(page, by);
      await expect.poll(() => leftEdit(page), { message: `left after ${by}` }).toBe(true);
      expect(
        leaveProblems({ by, changed: false, asked: await leave(page).isVisible(), left: true }),
      ).toEqual([]);
    });
  }

  test("chiều đỏ: «Sau» that leaves a change without asking", ({ browserName }) => {
    void browserName;
    expect(leaveProblems({ by: "Sau", changed: true, asked: false, left: true })).toEqual([
      "left with changes by «Sau» without asking",
    ]);
  });
});

// ---- E8 · the field rules on the edit state ------------------------------------------------------------------------

async function readThenEdit(page: Page): Promise<{ read: ReadRows; edit: Frame }> {
  await openRecord(page);
  const read = await measureRead(page);
  await startEdit(page);
  return { read, edit: await measureFrame(page) };
}

/** The first line with an input, in a copy of the frame. */
const firstInput = (f: Frame) => f.lines.find((l) => l.inputs.length > 0)!;

test.describe("field rules on the edit state", () => {
  test("T1 · nhãn trái thẳng cột", async ({ page }) => {
    const { read, edit } = await readThenEdit(page);
    expect(t1(edit, read)).toEqual([]);
  });

  test("T1 · nhãn trái thẳng cột · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "the message names 1440");
    const { read, edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    const line = firstInput(broken);
    line.labelBox.y = line.inputs[0]!.y - line.labelBox.h - 4;
    expect(t1(broken, read)).toEqual(["T1: label above the input at 1440"]);
  });

  test("T2 · ô rộng bằng cột giá trị", async ({ page }) => {
    const { read, edit } = await readThenEdit(page);
    expect(t2(edit, read)).toEqual([]);
  });

  test("T2 · ô rộng bằng cột giá trị · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const { read, edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    firstInput(broken).inputs[0]!.w -= 40;
    expect(t2(broken, read)).toEqual(["T2: input narrower than the value column"]);
  });

  test("T2 · ô rộng bằng cột giá trị · chiều đỏ: an input past the column's right edge", async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "360",
      "once, where a choice trigger grew with its longest item",
    );
    const { read, edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    const line = firstInput(broken);
    line.inputs[0]!.w += 12;
    line.content.w += 12;
    expect(t2(broken, read)).toEqual(["T2: input wider than the value column"]);
  });

  test("T3 · ô cao bằng nhau", async ({ page }) => {
    const { edit } = await readThenEdit(page);
    expect(t3(edit)).toEqual([]);
  });

  test("T3 · ô cao bằng nhau · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const { edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    firstInput(broken).inputs[0]!.h += 8;
    expect(t3(broken)).toEqual(["T3: inputs of unequal height"]);
  });

  test("T4 · trường chỉ đọc là chữ", async ({ page }) => {
    const { edit } = await readThenEdit(page);
    expect(t4(edit, label("Building"))).toEqual([]);
    // Positive control: the Toà line reads a value, with no input.
    const building = edit.lines.find((l) => l.label === label("Building"))!;
    expect(building.text).not.toBe("");
    expect(building.inputs).toEqual([]);
  });

  test("T4 · trường chỉ đọc là chữ · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const { edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    const building = broken.lines.find((l) => l.label === label("Building"))!;
    building.inputs.push({ ...building.content });
    expect(t4(broken, label("Building"))).toEqual(["T4: Toà is an input"]);
  });

  test("T6 · thứ tự như hồ sơ đọc", async ({ page }) => {
    const { read, edit } = await readThenEdit(page);
    expect(
      t6({ parts: await partsOf(page), fields: edit.lines.map((l) => l.field) }, read),
    ).toEqual([]);
  });

  test("T6 · thứ tự như hồ sơ đọc · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const { read, edit } = await readThenEdit(page);
    const fields = edit.lines.map((l) => l.field);
    const a = fields.indexOf("Unit.bedroomsTotal");
    const b = fields.indexOf("Unit.floor");
    [fields[a], fields[b]] = [fields[b]!, fields[a]!];
    expect(t6({ parts: await partsOf(page), fields }, read)).toEqual([
      "T6: row order differs from the read record",
    ]);
  });

  test("T7 · không bắt buộc không sao", async ({ page }) => {
    const { edit } = await readThenEdit(page);
    expect(t7(edit)).toEqual([]);
  });

  test("T7 · không bắt buộc không sao · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const { edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    firstInput(broken).label += " *";
    expect(t7(broken)).toEqual(["T7: required star shown"]);
  });

  /** The price typed as words the price reader does not take, then «Lưu»: the error under the price's input. */
  async function priceError(page: Page): Promise<Frame> {
    await readThenEdit(page);
    await input(page, "listPrice").fill("ba tỷ hơn");
    await page.locator('[data-slot="record-edit-save"]').click();
    await expect(panel(page).locator('[data-slot="record-field-error"]').first()).toBeVisible();
    await expect(input(page, "listPrice")).toHaveValue("ba tỷ hơn");
    return measureFrame(page);
  }

  test("T8 · lỗi ngay dưới ô", async ({ page }) => {
    expect(t8(await priceError(page))).toEqual([]);
  });

  test("T8 · lỗi ngay dưới ô · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const broken = copyOf(await priceError(page));
    const line = broken.lines.find((l) => l.error)!;
    line.error!.y += 300;
    expect(t8(broken)).toEqual(["T8: error not under its input"]);
  });

  test("T9 · 360 giữ nhãn trái", async ({ page }, info) => {
    test.skip(!PHONE.has(info.project.name), "the phone rule; T1 measures from 768 px");
    const { edit } = await readThenEdit(page);
    expect(t9(edit)).toEqual([]);
  });

  test("T9 · 360 giữ nhãn trái · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "360", "the message names 360");
    const { edit } = await readThenEdit(page);
    const broken = copyOf(edit);
    const line = firstInput(broken);
    line.labelBox.y = line.inputs[0]!.y - line.labelBox.h - 4;
    expect(t9(broken)).toEqual(["T9: label above the input at 360"]);
  });

  /** 110,4 typed as the living area and saved: what the record reads, and what the input holds again. */
  async function area(page: Page): Promise<string[]> {
    await readThenEdit(page);
    await input(page, "livingArea").fill("110,4");
    await page.locator('[data-slot="record-edit-save"]').click();
    await expect(foot(page)).toBeHidden();
    const readText = ((await readValue(page, "Unit.livingArea").textContent()) ?? "").trim();
    await startEdit(page);
    return [readText, await input(page, "livingArea").inputValue()];
  }

  test("T10 · số theo vi-VN", async ({ page }) => {
    const texts = await area(page);
    expect(t10(texts, "110,4 m²")).toEqual([]);
    expect(texts[1]).toBe("110,4");
  });

  test("T10 · số theo vi-VN · chiều đỏ", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    const broken = (await area(page)).map((t) => t.replace(",", "."));
    expect(t10(broken, "110,4 m²")).toEqual(["T10: 110.4 is not vi-VN"]);
  });
});
