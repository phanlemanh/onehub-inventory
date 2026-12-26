// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-4 (so-co-zalo-va-ket-ban, E10): an owner on Zalo in the unit's record, in the contact's and in the inbox, on the sample
// company with made-up answers of the doors, at the four sizes. A state says the same words wherever it is reached; the block
// stays inside its record with a 60-character name; its buttons are 44 px on a phone; axe WCAG 2.2 AA in light and dark; the
// keyboard alone looks up and invites; nothing is asked without a press (SP-3). The doors themselves are measured with a
// database and the fake Zalo in tests/e2e-db/ket-ban-*.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";

import { dungYen } from "./dung-yen";
import { doors as inboxDoors, said, went, type Said } from "./hop-thu-du-lieu";
import {
  COLUMN,
  inboxIn,
  INVITE,
  LONG_NAME,
  LOOK,
  NOT_FRIEND,
  placesOf,
  press,
  readIn,
  SEND,
  SILENT,
  SILENT_PATH,
  STATES,
  type Doors,
  type Place,
  type State,
} from "./ket-ban-trang-thai";
import { regionReady } from "./phone-list";
import { chupAnh, pageReady, suaTrang, themKieu } from "./sua-trang";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
/** A unit the stand-in agent keeps, with two owners, and the contact of an owner of theirs (tests/e2e/sua-go-xoa-du-lieu.spec.ts). */
const UNIT = "4d415500-0001-4000-8000-000000000015";
const RECORDS: Place[] = ["inventory", "contacts"];
const width = (page: Page) => page.viewportSize()?.width ?? 0;
const phone = (page: Page) => width(page) < 768;
/** What holds the block: the part of the owners, the panel of the contact, the open conversation. */
const RECORD: Record<Place, string> = {
  inventory: '[data-slot="record-owner"]',
  contacts: '[data-slot="record-panel"]',
  // The notices of the App Shell are such a section too, outside the frame of the page.
  inbox: '[data-slot="fill-frame"] section[tabindex="-1"]',
};
const record = (page: Page, place: Place) => page.locator(RECORD[place]);
const block = (page: Page, place: Place) =>
  record(page, place).locator('[data-slot="zalo-result"]').first();

/** Opens the boxes of a new owner. The page moves the cursor to the name a frame later, and takes along what is typed before. */
async function addOwner(part: Locator) {
  await part.getByRole("button", { name: label("AddListingOwner"), exact: true }).click();
  await expect(part.getByLabel(label("OwnerName"), { exact: true })).toBeFocused();
}

type Call = { door: string; body: unknown };
/** The doors answer from the table; what was asked is kept, reads and writes alike. */
async function answer(page: Page, doors: Doors = {}, inbox?: Said): Promise<Call[]> {
  const got: Call[] = [];
  // The list and the conversation are read by themselves, all the time: the inbox's own doors, never the network.
  if (inbox) await inboxDoors(page, inbox);
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    if (
      inbox &&
      /^\/(inbox|find|tasks\/k$)/.test(path) &&
      !(`${request.method()} ${path}` in doors)
    )
      return route.fallback();
    if (path === "/channel") return route.fulfill({ status: 404, json: { error: "not-found" } });
    const door = `${request.method()} ${path}`;
    got.push({ door, body: request.method() === "GET" ? undefined : request.postDataJSON() });
    const said = doors[door] ?? doors[door.replace(/\/relations\/.*/, "/relations/*")] ?? 503;
    if (said === "never") return;
    if (typeof said === "number") return route.fulfill({ status: said, json: { error: "x" } });
    return route.fulfill({ json: said });
  });
  return got;
}

