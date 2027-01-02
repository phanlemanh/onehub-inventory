// decision:leave-unsaved-asks
// Row NQ-B (canh-mot-khoi-mot-kieu), E4, in a real browser on the sample company: the four places that used to drop
// typed words ask «Bỏ thay đổi?» first. Nine cases: the price at 360; an owner being added, an owner being edited and
// the message of a send at 360 and 1440; at 1440 an owner being added while «Thêm căn» (by the keyboard) or «Ghi cuộc
// gọi» is pressed. Each case: type, leave, each button of the question can be pressed, «Ở lại» keeps the words, leave
// again, «Bỏ thay đổi» goes where the press was going, and nothing was written. A tenth test shows that the three write
// counters count. An eleventh, at 360 and 1440: the page read again for a filter the grid itself wrote keeps what is typed.
// The last group: a double press beside the question, or on «Ở lại», at four paces, presses nothing under it; nor does one
// press beside the question of the erase box. Its controls: a press of its own, one at another place, two in an open menu.
import AxeBuilder from "@axe-core/playwright";
import { test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { statusLabel } from "../../src/lib/format";
import { label } from "../../src/modules/company-config";
import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { SAMPLE_NAME_PREFIX, SAMPLE_NAME_SUFFIX } from "../../src/modules/contacts/sample";
import { OWNER_COPY } from "../../src/modules/contacts/ui/owner-copy";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings/sample";
import { CALL_COPY } from "../../src/modules/listings/ui/record-parts/call-copy";
import { COPY_COPY } from "../../src/modules/sharing/ui/copy-text";
import { SEND_COPY } from "../../src/modules/sharing/ui/send-copy";

import { answerable, dungYen, pressAnswer } from "./dung-yen";
import { expect, pacedFinger, pacedMouse, SLOW, slowed } from "./hai-cu";
import { panelOf, stripOf, tickShown } from "./gui-link-chon";
import { isPhone, regionReady } from "./phone-list";
import { pageReady, suaTrang, themKieu } from "./sua-trang";

/** A sample listing kept by the stand-in agent, with two sample owners (so-chu-nha.spec.ts). */
const OWNED = "4d415500-0001-4000-8000-000000000015";
/** A sample listing on offer, kept by the stand-in agent (ghi-cuoc-goi.spec.ts): its price can be edited. */
const ON_OFFER = "4d415500-0001-4000-8000-00000000001a";
/** A sample unit that may be sent (chep-cho-khach.spec.ts). */
const SENDABLE = "0703";
const { listings: SAMPLE } = buildSampleListings({
  companyId: SAMPLE_COMPANY.id,
  units: sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) })),
});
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

