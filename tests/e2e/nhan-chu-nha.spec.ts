// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E11): every row of the state table in its screen, on the sample company with made-up answers of
// the doors, at the four sizes: the words of the table, no sideways scroll, the box whole, buttons of 44 px on a phone, axe WCAG 2.2
// AA in light and dark, and the whole way by the keyboard alone. The doors are measured with a database in tests/e2e-db/nhan-chu-nha-*.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { holdClock, layUnder, middleOf, secondClick } from "./bam-dup";
import { dungYen, pressAnswer } from "./dung-yen";
import { ago, came, doors as inboxDoors, said, went } from "./hop-thu-du-lieu";
import {
  askView,
  CLOSE,
  CLOSED_RECORDS,
  DRAWER,
  HELD_BACK,
  INBOX,
  LAST,
  LOST_AT,
  MARKS,
  QUESTION,
  RECORDS,
  SEND,
  type AskState,
  type InboxState,
} from "./nhan-chu-nha-trang-thai";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** A unit the stand-in agent keeps, with two owners (tests/e2e/ket-ban.spec.ts). */
const UNIT = "4d415500-0001-4000-8000-000000000015";
const SOON = { timeout: 20_000 };
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const phone = (page: Page) => width(page) < 768;
const drawer = (page: Page) => page.getByRole("dialog");
const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn", exact: true });
const writers = (page: Page) => page.getByRole("button", { name: /^Nhắn · / });
const button = (where: Locator | Page, name: string) =>
  where.getByRole("button", { name, exact: true });

type Call = { door: string; body: unknown };
type Doors = Record<string, object | number | (() => object | number)>;
/** The doors of messaging, by «METHOD /path»; `*` stands for a unit or a contact. One nobody named is not there. */
async function answer(page: Page, doors: Doors): Promise<Call[]> {
  const got: Call[] = [];
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    const door = `${request.method()} ${path}`;
    got.push({ door, body: request.method() === "GET" ? undefined : request.postDataJSON() });
    const known = doors[door] ?? doors[door.replace(/\/asks\/.+/, "/asks/*")] ?? 404;
    const said = typeof known === "function" ? known() : known;
    if (typeof said === "number") return route.fulfill({ status: said, json: { error: "x" } });
    return route.fulfill({ json: said });
  });
  return got;
}

async function openToday(page: Page, zalo: string, doors: Doors = {}): Promise<Call[]> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const got = await answer(page, doors);
  await page.goto(`/?zalo=${zalo}`);
  await pageReady(page);
  await expect(writers(page).first()).toBeVisible();
  return got;
}
/**
 * Waits until Today listens for the network. Its part of the page is taken over after the root's mark, and a button carries React's
 * mark before the listening starts, so `pageReady` cannot tell: an event sent in between is heard by nobody. The page is told again
 * until it asks once; what a test measures is the one event it sends after this.
 */
async function hearsNetwork(page: Page, got: Call[]): Promise<void> {
  await expect(async () => {
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
    expect(got.map(({ door }) => door)).toContain("GET /asks");
  }, "Today never asks for its marks when the network is back").toPass({ timeout: 5_000 });
}
const buttonsOf = async (page: Page) => {
  const all = await drawer(page).getByRole("button").allInnerTexts();
  const ways = [SEND, "Gửi lại", "Tìm trên Zalo", "Kết bạn"];
  return all.map((name) => name.trim()).filter((name) => ways.includes(name));
};