async function openInbox(page: Page, path: string, inbox: Said, doors?: Doors): Promise<Call[]> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const got = await answer(page, doors, inbox);
  await page.goto(`${path}${path.includes("?") ? "&" : "?"}role=ListAgent`);
  await pageReady(page);
  await expect(page.locator('[data-slot="fill-frame"]')).toBeVisible();
  await expect(page.locator('[data-slot="pane-waiting"]')).toHaveCount(0);
  await dungYen(page);
  return got;
}
async function open(page: Page, place: Place, zalo: string, doors?: Doors): Promise<Call[]> {
  if (place === "inbox") return openInbox(page, SILENT_PATH, inboxIn({ zalo }), doors);
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const got = await answer(page, doors);
  const state = zalo ? `&zalo=${zalo}` : "";
  await page.goto(
    place === "inventory"
      ? `/inventory?role=ListAgent&record=${UNIT}${state}`
      : `/contacts?role=ListAgent${state}`,
  );
  await regionReady(page);
  await pageReady(page);
  await themKieu(page, { content: "nextjs-portal { display: none !important; }" });
  if (place === "contacts") await openContact(page);
  await expect(record(page, place)).toBeVisible();
  await record(page, place).scrollIntoViewIfNeeded();
  await dungYen(page);
  return got;
}
const nameOf = (type: "Seller" | "Buyer", n: string) => `[Tên] ${label(type)} ${n} · MAU`;
async function openContact(page: Page, name = nameOf("Seller", "01")) {
  const shown = page.getByText(name, { exact: true });
  await shown.locator("visible=true").first().click();
}

/** Comes to a state of the table in one place and reads its words and its buttons. */
async function reach(page: Page, place: Place, name: string, given: State): Promise<Locator> {
  const state = readIn(given, place);
  if (state.lost) await openInbox(page, SILENT_PATH, inboxIn(state), state.doors);
  else await open(page, place, state.zalo, state.doors);
  const here = block(page, place);
  await state.then?.(here, page, place);
  const words = () => here.evaluate((el) => (el as HTMLElement).innerText);
  for (const said of state.says)
    await expect
      .poll(words, `${place} ${name}: ${String(said)}`)
      [typeof said === "string" ? "toContain" : "toMatch"](said as string & RegExp);
  if (state.says.length === 0) await expect(here, `${place} ${name}`).toBeHidden();
  const buttons = here.getByRole("button");
  await expect(buttons, `${place} ${name}: buttons`).toHaveText(state.buttons);
  for (const gone of state.hides ?? [])
    await expect(record(page, place).getByRole("button", { name: gone, exact: true })).toHaveCount(
      0,
    );
  await dungYen(page);
  return here;
}

/** The table in parts of about a minute, that run beside each other where there are workers for it. */
const PARTS = [0, 1, 2].map((part) =>
  Object.entries(STATES).filter((_, n, all) => Math.floor((n * 3) / all.length) === part),
);

/** What runs past the record or the window. */
const overflow = (page: Page, here: Locator) =>
  here.evaluate((root) => {
    const out: string[] = [];
    const doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth + 1) out.push("overflow: the page scrolls sideways");
    const edge = root.parentElement!.getBoundingClientRect();
    for (const el of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
      const r = el.getBoundingClientRect();
      // A turning spinner's corners leave its own square; what is measured is words and buttons.
      if (r.width === 0 || !el.checkVisibility() || el.closest("svg")) continue;
      if (r.right > edge.right + 1 || r.left < edge.left - 1)
        out.push(`overflow: «${(el.textContent ?? "").trim().slice(0, 30)}»`);
    }
    return out;
  });
/** The foot of the block is on the screen, with nothing over it: what a press brought is read without scrolling. */
const footShown = (here: Locator) =>
  here.evaluate((root) => {
    const r = root.getBoundingClientRect();
    const at = document.elementFromPoint(r.left + r.width / 2, r.bottom - 3);
    return at !== null && root.contains(at);
  });
const short = (here: Locator) =>
  here.getByRole("button").evaluateAll((els) =>
    els
      .map((el) => {
        const target = el.closest('[data-slot="touch-target"]') ?? el;
        const height = Math.max(
          el.getBoundingClientRect().height,
          target.getBoundingClientRect().height,
        );
        return height < 43.5 ? `«${el.textContent}» ${Math.round(height)}px` : "";
      })
      .filter(Boolean),
  );

const INBOX_BEGINS = "Chưa mời được: ";
test("the inbox has words of its own in exactly two states", () => {
  const own = Object.entries(STATES).filter(([, s]) => s.lost || typeof s.inbox === "object");
  expect(own.map(([name]) => name).sort()).toEqual(["expired", "lost"]);
});

