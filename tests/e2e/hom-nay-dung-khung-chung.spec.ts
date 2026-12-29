// decision:wcag-aa
// decision:no-sideways-scroll
// Row hom-nay-dung-khung-chung on the sample company, what only a browser shows: beside Today's list a call is recorded and an
// owner is written to in the one record frame of the app, with no backdrop and no row under it (AC-1); nothing typed goes as
// the width passes 768 (AC-5, for Today; the record's own bodies are in qua-moc-768.spec.ts); the sheet of a phone fits any
// screen (AC-7); a narrow list still has one frame (AC-8); and the whole way by keyboard, with axe in light and dark (AC-12).
// The list, the saved call and its history are measured with a database elsewhere: here the save's answer is made up.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { defaultFeeSchedule } from "../../src/modules/company-config/fee-schedule";
import { sampleUnits, subdivisionNameOf } from "../../src/modules/catalog/sample";
import { SAMPLE_COMPANY, buildSampleListings } from "../../src/modules/listings/sample";

import { dungYen } from "./dung-yen";
import { askView } from "./nhan-chu-nha-trang-thai";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, themKieu } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** A sample listing on offer, kept by the viewer: the inventory's own case of a call (ghi-cuoc-goi.spec.ts). */
const KEPT = "4d415500-0001-4000-8000-00000000001a";
const NOTE = "[Tên] hẹn gọi lại chiều mai";
const HIGH = 900;
/** From the window's edges to the list, with the App Shell's second column folded: a window of 768 has a list of 656. */
const AROUND = 112;

const { listings: SAMPLE } = buildSampleListings({
  companyId: SAMPLE_COMPANY.id,
  units: sampleUnits().map((u) => ({ ...u, subdivisionName: subdivisionNameOf(u) })),
});

const width = (page: Page) => page.viewportSize()?.width ?? 0;
const frame = (page: Page) => page.locator('[data-slot="record-panel"]');
const calling = (page: Page) => page.locator('[data-slot="call-mode"]');
const results = (page: Page) => frame(page).locator('[data-slot="call-result"]');
const field = (page: Page, name: string) => page.locator(`[data-call-field="${name}"]`);
const sheet = (page: Page) => page.locator('[data-slot="sheet-content"][data-side="bottom"]');
const list = (page: Page) => page.locator("[data-record-region]");
const asked = (page: Page) =>
  page.locator('[data-slot="record-leave"], [data-slot="discard-changes"]');
const askBox = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });
/** The rows' buttons, in the order the list shows them. */
const callers = (page: Page) => page.getByRole("button", { name: /^Ghi cuộc gọi · / });
const writers = (page: Page) => page.getByRole("button", { name: /^Nhắn · / });
const dialers = (page: Page) => page.getByRole("button", { name: /^(Gọi|Chưa có số chủ nhà) · / });

/** Whatever darkens the page behind a box, or stands at its right as a second panel. */
const over = (page: Page) =>
  page.locator(
    '[data-slot$="overlay"]:visible, [data-slot$="backdrop"]:visible, [data-slot="sheet-content"]:visible',
  );

interface Sent {
  calls: string[];
  messages: string[];
}

/** Today with its doors answered here: the call saved, the question's conversation, and no number dialled. */
async function openToday(page: Page, query = "role=ListAgent"): Promise<Sent> {
  const sent: Sent = { calls: [], messages: [] };
  await page
    .context()
    .addCookies([{ name: "app_shell_cot2", value: "0", url: "http://127.0.0.1" }]);
  await page.route("**/api/v1/company/fee-schedule", (route) =>
    route.fulfill({ json: { items: defaultFeeSchedule() } }),
  );
  await page.route(/\/api\/v1\/listings\/[^/]+$/, (route) => {
    const request = route.request();
    if (request.method() !== "PATCH") return route.continue();
    const id = new URL(request.url()).pathname.split("/").at(-1)!;
    const listing = SAMPLE.find((l) => l.id === id);
    sent.calls.push(request.postData() ?? "");
    return route.fulfill({
      json: { listing: { ...listing, version: 2, lastConfirmedAt: new Date().toISOString() } },
    });
  });
  await page.route("**/api/v1/messaging/**", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: askView() });
    sent.messages.push(route.request().url());
    return route.fulfill({ status: 500, json: { error: "x" } });
  });
  await page.goto(`/?${query}`);
  await pageReady(page);
  await page.evaluate(() =>
    document.addEventListener(
      "click",
      (e) => {
        if ((e.target as Element | null)?.closest?.('a[href^="tel:"]')) e.preventDefault();
      },
      true,
    ),
  );
  await expect(list(page)).toBeVisible();
  return sent;
}

