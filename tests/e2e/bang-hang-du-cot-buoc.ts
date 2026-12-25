// Steps the two browser specs of row 3i share. A choice cell's list hangs from an editor box of no height, so the shared
// opener (support/mo-sua-o.ts) reads it as closed; this one waits for what the editor holds, the input or the list.
import { expect, type Locator, type Page } from "@playwright/test";

import { oCua } from "./support/mo-sua-o";

/**
 * Selects the cell by its edge and presses Enter, as a person does; the open editor, or null when Enter opened none (a
 * locked cell: Enter then opens the unit's record, which is shut again).
 */
export async function openCell(page: Page, code: string, field: string): Promise<Locator | null> {
  const cell = await oCua(page, { dong: code, cot: field });
  await cell.click({ position: { x: 3, y: 3 } });
  await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
  await page.keyboard.press("Enter");
  const editor = page.locator('[data-slot="cell-editor"]');
  const record = page.locator('[data-slot="record-panel"]');
  await expect(editor.locator('input, [role="listbox"]').or(record).first()).toBeVisible();
  if (!(await record.isVisible())) return editor;
  await page.keyboard.press("Escape");
  await expect(record).toBeHidden();
  return null;
}

/** The editor of a cell that must open. */
export async function editCell(page: Page, code: string, field: string): Promise<Locator> {
  const editor = await openCell(page, code, field);
  if (!editor) throw new Error(`cell «${code}» · «${field}» did not open for editing`);
  return editor;
}

/** Chooses one value of a choice cell by its words. */
export async function chooseInCell(
  page: Page,
  code: string,
  field: string,
  words: string,
): Promise<void> {
  const editor = await editCell(page, code, field);
  await editor.getByRole("option", { name: words, exact: true }).click();
  await expect(editor).toHaveCount(0);
}