for (const [part, states] of PARTS.entries())
  test(`every state says the same words in every place, inside its record (${part + 1}/3)`, async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const read: Record<string, string> = {};
    for (const [name, state] of states)
      for (const place of placesOf(state))
        await test.step(`${place} ${name}`, async () => {
          const here = await reach(page, place, name, state);
          const words = await here.evaluate((el) => (el as HTMLElement).innerText);
          expect(words.replace(/[ .]/g, ""), `${name}: a whole number`).not.toMatch(/\d{10}/);
          // The two differences that were written down (the owner's words of 26/12). Lost: the inbox alone says it before a
          // press. The session over: the inbox begins with «Chưa mời được:», and says the rest letter for letter.
          const same =
            place === "inbox" && name === "expired" ? words.replace(INBOX_BEGINS, "") : words;
          if (!state.lost) {
            read[name] ??= same;
            expect(same, `screens disagree on ${name}`).toBe(read[name]);
          }
          if (place === "inbox")
            expect(words.includes(INBOX_BEGINS), `screens disagree on ${name}`).toBe(
              name === "expired" || name === "lost",
            );
          expect(await overflow(page, here), `${place} ${name}`).toEqual([]);
          if (state.then)
            expect(await footShown(here), `${place} ${name}: hidden below the fold`).toBe(true);
          if (phone(page)) expect(await short(here), `${place} ${name}: under 44 px`).toEqual([]);
          const shots = process.env["SHOTS_DIR"];
          if (shots && (width(page) === 360 || width(page) === 1440))
            await chupAnh(page, { path: `${shots}/${place}-${name}-${width(page)}.png` });
        });
  });

test("break: a name that is not cut is caught as an overflow", async ({ page }) => {
  const here = await reach(page, "inventory", "found", STATES["found"]!);
  await suaTrang(here.getByText(LONG_NAME), (el) => {
    el.style.whiteSpace = "nowrap";
    el.style.width = "max-content";
    el.style.maxWidth = "none";
    el.style.fontSize = "40px";
  });
  expect((await overflow(page, here)).join()).toContain("overflow");
});

test("a brokerage that is not connected, and a role that may not look up, see nothing of it", async ({
  page,
}) => {
  for (const place of RECORDS) {
    await open(page, place, "");
    await expect(page.locator('[data-slot^="zalo-"]')).toHaveCount(0);
    await expect(record(page, place)).not.toContainText("Zalo");
  }
  for (const role of ["TeamLead", "BuyerAgent"]) {
    await page.goto(`/contacts?role=${role}&zalo=column`);
    await regionReady(page);
    await pageReady(page);
    // «Zalo» may still be the lead source of a contact: a value of another column.
    await expect(page.getByRole("columnheader", { name: /Zalo/ })).toHaveCount(0);
    await expect(page.locator('[data-action="findOwnerOnZalo"]')).toHaveCount(0);
  }
});

test("the column: six words, a dash for the others, and nobody is asked about", async ({
  page,
}) => {
  const got = await answer(page);
  await page.goto("/contacts?role=ListAgent&zalo=column");
  await regionReady(page);
  await pageReady(page);
  const main = page.getByRole("main");
  await expect(main.getByRole("columnheader", { name: /Zalo/ })).toHaveCount(1);
  for (const word of COLUMN)
    await expect(main.getByRole("gridcell", { name: word, exact: true }).first()).toBeAttached();
  expect(got, "a lookup without a press").toEqual([]);
});

test("the «…» of a contact with no lookup left: the reason in place of the look, met by the keyboard, read in both schemes", async ({
  page,
}) => {
  for (const [zalo, why] of [
    ["look-full", "Hôm nay sàn đã hết lượt tìm trên Zalo."],
    [
      "expired",
      "Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.",
    ],
  ] as const) {
    const got = await answer(page);
    await page.goto(`/contacts?role=ListAgent&zalo=${zalo}`);
    await regionReady(page);
    await pageReady(page);
    const name = nameOf("Seller", "01");
    // The contacts are a table at every width: only the units become cards on a phone.
    const row = page.getByRole("row").filter({ hasText: name });
    await row.locator('[data-slot="row-actions"]').first().click();
    const menu = page.getByRole("menu");
    const line = menu.getByRole("menuitem", { name: why, exact: true });
    await expect(line, zalo).toBeVisible();
    await expect(menu.getByRole("menuitem", { name: LOOK, exact: true })).toHaveCount(0);
    for (let i = 0; i < 8 && !(await line.evaluate((el) => el === document.activeElement)); i++)
      await page.keyboard.press("ArrowDown");
    await expect(line, "the keyboard passes the reason by").toBeFocused();
    await page.keyboard.press("Enter");
    await expect(line).toBeVisible();
    const inside = await menu.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && el.scrollWidth <= el.clientWidth;
    });
    expect(inside, "the line is cut").toBe(true);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await dungYen(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .include('[role="menu"]')
        .analyze();
      expect(
        violations.map((v) => v.id),
        `${zalo} ${colorScheme}`,
      ).toEqual([]);
      // axe leaves a disabled item out of its contrast rule: this reads it by itself.
      expect(await line.evaluate((el) => getComputedStyle(el).opacity), "a dimmed line").toBe("1");
    }
    expect(got, "asked about a held action").toEqual([]);
    await page.unrouteAll({ behavior: "ignoreErrors" });
  }
});

