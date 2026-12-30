// decision:wcag-aa
// Row ZL-4 (so-co-zalo-va-ket-ban, E12): «Trước» and «Sau» after the person filters a column, on each real screen that has a
// table: Inventory, Contacts and Sent, on the sample company. Every case of the two buttons is in tests/truoc-sau.test.tsx and
// tests/truoc-sau-ba-man.test.tsx; here is one of them in the browser, so that none of the three screens goes its own way.
import { expect, test } from "@playwright/test";

import { regionReady } from "./phone-list";
import { pageReady } from "./sua-trang";

for (const path of ["/inventory", "/contacts", "/sent"])
  test(`typed into the filter of a column until the open row is gone and others stay, ${path}: the record stays, «Trước» and «Sau» are off`, async ({
    page,
  }) => {
    test.skip(
      page.viewportSize()!.width !== 1440,
      "a table with filters in its head is the wide screen's",
    );
    await page.goto(`${path}?role=ListAgent`);
    await regionReady(page);
    await pageReady(page);
    const box = page.locator('[data-filter-mode="text"] input').first();
    /** What the first two rows say in the filtered column. */
    const said = await box.evaluate((input) => {
      const at = [...input.closest("tr")!.children].indexOf(input.closest("th")!);
      const rows = [...input.closest("table")!.querySelectorAll("tr:has(td [data-record-open])")];
      return rows.slice(0, 2).map((row) => (row.children[at] as HTMLElement).innerText.trim());
    });
    const [stays, opens] = said as [string, string];
    expect(stays.length, "nothing to type").toBeGreaterThan(0);
    expect(opens.includes(stays), "the open row would stay as well").toBe(false);

    const rows = page.locator("table [data-record-open]");
    await rows.nth(1).click();
    const open = page.locator('[data-slot="record-panel"]');
    const id = (await open.getAttribute("data-record-id"))!;
    const steps = ["Trước", "Sau"].map((name) =>
      open.getByRole("button", { name, exact: true }).first(),
    );
    for (const step of steps) await expect(step).toBeEnabled();
    const title = await open.locator('[data-slot="record-panel-header"]').innerText();
    await box.fill(stays);
    await expect(page.locator(`table [data-record-open="${id}"]`)).toHaveCount(0);
    // Somebody is still there to go to: the buttons are off because the filter changed, not because the table is empty.
    expect(await rows.count(), "no row left to go to").toBeGreaterThan(0);
    for (const step of steps) await expect(step, "steps on after a filter change").toBeDisabled();
    await expect(open).toHaveAttribute("data-record-id", id);
    await expect(open.locator('[data-slot="record-panel-header"]')).toHaveText(title, {
      useInnerText: true,
    });
  });
