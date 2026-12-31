// decision:wcag-aa
// decision:no-sideways-scroll
// Row ZL-4 (so-co-zalo-va-ket-ban, E10): an owner on Zalo in the unit's record, in the contact's and in the inbox, on the sample
// company with made-up answers of the doors, at the four sizes. A state says the same words wherever it is reached; the block
// stays inside its record with a 60-character name; its buttons are 44 px on a phone; axe WCAG 2.2 AA in light and dark; the
// keyboard alone looks up and invites; nothing is asked without a press (SP-3). The doors themselves are measured with a
// database and the fake Zalo in tests/e2e-db/ket-ban-*.spec.ts.
import { readFileSync } from "node:fs";

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import { label } from "../../src/modules/company-config";
import { sampleZaloPeople } from "../../src/modules/messaging/sample";

import { SHEET } from "../../tools/e2e_templates/settle";

import { dungYen, pressAnswer, readFirst } from "./dung-yen";
import { doors as inboxDoors, said, went, type Said } from "./hop-thu-du-lieu";
import {
  COLUMN,
  inboxIn,
  INVITE,
  LONG_NAME,
  LOOK,
  NOT_FRIEND,
  NOT_IN_THE_TABLE,
  ON_THEIR_OWN,
  placesOf,
  press,
  readIn,
  ROW_ONLY,
  SEND,
  SILENT,
  SILENT_PATH,
  STATES,
  type Doors,
  type Place,
  type State,
} from "./ket-ban-trang-thai";
import { buyersDeclared } from "./khach-trang-thai";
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
async function answer(page: Page, doors: Doors = {}, inbox?: Said, zalo = ""): Promise<Call[]> {
  const got: Call[] = [];
  const met = new Set<string>();
  // The list and the conversation are read by themselves, all the time: the inbox's own doors, never the network.
  if (inbox) await inboxDoors(page, inbox);
  await page.route("**/api/v1/messaging/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace("/api/v1/messaging", "");
    if (
      inbox &&
      /^\/(inbox|find|next-tasks|tasks\/k$)/.test(path) &&
      !(`${request.method()} ${path}` in doors)
    )
      return route.fallback();
    if (path === "/channel") return route.fulfill({ status: 404, json: { error: "not-found" } });
    // An open conversation tells by itself, again and again, that it is open (row ZL-3, AC-8; viewers.test.tsx): no press of anybody.
    if (request.method() === "POST" && /^\/conversations\/[^/]+\/here$/.test(path))
      return route.fulfill({ json: { others: [] } });
    const door = `${request.method()} ${path}`;
    // An owner the page has something to say of is asked about once as they are first drawn: our own server says the same.
    const owner = /^GET \/relations\/(.+)$/.exec(door)?.[1];
    if (owner && !met.has(owner)) {
      met.add(owner);
      const read = sampleZaloPeople(zalo, [owner]);
      const relation = read?.relations?.[owner];
      if (relation && relation.known !== "never")
        return route.fulfill({ json: { offer: read!.offer, relation } });
    }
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
  // The table of the contacts is read with what is known of its people: nobody is asked about there.
  const got = await answer(page, doors, undefined, place === "inventory" ? zalo : "");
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

test("every state a screen declares is reached here, and what is reached beside them is named", () => {
  const all = Object.entries(STATES).map(([name, state]) => ({ row: state.row ?? name, state }));
  const reached = (place: Place) => [
    ...all.filter(({ state }) => placesOf(state).includes(place)).map(({ row }) => row),
    ...(place === "inbox" ? Object.keys(ROW_ONLY) : []),
    ...ON_THEIR_OWN[place],
    // The buyers' own (row ZL-8a) are measured by tests/e2e/khach.spec.ts, a scene for each name.
    ...(place === "contacts" ? buyersDeclared("/contacts") : []),
  ];
  const declared = (place: Place) =>
    [
      ...readFileSync(`design/screens/${place}.yaml`, "utf8").matchAll(/^ +- zalo-([a-z-]+)$/gm),
    ].map(([, name]) => name!);
  const places: Place[] = ["inventory", "contacts", "inbox"];
  for (const place of places)
    expect(
      declared(place).filter((name) => !reached(place).includes(name)),
      `${place}: declared and reached by no test`,
    ).toEqual([]);
  const known = places.flatMap(declared);
  expect([...new Set(places.flatMap(reached))].filter((name) => !known.includes(name))).toEqual(
    NOT_IN_THE_TABLE,
  );
});

for (const [part, states] of PARTS.entries())
  test(`every state says the same words in every place, inside its record (${part + 1}/3)`, async ({
    page,
  }) => {
    test.setTimeout(360_000);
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

test("break: a request nobody pressed for is counted; saying that a conversation is open is not one", async ({
  page,
}) => {
  const got = await openInbox(page, SILENT_PATH, inboxIn({ zalo: "found-before" }));
  await page.evaluate(async () => {
    for (const door of ["here", "messages"])
      await fetch(`/api/v1/messaging/conversations/k/${door}`, { method: "POST", body: "{}" });
  });
  expect(got.filter((call) => call.door.startsWith("POST"))).toEqual([
    { door: "POST /conversations/k/messages", body: {} },
  ]);
});

test("a brokerage that is not connected sees nothing of it, whatever the role", async ({
  page,
}) => {
  test.setTimeout(90_000);
  for (const place of RECORDS) {
    await open(page, place, "");
    await expect(page.locator('[data-slot^="zalo-"]')).toHaveCount(0);
    await expect(record(page, place)).not.toContainText("Zalo");
  }
  // The team lead looks up since row ZL-3 (AC-2), a buyer's agent since row ZL-8a: no role that opens the contacts is left
  // without. The same page connected, so that the counts of none mean something.
  for (const [role, zalo, columns] of [
    ["TeamLead", "column", 1],
    ["BuyerAgent", "buyers", 1],
    ["TeamLead", "", 0],
    ["BuyerAgent", "", 0],
  ] as const) {
    await page.goto(`/contacts?role=${role}${zalo && `&zalo=${zalo}`}`);
    await regionReady(page);
    await pageReady(page);
    // «Zalo» may still be the lead source of a contact: a value of another column.
    await expect(page.getByRole("columnheader", { name: /Zalo/ }), role).toHaveCount(columns);
  }
  await expect(page.locator('[data-action="findOwnerOnZalo"]')).toHaveCount(0);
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
    const drop = asked.getByRole("button", { name: "Bỏ thay đổi" });
    // The question is read first: a press at once belongs to the one that asked.
    await pressAnswer(drop);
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
      test.setTimeout(360_000);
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
  // What is written is written in the conversation; the row is the way there.
  const states = Object.entries(STATES).filter(
    ([, state]) => !state.then && (state.inbox || state.lost),
  );
  for (const [name, state] of [...states, ...Object.entries<State>(ROW_ONLY)])
    await test.step(name, async () => {
      await page.emulateMedia({ colorScheme: "light" });
      const { says, buttons } = readIn(state, "inbox");
      await openInbox(page, "/inbox", inboxIn(state));
      const row = await rowOf(page);
      const words = () => row.evaluate((el) => (el as HTMLElement).innerText);
      for (const said of says)
        await expect
          .poll(words, `row ${name}: ${String(said)}`)
          [typeof said === "string" ? "toContain" : "toMatch"](said as string & RegExp);
      await expect(row.getByRole("button"), `row ${name}: buttons`).toHaveText(buttons);
      const here = name in ROW_ONLY ? row : row.locator('[data-slot="zalo-result"]');
      expect(await overflow(page, here), `row ${name}`).toEqual([]);
      if (phone(page)) expect(await short(here), `row ${name}: under 44 px`).toEqual([]);
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        await dungYen(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .include('[data-slot="fill-frame"]')
          .analyze();
        expect(
          violations.map((v) => v.id),
          `row ${name}, ${colorScheme}`,
        ).toEqual([]);
      }
    });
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
  for (const { zalo, says, buttons } of Object.values(ROW_ONLY)) {
    const got = await openInbox(page, "/inbox", inboxIn({ zalo }));
    const row = await rowOf(page);
    await expect(row).toContainText(says[0]!);
    await expect(row.getByRole("button")).toHaveText(buttons);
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
  "a conversation": async (page) => {
    const all = inboxIn({ zalo: "found-before" });
    // On a phone the units of the owner open over the conversation.
    all.talks[SILENT.contactId]!.keptUnits = all.talks["c1"]!.keptUnits;
    return [await openInbox(page, SILENT_PATH, all, INVITED), block(page, "inbox")];
  },
  "the list of the inbox": async (page) => [
    await openInbox(page, "/inbox", inboxIn({ zalo: "found-before" }), INVITED),
    await rowOf(page),
  ],
};
const sent = (got: Call[]) => got.filter((c) => c.door === "POST /invitations");
const greetingOf = (page: Page) => page.getByRole("textbox", { name: "Lời chào" });
/**
 * Moves a button, or the empty edge a finger may take for it, onto this point; says what a press there would press. On a real
 * screen a button of the list of messages moves because something in the list got another size, and whoever watches the list hears
 * it: so the list gets one pixel here, and the answer waits until that was told. With it comes the word of what changed just
 * before: the browser tells of sizes once a frame of the real clock, which the held clock of the page does not wait for.
 * «Gửi lại» counts its OWN_PRESS_MS from the last such word, not from the press before it: a test that counts from here counts
 * from there. A press 0.6 s after another one is not promised to go when the list moved in between.
 */
const layUnder = (button: Locator, point: { x: number; y: number }, edge = false) =>
  suaTrang(
    button,
    async (el, { x, y, edge }) => {
      // Nothing around it cuts it off where it is laid.
      for (let up = el.parentElement; up; up = up.parentElement)
        Object.assign(up.style, {
          overflow: "visible",
          contain: "none",
          contentVisibility: "visible",
        });
      const around = edge ? el.closest<HTMLElement>('[data-slot="touch-target"]')! : el;
      const r = around.getBoundingClientRect();
      around.style.transition = "none";
      const top = edge ? r.y + 2 : r.y + r.height / 2;
      const move = `translate(${x - r.x - r.width / 2}px, ${y - top}px)`;
      Object.assign(around.style, { position: "relative", zIndex: 999, transform: move });
      const list = el.closest<HTMLElement>('[data-slot="message-scroller-content"]');
      if (list)
        await new Promise<void>((told) => {
          const before = list.getBoundingClientRect().height;
          let first = true;
          const sizes = new ResizeObserver(() => {
            if (first) {
              first = false;
              list.style.minHeight = `${before + 1}px`;
              return;
            }
            sizes.disconnect();
            told();
          });
          sizes.observe(list);
        });
      const there = document.elementFromPoint(x, y);
      return edge
        ? there === around && `edge of ${around.textContent}`
        : there?.closest("button")?.textContent;
    },
    { ...point, edge },
  );
/** The middle of a button, or the empty edge above it that a finger may take for it. */
async function pointOf(button: Locator, edge = false) {
  const on = edge ? button.locator('xpath=ancestor::*[@data-slot="touch-target"][1]') : button;
  const b = (await on.boundingBox())!;
  return { x: b.x + b.width / 2, y: edge ? b.y + 2 : b.y + b.height / 2 };
}
/**
 * The clock of the page is held, and a press keeps its time: a slow machine changes nothing. Held, it starts at nought: the
 * age of the page goes in, or what a slow page drew after five seconds lies ahead of every press, and each one is dropped.
 */
async function holdClock(page: Page) {
  const age = Math.ceil(await page.evaluate(() => performance.now()));
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + age + 5_000);
  await suaTrang(page, () => {
    const made = new WeakMap<Event, number>();
    Object.defineProperty(Event.prototype, "timeStamp", {
      get(this: Event) {
        if (!made.has(this)) made.set(this, performance.now());
        return made.get(this);
      },
    });
  });
}
type Point = { x: number; y: number };
const secondClick = async (page: Page) => {
  await page.mouse.down({ clickCount: 2 });
  await page.mouse.up({ clickCount: 2 });
};
/** On its way the box holds still: nothing was asked for, and nothing is about to be. */
async function nothingGoes(page: Page, got: () => unknown[], what: string) {
  expect(got(), what).toEqual([]);
  await expect(page.getByRole("button", { name: "Thôi", exact: true })).toBeEnabled();
  await page.waitForTimeout(300);
  expect(got(), `${what}, a moment later`).toEqual([]);
}

for (const [place, reachIt] of Object.entries(FROM))
  test(`${place}: the second press of a double one on «Kết bạn» lands on send, and nothing goes`, async ({
    page,
  }) => {
    const [got, here] = await reachIt(page);
    const button = here.getByRole("button", { name: INVITE, exact: true });
    await expect(button).toBeVisible();
    await holdClock(page);
    const point = await pointOf(button);
    await page.mouse.click(point.x, point.y);
    await expect(greetingOf(page)).toBeVisible();
    const words = await greetingOf(page).inputValue();
    expect(words).not.toBe("");
    const send = page.getByRole("button", { name: SEND, exact: true });
    expect(await layUnder(send, point), "the second press would land elsewhere").toBe(SEND);
    await page.clock.runFor(80);
    await secondClick(page);
    await page.clock.runFor(OWN_PRESS_MS - 100);
    await nothingGoes(page, () => sent(got), "sent by the press that opened the box");
    await expect(greetingOf(page)).toHaveValue(words);
    await page.clock.runFor(100);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => sent(got).length, "a press after reading it").toBe(1);
    expect(sent(got)[0]!.body).toMatchObject({ greeting: words });
  });

test("«Kết bạn» by the keyboard, held or pressed twice: nothing goes, and the greeting is as it was", async ({
  page,
}) => {
  test.setTimeout(90_000);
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
const LEFT = "Dạ để em hỏi lại";
const boxOf = (page: Page) => page.getByRole("textbox", { name: "Tin nhắn" });
const rowIn = (page: Page, id: string) => page.locator(`[data-conversation="${id}"]`);
/** The inbox with words left in the box of the first conversation, seen from the list. */
async function leftWords(page: Page, all = said(), doors?: Doors) {
  await openInbox(page, "/inbox", all, doors);
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/messages"))
      posts.push((r.postDataJSON() as { text: string }).text);
  });
  await rowIn(page, "t1").click();
  await boxOf(page).fill(LEFT);
  if (phone(page)) await page.getByRole("button", { name: "Về danh sách" }).click();
  await expect(rowIn(page, "t1")).toBeVisible();
  return posts;
}
const failed = { delivery: "not-sent", why: "refused" } as const;
const NOT_A_PHONE =
  "a wider screen keeps the list beside the conversation: nothing opens over the row";
for (const button of ["Gửi", "Gửi lại"])
  test(`a row of the inbox pressed twice, and the second press lands on «${button}»: nothing goes`, async ({
    page,
  }) => {
    test.skip(!phone(page), NOT_A_PHONE);
    const posts = await leftWords(
      page,
      said(({ talks }) => (talks["c1"]!.entries = [went(1, "Dạ còn ạ", 5, failed)])),
    );
    await holdClock(page);
    const point = await pointOf(rowIn(page, "t1"));
    await page.mouse.click(point.x, point.y);
    await expect(boxOf(page)).toHaveValue(LEFT);
    const send = page.getByRole("button", { name: button, exact: true });
    expect(await layUnder(send, point), "the second press would land elsewhere").toBe(button);
    await page.clock.runFor(80);
    await secondClick(page);
    await page.clock.runFor(OWN_PRESS_MS - 100);
    expect(posts, "sent by the press that opened the conversation").toEqual([]);
    await expect(boxOf(page)).toHaveValue(LEFT);
    await page.clock.runFor(100);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => posts.length, "a press after reading it").toBe(1);
  });

test("the units of a conversation put away by a double press beside them: «Gửi» behind them sends nothing", async ({
  page,
}) => {
  test.skip(!phone(page), "the units stand in a column of their own");
  const posts = await leftWords(page);
  await rowIn(page, "t1").click();
  await expect(boxOf(page)).toHaveValue(LEFT);
  await page.locator('[data-slot="unit-strip"] button').first().click();
  const sheet = page.locator('[data-slot="sheet-content"]');
  await expect(sheet).toBeVisible();
  await dungYen(page);
  await readFirst(page);
  await holdClock(page);
  const point = { x: 24, y: 300 };
  await page.mouse.click(point.x, point.y);
  await page.clock.runFor(200);
  await expect(sheet).toHaveCount(0);
  const send = page.getByRole("button", { name: "Gửi", exact: true });
  expect(await layUnder(send, point), "the second press would land elsewhere").toBe("Gửi");
  await secondClick(page);
  await page.clock.runFor(200);
  expect(posts, "sent by the press that put the units away").toEqual([]);
  await expect(boxOf(page)).toHaveValue(LEFT);
  await page.clock.runFor(OWN_PRESS_MS);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => posts, "a press of its own").toEqual([LEFT]);
});

// Whatever can stand over a button that sends, times each of the three buttons. It is put away by a press beside it, and the
// second press of a double one lands on the button that was behind it. Everything here is outside the inbox and the greeting:
// what they themselves put away is above. No place is left out by accident: the reasons stand beside `onlyOnPhones` and `NOT`.
const SENDS = {
  "«Gửi lời mời» of a unit": (page: Page) => begunGreeting(page, "a unit"),
  "«Gửi lời mời» of a contact": (page: Page) => begunGreeting(page, "a contact"),
  "«Gửi lời mời» of a conversation": (page: Page) => begunGreeting(page, "a conversation"),
  "«Gửi»": async (page: Page): Promise<Ready> => {
    const posts = await leftWords(page);
    await rowIn(page, "t1").click();
    // Words just written: nothing in the box itself waits.
    await boxOf(page).fill(`${LEFT} ạ`);
    return [() => posts, page.getByRole("button", { name: "Gửi", exact: true })];
  },
  "«Gửi lại»": async (page: Page): Promise<Ready> => {
    const posts = await leftWords(
      page,
      said(({ talks }) => (talks["c1"]!.entries = [went(1, "Dạ còn ạ", 5, failed)])),
    );
    await rowIn(page, "t1").click();
    return [() => posts, page.getByRole("button", { name: "Gửi lại", exact: true })];
  },
};
/** What went out so far, and the button that sends. */
type Ready = [() => unknown[], Locator];
/** A greeting in words of one's own: nothing in its box waits. */
async function begunGreeting(page: Page, from: string): Promise<Ready> {
  const [got, here] = await FROM[from]!(page);
  await press(here, INVITE);
  await greetingOf(page).fill("Em chào chị");
  return [() => sent(got), page.getByRole("button", { name: SEND, exact: true })];
}
/** Opens it, and says what it is and where a press beside it closes it. */
const OVER: Record<string, (page: Page) => Promise<[Locator, Point]>> = {
  "the search": async (page) => {
    await expect(page.locator('[data-slot="unit-jump"][data-ready]')).toHaveCount(1);
    await page.keyboard.press("Control+k");
    return [page.locator('[data-slot="unit-jump-palette"]'), { x: 6, y: height(page) - 6 }];
  },
  "the question about a greeting": async (page) => {
    await page.getByRole("button", { name: "Thôi", exact: true }).click();
    return [page.locator('[data-slot="record-leave-drop"]'), { x: 6, y: height(page) - 6 }];
  },
  "the navigation of a phone": async (page) => {
    // By its key: the button and the wait of `openSheet` are for the tests of the sheet itself.
    await page.keyboard.press("Control+b");
    return [page.locator(SHEET), { x: width(page) - 6, y: height(page) / 2 }];
  },
  "the units of the owner": async (page) => {
    await page.locator('[data-slot="unit-strip"] button').first().click();
    return [page.locator('[data-slot="sheet-content"]'), { x: 6, y: height(page) / 2 }];
  },
  "a menu": async (page) => {
    await page.locator('button[aria-haspopup="menu"]:visible').first().click();
    return [page.getByRole("menu"), { x: width(page) / 2, y: height(page) - 6 }];
  },
};
const height = (page: Page) => page.viewportSize()?.height ?? 0;
const onlyOnPhones = ["the navigation of a phone", "the units of the owner"];
/** What cannot stand over what: a record covers the frame of a phone, and the question is asked by the greeting alone. */
const NOT = (over: string, button: string) =>
  (over === "the question about a greeting" && !button.includes("lời mời")) ||
  (onlyOnPhones.includes(over) && /unit|contact/.test(button));
for (const over of Object.keys(OVER))
  for (const [button, ready] of Object.entries(SENDS))
    if (!NOT(over, button))
      test(`${over} put away by a double press beside it, over ${button}: nothing goes`, async ({
        page,
      }) => {
        test.skip(onlyOnPhones.includes(over) && !phone(page), "it stands beside, not over");
        test.skip(over === "a menu" && phone(page), "the menus of the frame are in its navigation");
        const [went, send] = await ready(page);
        await expect(send).toBeVisible();
        const words = await send.textContent();
        await dungYen(page);
        const own = await pointOf(send);
        const [top, beside] = await OVER[over]!(page);
        await expect(top).toBeVisible();
        await dungYen(page);
        await readFirst(page);
        // Where the button really is, unless that place is covered for good, or not covered at all: a press on a button in
        // plain sight is meant for it.
        const behind = await top.evaluate((el, { x, y }) => {
          const popup = el.closest('[role="dialog"], [role="alertdialog"], [role="menu"]') ?? el;
          const there = document.elementFromPoint(x, y);
          return !popup.contains(there) && !there?.closest('[data-slot="touch-target"], button');
        }, own);
        const point = behind ? own : beside;
        await holdClock(page);
        await page.mouse.click(point.x, point.y);
        await page.clock.runFor(200);
        await expect(top, "the scene: the first press puts it away").toHaveCount(0);
        if (!behind)
          expect(await layUnder(send, point), "the second press would land elsewhere").toBe(words);
        await secondClick(page);
        await page.clock.runFor(200);
        expect(went(), "sent by the press that put away what stood over it").toEqual([]);
        await page.waitForTimeout(200);
        expect(went(), "sent by the press that put away what stood over it").toEqual([]);
        await page.clock.runFor(OWN_PRESS_MS);
        await page.mouse.click(point.x, point.y);
        await expect.poll(() => went().length, "a press of its own").toBe(1);
      });

test("a notice with a button stands outside the frame: «Hoàn tác» pressed twice over «Gửi lời mời» sends nothing", async ({
  page,
}) => {
  test.skip(
    width(page) !== 1440,
    "a name is changed in its cell on the desktop; the press is the same",
  );
  const got = await open(page, "contacts", "found-before", INVITED);
  await press(block(page, "contacts"), INVITE);
  await greetingOf(page).fill("Em chào chị");
  await holdClock(page);
  // The notices of the product are drawn by the root of the page; this one is put there as it draws them.
  const undo = page.locator("[data-sonner-toast] button");
  await suaTrang(page, () => {
    const li = document.createElement("li");
    li.dataset.sonnerToast = "";
    li.style.cssText = "position:fixed;left:40%;bottom:24px;z-index:9999";
    li.innerHTML = "<button>Hoàn tác</button>";
    li.firstElementChild!.addEventListener("click", () => li.remove());
    document.body.append(li);
  });
  const point = await pointOf(undo);
  await page.mouse.click(point.x, point.y);
  await expect(undo).toHaveCount(0);
  const send = page.getByRole("button", { name: SEND, exact: true });
  expect(await layUnder(send, point), "the second press would land elsewhere").toBe(SEND);
  await page.clock.runFor(80);
  await secondClick(page);
  await page.clock.runFor(200);
  await nothingGoes(page, () => sent(got), "sent by the press that undid something else");
  await page.clock.runFor(OWN_PRESS_MS);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => sent(got).length, "a press of its own").toBe(1);
});

test("the connection comes back as «Thôi» is pressed: «Gửi lời mời» is there now, and one press sends nothing", async ({
  page,
}) => {
  const all = inboxIn({ zalo: "found-before" });
  const got = await openInbox(page, SILENT_PATH, all, INVITED);
  const here = block(page, "inbox");
  await press(here, INVITE);
  await greetingOf(page).fill("Em chào chị");
  await dungYen(page);
  await holdClock(page);
  const send = here.getByRole("button", { name: SEND, exact: true });
  const offered = async (there: boolean) =>
    expect(async () => {
      await page.clock.runFor(250);
      await expect(send).toHaveCount(there ? 1 : 0, { timeout: 1 });
    }).toPass({ intervals: [20] });
  const back = structuredClone(all);
  Object.assign(all, inboxIn({ zalo: "found-before", lost: true }));
  await offered(false);
  const point = await pointOf(here.getByRole("button", { name: "Thôi", exact: true }));
  Object.assign(all, back);
  await offered(true);
  const there = await suaTrang(
    page,
    ({ x, y }) => document.elementFromPoint(x, y)?.closest("button")?.textContent,
    point,
  );
  expect(there, "the scene: it comes back where «Thôi» was").toBe(SEND);
  await page.clock.runFor(100);
  await page.mouse.click(point.x, point.y);
  await page.clock.runFor(200);
  await nothingGoes(page, () => sent(got), "sent by the press that was for «Thôi»");
  await page.clock.runFor(OWN_PRESS_MS);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => sent(got).length, "a press of its own").toBe(1);
});