/** A sample contact who may be erased: the viewer keeps them and they own no unit. */
const ERASABLE = `${SAMPLE_NAME_PREFIX} ${label("Buyer")} 02${SAMPLE_NAME_SUFFIX}`;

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
    // Row NQ-F: Esc in the box is «Thôi» of the box, and the record stays.
    gone: async (page) => {
      await expect(slot(page, "owner-edit")).toHaveCount(0);
      await expect(record(page)).toHaveAttribute("data-record-id", OWNED);
    },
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
    await slot(page, "record-owner").getByRole("button", { name: OWNER_COPY.save }).click();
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

    // The phone's sheet saves at the real door, which has no database here: it is answered as saved, with the whole unit as
    // the server answers a call, for the list and the record take it over.
    const unit = SAMPLE.find((l) => l.id === ON_OFFER);
    expect(unit, "the sample unit on offer").toBeDefined();
    await page.route(`**/api/v1/listings/${ON_OFFER}`, (route) =>
      route.fulfill({
        json: { listing: { ...unit, lastConfirmedAt: new Date().toISOString(), version: 2 } },
      }),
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

// The question about typed words stands over the page: a press on its backdrop, or on «Ở lại», puts it away and uncovers
// what was under it. The second press of a double click then lands there, on «Lưu» or on «Xoá tên và số»
// (src/components/candidate/second-press.ts), and nobody asked for that.
test.describe("a double press on the question presses nothing under it (NQ-B)", () => {
  // On a page slowed CPU_RATE times too (_acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh hai-lan-bam); unset, as it is.
  test.beforeEach(({ page }, info) => slowed(page, info));
  /** From a quick double click to a slow double tap. */
  const GAPS = [90, 157, 250, 400];
  /** And right before the pause ends: only where the time is written into the presses, for no machine waits that exactly. */
  const PACES = [...GAPS, 590];
  /** A button by its name, also while the question hides the page under it from the accessibility tree. */
  const hiddenToo = (within: Locator, name: string) =>
    within.getByRole("button", { name, exact: true, includeHidden: true });
  const SAVED: Record<string, Place & { widths: readonly string[]; save(page: Page): Locator }> = {
    "sửa giá": {
      ...PLACES["sửa giá"],
      widths: ["360"],
      save: (page) => slot(page, "quick-edit-save"),
    },
    "sửa căn": {
      open: async (page) => {
        await openRecord(page, ON_OFFER);
        await slot(page, "record-edit").click();
      },
      field: (page) => page.locator("#record-edit-listPrice"),
      text: PRICE,
      widths: ["360", "1440"],
      save: (page) => slot(page, "record-edit-save"),
    },
    "sửa chủ nhà": {
      ...PLACES["sửa chủ nhà"],
      widths: ["360", "1440"],
      // Of either job, it stands in the head of the part, not in the form (row NQ-F).
      save: (page) => hiddenToo(slot(page, "record-owner"), OWNER_COPY.save),
    },
    "ghi chủ nhà": {
      ...PLACES["ghi chủ nhà"],
      widths: ["360", "1440"],
      save: (page) => hiddenToo(slot(page, "record-owner"), OWNER_COPY.save),
    },
  };
  type Spot = { x: number; y: number };
  const middle = async (el: Locator): Promise<Spot> => {
    const box = (await el.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  /** Two presses at one place, `gap` apart; `wait` is how long the machine takes between them, whatever the presses say. */
  const twice = async (page: Page, spot: Spot, gap: number, wait = gap) => {
    const press = await pacedMouse(page);
    await press(spot);
    await page.waitForTimeout(wait);
    await press(spot, gap);
    // Long enough for a save that left to be seen, and for the next press to be one of its own.
    await page.waitForTimeout(OWN_PRESS_MS + 100);
  };
  /** How often the button itself was pressed: a form that refuses to save counts too. */
  const counted = async (page: Page, button: Locator) => {
    await suaTrang(button, (el) =>
      el.addEventListener("click", () => {
        const w = window as unknown as { __pressed?: number };
        w.__pressed = (w.__pressed ?? 0) + 1;
      }),
    );
    return () => page.evaluate(() => (window as unknown as { __pressed?: number }).__pressed ?? 0);
  };
  /**
   * Where `el` can be pressed beside the open question, read as it is drawn now: how tall the question is, and so how much of
   * the button it lies over, differs from one machine to the next. The place nearest the middle and the lowest one, one
   * place when they are the same, none when the question lies over the whole button.
   */
  const besideQuestion = (el: Locator): Promise<Spot[]> =>
    el.evaluate((button) => {
      const b = button.getBoundingClientRect();
      const x = b.x + b.width / 2;
      const free: number[] = [];
      for (let y = Math.ceil(b.top) + 2; y <= Math.floor(b.bottom) - 2; y += 1)
        if (!document.elementFromPoint(x, y)?.closest('[role="alertdialog"]')) free.push(y);
      if (free.length === 0) return [];
      const from = (y: number) => Math.abs(y - (b.top + b.height / 2));
      const near = free.reduce((a, y) => (from(y) < from(a) ? y : a));
      return [...new Set([near, free.at(-1)!])].map((y) => ({ x, y }));
    });
  /** Whether the place lies within `el` and beside the question now, right before it is pressed. */
  const stillBeside = (el: Locator, spot: Spot) =>
    el.evaluate((button, { x, y }) => {
      const b = button.getBoundingClientRect();
      const within = x > b.left && x < b.right && y > b.top && y < b.bottom;
      const asked = document.querySelector('[role="alertdialog"]')!.getBoundingClientRect();
      const inQuestion = x >= asked.left && x <= asked.right && y >= asked.top && y <= asked.bottom;
      return within && !inQuestion;
    }, spot);
  /** Whether a press at the place is one on `el`, with nothing over it. */
  const reaches = (el: Locator, spot: Spot) =>
    el.evaluate((button, { x, y }) => button.contains(document.elementFromPoint(x, y)), spot);
  const isBackdrop = (page: Page, { x, y }: Spot) =>
    page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x!, y!)?.matches("[data-slot$=overlay], [data-slot$=backdrop]"),
      [x, y],
    );

  /** Every control pressed outside the question, by its slot or its words: under it, the second press must reach none. */
  const reached = async (page: Page) => {
    await suaTrang(page.locator("body"), (body) => {
      const w = window as unknown as { __reached: string[] };
      w.__reached = [];
      body.ownerDocument.addEventListener(
        "click",
        ({ target }) => {
          const at = (target as Element).closest<HTMLElement>(
            "a, button, input, textarea, [role=option], [role=tab], [role=menuitem]",
          );
          if (at && !at.closest('[data-slot="record-leave"]'))
            w.__reached.push(at.dataset["slot"] ?? at.textContent?.trim() ?? at.tagName);
        },
        true,
      );
    });
    return () => page.evaluate(() => (window as unknown as { __reached: string[] }).__reached);
  };
  /** Whether a press here puts the question away: on its backdrop, or on «Ở lại». */
  const putsAway = async (page: Page, spot: Spot) =>
    (await isBackdrop(page, spot)) ||
    (await page.evaluate(
      ([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('[data-slot="record-leave-stay"]'),
      [spot.x, spot.y],
    ));

  for (const [at, { open, field, text, widths, save }] of Object.entries(SAVED))
    test(`${at}: neither beside the question nor on «Ở lại», at any pace`, async ({
      page,
    }, info) => {
      test.skip(!widths.includes(info.project.name), widths.join(" and "));
      test.setTimeout(150_000 * SLOW);
      const written = countWrites(page);
      const stay = question(page).getByRole("button", { name: FRAME_COPY.discard.stay });
      const begin = async () => {
        await open(page);
        await expect(field(page)).toBeVisible();
        await field(page).fill(text);
        return { presses: await counted(page, save(page)), others: await reached(page) };
      };
      let now = await begin();

      // Every pace and both places are tried before anything is said, so that one fault does not hide another. A press that
      // went through changed the page: the next try begins again from the start.
      const wrong: string[] = [];
      for (const on of ["save", "stay"] as const)
        for (const gap of PACES) {
          await save(page).scrollIntoViewIfNeeded();
          await field(page).focus();
          await page.keyboard.press("Escape");
          await expect(question(page)).toBeVisible();
          await dungYen(page);
          const spot = await middle(on === "stay" ? stay : save(page));
          expect(await putsAway(page, spot), "a press there does not put the question away").toBe(
            true,
          );
          const before = { others: await now.others(), written: await written() };
          await twice(page, spot, gap);
          const under = (await now.others()).slice(before.others.length);
          const sent = (await written()).slice(before.written.length);
          if (under.length > 0 || sent.length > 0) {
            wrong.push(`on ${on}, ${gap} ms apart: pressed ${under.join(", ")}; saved ${sent}`);
            now = await begin();
            continue;
          }
          await expect(question(page)).toHaveCount(0);
          await expect(field(page)).toHaveValue(text);
          await page.waitForTimeout(OWN_PRESS_MS);
        }
      expect(wrong, "the second press went through the question").toEqual([]);

      const { x, y } = await middle(save(page));
      await page.mouse.click(x, y);
      expect(await now.presses(), "a press of its own on «Lưu» is lost").toBe(1);
    });

  // The machine takes as long in both: only the time written into the second press differs. Were it not read, both would end alike.
  for (const [gap, counts] of [
    [590, 0],
    [610, 1],
  ] as const)
    test(`the page goes by the time of the press: ${gap} ms apart, however late it comes, «Lưu» is pressed ${counts} times`, async ({
      page,
    }, info) => {
      test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
      const { open, field, text, save } = SAVED["sửa căn"]!;
      await open(page);
      await field(page).fill(text);
      const presses = await counted(page, save(page));
      await save(page).scrollIntoViewIfNeeded();
      await field(page).focus();
      await page.keyboard.press("Escape");
      await expect(question(page)).toBeVisible();
      await dungYen(page);
      const spot = await middle(save(page));
      expect(await putsAway(page, spot), "the first press closes nothing").toBe(true);
      await twice(page, spot, gap, 900);
      expect(
        await presses(),
        counts
          ? "a press of its own on «Lưu» is lost"
          : "the second press went through the question",
      ).toBe(counts);
    });

  test("a press at once at another place counts: × asks again", async ({ page }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    const { open, field, text, save } = SAVED["sửa chủ nhà"]!;
    await open(page);
    await field(page).fill(text);
    await save(page).scrollIntoViewIfNeeded();
    await dungYen(page);
    await closeRecord(page);
    await expect(question(page)).toBeVisible();
    await dungYen(page);
    const { x, y } = await middle(save(page));
    const close = await middle(slot(page, "record-panel-close"));
    expect(await putsAway(page, { x, y }), "the first press closes nothing").toBe(true);
    const press = await pacedMouse(page);
    await press({ x, y });
    await page.waitForTimeout(150);
    await press(close, 150);
    await expect(question(page), "a press of its own is lost").toBeVisible();
  });

  test("after a press beside a menu closes it, the next one at once counts, at another place and at the same", async ({
    page,
  }, info) => {
    test.skip(!["360", "1440"].includes(info.project.name), "360 and 1440");
    const call = slot(page, "record-call-open");
    const started = page.locator('[data-call-choice="keep"]');
    /**
     * The record with its «…» open, and one press beside the menu, on no control: a control there would take that press too (the
     * library closes the menu as the press goes down, and the rest of it lands on what stands there). `near`: right above
     * the call button, close enough to be the same place; otherwise anywhere in the record well away from it.
     */
    const closeMenu = async (near: boolean) => {
      await openRecord(page, ON_OFFER);
      await slot(page, "record-more").getByRole("button").click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      await dungYen(page);
      const spot = await page.evaluate((near) => {
        const at = (el: Element | null) => el!.getBoundingClientRect();
        const [panel, button, menu] = [
          at(document.querySelector('[data-slot="record-panel"]')),
          at(document.querySelector('[data-slot="record-call-open"]')),
          at(document.querySelector('[role="menu"]')),
        ];
        const layer = document.querySelector<HTMLElement>(
          "[role=presentation][data-base-ui-inert]",
        );
        /** What stands at a place under the layer the library lays beneath an open menu. */
        const under = (x: number, y: number) =>
          document.elementsFromPoint(x, y).find((el) => el !== layer && !el.contains(layer));
        const away = (r: DOMRect, x: number, y: number) =>
          Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom);
        const blank = (x: number, y: number) => {
          const el = under(x, y);
          return (
            away(menu, x, y) > 4 &&
            !!el?.closest('[data-slot="record-panel"]') &&
            !el.closest('a, button, input, textarea, [role="button"], [role="tab"], [tabindex="0"]')
          );
        };
        const middle = button.left + button.width / 2;
        if (near) {
          const spot = { x: middle, y: button.top - 6 };
          return blank(spot.x, spot.y) ? spot : null;
        }
        for (let y = panel.bottom - 8; y > panel.top + 8; y -= 8)
          for (let x = panel.left + 8; x < panel.right - 8; x += 8)
            if (away(button, x, y) > 60 && blank(x, y)) return { x, y };
        return null;
      }, near);
      expect(spot, "no empty place beside the menu").not.toBeNull();
      const press = await pacedMouse(page);
      await press(spot!);
      const left = await page.evaluate(() => ({
        menu: !!document.querySelector('[role="menu"]:not([data-closed])'),
        record: !!document.querySelector('[data-slot="record-panel"]'),
      }));
      expect(left, "the press did not close the menu alone").toEqual({ menu: false, record: true });
      return { spot: spot!, press };
    };

    const other = await closeMenu(false);
    await page.waitForTimeout(90);
    await other.press(await middle(call), 90);
    await expect(started, "a press at once at another place is lost").toBeVisible();
    // The button was in sight all along: the first press only closed the menu, the second is meant for it.
    const same = await closeMenu(true);
    await page.waitForTimeout(90);
    await same.press({ x: same.spot.x, y: same.spot.y + 12 }, 90);
    await expect(started, "a press on a button in sight is lost").toBeVisible();
  });

  test("two quick presses in a menu that stays open both count", async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "1440: a phone has no such menu");
    await page.goto("/inventory?role=ListAgent");
    await regionReady(page);
    await pageReady(page);
    await slot(page, "display-menu").filter({ visible: true }).click();
    const item = page.getByRole("menuitemcheckbox").last();
    await expect(item).toBeVisible();
    await dungYen(page);
    const was = await item.getAttribute("aria-checked");
    const spot = await middle(item);
    const press = await pacedMouse(page);
    await press(spot);
    await page.waitForTimeout(90);
    expect(await item.getAttribute("aria-checked"), "the first press did nothing").not.toBe(was);
    await press(spot, 90);
    await expect(item, "the second press in an open menu is lost").toHaveAttribute(
      "aria-checked",
      was!,
    );
  });

  test("the question of the erase box covers it: one press beside it erases nobody, nor do two", async ({
    page,
  }, info) => {
    test.skip(!["360", "414", "1440"].includes(info.project.name), "360, 414 and 1440");
    test.setTimeout(150_000 * SLOW);
    const calls = () =>
      page.evaluate(
        () => (window as unknown as { __sampleContactCalls?: string[] }).__sampleContactCalls ?? [],
      );
    const box = slot(page, "contact-erase");
    const erase = hiddenToo(box, label("EraseContactPersonalData"));
    const day = box.getByLabel(label("EraseRequestedOn"), { exact: true });
    const begin = async () => {
      await page.goto("/contacts?role=TeamLead");
      await regionReady(page);
      await pageReady(page);
      // The badge of the dev server lies over the foot of a box on a phone.
      await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
      await page.getByLabel(`Lọc cột ${label("ContactFullName")}`).fill(ERASABLE);
      await page
        .getByRole("button", { name: `Việc với ${ERASABLE}` })
        .first()
        .click();
      await page.getByRole("menuitem", { name: label("EraseContactPersonalData") }).click();
      await answerable(erase);
      await day.fill("2026-01-02");
    };
    await begin();
    /** The question over the box, and where the button under it can be pressed beside the question. */
    const ask = async () => {
      await box.getByRole("button", { name: FRAME_COPY.confirm.cancel }).click();
      await expect(question(page)).toBeVisible();
      await dungYen(page);
      return besideQuestion(erase);
    };
    // Said at the end, as above: that the button is not covered, and whether the presses there erased somebody.
    const wrong: string[] = [];
    const PRESSES = [null, ...PACES];
    /** How many times each place was pressed. */
    const pressed = { near: 0, lowest: 0 };
    /** How many places the question left free, each time it was read. */
    const free = new Set<number>();
    for (const [nth, place] of (["near", "lowest"] as const).entries())
      for (const gap of PRESSES) {
        const pace = gap === null ? "one press" : `two, ${gap} ms apart`;
        let spot: Spot | undefined;
        // The page may move between the reading and the press: read once more, and then it is said.
        for (let again = 0; again < 2 && !spot; again += 1) {
          if (again > 0) await begin();
          const spots = await ask();
          free.add(spots.length);
          const at = spots[nth];
          if (at && (await stillBeside(erase, at))) spot = at;
        }
        if (!spot) {
          // At 414 the question lies over all but the foot of the button: one place there may be all there is.
          if (info.project.name !== "414" || place === "near" || gap !== null)
            wrong.push(`${place}, ${pace}: no place on the button beside the question`);
          await begin();
          if (gap === null) break;
          continue;
        }
        const how = `${place}, at ${Math.round(spot.x)}, ${Math.round(spot.y)}, ${pace}`;
        if (!(await isBackdrop(page, spot))) wrong.push(`${how}: the button is not covered`);
        if (gap === null) {
          await page.mouse.click(spot.x, spot.y);
          await page.waitForTimeout(OWN_PRESS_MS + 100);
        } else await twice(page, spot, gap);
        pressed[place] += 1;
        const erased = (await calls()).length > 0;
        const stays = (await question(page).count()) > 0;
        if (erased || stays) {
          wrong.push(`${how}: ${erased ? "erased" : "the question stays"}`);
          await begin();
          continue;
        }
        await expect(day).toHaveValue("2026-01-02");
        // With the question gone, the same place is the button itself: it was the question that kept the presses from it.
        expect(await reaches(erase, spot), `${how}: that place is not the button`).toBe(true);
      }
    expect(wrong, "a press beside the question reached the erase button").toEqual([]);
    const all = PRESSES.length;
    expect(
      pressed,
      `each place takes every pace; the question left ${[...free].join(" or ")} place(s) free`,
    ).toEqual({
      near: all,
      lowest: info.project.name === "414" && pressed.lowest === 0 ? 0 : all,
    });
    const { x, y } = await middle(erase);
    await page.mouse.click(x, y);
    await expect.poll(calls, { message: "a press of its own is lost" }).toHaveLength(1);
  });

  test.describe("with a finger", () => {
    test.use({ hasTouch: true });
    test("one tap beside the question does not go through to «Lưu», nor do two", async ({
      page,
    }, info) => {
      test.skip(info.project.name !== "360", "360");
      const written = countWrites(page);
      const { open, field, text, save } = SAVED["sửa giá"]!;
      await open(page);
      await field(page).fill(text);
      const presses = await counted(page, save(page));
      for (const gap of [null, ...GAPS]) {
        await field(page).focus();
        await page.keyboard.press("Escape");
        await expect(question(page)).toBeVisible();
        await dungYen(page);
        const spot = await middle(save(page));
        const press = await pacedFinger(page);
        await press(spot);
        if (gap !== null) {
          await page.waitForTimeout(gap);
          await press(spot, gap);
        }
        await page.waitForTimeout(OWN_PRESS_MS + 100);
        expect(
          await presses(),
          `«Lưu» pressed by ${gap === null ? "one tap" : `two, ${gap} ms`}`,
        ).toBe(0);
        expect(await written()).toEqual([]);
        await expect(question(page)).toHaveCount(0);
        await expect(field(page)).toHaveValue(text);
      }
    });
  });
});