/** Comes to a state of the drawer and reads it. */
async function reach(page: Page, name: string, state: AskState): Promise<void> {
  await openToday(page, "ready", { "GET /asks/*": state.view });
  await writers(page).first().click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  await state.then?.(page);
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  const words = () => drawer(page).innerText();
  for (const one of state.says)
    if (typeof one === "function")
      await expect(async () => expect(await words(), name).toContain(one())).toPass({
        timeout: 5_000,
      });
    else
      await expect
        .poll(words, `${name}: ${String(one)}`)
        [typeof one === "string" ? "toContain" : "toMatch"](one as string & RegExp);
  expect((await buttonsOf(page)).toSorted(), `${name}: buttons`).toEqual(state.buttons.toSorted());
  if (state.box === null) await expect(box(page), `${name}: a box`).toHaveCount(0);
  else await expect(box(page), name).toHaveValue(state.box);
  expect((await words()).replace(/[ .]/g, ""), `${name}: a whole number`).not.toMatch(/\d{10}/);
  await dungYen(page);
}
async function openInbox(page: Page, state: InboxState): Promise<void> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await inboxDoors(page, said(state.change));
  // Asked for last, answered first.
  await page.route("**/api/v1/messaging/next-tasks", (route) =>
    route.fulfill({ json: { tasks: state.tasks, keeps: state.keeps ?? true } }),
  );
  await page.goto(`${state.path}${state.path.includes("?") ? "&" : "?"}role=ListAgent`);
  await pageReady(page);
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
}
async function reachInbox(page: Page, name: string, state: InboxState): Promise<void> {
  await openInbox(page, state);
  if (name === "next-task-beside" && width(page) < 1280)
    await page.getByRole("button", { name: /^SA5 12\.08/ }).click();
  const words = () => page.evaluate(() => document.body.innerText);
  for (const one of state.says)
    await expect
      .poll(words, `${name}: ${String(one)}`)
      [typeof one === "string" ? "toContain" : "toMatch"](one as string & RegExp);
  const lines = (await words()).split("\n").map((line) => line.trim());
  for (const gone of state.hides) expect(lines, `${name} still shows ${gone}`).not.toContain(gone);
  await dungYen(page);
}
/** The name says whose conversation it is: two owners of one unit have two. */
const WAY = /^Mở Hộp thư · \[Tên\] /;
async function reachRecord(page: Page, screen: string): Promise<Locator> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await answer(page, {});
  await page.goto(
    screen === "inventory"
      ? `/inventory?role=ListAgent&record=${UNIT}&zalo=talked`
      : "/contacts?role=ListAgent&zalo=talked",
  );
  await regionReady(page);
  await pageReady(page);
  if (screen === "contacts")
    await page
      .getByText(/^\[Tên\] .+ 01 · MAU$/)
      .locator("visible=true")
      .first()
      .click();
  const way = page.locator('[data-slot="record-panel"]').getByRole("link", { name: WAY }).first();
  await expect(way, `${screen}: no way to the inbox`).toBeVisible(SOON);
  await way.scrollIntoViewIfNeeded();
  await dungYen(page);
  return way;
}

/** What runs past the window or past the drawer; and a page that scrolls sideways. */
const overflow = (page: Page) =>
  page.evaluate(() => {
    const doc = document.documentElement;
    const out = doc.scrollWidth > doc.clientWidth ? ["the page scrolls sideways"] : [];
    for (const el of document.querySelectorAll<HTMLElement>(
      '[role="dialog"], [role="dialog"] *, [data-part="ask"], [data-listing] button',
    )) {
      const { left, right, width: w } = el.getBoundingClientRect();
      if (w === 0 || !el.checkVisibility() || el.closest("svg, .sr-only")) continue;
      // A line in a column is as wide as the column: words that run on leave its box, and the box stays where it is.
      const isSpilt =
        el.matches('[data-part="ask"]') &&
        el.scrollWidth > el.clientWidth + 1 &&
        getComputedStyle(el).overflowX === "visible";
      if (left < -1 || right > doc.clientWidth + 1 || isSpilt)
        out.push(`overflow: «${(el.textContent ?? "").trim().slice(0, 30)}»`);
    }
    return out;
  });
/**
 * Buttons too small for a finger, by what takes the press. A target that spills past its button has no size of its own, so
 * a press at its upper and at its lower edge is tried. The scroller's button at the last words is not shown and takes none.
 */