test("not an owner of a unit one keeps: one locked line, no button", async ({ page }) => {
  const got = await answer(page);
  await page.goto("/contacts?role=ListAgent&zalo=found-before&loai=Buyer");
  await regionReady(page);
  await pageReady(page);
  await openContact(page, nameOf("Buyer", "02"));
  const here = block(page, "contacts");
  await expect(here).toHaveText("Chỉ kết bạn được với chủ nhà của căn bạn giữ.");
  await expect(
    record(page, "contacts").getByRole("button", { name: LOOK, exact: true }),
  ).toHaveCount(0);
  expect(got).toEqual([]);
});

/** Tab until this button has the focus, then Enter. */
async function tabTo(page: Page, button: Locator) {
  for (let i = 0; i < 10 && !(await button.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
}

for (const place of ["contacts", "inventory"] as const)
  test(`the keyboard alone, on ${place}: look up, read who it is, change the greeting, send once`, async ({
    page,
  }) => {
    const doors: Doors = {
      ...STATES["found"]!.doors,
      "POST /invitations": { taskId: "i" },
      "GET /tasks/i": { state: "done", at: new Date().toISOString() },
    };
    const got = await open(page, place, "ready", doors);
    const panel = record(page, place);
    const here = block(page, place);
    if (place === "contacts") {
      await panel.getByRole("button", { name: LOOK, exact: true }).focus();
      await page.keyboard.press("Enter");
    } else {
      // On a unit the look is in the «…» of the owner's line: opened, walked and pressed by the keyboard too.
      await panel
        .getByRole("button", { name: /^Việc với/ })
        .first()
        .focus();
      await page.keyboard.press("Enter");
      const item = page.getByRole("menuitem", { name: LOOK, exact: true });
      await expect(item).toBeVisible();
      for (let i = 0; i < 6 && !(await item.evaluate((el) => el === document.activeElement)); i++)
        await page.keyboard.press("ArrowDown");
      await expect(item).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(here).toContainText(NOT_FRIEND);
    await tabTo(page, here.getByRole("button", { name: INVITE, exact: true }));
    const box = here.getByRole("textbox", { name: "Lời chào" });
    await expect(box).toBeFocused();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.type("Em chào chị");
    await tabTo(page, here.getByRole("button", { name: SEND, exact: true }));
    await expect(here).toContainText("Đã mời kết bạn");
    await expect(here.getByRole("button")).toHaveCount(0);
    const writes = got.filter((c) => c.door.startsWith("POST"));
    const requestId = expect.stringMatching(/^[0-9a-f-]{36}$/) as unknown;
    expect(writes).toEqual([
      {
        door: "POST /lookups/contact",
        body: { requestId, contactId: expect.any(String) as unknown },
      },
      {
        door: "POST /invitations",
        body: { requestId, conversationId: "talk", greeting: "Em chào chị" },
      },
    ]);
  });

test("a changed greeting is asked about before Escape drops it, and the record stays", async ({
  page,
}) => {
  for (const place of ["inventory", "contacts", "inbox"] as const) {
    const got = await open(page, place, "found-before");
    const here = block(page, place);
    await press(here, INVITE);
    const box = here.getByRole("textbox", { name: "Lời chào" });
    await box.fill("Em chào chị");
    await page.keyboard.press("Escape");
    const asked = page.getByRole("alertdialog");
    await asked.getByRole("button", { name: "Ở lại" }).click();
    await expect(asked).toHaveCount(0);
    await expect(box).toHaveValue("Em chào chị");
    // The keyboard comes back to the words one frame after the question is gone.
    await expect(box).toBeFocused();
    await page.keyboard.press("Escape");
    await asked.getByRole("button", { name: "Bỏ thay đổi" }).click();
    await expect(box).toHaveCount(0);
    await expect(record(page, place)).toBeVisible();
    expect(got, place).toEqual([]);
  }
});

const axe = async (page: Page, place: Place) => {
  await page.mouse.move(0, 0);
  await dungYen(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(AXE_TAGS)
    .include(RECORD[place])
    .analyze();
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(" ")}`));
};
for (const colorScheme of ["light", "dark"] as const)
  for (const [part, states] of PARTS.entries())
    test(`axe, ${colorScheme} (${part + 1}/3)`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.emulateMedia({ colorScheme });
      for (const [name, state] of states)
        for (const place of placesOf(state)) {
          const here = await reach(page, place, name, state);
          expect(await axe(page, place), `${place} ${name}`).toEqual([]);
          if (name !== "friend" || place !== "contacts") continue;
          // Break: the same reading on a line made too faint.
          await suaTrang(here.locator("span").first(), (el) => {
            el.style.color = "color-mix(in oklab, var(--background) 80%, var(--foreground))";
          });
          expect((await axe(page, place)).join()).toContain("color-contrast");
        }
    });

for (const colorScheme of ["light", "dark"] as const)
  test(`axe, ${colorScheme}: not connected, the column, not one's own owner, half a number, the row of the inbox`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme });
    for (const place of RECORDS) {
      await open(page, place, "");
      expect(await axe(page, place), `${place}, not connected`).toEqual([]);
    }
    await page.goto("/contacts?role=ListAgent&zalo=column&loai=Buyer");
    await regionReady(page);
    await pageReady(page);
    await expect(page.getByRole("columnheader", { name: /Zalo/ })).toHaveCount(1);
    const { violations } = await new AxeBuilder({ page })
      .withTags(AXE_TAGS)
      .include("main table")
      .analyze();
    expect(
      violations.map((v) => v.id),
      "the column",
    ).toEqual([]);
    await openContact(page, nameOf("Buyer", "02"));
    await expect(block(page, "contacts")).toContainText("Chỉ kết bạn được với chủ nhà");
    expect(await axe(page, "contacts"), "not one's own owner").toEqual([]);

    await open(page, "inventory", "ready");
    const part = record(page, "inventory");
    await addOwner(part);
    const half = part.getByLabel(label("OwnerPhone"), { exact: true });
    await half.fill("09000");
    // An empty number is answered with the same sentence.
    await expect(half).toHaveValue("09000");
    await press(part.locator('[data-slot="zalo-typed"]'), LOOK);
    await expect(part).toContainText("Số chủ nhà cần 10 chữ số");
    expect(await axe(page, "inventory"), "half a number").toEqual([]);

    await openInbox(page, "/inbox", inboxIn({ zalo: "found-before" }));
    const row = await rowOf(page);
    await expect(row).toContainText(NOT_FRIEND);
    await dungYen(page);
    const inRow = await new AxeBuilder({ page })
      .withTags(AXE_TAGS)
      .include('[data-slot="fill-frame"]')
      .analyze();
    expect(
      inRow.violations.map((v) => v.id),
      "the row of the inbox",
    ).toEqual([]);
  });

test("the number being typed for a new owner: incomplete, looking, found and to save first", async ({
  page,
}) => {
  let answered: object = { state: "going" };
  const got = await open(page, "inventory", "ready");
  await page.route("**/api/v1/messaging/lookups/**", (route) =>
    route.fulfill({
      json: route.request().method() === "POST" ? { taskId: "n" } : answered,
    }),
  );
  const part = record(page, "inventory");
  await addOwner(part);
  const number = part.getByLabel(label("OwnerPhone"), { exact: true });
  const typed = part.locator('[data-slot="zalo-typed"]');
  await number.fill("09000");
  await expect(number).toHaveValue("09000");
  await press(typed, LOOK);
  await expect(part).toContainText("Số chủ nhà cần 10 chữ số, bắt đầu bằng 0 hoặc +84.");
  await expect(number).toBeFocused();
  expect(got, "asked about half a number").toEqual([]);
  await number.fill("0900000099");
  await press(typed, LOOK);
  await expect(typed).toHaveText("Đang tìm…");
  answered = { state: "found", relation: "none", name: LONG_NAME, conversationId: "talk" };
  await expect(typed).toContainText(LONG_NAME);
  await expect(typed).toContainText(NOT_FRIEND);
  await expect(typed).toContainText("Lưu chủ nhà rồi bấm «Kết bạn».");
  await expect(typed.getByRole("button")).toHaveCount(0);
  expect(await overflow(page, typed)).toEqual([]);
  expect(await axe(page, "inventory")).toEqual([]);
  // Another number: nothing of the last one stays under it.
  await number.fill("0900000098");
  await expect(typed).not.toContainText(LONG_NAME);
  await expect(typed.getByRole("button")).toHaveText([LOOK]);
});

/** The row of the owner nobody spoke with, once the list is searched for them. */
async function rowOf(page: Page) {
  await page.getByRole("searchbox").fill("van");
  return page.getByRole("listitem").filter({ hasText: SILENT.name });
}

test("the row of the inbox: every state says what the conversation says, and «Kết bạn» opens it there", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const { greeting: _greeting, ...states } = STATES;
  for (const [name, state] of Object.entries(states)) {
    // What is written is written in the conversation; the row is the way there.
    if (state.then || !(state.inbox || state.lost)) continue;
    await test.step(name, async () => {
      const { says, buttons } = readIn(state, "inbox");
      await openInbox(page, "/inbox", inboxIn(state));
      const row = await rowOf(page);
      const words = () => row.evaluate((el) => (el as HTMLElement).innerText);
      for (const said of says)
        await expect
          .poll(words, `row ${name}: ${String(said)}`)
          [typeof said === "string" ? "toContain" : "toMatch"](said as string & RegExp);
      await expect(row.getByRole("button"), `row ${name}: buttons`).toHaveText(buttons);
      const here = row.locator('[data-slot="zalo-result"]');
      expect(await overflow(page, here), `row ${name}`).toEqual([]);
      if (phone(page)) expect(await short(here), `row ${name}: under 44 px`).toEqual([]);
      const { violations } = await new AxeBuilder({ page })
        .withTags(AXE_TAGS)
        .include('[data-slot="fill-frame"]')
        .analyze();
      expect(
        violations.map((v) => v.id),
        `row ${name}`,
      ).toEqual([]);
    });
  }
});

test("someone unknown wrote and the owner has another number: it can be looked up beside «Kết bạn»", async ({
  page,
}) => {
  const all = inboxIn({ zalo: "found-before" });
  all.inbox.held = true;
  const got = await openInbox(page, "/inbox", all);
  const row = await rowOf(page);
  await expect(row).toContainText(NOT_FRIEND);
  await expect(row).toContainText("Có 2 số, sẽ tìm bằng số thứ 1.");
  await expect(row.getByRole("button")).toHaveText([LOOK, INVITE]);
  expect(got, "a lookup without a press").toEqual([]);
});

test("already looked up from another screen: the inbox says it at once, and asks nobody", async ({
  page,
}) => {
  for (const [zalo, says] of [
    ["not-found", "Số này không có Zalo, hoặc người ấy chặn tìm bằng số."],
    [
      "other-contact",
      "Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.",
    ],
  ] as const) {
    const got = await openInbox(page, "/inbox", inboxIn({ zalo }));
    const row = await rowOf(page);
    await expect(row).toContainText(says);
    await expect(row.getByRole("button")).toHaveText([LOOK]);
    expect(got, `${zalo}: a lookup without a press`).toEqual([]);
  }
});

test("the inbox by the keyboard alone: the owner, «Kết bạn», another greeting, sent once", async ({
  page,
}) => {
  const got = await openInbox(page, "/inbox", inboxIn({ zalo: "found-before" }), {
    "POST /invitations": { taskId: "i" },
    "GET /tasks/i": { state: "done", at: new Date().toISOString() },
  });
  const to = async (name: string) => {
    const button = page.getByRole("button", { name, exact: true });
    for (let i = 0; i < 10 && !(await button.evaluate((el) => el === document.activeElement)); i++)
      await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
  };
  await page.getByRole("searchbox").focus();
  await page.keyboard.type("van");
  await to(INVITE);
  await expect(page).toHaveURL(
    new RegExp(`/inbox/${SILENT.contactId}\\?conversation=${SILENT.talk}`),
  );
  const box = page.getByRole("textbox", { name: "Lời chào" });
  await expect(box).toBeFocused();
  // The box to write in is the greeting's now: no second one, and no word of Enter sending it.
  await expect(record(page, "inbox").getByRole("textbox")).toHaveCount(1);
  await expect(record(page, "inbox")).not.toContainText("Enter để gửi");
  await expect(record(page, "inbox")).toContainText(
    "Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.",
  );
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("Em chào chị");
  await to(SEND);
  await expect(block(page, "inbox")).toContainText("Đã mời kết bạn");
  const requestId = expect.stringMatching(/^[0-9a-f-]{36}$/) as unknown;
  expect(got.filter((c) => c.door.startsWith("POST"))).toEqual([
    {
      door: "POST /invitations",
      body: { requestId, conversationId: SILENT.talk, greeting: "Em chào chị" },
    },
  ]);
});

test("the connection is lost while the greeting is written, and comes back: the words are whole", async ({
  page,
}) => {
  // The list is read every 15 seconds, and this waits for two of those reads.
  test.setTimeout(90_000);
  const all = inboxIn({ zalo: "found-before" });
  const got = await openInbox(page, SILENT_PATH, all);
  const here = block(page, "inbox");
  await press(here, INVITE);
  const box = here.getByRole("textbox", { name: "Lời chào" });
  await box.fill("Em chào chị");
  const back = structuredClone(all);
  Object.assign(all, inboxIn({ zalo: "found-before", lost: true }));
  // The list is asked for again by itself within a quarter of a minute.
  await expect(here).toContainText("Chưa mời được: Zalo của sàn đang mất kết nối.", {
    timeout: 25_000,
  });
  await expect(here.getByRole("button", { name: SEND, exact: true })).toHaveCount(0);
  await expect(box).toHaveValue("Em chào chị");
  Object.assign(all, back);
  await expect(here.getByRole("button", { name: SEND, exact: true })).toBeVisible({
    timeout: 25_000,
  });
  await expect(box).toHaveValue("Em chào chị");
  expect(got).toEqual([]);
});

// AC-3: «Kết bạn» sends nothing, pressed twice either. The record scrolls to show the whole box, so «Gửi lời mời» may come up
// under the finger that has just pressed; at 1440 and at 360 it did. Here it always does: the test lays it there, and holds the
// clock of the page, so a slow machine changes nothing.
const INVITED: Doors = {
  "POST /invitations": { taskId: "i" },
  "GET /tasks/i": { state: "going" },
};
/** Every place a person invites from; the row of the inbox opens the greeting in its conversation. */
const FROM: Record<string, (page: Page) => Promise<[Call[], Locator]>> = {
  "a unit": async (page) => [
    await open(page, "inventory", "found-before", INVITED),
    block(page, "inventory"),
  ],
  "a contact": async (page) => [
    await open(page, "contacts", "found-before", INVITED),
    block(page, "contacts"),
  ],
  "a conversation": async (page) => [
    await open(page, "inbox", "found-before", INVITED),
    block(page, "inbox"),
  ],
  "the list of the inbox": async (page) => [
    await openInbox(page, "/inbox", inboxIn({ zalo: "found-before" }), INVITED),
    await rowOf(page),
  ],
};
const sent = (got: Call[]) => got.filter((c) => c.door === "POST /invitations");
const greetingOf = (page: Page) => page.getByRole("textbox", { name: "Lời chào" });
/** Moves a button onto this point; says what a press there would press. */
const layUnder = (button: Locator, point: { x: number; y: number }) =>
  suaTrang(
    button,
    (el, { x, y }) => {
      // Nothing around it cuts it off where it is laid.
      for (let up = el.parentElement; up; up = up.parentElement)
        Object.assign(up.style, {
          overflow: "visible",
          contain: "none",
          contentVisibility: "visible",
        });
      const r = el.getBoundingClientRect();
      el.style.transition = "none";
      const move = `translate(${x - r.x - r.width / 2}px, ${y - r.y - r.height / 2}px)`;
      Object.assign(el.style, { position: "relative", zIndex: 999, transform: move });
      return document.elementFromPoint(x, y)?.closest("button")?.textContent;
    },
    point,
  );

for (const [place, reachIt] of Object.entries(FROM))
  test(`${place}: the second press of a double one on «Kết bạn» lands on send, and nothing goes`, async ({
    page,
  }) => {
    const [got, here] = await reachIt(page);
    const button = here.getByRole("button", { name: INVITE, exact: true });
    await expect(button).toBeVisible();
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 5_000);
    const b = (await button.boundingBox())!;
    const point = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await page.mouse.click(point.x, point.y);
    await expect(greetingOf(page)).toBeVisible();
    const words = await greetingOf(page).inputValue();
    expect(words).not.toBe("");
    const send = page.getByRole("button", { name: SEND, exact: true });
    expect(await layUnder(send, point), "the second press would land elsewhere").toBe(SEND);
    await page.clock.runFor(80);
    await page.mouse.down({ clickCount: 2 });
    await page.mouse.up({ clickCount: 2 });
    await page.clock.runFor(OWN_PRESS_MS - 100);
    expect(sent(got), "sent by the press that opened the box").toEqual([]);
    await expect(greetingOf(page)).toHaveValue(words);
    await page.clock.runFor(100);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => sent(got).length, "a press after reading it").toBe(1);
    expect(sent(got)[0]!.body).toMatchObject({ greeting: words });
  });

