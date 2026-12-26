// decision:leave-unsaved-asks
// Row NQ-B (canh-mot-khoi-mot-kieu), E4, in a real browser on the sample company: the four places that used to drop
// typed words ask «Bỏ thay đổi?» first. Nine cases: the price at 360; an owner being added, an owner being edited and
// the message of a send at 360 and 1440; at 1440 an owner being added while «Thêm căn» (by the keyboard) or «Ghi cuộc
// gọi» is pressed. Each case: type, leave, each button of the question can be pressed, «Ở lại» keeps the words, leave
// again, «Bỏ thay đổi» goes where the press was going, and nothing was written. A tenth test shows that the three write
// counters count. An eleventh, at 360 and 1440: the page read again for a filter the grid itself wrote keeps what is typed.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { COPY_COPY } from "../../src/modules/sharing/ui/copy-text";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";

import { dungYen, pressAnswer } from "./dung-yen";
import { panelOf, stripOf, tickShown } from "./gui-link-chon";
import { isPhone, regionReady } from "./phone-list";
import { pageReady, suaTrang } from "./sua-trang";

/** A sample listing kept by the stand-in agent, with two sample owners (so-chu-nha.spec.ts). */
const OWNED = "4d415500-0001-4000-8000-000000000015";
/** A sample listing on offer, kept by the stand-in agent (ghi-cuoc-goi.spec.ts): its price can be edited. */
const ON_OFFER = "4d415500-0001-4000-8000-00000000001a";
/** A sample unit that may be sent (chep-cho-khach.spec.ts). */
const SENDABLE = "0703";
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const NAME = "[Tên] vừa gõ";
// A little over the sample price (3,83 tỷ): a change past 20 % is asked about again before it is saved.
const PRICE = "3,9 tỷ";
const READ_AGAIN = "[Tên] trang đã đọc lại";
const MESSAGE = "[Tên] gửi anh chị hai căn vừa xem";

const slot = (page: Page, name: string) => page.locator(`[data-slot="${name}"]`);
const record = (page: Page) => slot(page, "record-panel");
const closeRecord = (page: Page) => slot(page, "record-panel-close").click();
const question = (page: Page) =>
  page.getByRole("alertdialog", { name: FRAME_COPY.discard.title, exact: true });

/**
 * Every write asked for so far: requests to the API, and what the two sample doors were asked, which make no request.
 * Opening the edit of an owner shows the numbers as they are (`/reveal`): that is a read of the person, not a save.
 */
type Written = () => Promise<string[]>;
function countWrites(page: Page): Written {
  const sent: string[] = [];
  page.on("request", (r) => {
    const path = new URL(r.url()).pathname;
    if (!["GET", "HEAD"].includes(r.method()) && path.startsWith("/api/v1/"))
      sent.push(`${r.method()} ${path}`);
  });
  return async () => {
    const doors = await page.evaluate(() => {
      const w = window as unknown as { __sampleSaves?: unknown[]; __sampleOwnerCalls?: string[] };
      return {
        prices: (w.__sampleSaves ?? []).map(() => "listing"),
        owners: (w.__sampleOwnerCalls ?? []).filter((c) => !c.startsWith("GET ")),
      };
    });
    return [...sent, ...doors.prices, ...doors.owners].filter((w) => !w.endsWith("/reveal"));
  };
}

async function openRecord(page: Page, id: string): Promise<void> {
  // The sample company has no database, so its fee schedule is not read: the default schedule stands in for it.
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.goto(`/inventory?role=ListAgent&record=${id}`);
  await regionReady(page);
  await pageReady(page);
  await expect(record(page)).toHaveAttribute("data-record-id", id);
  await dungYen(page);
}

/** One place where words are typed: how to get there, the field, and what is typed in it. */
interface Place {
  open(page: Page): Promise<void>;
  field(page: Page): ReturnType<Page["locator"]>;
  text: string;
}