async function openCall(page: Page, row = 0): Promise<void> {
  await callers(page).nth(row).click();
  await expect(calling(page)).toBeVisible();
  await dungYen(page);
}

const resize = async (page: Page, wide: number, high = HIGH) => {
  await page.setViewportSize({ width: wide, height: high });
  await dungYen(page);
};

/** What of the list's rows a hand cannot reach: the frame lies over it, though the row is scrolled into view. */
const covered = (page: Page) =>
  list(page).evaluate((root) => {
    const panel = document.querySelector('[data-slot="record-panel"]')!;
    const out: string[] = [];
    const parts = root.querySelectorAll<HTMLElement>("button, a, h2, p, span, td");
    for (const el of parts) {
      if (!el.checkVisibility() || el.closest(".sr-only") || !(el.textContent ?? "").trim())
        continue;
      el.scrollIntoView({ block: "center" });
      const own = el.getBoundingClientRect();
      const its = panel.getBoundingClientRect();
      if (own.right > its.left + 0.5) out.push(`«${el.textContent!.trim().slice(0, 40)}»`);
    }
    return parts.length < 4 ? ["too few parts to compare"] : out;
  });

const sideways = (page: Page) =>
  page.evaluate(() => {
    const at = [
      document.documentElement,
      document.querySelector('[data-slot="record-panel-body"]'),
    ];
    return at.map((el) => (el ? el.scrollWidth - el.clientWidth : 0));
  });

/**
 * What a button of the frame says, its key and its ✓ too, that does not stand in the room the button keeps for it: its edge
 * less its padding, read from the letters themselves. Words that eat the padding look cut long before they pass the edge.
 */
const cramped = (page: Page, least = 5) =>
  frame(page).evaluate((root, atLeast) => {
    const out: string[] = [];
    let asked = 0;
    for (const button of root.querySelectorAll<HTMLElement>("button")) {
      if (!button.checkVisibility() || button.closest(".sr-only")) continue;
      asked += 1;
      const own = button.getBoundingClientRect();
      const css = getComputedStyle(button);
      const from = own.left + parseFloat(css.borderLeftWidth) + parseFloat(css.paddingLeft);
      const to = own.right - parseFloat(css.borderRightWidth) - parseFloat(css.paddingRight);
      const says: [string, DOMRect][] = [...button.querySelectorAll("svg")].map((mark) => [
        "its mark",
        mark.getBoundingClientRect(),
      ]);
      const texts = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
      while (texts.nextNode()) {
        const words = texts.currentNode;
        if (!words.textContent!.trim() || words.parentElement!.closest(".sr-only")) continue;
        const range = document.createRange();
        range.selectNodeContents(words);
        says.push([`«${words.textContent!.trim()}»`, range.getBoundingClientRect()]);
      }
      for (const [what, its] of says) {
        const over = Math.round(Math.max(from - its.left, its.right - to));
        if (its.width > 0 && over > 1)
          out.push(`${what} of «${button.textContent!.trim()}» by ${over} px`);
      }
    }
    return asked < atLeast ? ["too few buttons to ask"] : out;
  }, least);

