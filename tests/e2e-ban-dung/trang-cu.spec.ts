// A write from a tab opened before the browser changed hands (record trang-cu-khong-ghi-nham, AC-6, AC-7, AC-8, AC-11): what
// the tab says, what leaves it, and what the two companies hold, on a production build. Each test opens its tabs, lets the
// session change once in another tab, and then presses in every old one. A refusal counts only when a write was seen to leave
// the page: a page that sends nothing proves nothing about the server. The last tests are the other side: nobody changed,
// the company changed on the very page, and a session that is really over.
// Test data only: `[Tên]`, 0900 000 0xx, example.test.
import { expect, test, type Browser, type Page, type TestInfo } from "@playwright/test";

import { FRAME_COPY } from "../../src/components/templates/frame-copy";
import { pageReady } from "../e2e/sua-trang";
import { openAccountMenu } from "../e2e-db/dang-nhap-vai";
import {
  closeOwner,
  freeUnits,
  makeWorld,
  openListing,
  rows,
  type Person,
  type World,
} from "../e2e-db/them-can-san";
import { signInOnBuild } from "./dang-nhap";
import {
  box,
  companyName,
  CONTACT,
  DETAIL,
  FEES,
  holdings,
  keepNewsOut,
  LISTING,
  PRICE,
  VIEW,
  watch,
  ZALO,
  type Act,
  type By,
  type Things,
} from "./trang-cu-viec";

test.describe.configure({ timeout: 300_000 });
test.afterAll(closeOwner);

const COPY = FRAME_COPY.tabOver;
const REFUSED = '{"error":"unauthenticated"}';
/** Long enough for a late notice or a second write to show. */
const SETTLE_MS = 1_500;

let n = 0;
/** Two companies, one person in both, their colleague, and an old browser signed in as that person in the first. */
async function scene(browser: Browser, info: TestInfo, opts: { newsOut?: boolean } = {}) {
  n += 1;
  const here = await makeWorld(info, `cu${n}`, ["ListAgent", "CompanyAdmin"]);
  const there = await makeWorld(info, `moi${n}`, ["ListAgent"]);
  const me = here.people.ListAgent!;
  const both = ["ListAgent", "CompanyAdmin"];
  const ours = [here.companyId, there.companyId];
  await rows("update company_members set roles = $2 where company_id = any($1::uuid[])", [
    ours,
    both,
  ]);
  for (const w of [here, there])
    await rows(
      `insert into messaging_channels (company_id, state, account_name, connected_by, connected_at, service_seen_at)
       values ($1, 'connected', '[Tên] Zalo mẫu', $2, now(), now())`,
      [w.companyId, w.people.ListAgent!.userId],
    );
  const taken = new Set(
    (
      await rows<{ upi: string }>("select upi from listing_units where company_id = $1", [
        there.companyId,
      ])
    ).map((r) => r.upi),
  );
  const free = (await freeUnits(here, 12)).filter((u) => !taken.has(u.upi));
  expect(free.length, "units neither company lists").toBeGreaterThan(1);
  const listing = await openListing(here, { upi: free[1]!.upi }, 4_200_000_000);
  // A short list, so that its row is drawn.
  await rows("update listings set standard_status = 'Incomplete' where id = $1", [listing]);
  const it: Things = { listing, code: free[0]!.code };

  const context = await browser.newContext({ viewport: info.project.use.viewport ?? null });
  context.setDefaultTimeout(25_000);
  if (opts.newsOut) await keepNewsOut(context);
  const other = await context.newPage();
  await signInOnBuild(other, me.email);
  // After the sign-in: a person of two companies is asked first which one to enter.
  await rows(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
    [there.companyId, me.userId, me.name, both],
  );
  await other.goto("/");
  await pageReady(other);
  const held = () => holdings([here, there]);
  return { here, there, me, it, context, other, held };
}
type Scene = Awaited<ReturnType<typeof scene>>;

