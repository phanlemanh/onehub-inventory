// The frames E11U judges: the real inbox and the real settings page of a made-up brokerage, with the real service, the stand-in for
// Zalo and the one for Claude, brought to each state the way a person would come to it. Every state is saved at 360 and 1440, light
// and dark. Each size is a brokerage of its own, whose pages are opened at that size: «Sửa» opens a sheet on a phone and the unit's
// record on a computer, and a window made narrow afterwards keeps what it had. What the states say, at four sizes, is measured by
// tests/e2e/goi-y-tra-loi.spec.ts and, for the drawer of Today, by tests/e2e-db/goi-y-tra-loi-hom-nay.ts. «Unavailable» is what the
// repository holds, so it is taken in a run of its own, with E2E_OWNER_REPLY_MARKS=''.
import { mkdirSync } from "node:fs";

import { expect, type Locator, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { give, letGo, openTalk, pagesOf, play, type Scenes, writes } from "../../../tests/e2e-db/giao-san";
import {
  cutPresses,
  desk,
  type Desk,
  due,
  edit,
  ended,
  legalTo,
  LOOKED_MS,
  offer,
  offeredToday,
  onPress,
  openToday,
  press,
  priceTo,
  readAfter,
  RECORD,
  said,
  says,
  seller,
  spend,
  turn,
  ty,
} from "../../../tests/e2e-db/goi-y-tra-loi-san";
import { toTheFoot, unanswered } from "../../../tests/e2e-db/goi-y-tra-loi-cong-tac";
import { enter, entryOf, openInbox, send, talk } from "../../../tests/e2e-db/hop-thu-san";
import { button, openPage } from "../../../tests/e2e-db/zalo-san";
import { dungYen, pressAnswer } from "../../../tests/e2e/dung-yen";
import { panel, saveCall } from "../../../tests/e2e/goi-y-tra-loi-cuoc-goi";
import { chupAnh } from "../../../tests/e2e/sua-trang";

const DIR = process.env["ZL6_ANH"]!;
const MARKED = process.env["E2E_OWNER_REPLY_MARKS"] !== "";
/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";

/** The two sizes of every state, each with those of the settings page beside its reference. */
const SIZES = [
  { width: 360, height: 800, settings: [[360, 800], [414, 896]] },
  { width: 1440, height: 900, settings: [[1024, 768], [1440, 900]] },
] as const;
type Size = (typeof SIZES)[number];
/**
 * Words at the edge of a region that scrolls are not cut, as long as a frame shows them after scrolling (E11U). So every region that
 * ends in the middle of its words is taken again: `<state>-end` at its foot, `<state>-top` at its head, `<state>-right` at its right.
 */
const isPhone = (page: Page) => page.viewportSize()!.width < 768;

type Side = "top" | "foot" | "right";
/** How far a region still scrolls to that side. */
const leftTo = (region: Locator, side: Side) =>
  region.evaluate((el, to) => {
    if (to === "top") return el.scrollTop;
    if (to === "right") return el.scrollWidth - el.clientWidth - el.scrollLeft;
    return el.scrollHeight - el.clientHeight - el.scrollTop;
  }, side);
const atEnd = (region: Locator, side: Side) =>
  expect.poll(() => leftTo(region, side), `it never comes to the ${side}`).toBeLessThan(2);
/** What the messages scroll in: the list of them never does. */
const lane = (page: Page) =>
  page.locator('[data-slot="message-scroller-viewport"]').filter({ has: talk(page) });

/** How often a pair is taken before a page that keeps changing is red. */
const PAIRS = 3;
/** Every word a person can meet on the page. The hidden copy that comes while the page streams in is not one of them. */
const wordsOf = (page: Page) =>
  page.evaluate(() => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    while (walk.nextNode()) {
      const { parentElement: around, textContent } = walk.currentNode;
      if (textContent?.trim() && around?.checkVisibility()) words.push(textContent.trim());
    }
    return words;
  });