test("«Gửi lại» pressed twice with another message that did not go: the other waits for a press of its own", async ({
  page,
}) => {
  const all = said(({ talks }) => {
    talks["c1"]!.entries = [went(1, "tin một", 5, failed), went(2, "tin hai", 4, failed)];
  });
  const { entries } = all.talks["c1"]!;
  const posts = await leftWords(page, all, {
    get "POST /conversations/t1/messages"() {
      const next = went(entries.length + 1, posts.at(-1)!, 0, { delivery: "sending" });
      entries.push(next);
      return next;
    },
  });
  await rowIn(page, "t1").click();
  const again = page.getByRole("button", { name: "Gửi lại", exact: true });
  await expect(again).toHaveCount(2);
  await dungYen(page);
  await readFirst(page);
  await holdClock(page);
  await page.clock.runFor(OWN_PRESS_MS);
  const point = await pointOf(again.first());
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => posts).toEqual(["tin một"]);
  await expect(again, "the scene: the first is still offered").toHaveCount(1);
  expect(await layUnder(again, point), "the second press would land elsewhere").toBe("Gửi lại");
  await page.clock.runFor(80);
  await secondClick(page);
  await page.clock.runFor(OWN_PRESS_MS - 100);
  expect(posts, "the second went by the press on the first").toEqual(["tin một"]);
  await page.clock.runFor(100);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => posts, "a press of its own").toEqual(["tin một", "tin hai"]);
});