const signOut = async (page: Page) => {
  await openAccountMenu(page);
  await page.getByRole("menuitem", { name: "Đăng xuất" }).click();
  await page.waitForURL(/\/login/);
};
const signInInstead = async (s: Scene, who: Person) => {
  await signOut(s.other);
  await signInOnBuild(s.other, who.email);
};
const switchCompany = async (page: Page, to: World) => {
  await companyName(page).click();
  await page.getByRole("menuitemradio", { name: to.name }).click();
  await expect(companyName(page)).toContainText(to.name);
};
/** How the browser changes hands in the other tab, and whose company it works in afterwards. */
const CHANGES = {
  "sang sàn khác": { by: (s: Scene) => switchCompany(s.other, s.there), to: "there" },
  "người sàn khác đăng nhập": {
    by: (s: Scene) => signInInstead(s, s.there.people.ListAgent!),
    to: "there",
  },
  "người cùng sàn đăng nhập": {
    by: (s: Scene) => signInInstead(s, s.here.people.CompanyAdmin!),
    to: "here",
  },
} as const;

/** An old tab, standing where `act` is done; with `typed`, everything is done but the last press. */
async function oldTab(s: Scene, act: Act, by: By, typed: boolean): Promise<Page> {
  const page = await s.context.newPage();
  await act.open(page, s.it);
  if (typed) await act.type(page, s.it, by);
  return page;
}

/** For the reader of the evidence, where E2E_PICTURES names a folder: the box as it stands over the screen behind it. */
async function picture(page: Page): Promise<void> {
  const folder = process.env["E2E_PICTURES"];
  if (!folder) return;
  const width = page.viewportSize()!.width;
  await page.screenshot({ path: `${folder}/hop-bao-${width}.png`, animations: "disabled" });
}