const PLACES = {
  "sửa giá": {
    open: async (page) => {
      await openRecord(page, ON_OFFER);
      await record(page).locator('[data-slot="quick-edit-price-tap"]').click();
    },
    field: (page) => slot(page, "quick-edit-price-input"),
    text: PRICE,
  },
  "ghi chủ nhà": {
    open: async (page) => {
      await openRecord(page, OWNED);
      await slot(page, "record-owner")
        .getByRole("button", { name: label("AddListingOwner") })
        .click();
    },
    field: (page) => slot(page, "owner-form").getByLabel(label("OwnerName"), { exact: true }),
    text: NAME,
  },
  "sửa chủ nhà": {
    open: async (page) => {
      await openRecord(page, OWNED);
      const part = slot(page, "record-owner");
      const line = part.locator('[data-slot="owner-line"]').first();
      const name = (await line.locator("span").first().textContent())!.trim();
      await part.getByRole("button", { name: OWNER_COPY.moreOn(name) }).click();
      await page.getByRole("menuitem", { name: label("Edit"), exact: true }).click();
    },
    field: (page) => slot(page, "owner-edit").getByLabel(label("OwnerName"), { exact: true }),
    text: NAME,
  },
  "lời nhắn": {
    open: async (page) => {
      const phone = isPhone(page);
      // A phone shares files and folds the message behind its button; a computer copies and shows it at once.
      await page.addInitScript((shares) => {
        const as = (value: unknown) => ({ configurable: true, value });
        Object.defineProperty(navigator, "share", as(shares ? async () => {} : undefined));
        Object.defineProperty(navigator, "canShare", as(shares ? () => true : undefined));
      }, phone);
      await page.goto("/inventory?role=BuyerAgent");
      await regionReady(page);
      await pageReady(page);
      await tickShown(page, SENDABLE);
      await stripOf(page, phone)
        .getByRole("button", { name: SEND_COPY.sendToCustomer(1) })
        .click();
      await expect(panelOf(page)).toBeVisible();
      if (phone) await page.getByRole("button", { name: COPY_COPY.addMessage }).click();
    },
    field: (page) => page.getByLabel(COPY_COPY.messageWithAll),
    text: MESSAGE,
  },
} satisfies Record<string, Place>;

/** One case: the place, the widths, the press that leaves it, and what stands on the screen once the words are dropped. */
interface Case {
  at: keyof typeof PLACES;
  widths: readonly string[];
  way: string;
  leave(page: Page): Promise<void>;
  gone(page: Page): Promise<void>;
}

const recordClosed = async (page: Page) => {
  await expect(record(page)).toHaveCount(0);
  expect(new URL(page.url()).searchParams.has("record")).toBe(false);
};

const CASES: readonly Case[] = [
  {
    at: "sửa giá",
    widths: ["360"],
    way: "bấm ra ngoài",
    leave: (page) => page.mouse.click(10, 10),
    gone: async (page) => {
      await expect(slot(page, "quick-edit-price")).toHaveCount(0);
      // Only the sheet closes: the record under it stays.
      await expect(record(page)).toHaveAttribute("data-record-id", ON_OFFER);
    },
  },
  {
    at: "ghi chủ nhà",
    widths: ["360", "1440"],
    way: "đóng hồ sơ",
    leave: closeRecord,
    gone: recordClosed,
  },
  {
    at: "sửa chủ nhà",
    widths: ["360", "1440"],
    way: "Esc",
    leave: async (page) => {
      await PLACES["sửa chủ nhà"].field(page).focus();
      await page.keyboard.press("Escape");
    },
    gone: recordClosed,
  },
  {
    at: "lời nhắn",
    widths: ["360", "1440"],
    way: "đóng ngăn gửi",
    leave: closeRecord,
    gone: async (page) => {
      await expect(slot(page, "copy-panel")).toHaveCount(0);
    },
  },
  {
    at: "ghi chủ nhà",
    widths: ["1440"],
    way: "Thêm căn",
    // The open record lies over the end of the page head, where the button stands: the mouse does not reach it there, the
    // keyboard does (the record does not hold focus).
    leave: (page) => slot(page, "create-listing").press("Enter"),
    gone: async (page) => {
      await expect(record(page)).toHaveAttribute("data-record-mode", "draft");
    },
  },
  {
    at: "ghi chủ nhà",
    widths: ["1440"],
    way: "Ghi cuộc gọi",
    leave: (page) => slot(page, "record-call-open").click(),
    gone: async (page) => {
      await expect(slot(page, "call-mode")).toBeVisible();
      await expect(record(page)).toHaveAttribute("data-record-id", OWNED);
      await expect(slot(page, "owner-form")).toHaveCount(0);
    },
  },
];

/** The question stands above everything: the middle of each of its buttons belongs to that button. */
async function pressable(page: Page): Promise<void> {
  await expect(question(page)).toBeVisible();
  await dungYen(page);
  for (const name of ["record-leave-stay", "record-leave-drop"]) {
    const own = await slot(page, name).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return at !== null && (at === el || el.contains(at));
    });
    expect(own, `${name} is covered`).toBe(true);
  }
}