const small = (where: Locator) => tooSmall(where.getByRole("button"));
const tooSmall = (buttons: Locator) =>
  buttons.evaluateAll((els) =>
    els
      .filter(
        (el) =>
          (el as HTMLElement).checkVisibility() &&
          !el.matches('[data-slot="message-scroller-button"][data-active="false"]'),
      )
      .map((el) => {
        const own = el.getBoundingClientRect();
        const around = el.closest('[data-slot="touch-target"]') ?? el;
        const target = around.getBoundingClientRect();
        const w = Math.max(own.width, target.width);
        let h = Math.max(own.height, target.height);
        if (around.hasAttribute("data-spill")) {
          el.scrollIntoView({ block: "center" });
          const { x, y, width, height } = around.getBoundingClientRect();
          const takes = (dy: number) =>
            around.contains(document.elementFromPoint(x + width / 2, y + height / 2 + dy));
          if (takes(-21.5) && takes(21.5)) h = Math.max(h, 44);
        }
        return Math.min(w, h) < 43.5 ? `«${el.textContent}» ${Math.round(w)}×${Math.round(h)}` : "";
      })
      .filter(Boolean),
  );
/**
 * Places of a screen where the room for a finger around one button takes a press meant for another: two rooms that meet, and a
 * button or a link whose upper or lower edge no longer answers for itself. A bar that stays while the page runs under it is left out.
 */
const crossed = (where: Locator) =>
  where.evaluate((root) => {
    const named = (el: Element) => `«${el.getAttribute("aria-label") ?? el.textContent}»`;
    const stays = (el: Element | null): boolean =>
      el !== null &&
      (["sticky", "fixed"].includes(getComputedStyle(el).position) || stays(el.parentElement));
    const seen = [...root.querySelectorAll<HTMLElement>("button, a")].filter(
      (el) => el.checkVisibility() && !stays(el),
    );
    if (seen.length < 4) return ["too few buttons to compare"];
    const rooms = seen.map((el) => {
      const { left, right, top, bottom, height } = (
        el.closest('[data-slot="touch-target"]') ?? el
      ).getBoundingClientRect();
      // As tall as it is drawn, not as it is meant to be: a room that grew is what this looks for.
      const spill = el.closest("[data-spill]");
      const tall = spill ? parseFloat(getComputedStyle(spill, "::before").height) || 44 : 0;
      const more = Math.max(0, tall - height) / 2;
      return { left, right, top: top - more, bottom: bottom + more };
    });
    const out: string[] = [];
    seen.forEach((one, i) =>
      seen.slice(i + 1).forEach((two, n) => {
        const [a, b] = [rooms[i]!, rooms[i + 1 + n]!];
        const [across, down] = [
          Math.min(a.right, b.right) - Math.max(a.left, b.left),
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top),
        ];
        if (across > 0.5 && down > 0.5) out.push(`${named(one)} meets ${named(two)}`);
      }),
    );
    for (const el of seen) {
      el.scrollIntoView({ block: "center" });
      const { x, width: w, top, bottom } = el.getBoundingClientRect();
      for (const y of [top + 1, bottom - 1])
        if (!el.contains(document.elementFromPoint(x + w / 2, y)))
          out.push(`${named(el)} is covered`);
    }
    return out;
  });
const shot = async (page: Page, name: string, scheme: string) => {
  const shots = process.env["SHOTS_DIR"];
  if (shots) await chupAnh(page, { path: `${shots}/${name}-${width(page)}-${scheme}.png` });
};
const axe = async (page: Page, ...scopes: string[]) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  let reading = new AxeBuilder({ page }).withTags(AXE_TAGS).exclude("nextjs-portal");
  for (const scope of scopes) reading = reading.include(scope);
  const { violations } = await reading.analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};

/** Lower than any of the four sizes: two phones whose browser keeps its bars, and two held sideways. */
const LOW_SCREENS = [
  [390, 664],
  [375, 553],
  [667, 375],
  [844, 390],
] as const;
/** Fewer than this and the last words cannot be read: about three lines of them. */
const LANE_PX = 80;
/**
 * What nobody can bring under a finger, or read, on the screen as it is now. Only what a hand can scroll is scrolled: a part that
 * hides what runs over scrolls for a program and for nobody else. A button answers for itself at its upper and its lower edge too.
 */
