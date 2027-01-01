// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E10): every state of its table at the four sizes, on made-up answers of the doors:
// the words of the table, a page that stands still, nothing dimmed, and axe WCAG 2.2 AA in light and dark. Then the way of a
// buyer's agent through the inbox with the keyboard alone.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { GRID_COPY } from "../../src/components/candidate/grid-copy";
import { LABELS } from "../../src/generated/labels";

import { pictured, TAKES_PICTURES } from "./chup-man";
import { dungYen } from "./dung-yen";
import { doors, pressed, said, type Said } from "./hop-thu-du-lieu";
import { BUYER_STATES, invitedDay, openBuyer, type BuyerScreen } from "./khach-trang-thai";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang } from "./sua-trang";
import { LOW, rollToSend } from "./the-can-anh-man-thap";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const frame = (page: Page) => page.locator('[data-slot="fill-frame"]');
/** The contacts have no such frame: their table stands in the page, and the record over it. */
const inContacts = (state: BuyerScreen) => Boolean(state.path?.startsWith("/contacts"));
const DIMMED = ":is(button:disabled, [aria-disabled=true])";
const pager = (name: string) => `[data-slot="record-panel-actions"] > [aria-label="${name}"]`;
/**
 * Every dimmed button of the screen but one: the record's own way to the row before is dimmed on the first row and the way to the next
 * on the last, which says nothing of a buyer. On any other row it counts like the rest.
 */
async function dimmed(page: Page, state: BuyerScreen): Promise<Locator> {
  if (!inContacts(state)) return frame(page).locator(DIMMED);
  const ends = await page.evaluate(() => {
    const open = document
      .querySelector('[data-slot="record-panel"]')
      ?.getAttribute("data-record-id");
    const rows = [...document.querySelectorAll("[data-row-id]")].map((el) =>
      el.getAttribute("data-row-id"),
    );
    return { first: !!open && rows[0] === open, last: !!open && rows.at(-1) === open };
  });
  const { previous, next } = GRID_COPY.record;
  const free = [...(ends.first ? [previous] : []), ...(ends.last ? [next] : [])];
  return page
    .locator('[data-slot="record-panel"]')
    .locator(DIMMED + free.map((name) => `:not(${pager(name)})`).join(""));
}
const box = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn" });