const axe = async (page: Page) => {
  // The pointer leaves what it pressed: a hover shade is not the state measured here.
  await page.mouse.move(0, 0);
  await dungYen(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .exclude("nextjs-portal")
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};

const shot = async (page: Page, name: string) => {
  const to = process.env["SHOTS_DIR"];
  if (to) await chupAnh(page, { path: `${to}/${name}.png` });
};

test.describe("one record frame beside the list (AC-1)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "1024 and 1440");

  test("the call opens in the frame: no backdrop, one panel, keys at once, no row under it", async ({
    page,
  }, info) => {
    const sent = await openToday(page);
    await openCall(page);
    await expect(frame(page)).toHaveCount(1);
    await expect(over(page)).toHaveCount(0);
    await expect(results(page)).toBeFocused();
    await page.keyboard.press("g");
    await expect(page.locator('[data-call-choice="keep"]')).toHaveAttribute("aria-pressed", "true");
    const id = await frame(page).getAttribute("data-record-id");
    expect(id, "the frame names no unit").toBeTruthy();
    expect(new URL(page.url()).searchParams.get("record")).toBe(id);
    expect(await covered(page), "parts of the list under the frame").toEqual([]);
    await shot(page, `khung-goi-${info.project.name}`);

    // The list is still in use: another row's button, with only a pick made, changes the record at once.
    await callers(page).nth(1).click();
    await expect(frame(page)).not.toHaveAttribute("data-record-id", id!);
    await expect(asked(page)).toHaveCount(0);
    await expect(frame(page)).toHaveCount(1);
    expect(sent.calls, "looking at records wrote something").toEqual([]);
  });

  test("Back closes the record, and the button opens it again", async ({ page }) => {
    await openToday(page);
    await openCall(page);
    const id = await frame(page).getAttribute("data-record-id");
    await page.goBack();
    await expect(frame(page)).toHaveCount(0);
    expect(new URL(page.url()).searchParams.get("record")).toBeNull();
    await expect(list(page), "Back left Today").toBeVisible();
    await openCall(page);
    await expect(frame(page)).toHaveAttribute("data-record-id", id!);
  });

  test("the question to the owner stands in the same frame, and takes the record's place", async ({
    page,
  }) => {
    const sent = await openToday(page, "zalo=ready");
    await openCall(page);
    await writers(page).first().click();
    await expect(askBox(page)).toBeVisible();
    await expect(calling(page)).toHaveCount(0);
    await expect(frame(page)).toHaveCount(1);
    await dungYen(page);
    await expect(over(page)).toHaveCount(0);
    expect(await covered(page), "parts of the list under the question").toEqual([]);
    expect(sent.messages, "opening the question sent something").toEqual([]);
  });
});

test.describe("nothing typed goes as the width passes 768 (AC-5)", () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, "it sets widths of its own");

  for (const way of [
    [1100, 700, 1100],
    [700, 1100, 700],
  ] as const) {
    const wide = way[0] >= 768;
    const name = way.join(" → ");

    test(`a call from Today, ${name}`, async ({ page }) => {
      await resize(page, way[0]);
      const sent = await openToday(page);
      if (wide) await openCall(page);
      else {
        await dialers(page).first().click();
        await expect(sheet(page)).toBeVisible();
      }
      const place = wide ? frame(page) : sheet(page);
      await place.locator('[data-call-choice="lower"]').click();
      const price = place.locator("input").first();
      await price.fill("2 tỷ 8");
      for (const to of way.slice(1)) {
        await resize(page, to);
        await expect(price, `the price at ${to}`).toHaveValue("2 tỷ 8");
        await expect(place.locator('[data-call-choice="lower"]')).toHaveAttribute(
          "aria-pressed",
          "true",
        );
        await expect(asked(page)).toHaveCount(0);
      }
      expect(sent.calls, "a turn of the screen saved the call").toEqual([]);
    });

    test(`the question to the owner, ${name}`, async ({ page }) => {
      await resize(page, way[0]);
      const sent = await openToday(page, "zalo=ready");
      await writers(page).first().click();
      await expect(askBox(page)).toBeVisible();
      await askBox(page).fill(NOTE);
      for (const to of way.slice(1)) {
        await resize(page, to);
        await expect(askBox(page), `the box at ${to}`).toHaveValue(NOTE);
        await expect(asked(page)).toHaveCount(0);
      }
      expect(sent.messages, "a turn of the screen sent the question").toEqual([]);
    });
  }

  for (const to of [1024, 390])
    test(`a call begun on a phone, the page loaded again at ${to}`, async ({ page }) => {
      await resize(page, 390, 844);
      await openToday(page);
      await dialers(page).first().click();
      await expect(sheet(page)).toBeVisible();
      await sheet(page).locator('[data-call-choice="lower"]').click();
      await dungYen(page);
      await page.setViewportSize({ width: to, height: to === 390 ? 844 : HIGH });
      await page.reload();
      await pageReady(page);
      const place = to === 390 ? sheet(page) : frame(page);
      await expect(place.locator('[data-call-choice="lower"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(place).toHaveCount(1);
      await expect(to === 390 ? frame(page) : sheet(page), "a second place").toHaveCount(0);
    });
});