const outOfReach = (page: Page) =>
  drawer(page).evaluate((box, lane) => {
    const bring = (el: Element) => {
      for (let up = el.parentElement; up && box.contains(up); up = up.parentElement) {
        if (!/auto|scroll/.test(getComputedStyle(up).overflowY)) continue;
        const [own, room] = [el.getBoundingClientRect(), up.getBoundingClientRect()];
        if (own.bottom > room.bottom) up.scrollTop += own.bottom - room.bottom;
        else if (own.top < room.top) up.scrollTop -= room.top - own.top;
      }
    };
    const takes = (el: Element, ...downs: number[]) => {
      const { x, y, width: w, height: h } = el.getBoundingClientRect();
      const around = el.closest('[data-slot="touch-target"]') ?? el;
      return downs.every((down) => {
        const at = document.elementFromPoint(x + w / 2, y + (down < 0 ? h + down : down || h / 2));
        return at !== null && around.contains(at);
      });
    };
    const title = box.querySelector('[data-slot="sheet-title"]')!;
    const out =
      title.getBoundingClientRect().top < 0 || !takes(title, 0) ? ["whom it is with"] : [];
    const words = box.querySelector('[data-slot="message-scroller-viewport"]');
    if (words && words.clientHeight < lane) out.push(`the last words, ${words.clientHeight} px`);
    for (const el of box.querySelectorAll<HTMLElement>("button, textarea")) {
      if (el.matches('[data-slot="message-scroller-button"]') || !el.checkVisibility()) continue;
      bring(el);
      if (el.matches("textarea")) {
        if (!takes(el, 0)) out.push("the box");
      } else if (!takes(el, 1, 0, -1)) {
        out.push(`«${el.textContent.trim() || el.getAttribute("aria-label")}»`);
      }
    }
    if (title.getBoundingClientRect().top < 0) out.push("whom it is with, once scrolled");
    return out;
  }, LANE_PX);
/** Two owners stand in a strip of their own above the words: the first thing to be squeezed out where there is no room. */
const TWO_OWNERS: AskState = {
  ...DRAWER["writing"]!,
  view: askView({
    owners: [
      { contactId: "a", name: "[Tên] A" },
      { contactId: "b", name: "[Tên] B" },
    ],
  }),
};

test("the drawer on a low screen: whom it is with stays on the screen, and every button can be reached", async ({
  page,
}) => {
  test.skip(width(page) !== 360, "it sets sizes of its own");
  test.setTimeout(300_000);
  const usual = page.viewportSize()!;
  const lost: string[] = [];
  for (const [name, state] of Object.entries({ ...DRAWER, "two-owners": TWO_OWNERS })) {
    await page.setViewportSize(usual);
    await reach(page, name, state);
    for (const [wide, high] of LOW_SCREENS) {
      await page.setViewportSize({ width: wide, height: high });
      // Opened on a phone, it stays the sheet it opened as until it closes, whatever the width becomes.
      await expect(drawer(page)).toHaveAttribute("data-side", "bottom");
      await dungYen(page);
      const gone = await outOfReach(page);
      if (gone.length > 0) lost.push(`${name} at ${wide}×${high}: ${gone.join(", ")}`);
    }
  }
  expect(lost, "out of reach on a low screen").toEqual([]);
  // Held sideways with the text twice as large, the name may go; the box and its button may not.
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(drawer(page)).toHaveAttribute("data-side", "bottom");
  await themKieu(page, { content: "html { font-size: 200% }" });
  await dungYen(page);
  expect((await outOfReach(page)).join(), "large text on a low screen").not.toMatch(
    /«Gửi»|the box/,
  );
});

test("two owners on a low screen: a press on the other one brings their conversation", async ({
  page,
}) => {
  test.skip(width(page) !== 360, "it sets sizes of its own");
  await reach(page, "two-owners", TWO_OWNERS);
  // Answers for the owner it is asked for.
  await page.route("**/api/v1/messaging/asks/*", (route) => {
    const owner = new URL(route.request().url()).searchParams.get("owner") ?? "a";
    return route.fulfill({ json: { ...TWO_OWNERS.view, contactId: owner } });
  });
  for (const [wide, high] of LOW_SCREENS) {
    await page.setViewportSize({ width: wide, height: high });
    await expect(drawer(page)).toHaveAttribute("data-side", "bottom");
    for (const owner of ["[Tên] B", "[Tên] A"]) {
      await dungYen(page);
      const at = `${owner} at ${wide}×${high}`;
      // Once one was chosen the box has the focus, and what has no room above it is scrolled away: a hand scrolls back up.
      const box = (await drawer(page).getByRole("textbox").boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, -high);
      const name = drawer(page).getByRole("tab", { name: owner });
      await expect(name, `${at}: out of a hand's reach`).toBeInViewport({ ratio: 0.9 });
      await dungYen(page);
      const tab = (await name.boundingBox())!;
      await page.mouse.click(tab.x + tab.width / 2, tab.y + tab.height / 2);
      await expect(drawer(page).getByRole("heading"), `${at}: not chosen`).toContainText(owner);
    }
  }
});