/** The press in an old tab, refused: one write left, the box alone answers, nothing is written, and the reload leads on. */
async function expectRefused(s: Scene, page: Page, act: Act, by: By, now: World) {
  const seen = await watch(page);
  const was = await s.held();
  await act.press(page, by);
  await expect(box(page)).toBeVisible();
  await expect(box(page).getByRole("heading")).toHaveText(COPY.title);
  await expect(box(page).locator('[data-slot="dialog-description"]')).toHaveText(COPY.why);
  const reload = box(page).getByRole("button");
  await expect(reload).toHaveText(COPY.reload);
  await expect(reload).toBeFocused();
  if (now === s.there && act === CONTACT) await picture(page);
  // Neither Escape nor a press beside it closes the box, and neither sends anything (AC-8).
  await page.keyboard.press("Escape");
  await page.mouse.click(4, 4);
  await page.waitForTimeout(SETTLE_MS);
  await expect(box(page)).toBeVisible();
  expect(await box(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
  const sent = await seen.sent();
  expect(
    sent.map((w) => [act.sends.test(w.what), w.status, w.body]),
    "one write left the page, refused",
  ).toEqual([[true, 401, REFUSED]]);
  expect(seen.left(), "writes that left the page").toBe(1);
  expect(seen.notices, "no other notice").toEqual([]);
  expect(await s.held(), "what the two companies hold").toEqual(was);
  const loaded = page.waitForEvent("load");
  if (by === "mouse") await reload.click();
  else await page.keyboard.press("Enter");
  await loaded;
  await pageReady(page);
  await expect(box(page)).toHaveCount(0);
  await expect(companyName(page)).toContainText(now.name);
}

/** Does every act though one before it was red, so that a run says which of them are; its last line names them. */
const each = async (
  acts: Record<string, Act>,
  work: (name: string, act: Act) => Promise<void>,
): Promise<void> => {
  const red: string[] = [];
  const why: string[] = [];
  for (const [name, act] of Object.entries(acts))
    await test
      .step(name, () => work(name, act))
      .catch((error: unknown) => {
        red.push(name);
        why.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
      });
  if (red.length > 0) throw new Error(`${why.join("\n\n")}\n\nTRANG-CU HONG: ${red.join(", ")}`);
};

for (const [change, by] of [
  ["sang sàn khác", "mouse"],
  ["người sàn khác đăng nhập", "keys"],
] as const) {
  test(`${change}: gõ sau khi đổi bị từ chối, gõ dở từ trước không ghi gì`, async ({
    browser,
  }, info) => {
    const s = await scene(browser, info);
    const after = { "thêm khách": CONTACT, "thêm căn": LISTING, "ngắt Zalo": ZALO };
    const before = { "thêm khách": CONTACT, "thêm căn": LISTING };
    const tabs = new Map<string, Page>();
    await each(after, async (name, act) => {
      tabs.set(`sau ${name}`, await oldTab(s, act, by, false));
    });
    await each(before, async (name, act) => {
      tabs.set(`trước ${name}`, await oldTab(s, act, by, true));
    });
    const fees = await oldTab(s, FEES, by, true);

    await s.other.bringToFront();
    await CHANGES[change].by(s);
    const now = s[CHANGES[change].to];

    await each(after, async (name, act) => {
      const page = tabs.get(`sau ${name}`)!;
      await page.bringToFront();
      await act.type(page, s.it, by);
      await expectRefused(s, page, act, by, now);
    });
    // The settings screens are not drawn again at the news: the words stand, so the press must be refused.
    await test.step("mức phí gõ dở ở cài đặt", async () => {
      await fees.bringToFront();
      await expect(fees.locator('[data-fee="brokerage"]').getByRole("textbox")).toHaveValue("1,7");
      await expectRefused(s, fees, FEES, by, now);
    });
    // Whether the news took the words away or not, neither company gets a row and nobody is told it went well.
    await each(before, async (name, act) => {
      const page = tabs.get(`trước ${name}`)!;
      await page.bringToFront();
      const seen = await watch(page);
      const was = await s.held();
      const save = page
        .locator('[data-slot="record-edit-save"], [data-slot="draft-save"]')
        .filter({ visible: true });
      if ((await save.count()) > 0) await act.press(page, by);
      await page.waitForTimeout(SETTLE_MS);
      expect((await seen.sent()).filter((w) => w.status !== 401)).toEqual([]);
      expect(seen.notices).toEqual([]);
      expect(await s.held()).toEqual(was);
    });
    await s.context.close();
  });
}

for (const [change, by] of [
  ["sang sàn khác", "keys"],
  ["người sàn khác đăng nhập", "mouse"],
] as const)
  test(`${change}, tin đổi phiên bị chặn: gõ trước hay sau đều bị từ chối`, async ({
    browser,
  }, info) => {
    const s = await scene(browser, info, { newsOut: true });
    const acts = { "thêm khách": CONTACT, "thêm căn": LISTING, "ngắt Zalo": ZALO };
    const tabs = new Map<string, Page>();
    await each({ ...acts, "đặt tên góc nhìn": VIEW }, async (name, act) => {
      tabs.set(`trước ${name}`, await oldTab(s, act, by, true));
    });
    await each(acts, async (name, act) => {
      tabs.set(`sau ${name}`, await oldTab(s, act, by, false));
    });

    await s.other.bringToFront();
    await CHANGES[change].by(s);
    const now = s[CHANGES[change].to];

    await each({ ...acts, "đặt tên góc nhìn": VIEW }, async (name, act) => {
      const page = tabs.get(`trước ${name}`)!;
      await page.bringToFront();
      await expectRefused(s, page, act, by, now);
    });
    await each(acts, async (name, act) => {
      const page = tabs.get(`sau ${name}`)!;
      await page.bringToFront();
      await act.type(page, s.it, by);
      await expectRefused(s, page, act, by, now);
    });
    await s.context.close();
  });

test("người cùng sàn đăng nhập: giá, ô hồ sơ và khách mới không mang tên họ", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const acts = { "đổi giá": PRICE, "sửa ô hồ sơ": DETAIL, "thêm khách": CONTACT };
  const tabs = new Map<string, Page>();
  await each(acts, async (name, act) => {
    tabs.set(name, await oldTab(s, act, "mouse", false));
  });
  await s.other.bringToFront();
  await CHANGES["người cùng sàn đăng nhập"].by(s);
  await each(acts, async (name, act) => {
    const page = tabs.get(name)!;
    await page.bringToFront();
    await act.type(page, s.it, "mouse");
    await expectRefused(s, page, act, "mouse", s.here);
  });
  await s.context.close();
});

test("không ai đổi phiên: mọi việc ấy vẫn ghi được, không hộp báo nào", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  await each(
    {
      "thêm khách": CONTACT,
      "thêm căn": LISTING,
      "đổi giá": PRICE,
      "sửa ô hồ sơ": DETAIL,
      "đặt tên góc nhìn": VIEW,
      "mức phí": FEES,
      "ngắt Zalo": ZALO,
    },
    async (_, act) => {
      const page = await oldTab(s, act, "mouse", true);
      const seen = await watch(page);
      const was = await s.held();
      await act.press(page, "mouse");
      await expect.poll(async () => (await seen.sent()).length).toBeGreaterThan(0);
      const [first] = await seen.sent();
      expect([act.sends.test(first!.what), Math.floor(first!.status / 100)]).toEqual([true, 2]);
      expect(await s.held()).not.toEqual(was);
      await expect(box(page)).toHaveCount(0);
      await page.close();
    },
  );
  await s.context.close();
});