/** The page as it was opened: no frame is taken at a size the state was not opened at. With no `part` nothing is scrolled to. The `foot` of a region is taken only with nothing left below it. */
async function shot(
  page: Page,
  name: string,
  part: string | null = '[data-slot="reply-block"]',
  foot?: Locator,
) {
  const { width } = page.viewportSize()!;
  const take = async (colorScheme: "light" | "dark") => {
    await page.emulateMedia({ colorScheme });
    // Not the hidden copy that stands at the end of the body while the page streams in.
    const shown = part === null ? null : page.locator(part).filter({ visible: true });
    if (shown && (await shown.count()) > 0) await shown.last().scrollIntoViewIfNeeded();
    await dungYen(page);
    if (foot) await atEnd(foot, "foot");
    const words = await wordsOf(page);
    const dark = colorScheme === "dark" ? "-dark" : "";
    await chupAnh(page, { path: `${DIR}/${name}-${width}${dark}.png`, style: NO_BADGE });
    return words;
  };
  // One state, twice: a page that was still reading gives two states under one name. Then both are taken again.
  for (let left = PAIRS; ; left -= 1) {
    const light = await take("light");
    await take("dark");
    const after = await wordsOf(page);
    if (left > 1 && after.join("\n") !== light.join("\n")) {
      const came = after.filter((word) => !light.includes(word));
      const went = light.filter((word) => !after.includes(word));
      console.log(`[pair again] ${name}-${width}`, JSON.stringify({ came, went }));
      continue;
    }
    expect(after, `${name}: its light and its dark frame are not one state`).toEqual(light);
    break;
  }
  await page.emulateMedia({ colorScheme: "light" });
}
/** By the wheel over the region, as a person does it: a script could also move one that nobody can scroll. */
async function wheelTo(page: Page, region: Locator, side: Side) {
  const far = Math.round(await leftTo(region, side));
  expect(far, `nothing to scroll to the ${side}`).toBeGreaterThan(1);
  const { x, y, width } = (await region.boundingBox())!;
  await page.mouse.move(x + width / 2, y + 4);
  await page.mouse.wheel(side === "right" ? far : 0, side === "right" ? 0 : side === "top" ? -far : far);
  await atEnd(region, side);
  // Off what is under it now, which would be drawn as pointed at.
  await page.mouse.move(0, 0);
}
/** The line of units on a phone, until the second of them stands whole: the third is not in sight yet, the first was before. */
async function secondUnit(page: Page, code: string) {
  const strip = page.locator('[data-slot="unit-strip"]');
  const unit = strip.locator("button").filter({ hasText: code });
  const [line, box] = [(await strip.boundingBox())!, (await unit.boundingBox())!];
  const over = Math.ceil(box.x + box.width - line.x - line.width);
  expect(over, `${code} was not cut`).toBeGreaterThan(1);
  await page.mouse.move(line.x + line.width / 2, line.y + 4);
  await page.mouse.wheel(over + 2, 0);
  await expect(unit).toBeInViewport({ ratio: 1 });
  await page.mouse.move(0, 0);
}
const reading = async (page: Page, state: string) => {
  await openPage(page);
  const part = '[data-slot="reading-switch"]';
  // While the page streams in, a hidden copy of it stands at the end of the body: only the one people see counts.
  await expect(page.locator(part).filter({ visible: true })).toHaveAttribute("data-state", state);
  await shot(page, `reading-${state}`, part);
  if (!isPhone(page)) return;
  await toTheFoot(page);
  await shot(page, `reading-${state}-end`, null, page.locator("html"));
};

/** The settings page of this row beside the reference of its family, the same person and brokerage, at the four sizes of the family. */
async function beside(page: Page, { width, height, settings }: Size) {
  await page.emulateMedia({ colorScheme: "light" });
  for (const [name, open] of [
    ["company-zalo", () => openPage(page)],
    ["profile", () => page.goto("/settings/profile")],
  ] as const) {
    for (const [wide, high] of settings) {
      await page.setViewportSize({ width: wide, height: high });
      await open();
      await expect(page.locator('[data-slot="settings-group"]').first()).toBeVisible({
        timeout: LOOKED_MS,
      });
      await dungYen(page);
      await chupAnh(page, { path: `${DIR}/${name}-${wide}.png`, style: NO_BADGE });
    }
  }
  await page.setViewportSize({ width, height });
}