for (const { now, since, says } of LOST_AT)
  test(`since when the connection is lost, read at ${now.slice(11, 16)}`, async ({ page }) => {
    test.skip(width(page) !== 1440, "a sentence does not turn with the size");
    const view = askView({
      channel: { state: "lost", since },
      talk: { block: "lost", waits: true },
    });
    await openToday(page, "ready", { "GET /asks/*": view });
    // After the page is up: what the server drew keeps its own hour.
    await page.clock.setFixedTime(now);
    await writers(page).first().click();
    await expect(drawer(page), "the hour or the day of the loss").toContainText(says);
  });

for (const colorScheme of ["light", "dark"] as const) {
  test(`Today and its drawer, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme });
    await test.step("the lines of Today", async () => {
      await openToday(page, "asked");
      const lines = page.locator('[data-part="ask"]');
      for (const { row, says } of MARKS)
        await expect(
          lines.filter({ hasText: new RegExp(says.source.slice(1, 9)) }).first(),
          row,
        ).toHaveText(says);
      expect(await overflow(page)).toEqual([]);
      await shot(page, "today-asked", colorScheme);
      if (phone(page)) {
        // First: a room that covers its neighbour also takes the 44 px from it, and that is not what is wrong.
        expect(await crossed(page.getByRole("main")), "Today: one press, two buttons").toEqual([]);
        expect(await small(page.getByRole("main")), "Today: under 44 px").toEqual([]);
        const rowButtons = page.locator(
          'main [data-slot="touch-target"]:has(> button[aria-label*=" · "])',
        );
        const taller = await rowButtons.evaluateAll((els) =>
          els
            .map((el) => el.clientHeight - el.querySelector("button")!.offsetHeight)
            .filter((more) => Math.abs(more) > 1),
        );
        expect(await rowButtons.count(), "no button on a row to measure").toBeGreaterThan(1);
        expect(taller, "Today: a finger's room makes a row taller").toEqual([]);
      }
      expect(await axe(page, "main")).toEqual([]);
    });
    for (const [name, state] of Object.entries(DRAWER))
      await test.step(name, async () => {
        await reach(page, name, state);
        expect(await overflow(page), name).toEqual([]);
        if (phone(page)) expect(await small(drawer(page)), `${name}: under 44 px`).toEqual([]);
        expect(await axe(page, '[role="dialog"]'), name).toEqual([]);
        await shot(page, `drawer-${name}`, colorScheme);
      });
    // Break: the same reading on a line made too faint.
    await suaTrang(drawer(page).getByRole("heading").first(), (el) => {
      el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
    });
    expect((await axe(page, '[role="dialog"]')).join()).toContain("color-contrast");
  });

  test(`the inbox and the records, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme });
    for (const [name, state] of Object.entries(INBOX))
      await test.step(name, async () => {
        await reachInbox(page, name, state);
        expect(await overflow(page), name).toEqual([]);
        if (phone(page) && state.says.some((one) => /^(Lọc|Bỏ lọc)/.test(String(one)))) {
          const filters = page.getByRole("button", { name: /^(Lọc|Bỏ lọc)/ });
          expect(await filters.count(), `${name}: no filter to measure`).toBeGreaterThan(0);
          expect(await tooSmall(filters), `${name}: under 44 px`).toEqual([]);
        }
        expect(await axe(page), name).toEqual([]);
        await shot(page, `inbox-${name}`, colorScheme);
      });
    for (const { screen, row } of RECORDS)
      await test.step(row, async () => {
        const way = await reachRecord(page, screen);
        await expect(way).toHaveAttribute("href", /^\/inbox\/([^/?]+)\?conversation=sample-\1$/);
        expect(await overflow(page), row).toEqual([]);
        if (phone(page)) {
          const target = way.locator('xpath=ancestor-or-self::*[@data-slot="touch-target"][1]');
          const { width: w, height: h } = (await target.boundingBox())!;
          expect(Math.min(w, h), `${row}: under 44 px`).toBeGreaterThanOrEqual(43.5);
        }
        await expect(way, `${screen}: a button without its edge`).not.toHaveCSS(
          "border-top-color",
          "rgba(0, 0, 0, 0)",
        );
        expect(await axe(page, '[data-slot="record-panel"]'), row).toEqual([]);
        await shot(page, `record-${screen}`, colorScheme);
      });
  });

  test(`a record that is not open has no way to the inbox, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme });
    // The address names a record that has the way when the page has it: without that, no state could show one.
    const records: Record<string, string> = {};
    for (const { screen } of RECORDS) {
      await reachRecord(page, screen);
      records[screen] = new URL(page.url()).searchParams.get("record") ?? "";
      expect(records[screen], `${screen}: the address does not name the record`).not.toBe("");
    }
    for (const { screen, state, row } of CLOSED_RECORDS) {
      // A filter that finds nothing leaves no line to open, but does not shut a record its address names: that one has its way.
      const how =
        state === "no-results"
          ? "q=khong-co-ai-ten-nay"
          : `record=${records[screen]}&state=${state}`;
      await page.goto(`/${screen}?role=ListAgent&zalo=talked&${how}`);
      await pageReady(page);
      await expect(page.getByRole("main")).toBeVisible();
      await dungYen(page);
      await expect(page.getByRole("link", { name: WAY }), row).toHaveCount(0);
      expect(await overflow(page), row).toEqual([]);
      expect(await axe(page, "main"), row).toEqual([]);
    }
    for (const { screen } of RECORDS) {
      await page.goto(
        `/${screen}?role=ListAgent&zalo=talked&record=${records[screen]}&q=khong-co-ai-ten-nay`,
      );
      await regionReady(page);
      const named = page.locator('[data-slot="record-panel"]').getByRole("link", { name: WAY });
      await expect(named.first(), `${screen}: the record its address names has no way`).toBeVisible(
        SOON,
      );
    }
  });

  test(`held back because the unit had gone to somebody else: whoever pressed is told, ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    test.info().annotations.push({ type: "row", description: HELD_BACK });
    let sent = false;
    const taskId = "00000000-0000-4000-8000-0000000000aa";
    await openToday(page, "ready", {
      // The unit is somebody else's from the press on: its own door is shut to this person.
      "GET /asks/*": () => (sent ? 404 : askView()),
      "POST /asks/*": () => {
        sent = true;
        return { ...went(2, "x", 0, { delivery: "sending" }), taskId };
      },
      "GET /asks": () => ({ zalo: "connected", reach: [], marks: {} }),
      [`GET /tasks/${taskId}`]: { state: "not-done", at: ago(0) },
    });
    await writers(page).first().click();
    // The words were there as the box opened: they are read before they go.
    await expect(button(drawer(page), SEND)).toBeEnabled();
    await pressAnswer(button(drawer(page), SEND));
    await expect(drawer(page)).toHaveCount(0);
    expect(sent).toBe(true);
    // The page reads what became of it every fifteen seconds.
    const told = page.getByText(/^Tin chưa đi: bạn không còn giữ căn .+\.$/);
    await expect(told, "whoever pressed is not told that the unit went").toBeVisible({
      timeout: 25_000,
    });
    expect(await overflow(page)).toEqual([]);
    await dungYen(page);
    expect(await axe(page), HELD_BACK).toEqual([]);
  });
}

