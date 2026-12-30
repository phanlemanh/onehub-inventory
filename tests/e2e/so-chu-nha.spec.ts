// Row 13 (so-chu-nha, _acceptance/so-chu-nha/evals.yaml): the owner part of the unit record on the sample company of
// /inventory — no database, the sample owner door in memory, which counts what it was asked in
// window.__sampleOwnerCalls (method and path, never what was typed). Recording (E1), a wrong number (E3), revealing
// (E4), removing (E6) at 1440 and 360, and the part's frame at the four widths, light and dark, with axe (E9). What
// needs a server — the reveal mark, two sessions, the contact kept after a removal — is tests/e2e-db/so-chu-nha.spec.ts.
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import type { Role } from "../../src/generated/ontology";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { OWNER_COPY as C } from "../../src/modules/contacts/ui/owner-copy";
import { dungYen, pressAnswer } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

/** Sample listing kept by the stand-in agent, with two sample owners (src/modules/contacts/sample.ts). */
const MINE = "4d415500-0001-4000-8000-000000000015";
/** Sample listing kept by another agent. */
const OTHERS = "4d415500-0001-4000-8000-000000000002";
/** A number no sample contact has, so recording it makes a new contact. */
const NEW_PHONE = "0900 000 099";
const NEW_DIGITS = "0900000099";
const NAME = "[Tên] Chủ 01";
const W = {
  title: label("OwnersOfListing"),
  add: label("AddListingOwner"),
  reveal: label("RevealOwnerPhone"),
  remove: label("RemoveListingOwner"),
  name: label("OwnerName"),
  phone: label("OwnerPhone"),
  seller: label("Seller"),
  unit: label("Unit"),
};
/** The parts of the unit record in the order of order.ts, read as text (the file imports the parts' React code). */
const PART_SLOTS = [
  ...readFileSync(
    join(
      dirname(fileURLToPath(import.meta.url)),
      "../../src/modules/listings/ui/record-parts/order.ts",
    ),
    "utf8",
  ).matchAll(/\{ slot: "([a-z-]+)", owner: "(?:frame|slot)"/g),
].map((m) => m[1]!);
const TWO = new Set(["360", "1440"]);
const PHONE_WIDTHS = new Set(["360", "414"]);

const part = (page: Page) => page.locator('[data-slot="record-owner"]');
const lines = (page: Page) => part(page).locator('[data-slot="owner-line"]');
const head = (page: Page) => part(page).locator('[data-slot="record-section-header"]');

/** The text with the separators a number may be written with taken out: «0900 000 012», «0900.000.012», «+84 900…». */
const compact = (text: string) => text.replace(/[\s.\-\u00a0]/g, "").replace(/\+84/g, "0");
const holds = (text: string, number: string) => compact(text).includes(compact(number));
/** Any full sample number (0900 000 0xx) in a text. */
const FULL_SAMPLE = /0900000\d{3}(?!\d)/;

async function openRecord(page: Page, id = MINE, role: Role = "ListAgent"): Promise<void> {
  await page.goto(`/inventory?role=${role}&record=${id}`);
  await regionReady(page);
  await pageReady(page);
  await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
  // The dev server's own indicator sits at the bottom right, over the record; a production build has none.
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
}

const calls = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __sampleOwnerCalls?: string[] }).__sampleOwnerCalls ?? [],
  );
const writes = async (page: Page) => (await calls(page)).filter((c) => !c.startsWith("GET "));

async function startRecording(page: Page): Promise<void> {
  await head(page).getByRole("button", { name: W.add }).click();
  await expect(page.getByLabel(W.name, { exact: true })).toBeFocused();
}

async function openMore(page: Page, name: string): Promise<void> {
  await part(page)
    .getByRole("button", { name: C.moreOn(name) })
    .click();
  await expect(page.getByRole("menu")).toBeVisible();
}