async function clean(page: Page): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    const found = await new AxeBuilder({ page })
      .withTags(AXE_TAGS)
      .include('[data-slot="record-leave"]')
      .analyze();
    expect(
      found.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`),
      colorScheme,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test.describe("typed words are asked about before they are dropped (NQ-B)", () => {
  for (const { at, widths, way, leave, gone } of CASES)
    test(`${at} × ${way}`, async ({ page }, info) => {
      test.skip(!widths.includes(info.project.name), widths.join(" and "));
      const written = countWrites(page);
      const { open, field, text }: Place = PLACES[at];
      await open(page);
      await expect(field(page)).toBeVisible();
      await field(page).fill(text);
      await dungYen(page);

      await leave(page);
      await pressable(page);
      await clean(page);
      await question(page).getByRole("button", { name: FRAME_COPY.discard.stay }).click();
      await expect(question(page)).toHaveCount(0);
      await expect(field(page)).toHaveValue(text);

      await dungYen(page);
      await leave(page);
      await pressable(page);
      await pressAnswer(question(page).getByRole("button", { name: FRAME_COPY.discard.discard }));
      await expect(question(page)).toHaveCount(0);
      await gone(page);
      expect(await written(), "a dropped edit was written").toEqual([]);
    });

  test("control: the counters count one saved price, one saved owner and one request", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "360", "360");
    const written = countWrites(page);

    await PLACES["sửa giá"].open(page);
    await PLACES["sửa giá"].field(page).fill(PRICE);
    await slot(page, "quick-edit-save").click();
    await expect(slot(page, "quick-edit-price")).toHaveCount(0);
    expect(await written()).toEqual(["listing"]);

    // A new page load: the sample doors count from nothing again.
    await PLACES["sửa chủ nhà"].open(page);
    await PLACES["sửa chủ nhà"].field(page).fill(NAME);
    await slot(page, "owner-edit").getByRole("button", { name: OWNER_COPY.save }).click();
    await expect(slot(page, "owner-edit")).toHaveCount(0);
    expect(await written()).toEqual([expect.stringMatching(/^PATCH /)]);

    // The send panel writes nothing by itself: a request made by hand shows that one would be seen.
    await PLACES["lời nhắn"].open(page);
    await page.route("**/api/v1/control", (route) => route.fulfill({ json: {} }));
    await page.evaluate(() => fetch("/api/v1/control", { method: "POST" }));
    expect(await written()).toEqual(["POST /api/v1/control"]);
  });
});

test.describe("the page read again for the filter the grid wrote (NQ-B)", () => {
  test("a status picked, a call logged, words typed while the page is read: the words and the list stay", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    await openRecord(page, ON_OFFER);
    await closeRecord(page);
    await expect(record(page)).toHaveCount(0);
    await slot(page, "status-menu").filter({ visible: true }).first().click();
    await page
      .getByRole("menuitemradio", { name: new RegExp(`^${statusLabel("Active")}`) })
      .click();
    await expect(page).toHaveURL(/[?&]status=Active/);
    await regionReady(page);
    // The list is marked, so a list drawn anew is told from this one.
    const region = page.locator('[data-slot="data-region"]').filter({ visible: true });
    await suaTrang(region, (el) => el.setAttribute("data-same-list", ""));

    // The phone's sheet saves at the real door, which has no database here: it is answered as saved.
    await page.route(`**/api/v1/listings/${ON_OFFER}`, (route) =>
      route.fulfill({ json: { listing: { id: ON_OFFER, version: 2 } } }),
    );
    // The answer of the page read again waits until the words are typed: on a slow line it comes that late. It carries
    // another title, so the case sees when the page has taken it.
    let asked = 0;
    let release = () => {};
    const typed = new Promise<void>((ok) => (release = ok));
    await page.route(/\/inventory\?.*_rsc=/, async (route) => {
      if (route.request().headers()["next-router-prefetch"]) return route.continue();
      asked++;
      await typed;
      const response = await route.fetch();
      const body = (await response.text()).replaceAll(`"${label("Inventory")}"`, `"${READ_AGAIN}"`);
      await route.fulfill({ response, body });
    });
    await page
      .locator(`[data-record-open="${ON_OFFER}"]`)
      .filter({ visible: true })
      .first()
      .click();
    await expect(record(page)).toHaveAttribute("data-record-id", ON_OFFER);
    await dungYen(page);
    await slot(page, "record-call-open").click();
    await page.locator('[data-call-choice="keep"]').click();
    if (isPhone(page))
      await page.getByRole("dialog").last().getByRole("button", { name: CALL_COPY.save }).click();
    else await slot(page, "call-save").click();
    await expect.poll(() => asked, { message: "the page was not read again" }).toBeGreaterThan(0);

    await slot(page, "record-owner")
      .getByRole("button", { name: label("AddListingOwner") })
      .click();
    const name = slot(page, "owner-form").getByLabel(label("OwnerName"), { exact: true });
    await name.fill(NAME);
    release();
    await expect(slot(page, "page-header").locator("h1")).toHaveText(READ_AGAIN);
    await expect(name, "read again, the words went").toHaveValue(NAME, { timeout: 1000 });
    await expect(region, "the list was drawn anew").toHaveAttribute("data-same-list", "");
    await expect(page).toHaveURL(/[?&]status=Active/);
    await expect(slot(page, "status-menu").filter({ visible: true }).first()).toHaveAttribute(
      "data-lit",
      "Active",
    );
  });
});
