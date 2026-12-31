// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-2 (hop-thu-doc-va-tra-loi): the inbox screen in a browser, on made-up answers of its doors, at the four sizes. The three
// regions and how they fold, the App Shell's frame around a screen that fills it (the page never scrolls, the box to write in is
// always whole), a phone's two steps, the keyboard alone, and axe WCAG 2.2 AA in light and dark. The doors themselves are
// measured with a database in tests/e2e-db/hop-thu-*.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { INBOX_COPY } from "../../src/modules/messaging/ui/inbox/copy";

import { chosen, pick, tabTo, wheelTo } from "./ban-phim";
import { dungYen } from "./dung-yen";
import { came, doors, PERSON_E, pressed, said, went } from "./hop-thu-du-lieu";
import { MORE_STATES } from "./hop-thu-nhieu-nguoi";
import { NOT_SENT, STATES as ZL2_STATES, type State } from "./hop-thu-trang-thai";
import { inFrame } from "./khung-tin";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";

/** Rows ZL-2 and ZL-3. */
const STATES: Record<string, State> = { ...ZL2_STATES, ...MORE_STATES };
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const phone = (page: Page) => width(page) < 768;
const list = (page: Page) => page.getByRole("searchbox");
const box = (page: Page) => page.getByRole("textbox", { name: INBOX_COPY.message });
const row = (page: Page, contact: string) => page.locator(`[data-contact="${contact}"]`);
const aside = (page: Page) => page.getByRole("complementary", { name: INBOX_COPY.unitsTitle });
const strip = (page: Page) => page.getByRole("button", { name: /^SA5 12\.08/ });
const bar = (page: Page) => page.locator('[data-slot="app-shell-bottom-bar"]');