test("«Kết bạn» by the keyboard, held or pressed twice: nothing goes, and the greeting is as it was", async ({
  page,
}) => {
  for (const key of ["Enter", "Space"])
    for (const held of [true, false]) {
      const [got, here] = await FROM["a unit"]!(page);
      const said = `${key} ${held ? "held" : "pressed twice"}`;
      await here.getByRole("button", { name: INVITE, exact: true }).focus();
      await page.keyboard.down(key);
      if (!held) {
        await page.keyboard.up(key);
        await expect(greetingOf(page)).toBeFocused();
      }
      for (let i = 0; i < 3; i++) await page.keyboard.down(key);
      await page.keyboard.up(key);
      await expect(greetingOf(page)).toBeVisible();
      // Space pressed again writes a space, as it does in any box; Enter would have moved the greeting a line down.
      expect((await greetingOf(page).inputValue()).replace(/^ +/, ""), said).toMatch(
        /^\S[^\n]*\S$/,
      );
      expect(sent(got), said).toEqual([]);
    }
});

// The inbox itself sends too (row ZL-2). On a phone the conversation opens over the list, and «Gửi» stands where the ninth row
// was: a double tap on that row sent the words that were left in the box.
for (const button of ["Gửi", "Gửi lại"])
  test(`a row of the inbox pressed twice, and the second press lands on «${button}»: nothing goes`, async ({
    page,
  }) => {
    test.skip(
      !phone(page),
      "a wider screen keeps the list beside the conversation: nothing opens over the row",
    );
    const LEFT = "Dạ để em hỏi lại";
    const all = said(({ talks }) => {
      const failed = { delivery: "not-sent", why: "refused" } as const;
      talks["c1"]!.entries = [went(1, "Dạ còn ạ", 5, failed)];
    });
    await openInbox(page, "/inbox", all);
    const posts: unknown[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST" && r.url().endsWith("/messages")) posts.push(r.postDataJSON());
    });
    const row = (id: string) => page.locator(`[data-conversation="${id}"]`);
    const box = page.getByRole("textbox", { name: "Tin nhắn" });
    await row("t1").click();
    await box.fill(LEFT);
    await page.getByRole("button", { name: "Về danh sách" }).click();
    await expect(row("t1")).toBeVisible();
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 5_000);
    const b = (await row("t1").boundingBox())!;
    const point = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await page.mouse.click(point.x, point.y);
    await expect(box).toHaveValue(LEFT);
    const send = page.getByRole("button", { name: button, exact: true });
    expect(await layUnder(send, point), "the second press would land elsewhere").toBe(button);
    await page.clock.runFor(80);
    await page.mouse.down({ clickCount: 2 });
    await page.mouse.up({ clickCount: 2 });
    await page.clock.runFor(OWN_PRESS_MS - 100);
    expect(posts, "sent by the press that opened the conversation").toEqual([]);
    await expect(box).toHaveValue(LEFT);
    await page.clock.runFor(100);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => posts.length, "a press after reading it").toBe(1);
  });
