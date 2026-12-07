// decision:record-panel
// The unit record template (VP10 slice 2, _acceptance/khung-luoi-va-ngan-chi-tiet-2, design/patterns/ho-so-can.md):
// the parts in the template's order (E2), the record unchanged while no row has filled a slot (E3), the record head's
// «…» and focus (E5), section buttons on a phone (E6), one primary button (E7) and the photos at the top (E8). Slots are
// filled with stand-ins on the development showcase /proto/ho-so-can; the product record is /inventory. Every check is a
// function run on the page; its break case runs the same function on a broken input and pins the message.
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test, type Page } from "@playwright/test";

import { dungYen } from "./dung-yen";
import { regionHydrated, rowsShown } from "./phone-list";
import { suaTrang } from "./sua-trang";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const PHONE = new Set(["360", "414"]);
const SHOWCASE = "/proto/ho-so-can";
const PRODUCT = "/inventory";
const BASELINE = join(ROOT, "tests/e2e/ho-so-can-khuon.moc.json");
/**
 * E3 measures the frame with every slot empty (G-2911-148): the showcase's empty variant, so a row filling its slot
 * never turns it red and the promise «an empty slot leaves no trace» is kept for good. The baseline is the same file.
 */
const EMPTY = `${SHOWCASE}?khe=rong`;
const EMPTY_BROKEN = `${SHOWCASE}?khe=rong-pha`;
/** The parts of the template, in the order the page shows them. */
const PART =
  /^(record-(photos|summary|net|photo-manager|owner)|listing-(confirmation|unit|offer|history)|listings-of-unit)$/;

const panel = (page: Page) => page.locator('[data-slot="record-panel"]');

/** The first `data-slot` of each row of the template's table «Thứ tự phần». */
function templateOrder(): string[] {
  const md = readFileSync(join(ROOT, "design/patterns/ho-so-can.md"), "utf8");
  const section = md.split("## Thứ tự phần")[1]?.split("\n## ")[0] ?? "";
  return section
    .split("\n")
    .filter((line) => /^\|\s*\d+\s*\|/.test(line))
    .map((line) => line.split("|")[3]?.match(/`([a-z-]+)`/)?.[1] ?? "");
}

