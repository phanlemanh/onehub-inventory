// The frames E11U judges: the real inbox and the real settings page of a made-up brokerage, with the real service, the stand-in for
// Zalo and the one for Claude, brought to each state the way a person would come to it. Every state is saved at 360 and 1440, light
// and dark. What the states say, at four sizes, is measured by tests/e2e/goi-y-tra-loi.spec.ts and, for the drawer of Today,
// by tests/e2e-db/goi-y-tra-loi-hom-nay.ts. «Unavailable» is what the repository holds, so it is taken in a run of its own, with
// E2E_OWNER_REPLY_MARKS=''.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { give, letGo, openTalk, pagesOf, play, type Scenes, writes } from "../../../tests/e2e-db/giao-san";
import {
  cutPresses,
  desk,
  type Desk,
  due,
  ended,
  LOOKED_MS,
  offer,
  offeredToday,
  onPress,
  openToday,
  panel,
  saveCall,
  press,
  RECORD,
  said,
  says,
  seller,
  spend,
  turn,
  ty,
} from "../../../tests/e2e-db/goi-y-tra-loi-san";
import { unanswered } from "../../../tests/e2e-db/goi-y-tra-loi-cong-tac";
import { enter, entryOf, openInbox } from "../../../tests/e2e-db/hop-thu-san";
import { button, openPage } from "../../../tests/e2e-db/zalo-san";
import { dungYen, pressAnswer } from "../../../tests/e2e/dung-yen";
import { chupAnh } from "../../../tests/e2e/sua-trang";

const DIR = process.env["ZL6_ANH"]!;
const MARKED = process.env["E2E_OWNER_REPLY_MARKS"] !== "";
/** The badge of the dev server sits on «Gửi» on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";

async function shot(page: Page, name: string, part = '[data-slot="reply-block"]') {
  for (const [width, height] of [
    [360, 800],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      const shown = page.locator(part);
      if ((await shown.count()) > 0) await shown.last().scrollIntoViewIfNeeded();
      await dungYen(page);
      const dark = colorScheme === "dark" ? "-dark" : "";
      await chupAnh(page, { path: `${DIR}/${name}-${width}${dark}.png`, style: NO_BADGE });
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
}
const reading = async (page: Page, state: string) => {
  await openPage(page);
  const part = '[data-slot="reading-switch"]';
  await expect(page.locator(part)).toHaveAttribute("data-state", state);
  await shot(page, `reading-${state}`, part);
};

/** The settings page of this row beside the reference of its family, the same person and brokerage, at the four sizes of the family. */
async function beside(page: Page) {
  await page.emulateMedia({ colorScheme: "light" });
  for (const [name, open] of [
    ["company-zalo", () => openPage(page)],
    ["profile", () => page.goto("/settings/profile")],
  ] as const) {
    await open();
    await expect(page.locator('[data-slot="settings-group"]').first()).toBeVisible({ timeout: LOOKED_MS });
    for (const [width, height] of [
      [360, 800],
      [414, 896],
      [1024, 768],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await dungYen(page);
      await chupAnh(page, { path: `${DIR}/${name}-${width}.png`, style: NO_BADGE });
    }
  }
}

/** The drawer of Today over the list, with the suggestion in it, and then the result panel over the drawer, filled in. */
async function today(page: Page, w: Desk) {
  const a = await seller(w, 90, "S1.01-0905");
  await due(w);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Căn ${a.code} để 4 tỷ 1 nhé em`);
  await openToday(page);
  await offeredToday(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing was suggested");
  await shot(page, "today-suggest");
  await pressAnswer(press(page, "Sửa"));
  await expect(panel(page).getByRole("textbox", { name: "Giá mới" })).toHaveValue(/^4,1( tỷ)?$/);
  await shot(page, "today-prefilled", "[data-call-choice=lower]");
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

  await lowered();
  await shot(D, "price");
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
  await onPress(D, (route) => route.fulfill({ status: 500, json: {} }));
  await pressAnswer(press(D, RECORD));
  await says(D, "Chưa ghi: sản phẩm đang lỗi.");
  await shot(D, "failed");

  const again = await shown("chị vẫn giữ giá nhé");
  const second = await first.context().newPage();
  await openInbox(second, again);
  await pressAnswer(press(second, "Sửa"));
  await pressAnswer(press(D, RECORD));
  await says(D, /^Đã ghi cho/);
  await panel(second).locator("[data-call-choice=lower]").click();
  await panel(second).getByRole("textbox", { name: "Giá mới" }).fill("4,1 tỷ");
  await saveCall(second).click();
  await says(second, /^Đã ghi trước đó/);
  await shot(second, "saved-before");
  await second.close();

  const refusals: [string, RegExp, (a: Awaited<ReturnType<typeof lowered>>) => Promise<unknown>][] =
    [
      ["newer", /chủ nhà vừa nhắn thêm/, (a) => writes(w, a.user, "Thôi để chị nghĩ lại")],
      [
        "changed",
        /căn vừa đổi/,
        (a) => w.owner.query("update listings set version = version + 1 where id = $1", [a.listing]),
      ],
      ["not-keeper", /bạn không còn giữ căn này/, (a) => w.handOver(a.listing, w.E)],
      [
        "locked",
        /cuộc này đang khoá gửi/,
        (a) => w.owner.query("update conversations set phone_changed_at = now() where id = $1", [a.id]),
      ],
    ];
  for (const [name, sentence, meanwhile] of refusals) {
    const a = await lowered();
    // Another unit stays with D, so that the conversation stays theirs to read.
    await w.unit(w.D, `S9.01-${2000 + n}`, [a.contactId], { price: ty(9) });
    await onPress(D, async (route) => {
      await meanwhile(a);
      await route.continue();
    });
    await pressAnswer(press(D, RECORD));
    await says(D, sentence);
    await shot(D, name);
  }

  // The price changed in the panel, refused, and then the session ends: it is left to copy, and nothing else of the conversation.
  const typed = await lowered();
  await pressAnswer(press(D, "Sửa"));
  await panel(D).getByRole("textbox", { name: "Giá mới" }).fill("4,15 tỷ");
  await onPress(D, (route) => route.fulfill({ json: { notRecorded: "newer" } }));
  await saveCall(D).click();
  await says(D, /chủ nhà vừa nhắn thêm/);
  await shot(D, "newer-written");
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
desk(all)(
  "ảnh",
  1_500_000,
  async (page, w, browser) => {
    if (!MARKED) {
      await enter(page, w.Q.email);
      await reading(page, "unavailable");
      return;
    }
    const { D, F, G, Q } = w;
    const pages = await pagesOf(browser, page, { G, D, F, Q });
    await reading(pages.Q, "off");
    await turn(w, true);
    await reading(pages.Q, "on");
    await beside(pages.Q);
    await today(pages.D, w);
    await inbox(pages.D, w, pages);
    await spend(w, 200);
    await reading(pages.Q, "spent");
    await unanswered(pages.Q);
    await reading(pages.Q, "unknown");
  },
  { reading: false },
);

test("ảnh mọi trạng thái", async ({ page, browser, baseURL }) => {
  const scene = all["ảnh"]!;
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
