// Opening a tab of the «Hình ảnh» part for a test (siet-bai-kiem-hai-phan-tu, plan Task 2). The part's tabs animate out:
// for a moment the tab closing and the tab opening are both on the page, so a test that reads the photo grid right after
// the click counts the tiles of both. `openTab` clicks the tab and returns only once one tab is left and it is the one
// asked for; a test reads the grid after it.
import type { Locator } from "@playwright/test";

/** How long one tab may take to be the only one left. */
export const TAB_LIMIT_MS = 5_000;
const POLL_MS = 50;

export type PhotoTab = "Public" | "Private";

/** Clicks `tab` in the photo part and waits until it is the only tab shown and is selected. */
export async function openTab(part: Locator, tab: PhotoTab): Promise<void> {
  const trigger = part.locator(`[data-slot="tabs-trigger"][data-tab="${tab}"]`);
  await trigger.click();
  const contents = part.locator('[data-slot="tabs-content"]');
  const until = Date.now() + TAB_LIMIT_MS;
  for (;;) {
    const shown = await contents.count();
    const selected = (await trigger.getAttribute("aria-selected")) === "true";
    if (shown === 1 && selected) return;
    if (Date.now() >= until) {
      if (shown >= 2) throw new Error("two photo tabs shown at once");
      throw new Error(`photo tab ${tab} did not open`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
  }
}