// design/states.md, «Chữ dài»: nothing leaves the screen, and what is cut on a row can be read whole.
test("long names, long messages and an address without a space: all of it stays on the screen", async ({
  page,
}) => {
  const unbroken = `https://example.test/${"a-khong-dau-cach".repeat(30)}`;
  const names = ["A", "B"].map((one) => `[Tên] ${one} ${"rất là dài ".repeat(4).trim()}`);
  const reply = `${LAST} ${"Chị nói thêm cho rõ. ".repeat(12)}${unbroken}`;
  const marks: Record<string, object> = {};
  const got = await openToday(page, "asked", {
    "GET /asks": () => ({ zalo: "connected", reach: Object.keys(marks), marks }),
    "GET /asks/*": askView({
      owners: names.map((name, n) => ({ contactId: ["a", "b"][n]!, name })),
      talk: { entries: [came(1, reply, 30), went(2, unbroken, 20, {})] },
    }),
  });
  const id = (await page.locator("[data-listing]").first().getAttribute("data-listing"))!;
  await hearsNetwork(page, got);
  marks[id] = {
    ...{ kind: "replied", at: ago(20), from: names[0] },
    reply: { contactId: "a", seq: 1, wroteAt: ago(30), body: "text", text: reply },
  };
  // Back on the network, the page asks for its marks at once.
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  const row = page.locator(`[data-listing="${id}"]`);
  const line = row.locator('[data-part="ask"]');
  await expect(line).toContainText(LAST);
  expect(got.some(({ door }) => door === "GET /asks")).toBe(true);
  expect(await line.getAttribute("title"), "a line cut short cannot be read whole").toContain(
    unbroken,
  );
  await dungYen(page);
  expect(await overflow(page), "Today: a line runs off").toEqual([]);

  await row.getByRole("button", { name: /^Nhắn · / }).click();
  await expect(drawer(page)).toContainText(LAST);
  await box(page).fill(`${reply}\n${reply}`);
  await dungYen(page);
  // The names of two owners stand side by side in a strip that moves sideways by itself.
  const out = (await overflow(page)).filter(
    (one) => !names.some((name) => one.includes(name.slice(0, 20))),
  );
  expect(out, "the drawer").toEqual([]);
  await expect(button(drawer(page), SEND), "the button is pushed off").toBeInViewport({ ratio: 1 });
  await expect(box(page)).toBeInViewport();
  await drawer(page).getByRole("tab", { name: names[1]! }).click();
  await shot(page, "drawer-long", "light");
});