test("đổi sàn ngay trên trang rồi lưu liền: ghi được, vào sàn mới", async ({ browser }, info) => {
  const s = await scene(browser, info);
  const page = await oldTab(s, CONTACT, "mouse", false);
  await switchCompany(page, s.there);
  await CONTACT.type(page, s.it, "mouse");
  const seen = await watch(page);
  await CONTACT.press(page, "mouse");
  await expect.poll(async () => (await seen.sent()).map((w) => w.status)).toEqual([201]);
  await expect(box(page)).toHaveCount(0);
  expect(
    await rows(
      "select company_id::text as at from contacts where full_name = $1 and created_by = $2",
      ["[Tên] Khách từ trang cũ", s.me.userId],
    ),
  ).toEqual([{ at: s.there.companyId }]);
  await s.context.close();
});

/**
 * Watches the page from inside, at every change of it: whether the name of the new company ever stood over something of the one
 * before, how often the frame was drawn anew, and how often what `screen` names was.
 */
const watchSwitch = (page: Page, it: { now: string; before: string; screen: string }) =>
  page.evaluate(({ now, before, screen }) => {
    const bar = document.querySelector('[data-slot="app-shell-top-bar"]');
    const seen = { mixed: 0, frames: 0, screens: 0 };
    let last = document.querySelector(screen);
    let lastBar = bar;
    new MutationObserver(() => {
      const name = document.querySelector(
        '[data-slot="app-shell-top-bar"] [data-slot="company-name"]',
      );
      const shown = document.querySelector(screen);
      if (name?.textContent?.includes(now) && shown?.textContent?.includes(before)) seen.mixed += 1;
      const barNow = document.querySelector('[data-slot="app-shell-top-bar"]');
      if (barNow !== lastBar) seen.frames += 1;
      lastBar = barNow;
      if (shown && shown !== last) {
        seen.screens += 1;
        last = shown;
      }
    }).observe(document, { childList: true, subtree: true, characterData: true });
    (window as unknown as { switchSeen: typeof seen }).switchSeen = seen;
  }, it);
const switchSeen = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { switchSeen: { mixed: number; frames: number; screens: number } })
        .switchSeen,
  );

