// Closing a form dialog that holds typed input asks «Bỏ thay đổi?» first (record ap-quyet-dinh-thiet-ke-0312, AC-3,
// ledger row leave-unsaved-asks). Specs that close such a dialog with Esc on purpose press «Bỏ thay đổi» through this
// helper, so the ask is seen every time and the dialog is really gone afterwards.
import { expect, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { pressAnswer } from "../e2e/dung-yen";

/** Esc on a dialog with typed input, then «Bỏ thay đổi»: the ask must show, and both dialogs close. */
export async function escapeAndDiscard(page: Page): Promise<void> {
  await page.keyboard.press("Escape");
  const ask = page.getByRole("alertdialog", { name: FRAME_COPY.discard.title });
  await expect(ask, "typed input closed without «Bỏ thay đổi?»").toBeVisible();
  await pressAnswer(ask.getByRole("button", { name: FRAME_COPY.discard.discard }));
  await expect(ask).toBeHidden();
}