/** What of the sheet cannot be read or pressed. Only what a hand can scroll is scrolled. */
const unfit = (box: Locator) =>
  box.evaluate((root) => {
    const out: string[] = [];
    const named = (el: Element) => `«${(el.textContent ?? "").trim().slice(0, 40)}»`;
    const own = root.getBoundingClientRect();
    if (own.top < -0.5 || own.bottom > innerHeight + 0.5)
      out.push(`the sheet stands from ${Math.round(own.top)} to ${Math.round(own.bottom)}`);
    const title = root.querySelector('[data-slot="sheet-title"]')!;
    const head = title.getBoundingClientRect();
    if (head.top < -0.5 || head.bottom > innerHeight + 0.5)
      out.push(`the unit's name ${named(title)}`);
    const body = root.querySelector<HTMLElement>('[data-slot="call-result"]')!;
    const room = body.getBoundingClientRect();
    for (const el of root.querySelectorAll<HTMLElement>("button")) {
      if (body.contains(el)) {
        const at = el.getBoundingClientRect();
        if (at.bottom > room.bottom) body.scrollTop += at.bottom - room.bottom;
        else if (at.top < room.top) body.scrollTop -= room.top - at.top;
      }
      const { left, right, top, bottom } = el.getBoundingClientRect();
      if (left < -0.5 || right > innerWidth + 0.5) out.push(`${named(el)} beside the screen`);
      if (top < -0.5 || bottom > innerHeight + 0.5)
        out.push(`${named(el)} above or below the screen`);
      for (const y of [top + 2, (top + bottom) / 2, bottom - 2])
        if (!el.contains(document.elementFromPoint((left + right) / 2, y))) {
          out.push(`${named(el)} does not take the press`);
          break;
        }
    }
    // Words are read by their own lines, not by the box around them: a line longer than its button leaves it, the button stays.
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      const holder = node.parentElement!;
      if (!node.textContent?.trim() || !holder.checkVisibility() || holder.closest(".sr-only"))
        continue;
      const line = document.createRange();
      line.selectNodeContents(node);
      const around = (holder.closest("button") ?? root).getBoundingClientRect();
      for (const { left, right } of line.getClientRects())
        if (left < around.left - 1 || right > around.right + 1) {
          out.push(`the words ${named(holder)} leave their place`);
          break;
        }
    }
    return [...new Set(out)];
  });

test.describe("who stays goes on where they were (AC-4)", () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");

  test("a price typed, nobody answered, «Thôi», «Ở lại»: the keys work at once", async ({
    page,
  }) => {
    await openToday(page);
    await openCall(page);
    const choice = (name: string) => page.locator(`[data-call-choice="${name}"]`);
    await choice("lower").click();
    await field(page, "price").fill("3,05");
    await choice("no-answer").click();
    await expect(field(page, "price"), "the scene: the price is still asked").toHaveCount(0);
    await page.locator('[data-slot="call-cancel"]').click();
    await expect(page.locator('[data-slot="record-leave"]')).toBeVisible();
    await dungYen(page);
    await page.locator('[data-slot="record-leave-stay"]').click();
    await expect(page.locator('[data-slot="record-leave"]')).toHaveCount(0);
    await expect(page.locator('[data-slot="call-cancel"]')).toBeFocused();
    await page.keyboard.press("g");
    await expect(choice("keep")).toHaveAttribute("aria-pressed", "true");
  });
});

/** The height of the app's bar at the top of the window. */
const BAR = 56;