async function reach(page: Page, name: string, state: BuyerScreen) {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const all = said(state.change);
  const got = await doors(page, all);
  const path = state.path ?? "/inbox";
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=${state.role}`);
  await pageReady(page);
  if (inContacts(state)) await regionReady(page);
  else if (!state.bare) {
    await expect(frame(page)).toBeVisible();
    await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  }
  await state.then?.(page, all);
  const words = () => page.evaluate(() => document.body.innerText);
  for (const says of state.says)
    await expect.poll(words, `${state.row} (${name}): ${says}`).toContain(says);
  for (const button of state.buttons ?? [])
    await expect(
      page.getByRole("button", { name: button, exact: true }),
      `${state.row} (${name}): no button ${button}`,
    ).toBeVisible();
  for (const word of state.column ?? [])
    await expect(
      page.getByRole("main").getByRole("gridcell", { name: word, exact: true }).first(),
      `${state.row} (${name}): the column does not say ${word}`,
    ).toBeAttached();
  const lines = (await words()).split("\n");
  for (const gone of state.hides ?? [])
    expect(lines, `${state.row} (${name}) still shows ${gone}`).not.toContain(gone);
  // The table of the contacts names the owners of a unit in a column of its own: there only the words on this person count.
  const spoken = inContacts(state)
    ? (await page.locator('[data-slot="zalo-result"]').allInnerTexts()).join("\n")
    : lines.join("\n");
  if (state.role === "BuyerAgent")
    expect(spoken, `${state.row} (${name}) speaks of an owner`).not.toMatch(/chủ nhà/i);
  await expect(await dimmed(page, state), `${state.row} (${name}): a dimmed button`).toHaveCount(0);
  return got;
}

test("every state says its words, stands still and keeps the box whole", async ({ page }) => {
  test.setTimeout(TAKES_PICTURES ? 900_000 : 240_000);
  for (const [name, state] of Object.entries(BUYER_STATES))
    await test.step(`${state.row} (${name})`, async () => {
      await reach(page, name, state);
      const wide = await page.evaluate(() => {
        const root = document.documentElement;
        return [root.scrollWidth - root.clientWidth, root.scrollHeight - root.clientHeight];
      });
      if (!state.bare && !inContacts(state))
        expect(wide, `${state.row} (${name}): the page scrolls`).toEqual([0, 0]);
      else expect(wide[0], `${state.row} (${name}): the page is too wide`).toBe(0);
      const at = (await box(page).count()) === 1 ? await box(page).boundingBox() : null;
      if (at)
        expect(at.y + at.height, `${state.row} (${name}): the box is cut`).toBeLessThanOrEqual(
          page.viewportSize()!.height,
        );
      await pictured(page, `${state.row} ${name}`);
    });
});

/** The last minute of 2026 in Vietnam and the first one of 2027: these states say the same day in other words on each side. */
const NEW_YEAR = [
  { now: "2026-12-31T23:59:00+07:00", day: "24/12" },
  { now: "2027-01-01T00:01:00+07:00", day: "24/12/2026" },
];
for (const { now, day } of NEW_YEAR)
  test(`the day of an invitation, read at ${now.slice(0, 16)}`, async ({ page }, info) => {
    test.skip(info.project.name !== "1440", "a sentence does not turn with the size");
    expect(invitedDay(new Date(now)), "what the states above wait for").toBe(day);
    await page.clock.setFixedTime(now);
    const said = [`Đã mời kết bạn ${day} · [Tên] K`, `Đã mời kết bạn ${day}\n`];
    for (const [i, name] of ["invited", "invited by somebody else"].entries())
      await reach(page, name, { ...BUYER_STATES[name]!, says: [said[i]!] });
  });

test("a dimmed button is seen: any other one, and the record's own way on away from the ends of the list", async ({
  page,
}) => {
  const last = BUYER_STATES["not-theirs"]!;
  const { previous, next, close } = GRID_COPY.record;
  const seen = async (state: BuyerScreen, name: string) => {
    const button = page.locator(pager(name));
    await suaTrang(button, (el) => el.setAttribute("aria-disabled", "true"));
    await expect(await dimmed(page, state), `${name} is dimmed and nobody says so`).toHaveCount(1);
    await suaTrang(button, (el) => el.removeAttribute("aria-disabled"));
  };
  await reach(page, "the last row", last);
  await expect(page.locator(pager(next)), "the scene: not the last row").toBeDisabled();
  await seen(last, previous);
  const middle = { ...last, then: openBuyer("05"), says: [] };
  await reach(page, "a row between", middle);
  for (const name of [previous, next, close]) await seen(middle, name);
});

test("the keyboard alone: find a buyer, open, write, send, «Xong»", async ({ page }) => {
  const got = await reach(page, "keyboard", BUYER_STATES["lead-sees-first"]!);
  const step = async (to: ReturnType<Page["locator"]>, key: string) => {
    for (let i = 0; i < 60 && !(await to.evaluate((el) => el === document.activeElement)); i++)
      await page.keyboard.press(key);
    await expect(to).toBeFocused();
  };
  await page.getByRole("searchbox").focus();
  await page.keyboard.type("an");
  await step(page.locator('[data-contact="c0"]'), "Tab");
  await page.keyboard.press("Enter");
  await expect(box(page)).toBeVisible();
  await step(box(page), "Tab");
  await page.keyboard.type("Chị xem giúp em nhé");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log").getByText("Chị xem giúp em nhé")).toBeInViewport();
  await step(page.getByRole("button", { name: "Xong", exact: true }), "Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Mở lại" })).toBeVisible();
  expect(pressed(got).map(({ path }) => path)).toEqual([
    "/conversations/t0/messages",
    "/conversations/t0",
  ]);
});

test("the two buttons of an unplaced line stand still: the second click of a double press moves it nowhere", async ({
  page,
}) => {
  const unplaced = BUYER_STATES["unplaced"]!;
  let all!: Said;
  await reach(page, "unplaced", {
    ...unplaced,
    change: (now) => {
      unplaced.change?.(now);
      all = now;
    },
  });
  const placed: unknown[] = [];
  await page.route("**/api/v1/messaging/conversations/*/entries/*", (route) => {
    const body = route.request().postDataJSON() as { side: "list" | "buyer" };
    placed.push(body);
    // The screen reads the conversation again after a press.
    const talk = all.talks["c0"]!;
    talk.entries = talk.entries.map((e) =>
      route.request().url().endsWith(`/${e.id}`) ? { ...e, ...body } : e,
    );
    return route.fulfill({ json: body });
  });
  const [own, buying] = [LABELS.EntryAboutOwnUnit.pref, LABELS.EntryAboutBuying.pref].map((name) =>
    page.getByRole("button", { name, exact: true }),
  ) as [Locator, Locator];
  await own.scrollIntoViewIfNeeded();
  await dungYen(page);
  const where = async () => [await own.boundingBox(), await buying.boundingBox()];
  const before = await where();
  for (const at of before) expect(at, "the scene: a button is not drawn").not.toBeNull();
  const { x, y, width, height } = before[0]!;
  // The worst spot: the end of the first button, where the other one would come if the mark took its room away.
  const [right, middle] = [x + width - 2, y + height / 2];
  await page.mouse.move(right, middle);
  await page.mouse.down({ clickCount: 1 });
  await page.mouse.up({ clickCount: 1 });
  await expect(own).toHaveAttribute("aria-pressed", "true");
  expect(await where(), "the buttons moved under the mouse").toEqual(before);
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.up({ clickCount: 2 });
  await dungYen(page);
  expect(placed, "the second click placed the line on the other side").toEqual([{ side: "list" }]);
  await expect(buying).toHaveAttribute("aria-pressed", "false");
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
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme });
    for (const [name, state] of Object.entries(BUYER_STATES)) {
      await reach(page, name, state);
      expect(await axe(page), `${state.row} (${name})`).toEqual([]);
      const shots = process.env["SHOTS_DIR"];
      const file = `${name.replace(/\W+/g, "-")}-${page.viewportSize()!.width}-${colorScheme}`;
      if (shots) await chupAnh(page, { path: `${shots}/${file}.png` });
    }
    await reach(page, "empty", BUYER_STATES["empty"]!);
    // Break: the same reading on a line made too faint.
    await suaTrang(page.locator('[data-slot="empty-title"]').first(), (el) => {
      el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
    });
    expect((await axe(page)).join()).toContain("color-contrast");
  });

test("a low screen: under a long notice «Gửi» is still reached, and the message goes", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "1440", "once: it sets the sizes itself");
  test.setTimeout(180_000);
  for (const [width, height] of LOW)
    for (const name of ["number-of-a-buyer", "number-of-a-buyer, given to somebody"])
      await test.step(`${width}×${height}, ${name}`, async () => {
        await page.setViewportSize({ width, height });
        const got = await reach(page, name, BUYER_STATES[name]!);
        await box(page).fill("Chào anh, em ở sàn đây ạ");
        await rollToSend(page, `«Gửi» is out of reach: ${width}×${height}, ${name}`);
        const at = (await page.getByRole("button", { name: "Gửi", exact: true }).boundingBox())!;
        await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
        // The made-up door answers only t0, t1…: what counts here is that the press landed and went to this conversation.
        await expect
          .poll(() => pressed(got).map(({ path }) => path))
          .toEqual(["/conversations/tx/messages"]);
      });
});