/** Opens the third listing's record (a listing not ready for sale) on `path`, as `role`. */
async function openRecord(page: Page, path: string, role = "TeamLead"): Promise<string> {
  await page.goto(`${PRODUCT}?role=${role}`);
  await rowsShown(page);
  await regionHydrated(page);
  const id =
    (await page.locator("[data-record-open]").nth(2).getAttribute("data-record-open")) ?? "";
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=${role}&record=${id}`);
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator('[data-slot="listing-record"]')).toBeVisible();
  return id;
}

const partsShown = (page: Page) =>
  panel(page).evaluate(
    (root, source) =>
      [...root.querySelectorAll("[data-slot]")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => el.getAttribute("data-slot") ?? "")
        .filter((slot) => new RegExp(source).test(slot)),
    PART.source,
  );

/** Says where the page's order leaves the template's, or nothing when they agree. */
function orderDiffers(template: readonly string[], shown: readonly string[]): string | null {
  for (let i = 0; i < template.length; i++)
    if (template[i] !== shown[i]) return `part order differs: ${shown[i]} before ${template[i]}`;
  return null;
}

// ---- E2 · the template's order -----------------------------------------------------------------------------------

test.describe("E2 · the parts in the template's order", () => {
  test("every slot filled on the showcase: the parts show in the template's order", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openRecord(page, SHOWCASE);
    expect(orderDiffers(templateOrder(), await partsShown(page))).toBeNull();
  });

  test("break: two parts swapped are named", async ({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    const template = templateOrder();
    const swapped = [...template];
    [swapped[2], swapped[4]] = [swapped[4]!, swapped[2]!];
    expect(orderDiffers(template, swapped)).toBe(
      "part order differs: listing-unit before record-net",
    );
  });
});

// ---- E3 · no trace while no row has filled a slot ----------------------------------------------------------------

interface Shape {
  /** The commit the baseline was taken on; rang/chay.sh E3 checks it stands before the branch (not this file: CI
   * checks out a shallow copy, so a browser test runs no git). */
  sha: string;
  /** The operating system the baseline was taken on: heights depend on its fonts. */
  platform: string;
  sizes: Record<string, { slot: string; text: string; height: number; stacked?: boolean }[]>;
}

/**
 * The parts row 15 (`anh-va-san-sang-ban`) filled since the baseline: the photo at the head, the «Hình ảnh» part and the
 * ready line of part 4. They are measured by tests/e2e/anh-can.spec.ts; here the rest of the record keeps its baseline.
 */
const FILLED_SINCE_BASELINE = ["record-photos", "record-photo-manager", "record-ready-line"];

/**
 * Slots a row has filled since the baseline: that row's own spec measures the part (row 13, slot 9 «Chủ nhà»:
 * tests/e2e/so-chu-nha.spec.ts). E3 keeps comparing every other part, word and height against the baseline.
 */
const FILLED: ReadonlySet<string> = new Set(["record-owner"]);
const unfilled = (parts: Shape["sizes"][string]) => parts.filter((p) => !FILLED.has(p.slot));

const shapeOf = (page: Page) =>
  panel(page).evaluate(
    (root, filled) =>
      [...root.querySelectorAll('[data-slot="listing-record"] > *')]
        .filter((el) => el.getClientRects().length > 0)
        .filter((el) => !filled.includes(el.getAttribute("data-slot") ?? ""))
        .map((el) => ({
          slot:
            el.getAttribute("data-slot") ??
            el.querySelector("[data-slot]")?.getAttribute("data-slot") ??
            "",
          text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
          height: Math.round(el.getBoundingClientRect().height),
          // A head with two buttons or more moves them under its title on a phone: that is the owner's option X (AC-6,
          // Hỏi-2), measured there, so this part's height is not compared here.
          stacked: el.querySelector('[data-buttons="many"]') !== null,
        })),
    FILLED_SINCE_BASELINE,
  );

/** Says how the record differs from the baseline, or nothing when parts, words and heights agree (1 px). */
/** A time said relative to today («26 ngày trước», «hôm nay») reads the same whatever day the check runs. */
const RELATIVE_TIME = /\d+ (?:phút|giờ|ngày|tuần|tháng|năm) trước|hôm nay|hôm qua/g;
const words = (text: string) => text.replace(RELATIVE_TIME, "‹lúc›");

function shapeDiffers(
  before: Shape["sizes"][string],
  now: Shape["sizes"][string],
  heights = true,
): string | null {
  if (before.length !== now.length) {
    const extra = now.find(
      (p) => !before.some((b) => b.slot === p.slot && words(b.text) === words(p.text)),
    );
    return `empty slot leaves a trace: ${extra?.slot || "a part"}`;
  }
  for (let i = 0; i < now.length; i++) {
    const a = before[i]!;
    const b = now[i]!;
    if (a.slot !== b.slot || words(a.text) !== words(b.text))
      return `empty slot leaves a trace: ${b.slot || "a part"}`;
    if (heights && !b.stacked && Math.abs(a.height - b.height) > 1)
      return `part height changed: ${b.slot} ${a.height} → ${b.height}`;
  }
  return null;
}

test.describe("E3 · the record unchanged while no slot is filled", () => {
  for (const scheme of ["light", "dark"] as const) {
    test(`${scheme}: parts, words and heights as on the baseline`, async ({ page }, info) => {
      await page.emulateMedia({ colorScheme: scheme });
      await openRecord(page, EMPTY);
      const key = `${info.project.name}-${scheme}`;
      const now = await shapeOf(page);
      if (process.env.KHUON_MOC_CHUP === "1") {
        // Writing the baseline: run on the merge-base, before the first slot commit (design.md).
        const file: Shape = existsSync(BASELINE)
          ? JSON.parse(readFileSync(BASELINE, "utf8"))
          : {
              sha: execSync("git rev-parse HEAD", { cwd: ROOT }).toString().trim(),
              platform: process.platform,
              sizes: {},
            };
        file.sizes[key] = now;
        mkdirSync(dirname(BASELINE), { recursive: true });
        writeFileSync(BASELINE, `${JSON.stringify(file, null, 2)}\n`);
        return;
      }
      const base: Shape = JSON.parse(readFileSync(BASELINE, "utf8"));
      // Parts and words everywhere; heights only on the system that took the baseline, since another system's fonts
      // set other line heights (the grading machine compares all three).
      const heights = base.platform === process.platform;
      if (!heights)
        info.annotations.push({
          type: "heights",
          description: `not compared on ${process.platform}`,
        });
      expect(shapeDiffers(unfilled(base.sizes[key] ?? []), unfilled(now), heights)).toBeNull();
    });
  }

  test("break: the empty variant still catches an empty slot that draws a titled section", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "once");
    await openRecord(page, EMPTY_BROKEN);
    const base: Shape = JSON.parse(readFileSync(BASELINE, "utf8"));
    const heights = base.platform === process.platform;
    expect(shapeDiffers(base.sizes["1440-light"] ?? [], await shapeOf(page), heights)).toBe(
      "empty slot leaves a trace: record-photo-manager",
    );
  });

  test("break: an empty slot drawing a titled section is named", async ({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    const before = [{ slot: "record-summary", text: "x", height: 40 }];
    const now = [...before, { slot: "record-photo-manager", text: "", height: 33 }];
    expect(shapeDiffers(before, now)).toBe("empty slot leaves a trace: record-photo-manager");
    expect(shapeDiffers(before, [{ slot: "record-summary", text: "x", height: 60 }])).toBe(
      "part height changed: record-summary 40 → 60",
    );
    // On another system heights are left out, never parts or words.
    expect(
      shapeDiffers(before, [{ slot: "record-summary", text: "x", height: 60 }], false),
    ).toBeNull();
    expect(shapeDiffers(before, now, false)).toBe(
      "empty slot leaves a trace: record-photo-manager",
    );
    // A slot filled by its row is left out (FILLED), every other slot is still named.
    const owner = [...before, { slot: "record-owner", text: "Chủ nhà", height: 80 }];
    expect(shapeDiffers(unfilled(before), unfilled(owner))).toBeNull();
    expect(shapeDiffers(unfilled(before), unfilled([...owner, ...now.slice(1)]))).toBe(
      "empty slot leaves a trace: record-photo-manager",
    );
    // The day the check runs changes no word: «26 ngày trước» and «27 ngày trước» read the same; another word does not.
    const on = (text: string) => [{ slot: "listing-confirmation", text, height: 34 }];
    expect(
      shapeDiffers(
        on("Xác nhận với chủ nhà 26 ngày trước"),
        on("Xác nhận với chủ nhà 27 ngày trước"),
      ),
    ).toBeNull();
    expect(
      shapeDiffers(
        on("Xác nhận với chủ nhà 26 ngày trước"),
        on("Xác nhận với người bán 26 ngày trước"),
      ),
    ).toBe("empty slot leaves a trace: listing-confirmation");
  });
});

// ---- E5 · the record head ----------------------------------------------------------------------------------------

test.describe("E5 · the record head: focus on the name, «…» only with an action", () => {
  test("focus on the unit name; «…» before the link, named, one line", async ({ page }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openRecord(page, SHOWCASE);
    const head = panel(page).locator('[data-slot="record-panel-header"]');
    // Focus: the record's name, never the first button (question (f)).
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.tagName ?? ""), {
        message: "focus on open: copy link, not the unit name",
      })
      .toMatch(/^H[1-6]$/);
    const more = head.getByRole("button", { name: /^Việc với căn / });
    await expect(more).toBeVisible();
    const order = await head
      .locator("button")
      .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
    const at = order.findIndex((n) => n.startsWith("Việc với"));
    expect(order[at + 1], "more must stand before copy link").toMatch(/đường dẫn/i);
    const box = await more.boundingBox();
    if (PHONE.has(info.project.name)) {
      expect(box!.height).toBeGreaterThanOrEqual(44);
      await page.setViewportSize({ width: 320, height: 720 });
    } else expect(Math.round(box!.height)).toBe(28);
    expect((await head.boundingBox())!.height).toBeLessThanOrEqual(64);
  });

  test("no action for the viewer: no «…»", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "once");
    // Row 12 filled «…» with createListing and updateListing; the company admin has neither (ontology/actions.yaml).
    await openRecord(page, PRODUCT, "CompanyAdmin");
    // The record head's «…» only, «Việc với căn …»: since row 15 every photo of the «Hình ảnh» part has its own «…»
    // («Việc với ảnh n»), and an owner line's «…» (row 13, «Việc với <tên>») is another place.
    await expect(
      panel(page)
        .locator('[data-slot="record-panel-header"]')
        .getByRole("button", { name: /^Việc với căn / }),
      "more shown with no action",
    ).toHaveCount(0);
  });
});

// ---- E6 · section buttons on a phone -----------------------------------------------------------------------------

const headOf = (page: Page, part: string) =>
  panel(page).locator(`[data-slot="${part}"] [data-slot="record-section-header"]`).first();

/** Says whether a head with two buttons or more keeps them beside the title, or nothing when they sit below it. */
async function crowded(page: Page, part: string): Promise<string | null> {
  // The panel slides in as it opens: read where things stand once it has stopped.
  await dungYen(page);
  const head = headOf(page, part);
  const title = (await head.locator("h3").boundingBox())!;
  for (const button of await head.locator("button").all()) {
    const box = (await button.boundingBox())!;
    if (box.y < title.y + title.height - 1)
      return `two section buttons beside the title at 360: ${part}`;
    if (box.height < 44) return `section button under 44 px: ${part}`;
  }
  return null;
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Part 4's one button (row 15, Hỏi-9, figure 7 B): at the end of the part, on the line of the ready-to-list label, below
 * the completeness block. Rewritten from «on the part's first line» when row 15 filled the slot (decisions.jsonl Hỏi-9).
 */
function readyNotBesideLabel(ready: Box, label: Box, completeness: Box): string | null {
  const onLabelLine = ready.y < label.y + label.height && ready.y + ready.height > label.y;
  return onLabelLine && ready.y >= completeness.y + completeness.height - 1
    ? null
    : "part 4's button is not beside its label: record-ready";
}

/** Adds a second button to a section head, as a row that fills two of its buttons would (the head counts them). */
const secondButton = (page: Page, part: string) =>
  suaTrang(headOf(page, part), (el: Element) => {
    const actions = el.lastElementChild!;
    actions.append(actions.querySelector("button")!.cloneNode(true));
  });

test.describe("E6 · section buttons on a phone go under the title when there are two", () => {
  // VP10-4: the record's one «Sửa» moved to the head of the body (design.md §3), so parts 5 and 6 keep one button each:
  // beside the title at every width (ST-inventory-ho-so-hai-nut-dien-thoai). The two-button rule is measured on a head
  // given a second button. Rewritten from «parts 5 and 6 put their two buttons under the title» (decisions.jsonl).
  test("parts 5 and 6 keep their one button beside the title; a second one moves both under it on a phone; part 4's one button stays", async ({
    page,
  }, info) => {
    await openRecord(page, SHOWCASE);
    for (const part of ["listing-unit", "listing-offer"]) {
      await expect(headOf(page, part).locator("button")).toHaveCount(1);
      expect(await headOf(page, part).getAttribute("data-buttons")).toBeNull();
      const title = (await headOf(page, part).locator("h3").boundingBox())!;
      const button = (await headOf(page, part).locator("button").boundingBox())!;
      expect(button.y).toBeLessThan(title.y + title.height);
    }
    await secondButton(page, "listing-unit");
    await expect(headOf(page, "listing-unit")).toHaveAttribute("data-buttons", "many");
    if (PHONE.has(info.project.name)) expect(await crowded(page, "listing-unit")).toBeNull();
    else {
      const title = (await headOf(page, "listing-unit").locator("h3").boundingBox())!;
      for (const b of await headOf(page, "listing-unit").locator("button").all())
        expect((await b.boundingBox())!.y).toBeLessThan(title.y + title.height);
    }
    // Unit 1604 (sample listing 6) is ready: its button stands beside the label at the end of part 4.
    await page.goto(`${SHOWCASE}?role=TeamLead&record=4d415500-0001-4000-8000-000000000006`);
    const ready = panel(page).locator('[data-slot="record-ready"]');
    await expect(ready).toBeVisible();
    await dungYen(page);
    expect(await ready.locator("xpath=..").getAttribute("data-buttons")).toBeNull();
    expect(
      readyNotBesideLabel(
        (await ready.boundingBox())!,
        (await panel(page).locator('[data-slot="record-ready-label"]').boundingBox())!,
        (await panel(page).locator('[data-slot="listing-completeness"]').boundingBox())!,
      ),
    ).toBeNull();
  });

  test("break: part 4's button away from its label is named", () => {
    const completeness = { x: 0, y: 100, width: 300, height: 40 };
    const label = { x: 0, y: 150, width: 120, height: 22 };
    expect(
      readyNotBesideLabel({ x: 250, y: 148, width: 90, height: 28 }, label, completeness),
    ).toBeNull();
    expect(readyNotBesideLabel({ x: 250, y: 96, width: 90, height: 24 }, label, completeness)).toBe(
      "part 4's button is not beside its label: record-ready",
    );
  });

  test("break: a head that keeps two buttons beside its title is named", async ({ page }, info) => {
    test.skip(info.project.name !== "360", "phone");
    await openRecord(page, SHOWCASE);
    await secondButton(page, "listing-unit");
    await expect(headOf(page, "listing-unit")).toHaveAttribute("data-buttons", "many");
    await suaTrang(headOf(page, "listing-unit"), (el: Element) => {
      el.removeAttribute("data-buttons");
    });
    expect(await crowded(page, "listing-unit")).toBe(
      "two section buttons beside the title at 360: listing-unit",
    );
  });
});

// ---- E7 · one primary button in the record -----------------------------------------------------------------------

const solids = (page: Page) =>
  panel(page)
    .locator("button")
    .evaluateAll((els) =>
      els
        .filter((e) => e.getClientRects().length > 0 && /(^|\s)bg-primary(\s|$)/.test(e.className))
        .map(
          (e) =>
            (e.closest("[data-slot]")?.getAttribute("data-slot") ?? "") +
            ":" +
            (e.textContent ?? "").trim(),
        ),
    );

/** Says which solid buttons break the one-primary rule, or nothing when the only one is at the record's foot. */
function primariesWrong(found: readonly string[]): string | null {
  if (found.length > 1) return `two primary buttons in the record: ${found.join(", ")}`;
  if (
    found.length === 1 &&
    !found[0]!.startsWith("record-footer") &&
    !found[0]!.startsWith("ask-list-agent")
  )
    return `primary button outside the record's foot: ${found[0]}`;
  return null;
}

