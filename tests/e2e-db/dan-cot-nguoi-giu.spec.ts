// Row BH-6 (_acceptance/bang-hang-loc-nguoi-giu, AC-9, E13) on this lane's Postgres, signed in:
//   DB_LANE=v DB_PORT=5593 npx playwright test -c playwright.db.config.ts tests/e2e-db/dan-cot-nguoi-giu.spec.ts --project=1440
// A row pasted in the order of the columns shown, with another person's name in the keeper column: the preview says that
// cell is dropped, and the unit added is kept by the one who pasted (row 12b), read back from the database.
import { expect, test } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { IMPORT_COPY, PASTE_ADD_COPY } from "../../src/modules/imports/ui/copy";
import { KEEPER_FIELD } from "../../src/modules/listings/ui/inventory-rows";
import { statusLabel } from "../../src/lib/format";

import { cutWords, keeperTexts, openKeeperList } from "../e2e/bang-hang-loc-nguoi-giu-buoc";
import { suaTrang } from "../e2e/sua-trang";
import {
  closeOwner,
  freeUnits,
  listingIds,
  makeWorld,
  newListings,
  openInventory,
  readListing,
  rows,
  signedIn,
} from "./them-can-san";
import {
  addPerson,
  keeperProblems,
  pasteDialog,
  pasteText,
  reachAddRow,
  toast,
  tsv,
} from "./them-can-tren-luoi-san";

test.afterAll(closeOwner);

const LONG = "[Tên] người giữ có tên thật dài"; // 31 characters: longer than the 20 a person column stops at

test("ten-dai-khong-cat: a keeper's long name is whole in the cell, the card and the filter list", async ({
  browser,
}, info) => {
  const w = await makeWorld(info, "bh6dai", ["ListAgent"]);
  const keeper = await addPerson(w, "ListAgent", "dai");
  await rows("update identity.users set name = $2 where id = $1", [keeper, LONG]);
  await rows("update company_members set name = $2 where user_id = $1", [keeper, LONG]);
  const kept = await rows<{ id: string }>(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where company_id = $1 and list_agent_user_id is not null returning id",
    [w.companyId, keeper, LONG],
  );
  expect(kept.length, "units the long name keeps").toBeGreaterThan(0);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const named = keeperTexts(page).filter({ hasText: LONG });
  await named.first().scrollIntoViewIfNeeded();
  await expect(named.first()).toBeVisible();
  expect(await cutWords(named), "cell or card line").toEqual([]);
  const list = await openKeeperList(page);
  const option = list.locator('[role="button"]').filter({ hasText: LONG });
  await expect(option).toHaveCount(1);
  expect(await cutWords(option), "filter list").toEqual([]);
  // Break: the same words in a box as wide as 20 characters are named.
  await suaTrang(option, (el) => {
    for (const n of [el, ...el.querySelectorAll<HTMLElement>("*")])
      (n as HTMLElement).style.cssText +=
        ";display:block;max-width:20ch;min-width:0;overflow:hidden;white-space:nowrap";
  });
  expect(await cutWords(option)).not.toEqual([]);
  await context.close();
});

test("can-dan-do-nguoi-dan-giu: the keeper cell of a pasted row is dropped and said so; the unit is kept by who pasted", async ({
  browser,
}, info) => {
  test.skip(info.project.name !== "1440", "1440");
  const w = await makeWorld(info, "bh6dan", ["ListAgent"]);
  const other = await addPerson(w, "ListAgent", "khac");
  const [unit] = await freeUnits(w, 1);
  const { context, page } = await signedIn(browser, info, w, "ListAgent");
  await openInventory(page);
  const before = await listingIds(w);

  const ids = await page
    .locator('[data-slot="data-region"] thead th[data-col-id]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-col-id") ?? ""));
  const fields = [...new Set(ids)];
  const shown = fields.slice(fields.indexOf("Listing.unitNumber"));
  expect(shown, "the keeper column is shown").toContain(KEEPER_FIELD);
  const values: Record<string, string> = {
    "Listing.unitNumber": unit!.code,
    "Listing.standardStatus": statusLabel("Active", "sale"),
    "Listing.listPrice": "4,65 tỷ",
    [KEEPER_FIELD]: "[Tên] khac",
  };
  await (await reachAddRow(page)).click();
  await pasteText(page, tsv([shown.map((field) => values[field] ?? "")]));
  await expect(pasteDialog(page)).toBeVisible();
  await expect(pasteDialog(page).locator('[data-state="cot-bo-qua"]')).toContainText(
    `«${label("ListAgent")}» (đã dán «[Tên] khac»)`,
  );
  await pasteDialog(page)
    .getByRole("button", { name: IMPORT_COPY.apply(1, 0) })
    .click();
  await expect(toast(page).filter({ hasText: PASTE_ADD_COPY.applied(1) })).toBeVisible();

  const added = await newListings(w, before);
  expect(added).toHaveLength(1);
  const row = await readListing(added[0]!);
  // The cells on both sides of the keeper column went where they belong.
  expect(row).toMatchObject({
    unit_upi: unit!.upi,
    standard_status: "Active",
    list_price: "4650000000",
  });
  const me = w.people.ListAgent!.userId;
  expect(keeperProblems([row.list_agent_user_id], me)).toEqual([]);
  // Break: the person named in the pasted cell is not who keeps it.
  expect(keeperProblems([other], me)).not.toEqual([]);
  await context.close();
});
