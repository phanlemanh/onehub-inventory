// decision:wcag-aa
// Record mot-cho-luu-lien-he-va-chu-nha (row NQ-F), E3, on the sample company in a real browser with real keys: where «Thôi»
// and «Lưu» of the owner part stand for both jobs, at the three widths, from the inventory and from Today; that a key taken by
// the owner part never saves the unit's own edit nor closes the record; the one button of a new contact beside that of a new
// unit; and the number that dials. What each key does in each state is tests/mot-cho-luu/*.test.tsx.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { OWNER_COPY as C } from "../../src/modules/contacts/ui/owner-copy";

import { dungYen } from "./dung-yen";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady } from "./sua-trang";

/** A sample listing kept by the stand-in agent, on offer, with two sample owners (so-chu-nha.spec.ts). */
const OWNED = "4d415500-0001-4000-8000-000000000015";
/** The viewer's own sample contact, with two numbers (lien-he.spec.ts). */
const CONTACT = "4d415500-0003-4000-8000-000000000001";
const NAME = "[Tên] vừa gõ";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** The three widths of the row; 768 is no project of its own. */
const SIZES = { "1440": [1440, 900], "768": [768, 900], "360": [360, 800] } as const;
const SCREENS = { "Bảng hàng": "/inventory?role=ListAgent&record=", "Hôm nay": null } as const;

const slot = (page: Page | Locator, name: string) => page.locator(`[data-slot="${name}"]`);
const record = (page: Page) => slot(page, "record-panel");
const part = (page: Page) => slot(page, "record-owner");
const head = (page: Page) => slot(part(page), "record-section-header");
// Looked for in the whole part, so a button that moves out of the head is measured where it went.
const cancel = (page: Page) => part(page).getByRole("button", { name: C.cancel, exact: true });
const save = (page: Page) => part(page).getByRole("button", { name: C.save, exact: true });
const nameField = (page: Page) => part(page).getByLabel(label("OwnerName"), { exact: true });
const question = (page: Page) => page.getByRole("alertdialog", { name: FRAME_COPY.discard.title });

/** What the two sample doors were asked to write; `/reveal` only reads. */
const owners = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { __sampleOwnerCalls?: string[] }).__sampleOwnerCalls ?? []).filter(
      (c) => !c.startsWith("GET ") && !c.endsWith("/reveal"),
    ),
  );
const units = (page: Page) =>
  page.evaluate(
    () => ((window as unknown as { __sampleSaves?: unknown[] }).__sampleSaves ?? []).length,
  );
const contacts = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { __sampleContactCalls?: string[] }).__sampleContactCalls ?? []).filter(
      (c) => !c.startsWith("GET ") && !c.endsWith("/reveal"),
    ),
  );

async function openUnit(page: Page, screen: keyof typeof SCREENS): Promise<void> {
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  if (SCREENS[screen] !== null) {
    await page.goto(`${SCREENS[screen]}${OWNED}`);
    await regionReady(page);
    await pageReady(page);
  } else {
    await page.goto(`/?role=ListAgent&record=${OWNED}`);
    await pageReady(page);
  }
  await expect(record(page)).toHaveAttribute("data-record-id", OWNED);
  await expect(slot(part(page), "owner-line").first()).toBeVisible();
  await dungYen(page);
}
const more = (page: Page) => slot(slot(part(page), "owner-line").first(), "row-actions");
const JOBS = {
  "ghi mới": async (page: Page) => {
    await head(page)
      .getByRole("button", { name: label("AddListingOwner") })
      .click();
    await expect(slot(page, "owner-form")).toBeVisible();
  },
  sửa: async (page: Page) => {
    await more(page).click();
    await page.getByRole("menuitem", { name: label("Edit"), exact: true }).click();
    await expect(slot(page, "owner-edit")).toBeVisible();
  },
};

/** Where the two buttons stand, against the part's own title and edges. */
async function places(page: Page) {
  await dungYen(page);
  const [h, title, left, right] = await Promise.all(
    [head(page), head(page).locator("h3"), cancel(page), save(page)].map(async (el) => {
      const box = await el.boundingBox();
      expect(box, "a button of the head is not there").not.toBeNull();
      return box!;
    }),
  );
  const round = (n: number) => Math.round(n);
  return {
    cancel: { x: round(left!.x - h!.x), y: round(left!.y - title!.y), w: round(left!.width) },
    save: { x: round(right!.x - h!.x), y: round(right!.y - title!.y), w: round(right!.width) },
    heights: [round(left!.height), round(right!.height)],
    // From the end of «Lưu» to the edge of the part, and whether the pair shares the title's line.
    toEdge: round(h!.x + h!.width - (right!.x + right!.width)),
    sameLine: left!.y < title!.y + title!.height && right!.y < title!.y + title!.height,
  };
}
/** The foot's call button is on the screen and nothing lies over it. */
const callReachable = (page: Page) =>
  slot(page, "record-call-open")
    .first()
    .evaluate((el) => {
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return at !== null && el.contains(at);
    });