/** The drawer of Today over the list, with the suggestion in it, and then the call it is corrected in, filled in. */
async function today(page: Page, w: Desk) {
  const a = await seller(w, 90, "S1.01-0905");
  await due(w);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Căn ${a.code} để 4 tỷ 1 nhé em`);
  await openToday(page);
  await offeredToday(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
  await shot(page, "today-suggest");
  await edit(page);
  await expect(panel(page).getByRole("textbox", { name: "Giá mới" })).toHaveValue(/^4,1( tỷ)?$/);
  // Beside the call stand two figures that are read on their own, after it is open.
  if (!isPhone(page))
    await expect(
      panel(page).getByRole("tabpanel", { name: "Tính giá" }).getByText("chưa thành dải"),
    ).toBeVisible({ timeout: LOOKED_MS });
  await shot(page, "today-prefilled", "[data-call-choice=lower]");
  if (isPhone(page)) return;
  const body = panel(page).locator('[data-slot="record-panel-body"]');
  await wheelTo(page, body, "foot");
  await expect(panel(page).getByText("Về tay", { exact: true })).toBeInViewport({ ratio: 1 });
  await shot(page, "today-prefilled-end", null, body);
}

async function inbox(first: Page, w: Desk, pages: Record<"D" | "F" | "G" | "Q", Page>) {
  const { D } = pages;
  let n = 0;
  /** An owner whose reply is read, and D in front of the suggestion. */
  const shown = async (words: string, status = "Active") => {
    n += 1;
    const a = await seller(w, n, `S1.01-${1000 + n}`, { status });
    const id = await said(w, a, `Căn ${a.code} ${words}`);
    await openInbox(D, a);
    await expect(offer(D), words).toBeVisible({ timeout: LOOKED_MS });
    return { ...a, id };
  };
  w.reads({
    "vẫn giữ giá": ["PriceKept"],
    "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"],
    "nhận cọc rồi": ["Deposited"],
  });
  const lowered = () => shown("để 4 tỷ 1 nhé em");

  await shown("chị vẫn giữ giá nhé");
  await shot(D, "kept");
  await shown("chị nhận cọc rồi");
  await shot(D, "review");

  n += 1;
  const many = await seller(w, n, "S2.05-0101");
  for (const [code, price] of [
    ["S2.05-0202", ty(5)],
    ["S2.05-0303", ty(6)],
    ["S2.05-0404", ty(7)],
  ] as const)
    await w.unit(w.D, code, [many.contactId], { price });
  await said(w, many, "Chị vẫn giữ giá em nhé");
  await openInbox(D, many);
  await expect(offer(D)).toBeVisible({ timeout: LOOKED_MS });
  await shot(D, "pick");
  if (isPhone(D)) {
    await secondUnit(D, "S2.05-0202");
    await shot(D, "pick-right", null);
  }

  await lowered();
  await shot(D, "price");
  // What the brokerage says next stands beside the suggestion, which stays under the owner's words.
  await send(D, "Dạ để em ghi lại rồi báo chị ạ");
  await expect(offer(D), "a line of the brokerage took it away").toBeVisible();
  await shot(D, "beside-sent");
  await lowered();
  let go = () => {};
  const held = new Promise<void>((resolve) => (go = resolve));
  const line = await cutPresses(D, false);
  // The last route asked is the first to answer: the first press is held, those after it are cut.
  await onPress(D, async (route) => {
    await held;
    await route.abort("connectionreset");
  });
  await pressAnswer(press(D, RECORD));
  await expect(press(D, "Đang ghi…")).toBeVisible();
  await shot(D, "saving");
  go();
  await says(D, /^Chưa rõ đã ghi chưa/);
  await shot(D, "unsure");
  await line.back();
  await pressAnswer(press(D, "Ghi lại"));
  await says(D, /^Đã ghi cho/);
  await shot(D, "saved");

  await lowered();
  // As the door names a fault of its own that recorded nothing (reply-http.ts): without «why» the block says it is unsure.
  const fault = { error: "server-error", why: "server-error" };
  await onPress(D, (route) => route.fulfill({ status: 500, json: fault }));
  await pressAnswer(press(D, RECORD));
  await says(D, "Chưa ghi: sản phẩm đang lỗi.");
  await shot(D, "failed");

  const again = await shown("chị vẫn giữ giá nhé");
  const second = await first.context().newPage();
  await second.setViewportSize(first.viewportSize()!);
  await openInbox(second, again);
  await edit(second);
  await pressAnswer(press(D, RECORD));
  await says(D, /^Đã ghi cho/);
  await panel(second).locator("[data-call-choice=lower]").click();
  await panel(second).getByRole("textbox", { name: "Giá mới" }).fill("4,1 tỷ");
  await saveCall(second).click();
  await says(second, /^Đã ghi trước đó/);
  await shot(second, "saved-before");
  await second.close();

  type Lowered = Awaited<ReturnType<typeof lowered>>;
  // Each with what the page shows of it once it has read the conversation again: a frame before that is of neither state.
  const refusals: [
    string,
    RegExp,
    (a: Lowered) => Promise<unknown>,
    (a: Lowered) => Promise<void>,
  ][] = [
    [
      "newer",
      /chủ nhà vừa nhắn thêm/,
      (a) => writes(w, a.user, "Thôi để chị nghĩ lại"),
      () => expect(entryOf(D, "Thôi để chị nghĩ lại")).toBeAttached({ timeout: LOOKED_MS }),
    ],
    [
      "not-keeper",
      /bạn không còn giữ căn này/,
      (a) => w.handOver(a.listing, w.E),
      (a) => expect(shownCode(a.code)).toHaveCount(0, { timeout: LOOKED_MS }),
    ],
    [
      "locked",
      /cuộc này đang khoá gửi/,
      (a) => w.owner.query("update conversations set phone_changed_at = now() where id = $1", [a.id]),
      () => expect(D.getByText("Chưa gửi được lúc này.")).toBeVisible({ timeout: LOOKED_MS }),
    ],
  ];
  const shownCode = (code: string) => D.getByText(code, { exact: true }).filter({ visible: true });
  for (const [name, sentence, meanwhile, readAgain] of refusals) {
    const a = await lowered();
    // Another unit stays with D, so that the conversation stays theirs to read.
    const other = `S9.01-${2000 + n}`;
    await w.unit(w.D, other, [a.contactId], { price: ty(9) });
    await onPress(D, async (route) => {
      await meanwhile(a);
      await route.continue();
    });
    await pressAnswer(press(D, RECORD));
    await says(D, sentence);
    await readAgain(a);
    await expect(shownCode(other).first()).toBeVisible({ timeout: LOOKED_MS });
    await shot(D, name);
    if (name === "not-keeper" || !isPhone(D)) continue;
    // Two units stand in a line longer than the screen: each state shows its own second one whole.
    if (name === "newer") await wheelTo(D, lane(D), "top");
    await secondUnit(D, other);
    if (name === "locked") {
      await shot(D, "locked-right", null);
      continue;
    }
    // And its day above the words.
    await expect(talk(D).getByText("Hôm nay", { exact: true })).toBeInViewport({ ratio: 1 });
    await shot(D, "newer-top", null);
  }

  // The unit changed while the press was on its way: a price that moved leaves nothing to suggest, anything else of the unit does.
  for (const [name, change, left] of [
    ["changed", (a) => priceTo(D, a.listing, 1, ty(4.15)), 0],
    ["changed-other", (a) => legalTo(D, a.listing, 1), 1],
  ] as [string, (a: Awaited<ReturnType<typeof lowered>>) => Promise<void>, number][]) {
    const a = await lowered();
    const told = readAfter(D, () => change(a));
    await pressAnswer(press(D, RECORD));
    await says(D, /căn vừa đổi/);
    await told;
    await expect(offer(D), name).toHaveCount(left);
    await shot(D, name);
  }

  // The price changed in the panel, refused, and then the session ends: it is left to copy, and nothing else of the conversation.
  const typed = await lowered();
  await edit(D);
  await panel(D).getByRole("textbox", { name: "Giá mới" }).fill("4,15 tỷ");
  await onPress(D, async (route) => {
    await writes(w, typed.user, "Thôi để chị nghĩ lại");
    await route.continue();
  });
  await saveCall(D).click();
  await says(D, /chủ nhà vừa nhắn thêm/);
  await expect(entryOf(D, "Thôi để chị nghĩ lại")).toBeAttached({ timeout: LOOKED_MS });
  // As it stands before whoever saved: nothing is scrolled to.
  await shot(D, "newer-written", null);
  if (isPhone(D)) {
    await wheelTo(D, lane(D), "foot");
    await expect(D.locator('[data-slot="reply-left"]')).toBeInViewport({ ratio: 1 });
    await shot(D, "newer-written-end", null, lane(D));
  }
  const door = "**/api/v1/messaging/**";
  await D.route(door, (route) => route.fulfill({ status: 401, json: {} }));
  await expect(D.getByText("chép lại trước khi đăng nhập lại")).toBeVisible({ timeout: LOOKED_MS });
  await expect(D.getByText(typed.code)).toHaveCount(0);
  await shot(D, "signed-out-written", "main");
  await D.unroute(door);

  n += 1;
  const quiet = await seller(w, n, `S1.01-${1000 + n}`);
  const none = await said(w, quiet, "Chào em, mai chị về");
  await openInbox(D, quiet);
  await ended(w, none, "none", "never read");
  await expect(entryOf(D, "mai chị về")).toBeVisible();
  await shot(D, "none");
  if (!isPhone(D)) {
    const rows = D.locator("[data-contact]");
    const list = D.locator("div.overflow-y-auto").filter({ has: rows }).last();
    await wheelTo(D, list, "foot");
    await expect(rows.last()).toBeInViewport({ ratio: 1 });
    await shot(D, "none-end", null, list);
  }

  n += 1;
  const left = await seller(w, n, `S1.01-${1000 + n}`);
  await letGo(w, left.listing);
  const nobodys = await said(w, left, `Căn ${left.code} để 4 tỷ 1 nhé em`);
  await give(pages.G, w, nobodys, w.F.id);
  for (const [who, way] of [
    ["F", "claim"],
    ["G", "change"],
    ["Q", "ask-lead"],
  ] as const) {
    await openTalk(pages[who], nobodys);
    await says(pages[who], /chưa ai giữ/);
    await shot(pages[who], `unkept-${way}`);
  }
}

const all: Scenes = {};
for (const size of SIZES)
  desk(all)(
    `ảnh mọi trạng thái, ${size.width}`,
    1_500_000,
    async (page, w, browser) => {
      const { width, height } = size;
      await page.setViewportSize({ width, height });
      if (!MARKED) {
        await enter(page, w.Q.email);
        await reading(page, "unavailable");
        return;
      }
      const { D, F, G, Q } = w;
      const pages = await pagesOf(browser, page, { G, D, F, Q });
      // Each of them goes to an address of its own before anything is looked at, and so is opened at this size.
      for (const one of Object.values(pages)) await one.setViewportSize({ width, height });
      await reading(pages.Q, "off");
      await turn(w, true);
      await reading(pages.Q, "on");
      await beside(pages.Q, size);
      await today(pages.D, w);
      await inbox(pages.D, w, pages);
      await spend(w, 200);
      await reading(pages.Q, "spent");
      await unanswered(pages.Q);
      await reading(pages.Q, "unknown");
    },
    { reading: false },
  );

for (const [name, scene] of Object.entries(all))
  test(name, async ({ page, browser, baseURL }) => {
    test.setTimeout(scene.ms);
    mkdirSync(DIR, { recursive: true });
    const owner = new pg.Client({ connectionString: DB_URL });
    await owner.connect();
    const { end, failed } = await play(scene, owner, baseURL!, page, browser);
    // Clearing up after a red scene may fail as well, and must not take the place of what went wrong.
    const [cleared] = await Promise.allSettled([end()]);
    await owner.end();
    if (failed) throw failed;
    if (cleared.status === "rejected") throw cleared.reason;
  });