test.describe("E7 · one primary button in the record", () => {
  for (const path of [SHOWCASE, PRODUCT]) {
    test(`team lead on ${path}: one solid button, at the foot`, async ({ page }, info) => {
      test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
      await openRecord(page, path);
      expect(primariesWrong(await solids(page))).toBeNull();
    });
  }

  test("break: a solid section button is named", async ({ browserName }, info) => {
    void browserName;
    test.skip(info.project.name !== "1440", "once");
    expect(primariesWrong(["record-ready:Ready", "record-footer:Ask"])).toBe(
      "two primary buttons in the record: record-ready:Ready, record-footer:Ask",
    );
  });
});

// ---- E8 · the photos at the top ----------------------------------------------------------------------------------

test.describe("E8 · the photos at the top of the record", () => {
  test("above the summary; edge to edge on a phone, inside the padding from 768 px", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openRecord(page, SHOWCASE);
    const photos = (await panel(page).locator('[data-slot="record-photos"]').boundingBox())!;
    const summary = (await panel(page).locator('[data-slot="record-summary"]').boundingBox())!;
    const body = (await panel(page).locator('[data-slot="record-panel-body"]').boundingBox())!;
    expect(photos.y).toBeLessThan(summary.y);
    if (PHONE.has(info.project.name)) {
      expect(Math.abs(photos.x - body.x), "phone photo must span the record").toBeLessThanOrEqual(
        1,
      );
      expect(Math.abs(photos.x + photos.width - (body.x + body.width))).toBeLessThanOrEqual(1);
    } else expect(photos.x).toBeGreaterThan(body.x + 8);
  });
});