test.describe("beside a list, 1024 and 1440 (AC-4, AC-6)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "1024 and 1440");

  // The list widens when the record leaves, so its lines are laid out anew and a row may stand higher on the screen: a limit
  // the contract names. What must not move is the scroll. A row half under the app's bar comes out from under it, no further.
  for (const [where, top] of [
    ["in sight", 140],
    ["half under the app's bar", 40],
    // Out of the window once the lines are laid out anew: left to itself the browser brings such a row to the middle.
    ["all but gone", 4],
  ] as const)
    test(`the record closes and the list keeps its place, its row ${where}`, async ({ page }) => {
      await page.setViewportSize({ width: width(page), height: 500 });
      await openToday(page);
      await openCall(page);
      const row = callers(page).first();
      const y = () => row.evaluate((el) => Math.round(el.getBoundingClientRect().top));
      const scrolled = () => page.evaluate(() => Math.round(window.scrollY));
      const box = (await row.boundingBox())!;
      await page.mouse.move(box.x + 2, box.y + 2);
      await page.mouse.wheel(0, box.y - top);
      await expect
        .poll(async () => Math.abs((await y()) - top), {
          message: "the scene: the list did not scroll",
        })
        .toBeLessThanOrEqual(2);
      const before = await scrolled();
      await frame(page).getByRole("button", { name: "Đóng", exact: true }).click();
      await expect(frame(page)).toHaveCount(0);
      await expect(row).toBeFocused();
      await dungYen(page);
      expect(await y(), "the row is not in sight").toBeGreaterThanOrEqual(BAR);
      if (top > BAR) expect(await scrolled(), "the list scrolled").toBe(before);
      else expect(await y(), "the row is not just clear of the bar").toBe(BAR);
    });

  // A far price is asked about, and the keys stay where they were pressed. Nothing but the button that confirms answers the
  // question, however late the next press comes: 700 ms is past the pause in which a press cannot be the person's own.
  for (const [from, keys] of [
    ["the button", ["Enter"]],
    ["the price", ["Control+Enter", "Enter"]],
  ] as const)
    test(`a far price asked about: the keys pressed on from ${from} write nothing`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      const sent = await openToday(page);
      await openCall(page);
      await page.locator('[data-call-choice="lower"]').click();
      const price = field(page, "price");
      await price.fill("1 tỷ");
      const at = from === "the button" ? page.locator('[data-slot="call-save"]') : price;
      await at.focus();
      await page.keyboard.press(keys[0]);
      const question = page.locator('[data-slot="call-ask"]');
      await expect(question).toBeVisible();
      for (const gap of [700, 1000, 3000])
        for (const key of keys)
          for (const time of ["second", "third"]) {
            await page.waitForTimeout(gap);
            await page.keyboard.press(key);
            const when = `${key}, the ${time} time, ${gap} ms later`;
            await expect(question, `the question is gone: ${when}`).toBeVisible();
            await expect(at, `the keys went elsewhere: ${when}`).toBeFocused();
          }
      await expect(price).toHaveValue("1 tỷ");
      expect(sent.calls, "a key that asked has answered").toEqual([]);
      // The same count sees a save when there is one.
      await question.getByRole("button").click();
      await expect.poll(() => sent.calls.length, "the count sees no save").toBe(1);
    });

  test("the ring around the box one writes in is whole", async ({ page }) => {
    await openToday(page, "role=ListAgent&zalo=ready");
    await writers(page).first().click();
    await expect(askBox(page)).toBeVisible();
    await askBox(page).focus();
    await dungYen(page);
    const room = await askBox(page).evaluate((box) => {
      // The ring is drawn by what holds the box and its buttons.
      const RING = / 0px 0px 0px 3px/;
      let ringed: HTMLElement | null = box as HTMLElement;
      while (ringed && !RING.test(getComputedStyle(ringed).boxShadow))
        ringed = ringed.parentElement;
      if (!ringed) return null;
      ringed.scrollIntoView({ block: "end" });
      const own = ringed.getBoundingClientRect();
      const out: number[] = [];
      for (let el = ringed.parentElement; el; el = el.parentElement) {
        if (getComputedStyle(el).overflowY !== "visible") {
          const its = el.getBoundingClientRect();
          out.push(
            its.bottom - own.bottom,
            own.top - its.top,
            own.left - its.left,
            its.right - own.right,
          );
        }
        if (el.dataset["slot"] === "record-panel") break;
      }
      return out;
    });
    expect(room, "the measure: no ring of 3 px around the box in focus").not.toBeNull();
    expect(room!.length, "the measure: nothing around the ring cuts").toBeGreaterThan(0);
    expect(Math.min(...room!), "px left for a ring of 3").toBeGreaterThanOrEqual(3);
  });
});