test("«Thôi» pressed twice with words of one's own: they are not dropped", async ({ page }) => {
  const [got, here] = await FROM["a unit"]!(page);
  await press(here, INVITE);
  await greetingOf(page).fill("Em chào chị");
  await dungYen(page);
  await holdClock(page);
  const point = await pointOf(here.getByRole("button", { name: "Thôi", exact: true }));
  await page.mouse.click(point.x, point.y);
  const drop = page.locator('[data-slot="record-leave-drop"]');
  await expect(drop).toBeVisible();
  const words = await drop.innerText();
  expect(await layUnder(drop, point), "the second press would land elsewhere").toBe(words);
  await page.clock.runFor(80);
  await secondClick(page);
  await page.clock.runFor(OWN_PRESS_MS - 100);
  await expect(drop, "answered by the press that asked").toBeVisible();
  // The question may still be on its way out: the words themselves have to be there.
  await expect(greetingOf(page), "answered by the press that asked").toHaveValue("Em chào chị");
  await page.clock.runFor(100);
  await page.mouse.click(point.x, point.y);
  await page.clock.runFor(500);
  await expect(greetingOf(page), "a press after reading it").toHaveCount(0);
  expect(sent(got)).toEqual([]);
});

// A finger, not a mouse: each tap may count one, and it may take the empty edge of a target for the button inside.
test.describe("with a finger", () => {
  test.use({ hasTouch: true });
  test.beforeEach(({ page }) => test.skip(width(page) !== 360, "where a finger presses, once"));
  const kinds = [
    ["button", "button"],
    ["button", "edge"],
    ["edge", "button"],
    ["edge", "edge"],
  ] as const;
  for (const [first, second] of kinds)
    test(`«Kết bạn» tapped twice, ${first} then ${second}: nothing goes`, async ({ page }) => {
      const [got, here] = await FROM["a unit"]!(page);
      await holdClock(page);
      const point = await pointOf(
        here.getByRole("button", { name: INVITE, exact: true }),
        first === "edge",
      );
      await page.touchscreen.tap(point.x, point.y);
      await expect(greetingOf(page)).toBeVisible();
      const send = page.getByRole("button", { name: SEND, exact: true });
      expect(await layUnder(send, point, second === "edge")).toBe(
        second === "edge" ? `edge of ${SEND}` : SEND,
      );
      await page.clock.runFor(80);
      await page.touchscreen.tap(point.x, point.y);
      await page.clock.runFor(OWN_PRESS_MS - 100);
      await nothingGoes(page, () => sent(got), "sent by the tap that opened the box");
      await page.clock.runFor(100);
      await page.touchscreen.tap(point.x, point.y);
      await expect.poll(() => sent(got).length, "a tap after reading it").toBe(1);
    });
  for (const height of [360, 414])
    test(`the last row of the list on a screen of ${height} tapped twice, onto the edge of «Gửi»: nothing goes`, async ({
      page,
    }) => {
      if (height === 414) await page.setViewportSize({ width: 414, height: 896 });
      const posts = await leftWords(page);
      const row = rowIn(page, "t1");
      await holdClock(page);
      // As low as a row stands: at the foot of the screen, where the box to write in comes up.
      const foot = { x: width(page) / 2, y: page.viewportSize()!.height - 40 };
      await suaTrang(
        row,
        (el, { x, y }) => {
          const r = el.getBoundingClientRect();
          Object.assign(el.style, {
            position: "fixed",
            zIndex: 999,
            left: `${x - r.width / 2}px`,
            width: `${r.width}px`,
            top: `${y - r.height / 2}px`,
          });
        },
        foot,
      );
      await page.touchscreen.tap(foot.x, foot.y);
      await expect(boxOf(page)).toHaveValue(LEFT);
      const send = page.getByRole("button", { name: "Gửi", exact: true });
      expect(await layUnder(send, foot, true)).toBe("edge of Gửi");
      await page.clock.runFor(80);
      await page.touchscreen.tap(foot.x, foot.y);
      await page.clock.runFor(OWN_PRESS_MS - 100);
      expect(posts, "sent by the tap that opened the conversation").toEqual([]);
      await expect(boxOf(page)).toHaveValue(LEFT);
      await page.clock.runFor(100);
      await page.touchscreen.tap(foot.x, foot.y);
      await expect.poll(() => posts, "a tap after reading it").toEqual([LEFT]);
    });
});