async function open(page: Page, path: string, all = said(), { bare, role }: Partial<State> = {}) {
  const got = await doors(page, all);
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=${role ?? "ListAgent"}`);
  await pageReady(page);
  if (bare) return got;
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  return got;
}

/** No whole telephone number, however it is written, on the page or anywhere in the message frame. */
async function noWholeNumber(page: Page, at: string) {
  const drawn = await page.evaluate(() => document.body.innerText);
  expect(drawn.replace(/[ .]/g, ""), `${at}: a whole number`).not.toMatch(/\d{10}/);
  const { words } = await inFrame(page);
  expect(words.replace(/[\s.-]/g, ""), `${at}: a whole number in a message`).not.toMatch(/\d{10}/);
}

/** Comes to a state of the table and reads its words. */
async function reach(page: Page, name: string, state: State) {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const all = said(state.change);
  await open(page, state.path ?? "/inbox", all, state);
  await state.then?.(page, all);
  const words = () => page.evaluate(() => document.body.innerText);
  for (const [text, said] of Object.entries(state.under ?? {})) {
    const words = page.getByText(text, { exact: true });
    const message = page.getByRole("log").locator('[data-slot="message"]').filter({ has: words });
    const under = message.getByText(said, { exact: true });
    await expect(under, `${name}: «${said}» under «${text}»`).toHaveCount(1);
    await wheelTo(page, page.locator('[data-slot="message-scroller-viewport"]'), under);
    await expect(under, `${name}: «${said}» under «${text}»`).toBeInViewport({ ratio: 1 });
    const above = await message.getByText(text, { exact: true }).boundingBox();
    const below = await under.boundingBox();
    expect(below!.y, `${name}: «${said}» under «${text}»`).toBeGreaterThan(above!.y);
  }
  for (const said of state.says)
    await expect
      .poll(words, `${name}: ${String(said)}`)
      [typeof said === "string" ? "toContain" : "toMatch"](said as string & RegExp);
  for (const gone of state.hides ?? []) {
    expect((await words()).split("\n"), `${name} still shows ${gone}`).not.toContain(gone);
    const { parts } = await inFrame(page);
    expect(parts, `${name} still holds ${gone} in a message`).not.toContain(gone);
  }
  await noWholeNumber(page, name);
  await expect(
    page.locator('[data-slot="fill-frame"]').locator("button:disabled, [aria-disabled=true]"),
    `${name}: a dimmed button`,
  ).toHaveText(state.off ?? []);
}

/** The page as a frame: it scrolls neither way, and nothing on it reaches past the window. */
const frame = (page: Page) =>
  page.evaluate(() => {
    const root = document.documentElement;
    const wide = [...document.querySelectorAll('[data-slot="fill-frame"] *')].filter((el) => {
      const { right, width: w } = el.getBoundingClientRect();
      // The units of the owner are one line that scrolls sideways by itself; nothing else may.
      if (el.closest('[data-slot="unit-strip"]')) return false;
      return w > 0 && right > root.clientWidth + 1;
    });
    return {
      sideways: root.scrollWidth - root.clientWidth,
      down: root.scrollHeight - root.clientHeight,
      wide: wide.map((el) => el.getAttribute("data-slot") ?? el.tagName),
    };
  });
const STILL = { sideways: 0, down: 0, wide: [] };

test("three regions, folded by the width", async ({ page }) => {
  await open(page, "/inbox/c0");
  await expect(box(page)).toBeVisible();
  await expect(list(page)).toBeVisible({ visible: !phone(page) });
  await expect(aside(page)).toBeVisible({ visible: width(page) >= 1280 });
  await expect(strip(page)).toBeVisible({ visible: width(page) < 1280 });
  if (width(page) >= 1280) {
    await page.getByRole("button", { name: INBOX_COPY.closeUnits }).click();
    await expect(aside(page)).toHaveCount(0);
    await strip(page).click();
    await expect(aside(page)).toBeVisible();
  } else {
    await strip(page).click();
    const sheet = page.getByRole("dialog", { name: INBOX_COPY.unitsTitle });
    await expect(sheet.getByText("SA5 12.08")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toHaveCount(0);
    await expect(strip(page)).toBeFocused();
  }
});

/** The states whose newest message must be read above the box. */
const READ_LAST = ["ready", "lost", "number-changed", "number-changed-found", "unclear"];
test("every state says its words, stands still and keeps the box whole", async ({ page }) => {
  test.setTimeout(480_000);
  for (const [name, state] of Object.entries(STATES))
    await test.step(name, async () => {
      await reach(page, name, state);
      expect(await frame(page), name).toEqual(STILL);
      if ((await box(page).count()) === 0) return;
      const at = await box(page).boundingBox();
      if (!at) return; // the list alone, on a phone
      expect(at.y + at.height, name).toBeLessThanOrEqual(page.viewportSize()!.height);
      if (!READ_LAST.includes(name)) return;
      const last = await page.getByRole("log").getByText("Ừ em").boundingBox();
      expect(last!.y + last!.height, name).toBeLessThanOrEqual(at.y);
    });
});

// Whoever opens a conversation reads at once what became of its last message, on a phone as well.
test("why the newest message did not go is read without scrolling", async ({ page }) => {
  for (const [why, says] of Object.entries(NOT_SENT)) {
    await page.unrouteAll({ behavior: "ignoreErrors" });
    const last = went(2, "Dạ còn ạ", 5, {
      delivery: "not-sent",
      why: why as keyof typeof NOT_SENT,
    });
    const all = said(
      ({ talks }) => void (talks["c0"]!.entries = [came(1, "Còn không em?", 6), last]),
    );
    await open(page, "/inbox/c0", all);
    await expect(page.getByText(says, { exact: true }), why).toBeInViewport({ ratio: 1 });
  }
});

test("break: an element wider than the window is caught", async ({ page }) => {
  await open(page, "/inbox/c0");
  await suaTrang(page.getByRole("log"), (log) => {
    const wide = document.createElement("div");
    wide.dataset.slot = "too-wide";
    wide.style.width = "3000px";
    log.append(wide);
  });
  expect((await frame(page)).wide).toContain("too-wide");
});

// The oldest of fifty messages.
test("break: a whole number in a message far above the window is caught", async ({ page }) => {
  const all = said(
    ({ talks }) => void (talks["c9"]!.entries[0] = came(1, "Gọi chị số 0900 000 011", 3599)),
  );
  await open(page, "/inbox/c9", all);
  const oldest = page.getByRole("log").getByText("Gọi chị số");
  await expect(oldest).toHaveCount(1);
  await expect(oldest).not.toBeInViewport();
  await expect(noWholeNumber(page, "c9")).rejects.toThrow("a whole number");
});

test("a phone goes in two steps, and the frame comes back", async ({ page }) => {
  test.skip(!phone(page), "two steps only below 768");
  await open(page, "/inbox");
  await expect(bar(page)).toBeVisible();
  await row(page, "c4").click();
  await expect(box(page)).toBeVisible();
  await expect(page).toHaveURL(/\/inbox\/c4\?conversation=t4$/);
  await expect(bar(page)).toBeHidden();
  await page.getByRole("button", { name: INBOX_COPY.back }).click();
  await expect(row(page, "c4")).toBeFocused();
  await expect(bar(page)).toBeVisible();
  // The phone's own way back does the same.
  await row(page, "c2").click();
  await expect(box(page)).toBeVisible();
  await page.goBack();
  await expect(row(page, "c2")).toBeFocused();
});

test("the keyboard alone: find an owner, open, write, send, «Xong»", async ({ page }) => {
  const got = await open(page, "/inbox");
  await list(page).focus();
  await page.keyboard.type("an");
  for (
    let i = 0;
    i < 6 && !(await row(page, "c0").evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press("Tab");
  await expect(row(page, "c0")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(box(page)).toBeVisible();
  for (let i = 0; i < 40 && !(await box(page).evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press("Tab");
  await expect(box(page)).toBeFocused();
  await page.keyboard.type("Dạ em");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("chào chị");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByText(/^Dạ em\nchào chị$/)).toBeInViewport();
  await expect(box(page)).toHaveValue("");
  expect(pressed(got)).toEqual([
    {
      path: "/conversations/t0/messages",
      body: { requestId: expect.stringMatching(/^[0-9a-f-]{36}$/), text: "Dạ em\nchào chị" },
    },
  ]);
  const done = page.getByRole("button", { name: "Xong", exact: true });
  for (let i = 0; i < 60 && !(await done.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press("Shift+Tab");
  await expect(done).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Mở lại" })).toBeVisible();
  expect(pressed(got).at(-1)).toEqual({
    path: "/conversations/t0",
    body: { status: "done", seenSeq: 11 },
  });
});

// Row ZL-3, E11. Going to another place is measured signed in (tests/e2e-db/giao-ban-phim.ts): the frame has no places without a session.
test("the keyboard alone: give it to somebody, keep a stranger", async ({ page }) => {
  const got = await open(page, "/inbox?place=all", said(MORE_STATES["sender-unknown"]!.change), {
    role: "TeamLead",
  });
  await tabTo(page, row(page, "c0"), "a conversation");
  await page.keyboard.press("Enter");
  const charge = page.getByRole("combobox", { name: "Người phụ trách" });
  await tabTo(page, charge, "who is in charge");
  await pick(page, PERSON_E.name);
  await expect(chosen(charge)).toHaveText(PERSON_E.name);
  await expect(charge, "the keyboard lost its place").toBeFocused();

  await page.goto("/inbox?conversation=tx&role=TeamLead");
  await pageReady(page);
  await tabTo(page, page.getByRole("button", { name: "Lưu thành liên hệ" }), "keeping them");
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Lưu thành liên hệ" });
  await tabTo(page, dialog.getByRole("textbox", { name: "Tên liên hệ" }), "the name");
  await page.keyboard.type("[Tên] X");
  await tabTo(page, dialog.getByRole("textbox", { name: "Số liên hệ" }), "the number");
  await page.keyboard.type("0900 000 009");
  await tabTo(page, dialog.getByRole("combobox", { name: "Loại liên hệ" }), "the kind");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await tabTo(page, dialog.getByRole("button", { name: "Lưu thành liên hệ" }), "the last button");
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  expect(pressed(got).map(({ path }) => path)).toEqual([
    "/conversations/t0/assignment",
    "/conversations/tx/contact",
  ]);
});

const axe = async (page: Page) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .exclude("nextjs-portal")
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};
for (const colorScheme of ["light", "dark"] as const)
  test(`axe, ${colorScheme}`, async ({ page }) => {
    test.setTimeout(600_000);
    await page.emulateMedia({ colorScheme });
    for (const [name, state] of Object.entries(STATES)) {
      if (state.sameLook) continue;
      await reach(page, name, state);
      expect(await frame(page), name).toEqual(STILL);
      expect(await axe(page), name).toEqual([]);
      const shots = process.env["SHOTS_DIR"];
      if (shots)
        await chupAnh(page, { path: `${shots}/${name}-${width(page)}-${colorScheme}.png` });
    }
    await reach(page, "no-match", STATES["no-match"]!);
    // Break: the same reading on a line made too faint.
    await suaTrang(page.locator('[data-slot="empty-title"]').first(), (el) => {
      el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
    });
    expect((await axe(page)).join()).toContain("color-contrast");
  });