test.describe("the sheet of a phone fits its screen (AC-7)", () => {
  test.skip(({ viewport }) => viewport?.width !== 360, "it sets sizes of its own");

  for (const [wide, high, large] of [
    [360, 640, false],
    [667, 375, false],
    [844, 390, false],
    [360, 800, true],
  ] as const)
    test(`${wide}×${high}${large ? ", text at 200 %" : ""}`, async ({ page }) => {
      const lost: string[] = [];
      for (const pick of ["none", "lower", "deal"] as const) {
        // Opened on a phone; a window of 768 or more opens the frame, so the sheet meets 844 when the phone is turned.
        await page.setViewportSize({ width: 360, height: 800 });
        await openToday(page);
        await dialers(page).first().click();
        await expect(sheet(page)).toBeVisible();
        if (large) await themKieu(page, { content: "html { font-size: 200% }" });
        await resize(page, wide, high);
        await expect(sheet(page), "the sheet went with the turn").toBeVisible();
        if (pick !== "none") {
          const button = sheet(page).locator(`[data-call-choice="${pick}"]`);
          await button.click();
          await expect(button).toHaveAttribute("aria-pressed", "true");
        }
        await dungYen(page);
        await shot(page, `ngan-day-${wide}x${high}${large ? "-200" : ""}-${pick}`);
        for (const one of await unfit(sheet(page))) lost.push(`${pick}: ${one}`);
        const [across] = await sideways(page);
        if (across !== 0) lost.push(`${pick}: the page scrolls sideways by ${across}`);
        await page.evaluate(() => sessionStorage.clear());
      }
      expect(lost).toEqual([]);
    });
});