// The page is busy with what the first press opened, and hears of the second long after it was made. No held clock here: the
// time a browser writes on a press is what is measured.
const BUSY_MS = 700;
const BUSY = "the page is busy";
/** As the button comes up it is laid on the point; drawn there, the page then hears nothing for a while. */
const busyWhen = (page: Page, name: string, point: Point) =>
  suaTrang(
    page,
    ({ x, y, name, busy, said }) => {
      const late: number[] = [];
      Object.assign(window, { late });
      addEventListener("pointerdown", (e) => late.push(performance.now() - e.timeStamp), true);
      const seen = new MutationObserver(() => {
        const el = [...document.querySelectorAll("button")].find((b) => b.textContent === name);
        if (!el) return;
        seen.disconnect();
        for (let up = el.parentElement; up; up = up.parentElement)
          Object.assign(up.style, { overflow: "visible", contain: "none" });
        const r = el.getBoundingClientRect();
        const move = `translate(${x - r.x - r.width / 2}px, ${y - r.y - r.height / 2}px)`;
        Object.assign(el.style, {
          transition: "none",
          position: "relative",
          zIndex: 999,
          transform: move,
        });
        const block = () => {
          console.info(said);
          for (const until = performance.now() + busy; performance.now() < until;);
        };
        // Drawn first: the time to read it has begun.
        requestAnimationFrame(() => requestAnimationFrame(block));
      });
      seen.observe(document.body, { childList: true, subtree: true });
    },
    { ...point, name, busy: BUSY_MS, said: BUSY },
  );