test("đổi sàn ngay trên trang ở màn cài đặt: màn là của sàn mới, chữ gõ dở không theo sang", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const settings = (page: Page) => page.locator('[data-slot="channel-settings"]');
  const OLD = "[Tên] Zalo mẫu";
  const NEW = "[Tên] Zalo sàn mới";
  await rows("update messaging_channels set account_name = $2 where company_id = $1", [
    s.there.companyId,
    NEW,
  ]);
  const zalo = await oldTab(s, ZALO, "mouse", false);
  await expect(settings(zalo)).toContainText(OLD);
  await watchSwitch(zalo, {
    now: s.there.name,
    before: OLD,
    screen: '[data-slot="channel-settings"]',
  });
  await switchCompany(zalo, s.there);
  // Sooner than the page's own question every 30 seconds could answer.
  await expect(settings(zalo)).toContainText(NEW, { timeout: 10_000 });
  expect(
    await switchSeen(zalo),
    "the account of one company never under the name of another",
  ).toEqual({ mixed: 0, frames: 0, screens: 1 });
  // A press at once goes to the company that is shown, and only there.
  const seen = await watch(zalo);
  await ZALO.type(zalo, s.it, "mouse");
  await ZALO.press(zalo, "mouse");
  await expect
    .poll(async () => (await seen.sent()).map((w) => Math.floor(w.status / 100)))
    .toEqual([2]);
  const states = await rows<{ at: string; state: string }>(
    "select company_id::text as at, state from messaging_channels where company_id = any($1::uuid[])",
    [[s.here.companyId, s.there.companyId]],
  );
  expect(states.find((r) => r.at === s.here.companyId)?.state).toBe("connected");
  expect(states.find((r) => r.at === s.there.companyId)?.state).not.toBe("connected");
  await zalo.close();

  await rows("update identity.sessions set company_id = $2 where user_id = $1", [
    s.me.userId,
    s.here.companyId,
  ]);
  const fees = await oldTab(s, FEES, "mouse", true);
  const was = await s.held();
  await switchCompany(fees, s.there);
  const brokerage = fees.locator('[data-fee="brokerage"]').getByRole("textbox");
  await expect(brokerage).toBeVisible();
  await expect(brokerage).not.toHaveValue("1,7");
  expect(await s.held()).toEqual(was);
  // And what is typed there now is saved, in the new company.
  const sent = await watch(fees);
  await FEES.type(fees, s.it, "mouse");
  await FEES.press(fees, "mouse");
  await expect
    .poll(async () => (await sent.sent()).map((w) => Math.floor(w.status / 100)))
    .toEqual([2]);
  await expect(box(fees)).toHaveCount(0);
  await s.context.close();
});

test("đổi sàn ngay trên trang ở Liên hệ: dựng lại một lần, khung đứng yên", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const page = await oldTab(s, CONTACT, "mouse", false);
  await watchSwitch(page, {
    now: s.there.name,
    before: "không có chữ này",
    screen: '[data-slot="create-contact"]',
  });
  await switchCompany(page, s.there);
  await page.waitForTimeout(SETTLE_MS);
  expect(await switchSeen(page)).toEqual({ mixed: 0, frames: 0, screens: 1 });
  await s.context.close();
});

test("không đổi sàn: trang vẽ lại và đi lại bình thường, chữ gõ dở còn nguyên", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const fees = await oldTab(s, FEES, "mouse", true);
  const brokerage = fees.locator('[data-fee="brokerage"]').getByRole("textbox");
  await brokerage.evaluate((el) => void ((el as HTMLElement).dataset["same"] = "yes"));
  // The layout is asked from the server again, as after a save or a change of company, for the same owner.
  const again = fees.waitForResponse((r) => r.url().includes("_rsc="));
  await fees.evaluate(() =>
    (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
  );
  await again;
  await fees.waitForTimeout(SETTLE_MS);
  await expect(brokerage).toHaveValue("1,7");
  await expect(brokerage).toHaveAttribute("data-same", "yes");
  await s.context.close();
});

test("đã đăng xuất, hay không hỏi được phiên: màn nói như trước, không hộp báo, không ghi", async ({
  browser,
}, info) => {
  const s = await scene(browser, info, { newsOut: true });
  const signedOut = await oldTab(s, CONTACT, "mouse", true);
  const unasked = await oldTab(s, CONTACT, "mouse", true);
  const asksWho = (url: URL) => url.pathname === "/api/v1/auth/session";
  await unasked.route(asksWho, (route) => route.abort());

  await s.other.bringToFront();
  await switchCompany(s.other, s.there);
  /** The press is refused, and the record itself says the save did not happen. */
  const asBefore = async (page: Page) => {
    await page.bringToFront();
    const seen = await watch(page);
    const was = await s.held();
    await CONTACT.press(page, "mouse");
    await expect.poll(async () => (await seen.sent()).map((w) => w.status)).toEqual([401]);
    await page.waitForTimeout(SETTLE_MS);
    await expect(box(page)).toHaveCount(0);
    // Beside the button that sends, as for any save that did not go through.
    await expect(page.getByRole("alert").filter({ hasText: "Chưa lưu được." })).toBeVisible();
    expect(await s.held()).toEqual(was);
  };
  await test.step("không hỏi được phiên", async () => {
    await asBefore(unasked);
    // Pressed again once it can be asked, the box comes.
    await unasked.unroute(asksWho);
    await CONTACT.press(unasked, "mouse");
    await expect(box(unasked)).toBeVisible();
  });
  await test.step("đã đăng xuất", async () => {
    await s.other.bringToFront();
    await signOut(s.other);
    await asBefore(signedOut);
  });
  await s.context.close();
});