const axe = async (page: Page, scope: string) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  const found = await new AxeBuilder({ page }).withTags(AXE_TAGS).include(scope).analyze();
  return found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => String(n.target)).join()}`);
};

for (const [screen, widths] of [
  ["Bảng hàng", ["1440", "768", "360"]],
  ["Hôm nay", ["1440", "360"]],
] as const)
  for (const width of widths)
    test(`${screen} · ${width}: «Thôi» and «Lưu» of both jobs stand at one place, at the part's head`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== (width === "360" ? "360" : "1440"), width);
      const [w, h] = SIZES[width];
      await page.setViewportSize({ width: w, height: h });
      const at: Record<string, Awaited<ReturnType<typeof places>>> = {};
      for (const [job, start] of Object.entries(JOBS)) {
        await openUnit(page, screen);
        await start(page);
        await part(page).scrollIntoViewIfNeeded();
        at[job] = await places(page);
        expect(await callReachable(page), `${job}: «Ghi cuộc gọi» is not there to press`).toBe(
          true,
        );
        for (const colorScheme of ["light", "dark"] as const) {
          await page.emulateMedia({ colorScheme });
          expect(await axe(page, '[data-slot="record-owner"]'), `${job} · ${colorScheme}`).toEqual(
            [],
          );
        }
        await page.emulateMedia({ colorScheme: "light" });
      }
      expect(at["sửa"], "the two jobs keep their buttons in two places").toEqual(at["ghi mới"]);
      const { heights, toEdge, sameLine } = at["sửa"]!;
      if (width === "360") {
        for (const px of heights)
          expect(px, "shorter than a finger needs").toBeGreaterThanOrEqual(44);
        expect(sameLine, "on a phone the pair has a line of its own").toBe(false);
      } else {
        expect(sameLine).toBe(true);
        expect(Math.abs(toEdge), "away from the part's right edge").toBeLessThanOrEqual(1);
      }
    });

for (const [job, start] of Object.entries(JOBS))
  test(`${job}: Ctrl+Enter in the owner's field saves the owner alone while the unit is being edited`, async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await openUnit(page, "Bảng hàng");
    await slot(page, "record-edit").click();
    const price = page.locator("#record-edit-listPrice");
    await price.fill("3,9 tỷ");
    await start(page);
    await part(page).getByLabel(label("OwnerPhone"), { exact: true }).fill("0900 000 099");
    await nameField(page).fill(NAME);
    await page.keyboard.press("Control+Enter");
    await expect(slot(part(page), "owner-line").filter({ hasText: NAME })).toHaveCount(1);
    expect(await owners(page)).toHaveLength(1);
    expect(await units(page), "the unit's edit was saved with the owner").toBe(0);
    await expect(price).toHaveValue("3,9 tỷ");
    await expect(slot(page, "record-leave")).toHaveCount(0);
    // Control: the same key in the unit's own field does save the unit (a big change of price may be asked about first).
    await price.press("Control+Enter");
    await expect
      .poll(
        async () => (await units(page)) > 0 || (await page.getByRole("alertdialog").count()) > 0,
      )
      .toBe(true);
  });

for (const screen of ["Bảng hàng", "Hôm nay"] as const)
  for (const [job, start] of Object.entries(JOBS))
    test(`${screen} · ${job}: Enter saves once however long it is held, Esc never closes the record`, async ({
      page,
    }, info) => {
      test.skip(!["1440", "360"].includes(info.project.name), "1440 and 360");
      await openUnit(page, screen);
      const opener = () =>
        job === "sửa"
          ? more(page)
          : head(page).getByRole("button", { name: label("AddListingOwner") });
      await start(page);
      await nameField(page).focus();
      await page.keyboard.press("Escape");
      await expect(cancel(page)).toHaveCount(0);
      await expect(opener()).toBeFocused();
      await expect(record(page)).toHaveAttribute("data-record-id", OWNED);

      await start(page);
      await part(page).getByLabel(label("OwnerPhone"), { exact: true }).fill("0900 000 098");
      await nameField(page).fill(NAME);
      await page.keyboard.press("Escape");
      await expect(question(page)).toBeVisible();
      await question(page).getByRole("button", { name: FRAME_COPY.discard.stay }).click();
      await expect(nameField(page)).toHaveValue(NAME);
      await expect(nameField(page)).toBeFocused();

      // Down again and again without up is how a browser hears a key that is held.
      for (let i = 0; i < 3; i += 1) await page.keyboard.down("Enter");
      await expect(slot(part(page), "owner-line").filter({ hasText: NAME })).toHaveCount(1);
      await expect(opener()).toBeFocused();
      for (let i = 0; i < 5; i += 1) await page.keyboard.down("Enter");
      await dungYen(page);
      expect(await owners(page), "a held key saved again").toHaveLength(1);
      await expect(cancel(page), "a held Enter opened a box by itself").toHaveCount(0);
      await expect(page.getByRole("menu")).toHaveCount(0);
      await page.keyboard.up("Enter");
      await expect(record(page)).toHaveAttribute("data-record-id", OWNED);
    });