test.describe("so-chu-nha", () => {
  test("the order of the parts is read from order.ts", () => {
    expect(PART_SLOTS.length).toBe(10);
    expect(PART_SLOTS.indexOf("record-owner")).toBe(PART_SLOTS.indexOf("listings-of-unit") + 1);
  });

  test("digit scan: the positive controls are caught, the masked line is not", () => {
    expect(holds("gọi 0900 000 012", "0900000012")).toBe(true);
    expect(holds("+84 900 000 012", "0900000012")).toBe(true);
    expect(holds("0900.000.012", "0900000012")).toBe(true);
    expect(holds("•••• ••• 012", "0900000012")).toBe(false);
  });

  test("ghi chủ nhà: one save, the new line masked, focus back on the add button, «Hoàn tác» takes it away", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page);
    const before = await lines(page).count();
    await startRecording(page);
    await page.getByLabel(W.name, { exact: true }).fill(NAME);
    await page.getByLabel(W.phone, { exact: true }).fill(NEW_PHONE);
    await head(page).getByRole("button", { name: C.save }).click();
    await expect(lines(page)).toHaveCount(before + 1);
    const line = lines(page).filter({ hasText: NAME });
    await expect(line).toContainText(W.seller);
    await expect(line).toContainText("099");
    expect(holds((await part(page).textContent()) ?? "", NEW_DIGITS)).toBe(false);
    expect(await writes(page)).toEqual([`POST /api/v1/listings/${MINE}/owners`]);
    await expect(head(page).getByRole("button", { name: W.add })).toBeFocused();
    await page.getByText(C.added(NAME)).waitFor();
    await page.getByRole("button", { name: FRAME_COPY.undo }).click();
    await expect(lines(page)).toHaveCount(before);
    expect((await writes(page)).at(-1)).toMatch(
      new RegExp(`^DELETE /api/v1/listings/${MINE}/owners/`),
    );
  });

  test("số sai: the errors stand under their input, the words stay, nothing is sent", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page);
    await startRecording(page);
    await page.getByLabel(W.phone, { exact: true }).fill("0900 000");
    await head(page).getByRole("button", { name: C.save }).click();
    const phoneError = part(page).getByText(C.phoneInvalid(W.phone));
    const nameError = part(page).getByText(C.nameMissing);
    await expect(phoneError).toBeVisible();
    await expect(nameError).toBeVisible();
    for (const [input, error] of [
      [page.getByLabel(W.phone, { exact: true }), phoneError],
      [page.getByLabel(W.name, { exact: true }), nameError],
    ] as const) {
      const i = (await input.boundingBox())!;
      const e = (await error.boundingBox())!;
      expect(e.y, "lỗi nằm dưới ô").toBeGreaterThanOrEqual(i.y + i.height - 1);
      expect(Math.abs(e.x - i.x), "lỗi cùng mép trái với ô").toBeLessThanOrEqual(1);
    }
    await expect(page.getByLabel(W.phone, { exact: true })).toHaveValue("0900 000");
    expect(await writes(page)).toEqual([]);
  });

  test("mở số: the number is nowhere before «Hiện số», a call link after, masked again on reopening", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page);
    const first = lines(page).first();
    const name = (await first.locator("span").first().textContent())!.trim();
    const tail = (await first.locator('[data-slot="owner-phone"]').textContent())!.replace(
      /\D/g,
      "",
    );
    expect(tail).toHaveLength(3);
    const pageText = async () => (await page.locator("body").textContent()) ?? "";
    // No full number of the sample (0900 000 0xx) anywhere on the page before the reveal.
    expect(compact(await pageText())).not.toMatch(FULL_SAMPLE);
    await openMore(page, name);
    const items = page.getByRole("menuitem");
    await expect(items).toHaveText([W.reveal, label("Edit"), W.remove]);
    await items.first().click();
    const link = first.locator('a[href^="tel:"]').first();
    await expect(link).toBeVisible();
    const href = (await link.getAttribute("href"))!;
    expect(href).toBe(`tel:0900000${tail}`);
    expect(await writes(page)).toEqual([
      expect.stringMatching(new RegExp(`^POST /api/v1/listings/${MINE}/owners/.+/reveal$`)),
    ]);
    const kept = await page.evaluate(() => [
      location.href,
      JSON.stringify({ ...localStorage }),
      JSON.stringify({ ...sessionStorage }),
    ]);
    for (const k of kept) expect(compact(k)).not.toContain(`0900000${tail}`);
    // Close the record, open it again: the number is masked.
    await page.goto(`/inventory?role=ListAgent`);
    await regionReady(page);
    await openRecord(page);
    await expect(lines(page).first().locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(lines(page).first().locator('[data-slot="owner-phone"]')).toContainText(tail);
  });

  test("gỡ khỏi căn: two items in order, the last red; the shared confirmation; «Thôi» sends nothing", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page);
    const before = await lines(page).count();
    expect(before).toBeGreaterThan(0);
    const name = (await lines(page).first().locator("span").first().textContent())!.trim();
    const ask = async () => {
      await openMore(page, name);
      const items = page.getByRole("menuitem");
      await expect(items).toHaveText([W.reveal, label("Edit"), W.remove]);
      await expect(items.last()).toHaveAttribute("data-variant", "destructive");
      await items.last().click();
    };
    await ask();
    const dialog = page.locator('[data-slot="confirm-change"]');
    await expect(dialog.getByRole("heading")).toHaveText(FRAME_COPY.confirm.title(W.remove));
    await expect(dialog.locator('[data-part="what"]')).toHaveText(C.removeWhat(name, W.unit));
    await expect(dialog.getByRole("button")).toHaveText([FRAME_COPY.confirm.cancel, W.remove]);
    await dialog.getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();
    await expect(dialog).toBeHidden();
    expect(await writes(page)).toEqual([]);
    await ask();
    await pressAnswer(dialog.getByRole("button", { name: W.remove }));
    await expect(lines(page)).toHaveCount(before - 1);
    expect(await writes(page)).toEqual([
      expect.stringMatching(new RegExp(`^DELETE /api/v1/listings/${MINE}/owners/`)),
    ]);
  });

  test("bốn khổ: the part's place, its head button, the recording head, the «…» name, axe, light and dark", async ({
    page,
  }, info) => {
    const phone = PHONE_WIDTHS.has(info.project.name);
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await openRecord(page);
      // The part stands right after the listings of the unit, in the order of order.ts.
      const order = await page
        .locator('[data-slot="listing-record"] [data-slot]')
        .evaluateAll(
          (els, known: string[]) =>
            els.map((e) => e.getAttribute("data-slot")!).filter((s) => known.includes(s)),
          PART_SLOTS,
        );
      const at = order.indexOf("record-owner");
      expect(at, "phần Chủ nhà có trên hồ sơ").toBeGreaterThan(0);
      expect(order[at - 1]).toBe("listings-of-unit");
      const add = head(page).getByRole("button", { name: W.add });
      // The outline look of the store's Button (src/components/ui/button.tsx, variant outline), not the solid one.
      await expect(add).toHaveClass(/border-border/);
      await expect(add).not.toHaveClass(/bg-primary/);
      const h = (await add.boundingBox())!.height;
      if (phone) expect(h).toBeGreaterThanOrEqual(44);
      else expect(Math.round(h)).toBe(28);
      const name = (await lines(page).first().locator("span").first().textContent())!.trim();
      await expect(part(page).getByRole("button", { name: C.moreOn(name) })).toBeVisible();
      const axe = async (state: string) => {
        await dungYen(page);
        const r = await new AxeBuilder({ page }).include('[data-slot="record-owner"]').analyze();
        expect(
          r.violations.map((v) => v.id),
          `${state} ${scheme}`,
        ).toEqual([]);
      };
      await axe("co-chu-nha");
      await startRecording(page);
      const title = (await head(page).locator("h2, h3").first().boundingBox())!;
      const save = (await head(page).getByRole("button", { name: C.save }).boundingBox())!;
      await expect(head(page).getByRole("button", { name: C.cancel })).toBeVisible();
      if (phone) {
        expect(save.y, "hai nút xuống hàng dưới tên phần").toBeGreaterThanOrEqual(
          title.y + title.height - 1,
        );
        expect(save.height).toBeGreaterThanOrEqual(44);
      }
      await axe("dang-ghi");
    }
  });

  test("a 100-character name stays on its line and the «…» stays at its end at 360", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "360");
    await openRecord(page);
    const long = `[Tên] ${"Chủ ".repeat(24)}`.slice(0, 100);
    await startRecording(page);
    await page.getByLabel(W.name, { exact: true }).fill(long);
    await page.getByLabel(W.phone, { exact: true }).fill(NEW_PHONE);
    await head(page).getByRole("button", { name: C.save }).click();
    const line = lines(page).filter({ hasText: long.slice(0, 20) });
    const more = line.getByRole("button", { name: C.moreOn(long.trim()) });
    await expect(more).toBeVisible();
    const box = (await more.boundingBox())!;
    const row = (await line.boundingBox())!;
    // The line is 44 px high on a phone; its «…» keeps the size of the place «Việc trên một dòng» (tests/e2e/nut-cho-ban-do.ts).
    expect(row.height).toBeGreaterThanOrEqual(44);
    expect(Math.round(box.height)).toBe(28);
    expect(box.x + box.width, "«…» ở cuối dòng").toBeGreaterThanOrEqual(row.x + row.width - 1);
    expect(row.x + row.width).toBeLessThanOrEqual(360);
  });

  test("a listing another agent keeps has no owner part, and no owner door is asked", async ({
    page,
  }, info) => {
    test.skip(!TWO.has(info.project.name), "1440 and 360");
    await openRecord(page, OTHERS);
    await expect(page.locator('[data-slot="listing-record"]')).toBeVisible();
    await expect(part(page).getByText(W.title)).toHaveCount(0);
    await expect(lines(page)).toHaveCount(0);
  });

  // SHOTS_DIR=<dir> saves the frames E9U looks at, and the Evidence Gate shows: the owner part with owners (light and
  // dark), the number revealed, the «…» open, the removal confirmation and the recording head, at each width.
  test("ảnh cổng: the five states of the owner part, saved when SHOTS_DIR is set", async ({
    page,
  }, info) => {
    const dir = process.env["SHOTS_DIR"];
    test.skip(!dir, "only with SHOTS_DIR");
    mkdirSync(dir!, { recursive: true });
    // The record scrolls to its end before a state with nothing open: the frame shows the owner part down to the
    // record's last edge, so it proves nothing comes after it. A state with a menu or a dialog open keeps the scroll.
    const save = async (state: string, toEnd = true) => {
      await part(page).scrollIntoViewIfNeeded();
      if (toEnd) {
        const end = await part(page).evaluate((el) => {
          let atEnd = true;
          for (let box = el.parentElement; box; box = box.parentElement) {
            if (
              box.scrollHeight > box.clientHeight &&
              /auto|scroll/.test(getComputedStyle(box).overflowY)
            ) {
              box.scrollTop = box.scrollHeight;
              atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
              break;
            }
          }
          let after = 0;
          for (let next = el.nextElementSibling; next; next = next.nextElementSibling)
            if (next.getBoundingClientRect().height > 0) after += 1;
          return { atEnd, after };
        });
        expect(
          end,
          "the frame shows the record's end, and nothing is drawn after the owner part",
        ).toEqual({
          atEnd: true,
          after: 0,
        });
      }
      await dungYen(page);
      await chupAnh(page, { path: join(dir!, `E9U-${state}-${info.project.name}.png`) });
    };
    await page.emulateMedia({ colorScheme: "dark" });
    await openRecord(page);
    await save("co-chu-nha-toi");
    await page.emulateMedia({ colorScheme: "light" });
    await openRecord(page);
    await save("co-chu-nha");
    const name = (await lines(page).first().locator("span").first().textContent())!.trim();
    await openMore(page, name);
    await save("menu-mo", false);
    await page.getByRole("menuitem").first().click();
    await expect(lines(page).first().locator('a[href^="tel:"]').first()).toBeVisible();
    await save("so-da-mo");
    await openMore(page, name);
    await page.getByRole("menuitem").last().click();
    await expect(page.locator('[data-slot="confirm-change"]')).toBeVisible();
    await save("hop-go", false);
    await page
      .locator('[data-slot="confirm-change"]')
      .getByRole("button", { name: FRAME_COPY.confirm.cancel })
      .click();
    await startRecording(page);
    await save("dang-ghi");
  });
});