test("khung không biết ai đang vào: lời ghi bị từ chối, không hộp báo, chữ gõ còn nguyên, tải lại thì ghi được", async ({
  browser,
}, info) => {
  const s = await scene(browser, info);
  const mark = `${s.me.userId} ${s.here.companyId}`;
  /** Every page and redraw of this tab comes as the server sends it when the frame's own read of the session failed. */
  const blind = async (page: Page) => {
    let blinded = 0;
    const own = (url: URL) =>
      !url.pathname.startsWith("/api/") && !url.pathname.startsWith("/_next/");
    await page.route(own, async (route) => {
      const answer = await route.fetch({ maxRedirects: 0 });
      const text = await answer.text();
      if (!text.includes(mark)) return route.fulfill({ response: answer });
      blinded += 1;
      return route.fulfill({ response: answer, body: text.replaceAll(mark, "") });
    });
    return { times: () => blinded, stop: () => page.unroute(own) };
  };

  /** For the known limits of the record: what becomes of the words is reported, not judged. */
  const measured = (what: string, found: string) =>
    process.stdout.write(`MEASURED ${info.project.name} ${what}: ${JSON.stringify(found)}\n`);

  const page = await s.context.newPage();
  const eyes = await blind(page);
  await CONTACT.open(page, s.it);
  expect(eyes.times(), "pages drawn for nobody").toBeGreaterThan(0);
  await CONTACT.type(page, s.it, "mouse");
  const seen = await watch(page);
  const was = await s.held();
  await CONTACT.press(page, "mouse");
  await expect
    .poll(async () => (await seen.sent()).map((w) => w.status), {
      message: "the press of a frame that knows of nobody",
    })
    .toEqual([401]);
  await page.waitForTimeout(SETTLE_MS);
  await expect(box(page)).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: "Chưa lưu được." })).toBeVisible();
  await expect(page.locator('[data-slot="contact-record"] input[id$="-name"]')).toHaveValue(
    "[Tên] Khách từ trang cũ",
  );
  expect(seen.notices).toEqual([]);
  expect(await s.held()).toEqual(was);
  // The way out is the reload, once the session can be read again.
  await eyes.stop();
  await page.reload();
  await pageReady(page);
  const name = page.locator('[data-slot="contact-record"] input[id$="-name"]');
  measured(
    "the words after the reload",
    (await name.count()) > 0 ? await name.inputValue() : "no draft",
  );
  await CONTACT.type(page, s.it, "mouse");
  await CONTACT.press(page, "mouse");
  await expect.poll(async () => (await seen.sent()).map((w) => w.status)).toEqual([401, 201]);
  await page.close();

  // Drawn anew that way while something is typed: whatever becomes of the words, nothing is written.
  const fees = await oldTab(s, FEES, "mouse", true);
  const then = await blind(fees);
  const redrawn = fees.waitForResponse((r) => r.url().includes("_rsc="));
  await fees.evaluate(() =>
    (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh(),
  );
  await redrawn;
  await fees.waitForTimeout(SETTLE_MS);
  expect(then.times(), "redrawn for nobody").toBeGreaterThan(0);
  const kept = await fees.locator('[data-fee="brokerage"]').getByRole("textbox").inputValue();
  measured("the words after a redraw for nobody", kept);
  const held = await s.held();
  const heard = await watch(fees);
  await FEES.type(fees, s.it, "mouse");
  await FEES.press(fees, "mouse");
  await expect.poll(async () => (await heard.sent()).map((w) => w.status)).toEqual([401]);
  await expect(box(fees)).toHaveCount(0);
  expect(await s.held()).toEqual(held);
  await s.context.close();
});