const openContacts = async (page: Page, query: string) => {
  await page.goto(`/contacts?role=TeamLead${query}`);
  await regionReady(page);
  await pageReady(page);
  await dungYen(page);
};

test("a new contact: one button, as wide and as tall as that of a new unit", async ({ page }) => {
  /** The only button of the panel's foot, against the panel's own edges. */
  const box = async () => {
    const button = slot(page, "record-panel-foot").getByRole("button");
    await expect(button).toHaveCount(1);
    await dungYen(page);
    const panel = (await record(page).boundingBox())!;
    const own = (await button.boundingBox())!;
    return {
      left: Math.round(own.x - panel.x),
      right: Math.round(panel.x + panel.width - own.x - own.width),
      height: Math.round(own.height),
    };
  };
  await openContacts(page, "&them=1");
  const contact = await box();
  await page.goto("/inventory?role=ListAgent&them=1");
  await regionReady(page);
  await pageReady(page);
  expect(contact, "not the button of a new unit").toEqual(await box());
});

for (const form of ["nháp", "sửa"] as const)
  test(`contact, ${form}: Ctrl+Enter in the notes saves once`, async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440");
    await openContacts(page, form === "nháp" ? "&them=1" : `&record=${CONTACT}`);
    const body = slot(page, "contact-record");
    if (form === "sửa") await body.locator('[data-action="updateContact"]').click();
    else {
      await body.getByLabel(label("ContactFullName"), { exact: true }).fill(NAME);
      await body.getByRole("checkbox").first().click();
      await body.locator('[data-edit-field="phone-0"]').fill("0900 000 097");
    }
    const notes = body.locator('[data-edit-field="notes"]');
    await notes.fill("[Tên] ghi chú");
    await notes.press("Enter");
    await expect(notes, "Enter alone is a line").toHaveValue("[Tên] ghi chú\n");
    expect(await contacts(page)).toEqual([]);
    await notes.press("Control+Enter");
    await expect(body).toHaveAttribute("data-record-mode", "read");
    expect(await contacts(page)).toHaveLength(1);
  });

test("a number that dials looks like one, in light and dark", async ({ page }, info) => {
  test.skip(!["1440", "360"].includes(info.project.name), "1440 and 360");
  const look = (el: Locator) =>
    el.evaluate((a) => {
      const s = getComputedStyle(a);
      return { color: s.color, line: s.textDecorationLine, offset: s.textUnderlineOffset };
    });
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await openContacts(page, `&record=${CONTACT}`);
    await slot(page, "contact-reveal").click();
    const number = slot(page, "contact-phone").first();
    await expect(number).toHaveAttribute("href", /^tel:\d+$/);
    expect(await axe(page, '[data-slot="contact-record"]'), colorScheme).toEqual([]);
    const here = await look(number);
    expect(here.line).toContain("underline");
    await openUnit(page, "Bảng hàng");
    await more(page).click();
    await page.getByRole("menuitem", { name: label("RevealOwnerPhone") }).click();
    const theirs = slot(part(page), "owner-phone").locator("a").first();
    expect(here, "a number that dials reads as plain text").toEqual(await look(theirs));
  }
});

// NQF_SHOTS=<dir> saves the frames E4 looks at.
test.describe("shots · ", () => {
  test("frames of the row", async ({ page }, info) => {
    const dir = process.env["NQF_SHOTS"];
    test.skip(!dir, "only with NQF_SHOTS");
    test.skip(!["1440", "360"].includes(info.project.name), "1440 and 360");
    const width = info.project.name;
    await page.emulateMedia({ colorScheme: width === "360" ? "dark" : "light" });
    const shot = async (name: string) => {
      await dungYen(page);
      await chupAnh(page, { path: `${dir}/${name}-${width}.png` });
    };
    for (const [job, start] of Object.entries(JOBS)) {
      await openUnit(page, "Bảng hàng");
      await start(page);
      await part(page).scrollIntoViewIfNeeded();
      await shot(job === "sửa" ? "chu-nha-dang-sua" : "chu-nha-ghi-moi");
    }
    await openContacts(page, "&them=1");
    await shot("lien-he-moi");
    await openContacts(page, `&record=${CONTACT}`);
    await slot(page, "contact-reveal").click();
    await expect(slot(page, "contact-phone").first()).toBeVisible();
    await shot("lien-he-so-da-hien");
    await slot(page, "contact-record").locator('[data-action="updateContact"]').click();
    await shot("lien-he-dang-sua");
    await page.goto("/inventory?role=ListAgent&them=1");
    await regionReady(page);
    await pageReady(page);
    await shot("can-moi");
  });
});