test.describe("a narrow list still has one frame (AC-8)", () => {
  test.skip(({ viewport }) => viewport?.width !== 1440, "it sets widths of its own");

  const regionWidth = (page: Page) =>
    page.evaluate(() => {
      const all = document.querySelectorAll('[data-slot="data-region"], [data-record-region]');
      const shown = [...all].filter((el) => el.checkVisibility());
      return Math.round(shown[0]?.getBoundingClientRect().width ?? 0);
    });

  const SCREENS = ["Today", "the inventory"] as const;
  /** The call mode open beside a list `region` px wide, on one of the two screens. */
  const openBeside = async (page: Page, screen: (typeof SCREENS)[number], region: number) => {
    await resize(page, region + AROUND);
    const sent = await openToday(page);
    if (screen === "the inventory") {
      await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
      await regionReady(page);
      await pageReady(page);
    }
    expect(await regionWidth(page), "the list is not as wide as meant").toBe(region);
    if (screen === "the inventory") await page.locator('[data-slot="record-call-open"]').click();
    else await callers(page).first().click();
    await expect(calling(page)).toBeVisible();
    await dungYen(page);
    return sent;
  };

  for (const screen of SCREENS)
    for (const region of [656, 688, 700, 799])
      test(`${screen}, a list ${region} px wide: a whole call in a frame of 320`, async ({
        page,
      }) => {
        const sent = await openBeside(page, screen, region);
        await expect(frame(page)).toHaveCount(1);
        await expect(over(page)).toHaveCount(0);
        // The frame with its edge: the record inside it is one pixel narrower.
        const box = page.locator('[role="dialog"]').filter({ has: frame(page) });
        const panel = (await box.boundingBox())!;
        expect(Math.round(panel.width), "the frame's width").toBe(320);
        // What is left of the list beside the frame: 336 in a window of 768, 368 at 688, 479 at 799.
        const left = await page.evaluate(() => {
          const shown = [
            ...document.querySelectorAll('[data-slot="data-region"], [data-record-region]'),
          ].find((el) => el.checkVisibility())!;
          return shown.getBoundingClientRect().left;
        });
        expect(Math.round(panel.x - left), "the list beside the frame").toBeGreaterThanOrEqual(
          region - 320,
        );
        expect.soft(await sideways(page), "sideways: the page, the frame").toEqual([0, 0]);
        expect
          .soft(await cramped(page), "words, or a key's letter, out of their button")
          .toEqual([]);
        await page.locator('[data-call-choice="keep"]').click();
        await field(page, "note").fill(NOTE);
        await page.locator('[data-slot="call-save"]').click();
        await expect(calling(page)).toHaveCount(0);
        if (screen === "Today") {
          expect(sent.calls).toHaveLength(1);
          expect(sent.calls[0]).toContain(NOTE);
        }
      });

  // The names of the tabs never wrap, so their row is as wide as its letters, and letters are wider on one machine than on
  // another: on Linux the row left the frame by 2 px while on a Mac it only ate the frame's padding. It keeps room to spare.
  for (const screen of SCREENS)
    test(`${screen}: in a frame of 320 the row of tabs keeps 8 px free inside the frame's padding`, async ({
      page,
    }) => {
      await openBeside(page, screen, 656);
      const row = calling(page).getByRole("tablist");
      await expect(row.getByRole("tab")).toHaveCount(4);
      const free = await row.evaluate((el) => {
        const body = el.closest<HTMLElement>('[data-slot="record-panel-body"]')!;
        const end =
          body.getBoundingClientRect().left +
          body.clientLeft +
          body.clientWidth -
          parseFloat(getComputedStyle(body).paddingRight);
        const tabs = [...el.querySelectorAll('[role="tab"]')];
        return end - Math.max(...[el, ...tabs].map((one) => one.getBoundingClientRect().right));
      });
      expect(free, "room left beside the tabs").toBeGreaterThanOrEqual(8);
    });

  // Each answer given in turn, for the ✓ takes room of its own, and each tab. The condition of the fee is a pair of long words.
  for (const screen of SCREENS)
    test(`${screen}: in a frame of 320 no button is fuller than the room it keeps for its words`, async ({
      page,
    }) => {
      await openBeside(page, screen, 656);
      const full: string[] = [];
      const look = async (when: string) => {
        await dungYen(page);
        for (const one of await cramped(page)) full.push(`${when}: ${one}`);
      };
      const each = async (buttons: Locator, what: string) => {
        const many = await buttons.count();
        expect(many, `${what}: too few to press`).toBeGreaterThan(1);
        for (let i = 0; i < many; i += 1) {
          await buttons.nth(i).click();
          await look(`${what} ${i + 1}`);
        }
      };
      await look("as it opens");
      await each(calling(page).locator("[data-call-inclusion]"), "fee condition");
      await each(results(page).locator("button:not([data-call-deal])"), "answer");
      await results(page).locator('[data-call-choice="deal"]').click();
      await each(results(page).locator("[data-call-deal]"), "way of a deal");
      await each(calling(page).getByRole("tab"), "tab");
      expect(full, "words, a key or a ✓ out of the room of their button").toEqual([]);
    });

  // The App Shell's second column open: the narrowest a list gets, and what is left of it beside the frame. The frame stands at
  // the edge of the window, over the margin of the page: more is left than the list is wide without the frame's 320.
  for (const [at, region, beside] of [
    [768, 431, 127],
    [1024, 655, 367],
  ] as const)
    test(`the inventory with the second column open, a window of ${at}: one frame, and the list answers beside it`, async ({
      page,
    }) => {
      await resize(page, at);
      await page
        .context()
        .addCookies([{ name: "app_shell_cot2", value: "1", url: "http://127.0.0.1" }]);
      await page.goto(`/inventory?role=ListAgent&record=${KEPT}`);
      await regionReady(page);
      await pageReady(page);
      expect(await regionWidth(page), "the list is not as wide as meant").toBe(region);
      await page.locator('[data-slot="record-call-open"]').click();
      await expect(calling(page)).toBeVisible();
      await dungYen(page);
      await expect(frame(page)).toHaveCount(1);
      await expect(over(page), "một ngăn thứ hai cạnh danh sách").toHaveCount(0);
      const box = (await page
        .locator('[role="dialog"]')
        .filter({ has: frame(page) })
        .boundingBox())!;
      expect(Math.round(box.width), "the frame's width").toBe(320);
      const left = await page.evaluate(() => {
        const shown = [
          ...document.querySelectorAll('[data-slot="data-region"], [data-record-region]'),
        ].find((el) => el.checkVisibility())!;
        return shown.getBoundingClientRect().left;
      });
      expect(Math.round(box.x - left), "the list beside the frame").toBe(beside);

      // A press where the list is not covered lands on a row, and the record turns to it.
      const free = await page.evaluate(
        ([from, to, open]) => {
          for (let y = 0; y < innerHeight; y += 4)
            for (let x = from!; x < to!; x += 8) {
              const row = document
                .elementFromPoint(x, y)
                ?.closest<HTMLElement>("[data-record-open]");
              const id = row?.dataset["recordOpen"];
              if (id && id !== open) return { x, y, id };
            }
          return null;
        },
        [Math.ceil(left), Math.floor(box.x), KEPT] as [number, number, string],
      );
      expect(free, "no row of the list can be pressed beside the frame").not.toBeNull();
      await page.mouse.click(free!.x, free!.y);
      await expect(frame(page)).toHaveAttribute("data-record-id", free!.id);
      await expect(frame(page)).toHaveCount(1);
    });

  test("a window of 768 opens the frame, one of 767 the sheet", async ({ page }) => {
    await resize(page, 768);
    await openToday(page);
    await openCall(page);
    await expect(sheet(page)).toHaveCount(0);
    await resize(page, 767);
    await openToday(page);
    await dialers(page).first().click();
    await expect(sheet(page)).toBeVisible();
    await expect(frame(page)).toHaveCount(0);
  });
});