/**
 * Two clicks as a hand makes them, whether or not the page answers in between. Straight to the browser: the page's own mouse
 * keeps a picture of the page for each press while a run is traced, and so waits for the page.
 */
async function doubleClick(page: Page, { x, y }: Point) {
  const browser = await page.context().newCDPSession(page);
  const press = (clickCount: number) =>
    (["mousePressed", "mouseReleased"] as const).map((type) =>
      browser.send("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount }),
    );
  const busy = page.waitForEvent("console", (said) => said.text() === BUSY);
  const first = press(1);
  await busy;
  // Counted here: the page would count it itself, once it is no longer busy.
  await new Promise((done) => setTimeout(done, 80));
  await Promise.all([...first, ...press(2)]);
  const late = await page.evaluate(() => (window as unknown as { late: number[] }).late);
  expect(late, "the scene: two presses").toHaveLength(2);
  expect(late[1], "the scene: the page was not busy").toBeGreaterThan(OWN_PRESS_MS / 2);
}

test("the page is busy as the greeting opens: the second press, heard late, sends nothing", async ({
  page,
}) => {
  const [got, here] = await FROM["a unit"]!(page);
  const point = await pointOf(here.getByRole("button", { name: INVITE, exact: true }));
  await busyWhen(page, SEND, point);
  await doubleClick(page, point);
  await expect(greetingOf(page)).toBeVisible();
  await nothingGoes(page, () => sent(got), "a press made at once, heard late, sent it");
  await readFirst(page);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => sent(got).length, "a press after reading it").toBe(1);
});
test("the page is busy as a conversation opens: the second press, heard late, sends nothing", async ({
  page,
}) => {
  test.skip(!phone(page), NOT_A_PHONE);
  const posts = await leftWords(page);
  const point = await pointOf(rowIn(page, "t1"));
  await busyWhen(page, "Gửi", point);
  await doubleClick(page, point);
  await expect(boxOf(page)).toHaveValue(LEFT);
  await readFirst(page);
  expect(posts, "a press made at once, heard late, sent it").toEqual([]);
  await page.mouse.click(point.x, point.y);
  await expect.poll(() => posts, "a press after reading it").toEqual([LEFT]);
});