test("a long answer on a tablet held upright: its line is cut with «…», and the buttons stay beside it", async ({
  page,
}) => {
  test.skip(width(page) !== 1024, "it sets sizes of its own");
  const reply = `${LAST} ${"Chị nói thêm cho rõ. ".repeat(12)}`;
  const marks: Record<string, object> = {};
  const got = await openToday(page, "asked", {
    "GET /asks": () => ({ zalo: "connected", reach: Object.keys(marks), marks }),
  });
  const id = (await page.locator("[data-listing]").first().getAttribute("data-listing"))!;
  await hearsNetwork(page, got);
  marks[id] = {
    ...{ kind: "replied", at: ago(20), from: "[Tên] A" },
    reply: { contactId: "a", seq: 1, wroteAt: ago(30), body: "text", text: reply },
  };
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  const row = page.locator(`[data-listing="${id}"]`);
  const line = row.locator('[data-part="ask"]');
  await expect(line).toContainText(LAST);
  // Up to where the frame is wide enough to give the badges a column of their own.
  for (const wide of [768, 780, 792, 804]) {
    await page.setViewportSize({ width: wide, height: 1024 });
    await dungYen(page);
    expect(await overflow(page), `Today at ${wide}: a line runs off`).toEqual([]);
    const [tags, control] = await Promise.all(
      ["tags", "control"].map(
        async (part) => (await row.locator(`[data-part="${part}"]`).boundingBox())!,
      ),
    );
    expect(control!.y, `Today at ${wide}: the buttons went to the next line`).toBeLessThan(
      tags!.y + tags!.height,
    );
  }
});