test.describe("every size, both schemes, by keyboard (AC-12)", () => {
  test("the frame, the record and the question: axe, no sideways scroll, no word out of its button", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const usual = page.viewportSize()!;
    // 768 has no project of its own: the 1024 one takes it too.
    for (const at of usual.width === 1024 ? [1024, 768] : [usual.width]) {
      await page.setViewportSize({ width: at, height: usual.height });
      const wide = at >= 768;
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        const check = async (name: string) => {
          expect(await axe(page), `${name} · ${at} · ${colorScheme}`).toEqual([]);
          expect
            .soft(await sideways(page), `${name} · ${at} · ${colorScheme}: sideways`)
            .toEqual([0, 0]);
          // The question has two buttons, «Đóng» and «Gửi»; the sheet of a phone is measured on its own (AC-7).
          if (wide)
            expect
              .soft(await cramped(page, 2), `${name} · ${at}: out of the room of its button`)
              .toEqual([]);
          await shot(page, `${name}-${at}-${colorScheme}`);
        };
        await openToday(page, "zalo=ready");
        if (wide) {
          await openCall(page);
          await page.keyboard.press("h");
          await check("ghi-cuoc-goi");
          await page.locator('[data-slot="call-cancel"]').click();
          await expect(calling(page)).toHaveCount(0);
          await check("doc-ho-so");
        } else {
          await dialers(page).first().click();
          await expect(sheet(page)).toBeVisible();
          await check("ngan-goi");
          await sheet(page).getByRole("button", { name: "Thôi", exact: true }).click();
          await expect(sheet(page)).toHaveCount(0);
        }
        await writers(page).first().click();
        await expect(askBox(page)).toBeVisible();
        await check("o-nhan");
      }
    }
  });

  test("open, pick, type, save, the next row and close, with no mouse", async ({ page }) => {
    test.skip(width(page) < 768, "beside the list");
    const sent = await openToday(page);
    const first = callers(page).first();
    const next = await callers(page).nth(1).getAttribute("aria-label");
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(results(page)).toBeFocused();
    await page.keyboard.press("g");
    await expect(page.locator('[data-call-choice="keep"]')).toHaveAttribute("aria-pressed", "true");
    // Tab, and nothing else, brings the note under the keys.
    for (let i = 0; i < 80; i += 1) {
      if (await field(page, "note").evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(field(page, "note"), "Tab does not come to the note").toBeFocused();
    await page.keyboard.type(NOTE);
    await page.keyboard.press("ControlOrMeta+Enter");
    await expect(frame(page), "a saved call closes the frame").toHaveCount(0);
    expect(sent.calls).toHaveLength(1);
    expect(sent.calls[0]).toContain(NOTE);
    const now = page.locator(":focus");
    await expect(now, "the focus is not on the row that took the place").toHaveAccessibleName(
      next!,
    );

    await page.keyboard.press("Enter");
    await expect(results(page)).toBeFocused();
    // Esc leaves the call for the record, then the record for its row.
    await page.keyboard.press("Escape");
    await expect(calling(page)).toHaveCount(0);
    await expect(page.locator('[data-slot="record-call-open"]')).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(frame(page)).toHaveCount(0);
    await expect(now).toHaveAccessibleName(next!);
    expect(sent.calls, "leaving wrote a second call").toHaveLength(1);
  });
});