/** Goes there by the keyboard, as somebody without a mouse does. */
async function tabTo(page: Page, to: Locator, what: string): Promise<void> {
  const here = () => to.evaluate((el) => el === document.activeElement);
  for (let i = 0; i < 80 && !(await here()); i++) await page.keyboard.press("Tab");
  await expect(to, `the keyboard never comes to ${what}`).toBeFocused();
}
test("the keyboard alone: open, change, send, close, and the focus is back on its row", async ({
  page,
}) => {
  const got = await openToday(page, "ready", {
    "GET /asks/*": askView(),
    "POST /asks/*": () => ({
      ...went(2, "x", 0, { delivery: "sending" }),
      taskId: "00000000-0000-4000-8000-0000000000aa",
    }),
    "GET /asks": 503,
  });
  const second = writers(page).nth(1);
  const name = await second.getAttribute("aria-label");
  const back = page.getByRole("button", { name: name!, exact: true });
  await tabTo(page, second, "«Nhắn» of the second row");
  await page.keyboard.press("Enter");
  await expect(box(page), "the drawer opens in its box").toBeFocused();
  await expect(box(page)).toHaveValue(QUESTION);
  await expect(drawer(page)).toContainText(LAST);
  // Nothing was changed: closing asks nothing.
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(back, "focus lost").toBeFocused();

  await page.keyboard.press("Enter");
  await expect(box(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.type("Em cảm ơn.");
  expect(
    got.filter(({ door }) => door.startsWith("POST")),
    "Enter sent it",
  ).toEqual([]);
  await tabTo(page, button(drawer(page), SEND), "«Gửi»");
  await page.keyboard.press("Enter");
  await expect(drawer(page)).toHaveCount(0);
  await expect(back, "focus lost").toBeFocused();
  const writes = got.filter(({ door }) => door.startsWith("POST"));
  expect(writes).toHaveLength(1);
  expect((writes[0]!.body as { text: string }).text).toMatch(/ạ\.\nEm cảm ơn\.$/);
  await expect(page.locator('[data-part="ask"]')).toHaveText("Đang gửi");
  await expect(button(page, CLOSE)).toHaveCount(0);
});

// SP-3: a person presses send. What one press opens or closes leaves «Gửi» under the finger, and the second press of a double one is
// not for it. In the first the box knows that nobody has read it yet; in the second the words are one's own, and what holds
// the press back is the lock of the whole frame (second-press.ts).
// The clock is held before anything is pressed: held, it starts over, and what was timed before it cannot be told from what comes
// after.
const SECOND: Record<string, (page: Page) => Promise<Locator>> = {
  "«Nhắn» opens the drawer": async (page) => writers(page).first(),
  "staying with the words one typed": async (page) => {
    await writers(page).first().click();
    await box(page).fill("Chữ đang viết dở");
    await page.clock.runFor(OWN_PRESS_MS + 100);
    await button(drawer(page), "Đóng").click();
    const stay = button(page.getByRole("alertdialog"), "Ở lại");
    await expect(stay).toBeVisible();
    await page.clock.runFor(OWN_PRESS_MS + 100);
    return stay;
  },
};
for (const [what, reachIt] of Object.entries(SECOND))
  test(`${what}: the second press of a double one lands on «Gửi», and nothing goes`, async ({
    page,
  }) => {
    const got = await openToday(page, "ready", {
      "GET /asks/*": askView(),
      "POST /asks/*": () => ({
        ...went(2, "x", 0, { delivery: "sending" }),
        taskId: "00000000-0000-4000-8000-0000000000aa",
      }),
      "GET /asks": 503,
    });
    const posts = () => got.filter(({ door }) => door.startsWith("POST"));
    await holdClock(page);
    const first = await reachIt(page);
    await expect(first).toBeVisible();
    // Waits until it stands still, and only that: `dungYen` would wait for a frame, and here none comes by itself.
    await first.scrollIntoViewIfNeeded();
    const point = await middleOf(first);
    await page.mouse.click(point.x, point.y);
    // The question leaves the page in the next frame, and a held clock draws none by itself.
    await page.clock.runFor(80);
    await expect(box(page)).toBeVisible();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    const words = await box(page).inputValue();
    expect(words).not.toBe("");
    const send = button(drawer(page), SEND);
    expect(await layUnder(send, point), "the second press would land elsewhere").toBe(SEND);
    await secondClick(page);
    await page.clock.runFor(OWN_PRESS_MS - 100);
    expect(posts(), "sent by the press before it").toEqual([]);
    await expect(box(page)).toHaveValue(words);
    await page.clock.runFor(200);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => posts().length, "a press of its own is lost").toBe(1);
  });
