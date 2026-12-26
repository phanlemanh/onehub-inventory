// The frames E10U judges: the real inventory and contacts, signed in as a list agent of a made-up brokerage, with the real
// service and the stand-in for Zalo, brought to each state by the presses a person would make. A frame has the name of the
// one the owner approved at the scope gate (../anh/): bh- the owner's part of a unit, bh-toan- the whole page around it,
// lh- the contacts, ht- the inbox; «-toi» is the dark one. What the states say, all of them and at four sizes, is measured by
// tests/e2e/ket-ban.spec.ts.
// Not taken: bh-tu (looks up by itself), bh-trong (an empty greeting) and bh-co-can (a greeting with the unit's code) are ways
// the owner did not choose.
import { mkdirSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { signInWithCode } from "../../../tests/e2e-db/dang-nhap-vai";
import { another, makeInbox, openInbox, search, type Inbox } from "../../../tests/e2e-db/hop-thu-san";
import {
  filterZalo,
  FRIEND,
  greeting,
  inResult,
  INVITE,
  look,
  LOOK,
  MARK,
  NOT_FRIEND,
  openContacts,
  openUnit,
  panel,
  part,
  result,
  SEND,
} from "../../../tests/e2e-db/ket-ban-san";
import { dungYen } from "../../../tests/e2e/dung-yen";
import { regionReady } from "../../../tests/e2e/phone-list";
import { chupAnh, pageReady } from "../../../tests/e2e/sua-trang";

const DIR = process.env["KET_BAN_ANH"]!;
const SOON = { timeout: 20_000 };
/** The badge of the dev server covers a button on a phone; no person using the product sees it. */
const NO_BADGE = "nextjs-portal { display: none !important; }";
const NOT_FOUND = "Số này không có Zalo, hoặc người ấy chặn tìm bằng số.";
const UNCLEAR = "Chưa rõ lời mời đã đi chưa.";

type Person = {
  n: number;
  user: string;
  phone: string;
  contact: string;
  listing: string;
  name: string;
};

for (const [width, height] of [
  [360, 800],
  [1440, 900],
] as const) {
  /** The owner's part with a margin, as the approved frames were cut; `whole` is the page around it. */
  async function shot(page: Page, name: string, how: { dark?: boolean; whole?: boolean } = {}) {
    const unit = name.startsWith("bh-") && !how.whole;
    for (const dark of how.dark ? [false, true] : [false]) {
      await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
      if (name.startsWith("bh-"))
        await part(page).evaluate((el) => el.scrollIntoView({ block: "center" }));
      await dungYen(page);
      const box = unit ? (await part(page).boundingBox())! : null;
      const [x, y] = box ? [Math.max(0, box.x - 12), Math.max(0, box.y - 12)] : [0, 0];
      await chupAnh(page, {
        path: `${DIR}/${name}-${width}${dark ? "-toi" : ""}.png`,
        style: NO_BADGE,
        ...(box && {
          clip: {
            ...{ x, y, width: Math.min(width - x, box.width + 24) },
            // The menu hangs below the part.
            height: Math.min(height - y, Math.max(box.height + 24, name === "bh-menu-1" ? 260 : 0)),
          },
        }),
      });
    }
    await page.emulateMedia({ colorScheme: "light" });
  }

  test.describe(`${width}`, () => {
    test.use({ viewport: { width, height } });
    let owner: pg.Client;
    let w: Inbox;
    test.beforeAll(async () => {
      mkdirSync(DIR, { recursive: true });
      owner = new pg.Client({ connectionString: DB_URL });
      await owner.connect();
    });
    test.afterAll(() => owner.end());
    test.beforeEach(async ({ page, baseURL }) => {
      test.setTimeout(480_000);
      page.setDefaultTimeout(20_000);
      w = await makeInbox(owner, baseURL!);
      w.startService();
      await w.connect();
      await signInWithCode(page, w.D.email);
    });
    test.afterEach(() => w.stop());

    type Relation = "friend" | "asked" | "asked-us" | "none";
    async function person(n: number, relation: Relation | null = "none", keeper = w.D) {
      const who = { n, user: `nguoi-${n}`, phone: `09000000${n}`, name: `[Tên] Chủ ${n}` };
      if (relation)
        w.zalo.addPerson({
          ...{ user: who.user, phone: who.phone, name: `[Tên] Zalo ${n}`, relation },
        });
      const contact = await w.contact(`Chủ ${n}`, [who.phone]);
      const listing = await w.unit(keeper, `MAU-03${n}`, [contact]);
      return { ...who, contact, listing } satisfies Person;
    }
    const shows = (page: Page, words: string | RegExp) =>
      expect(result(page)).toContainText(words, SOON);
    const lookAt = async (page: Page, who: Person, words: string | RegExp) => {
      await openUnit(page, who.listing);
      await look(page);
      await shows(page, words);
    };
    const invite = async (page: Page) => {
      await inResult(page, INVITE).click();
      await inResult(page, SEND).click();
    };
    const inPart = (page: Page, name: string) =>
      part(page).getByRole("button", { name, exact: true });
    const typed = (page: Page) => part(page).locator('[data-slot="zalo-typed"]');
    /** Each time on a unit of its own: a brokerage has one live unit of a code. */
    const add = async (page: Page, unit: string, phone: string) => {
      await openUnit(page, await w.unit(w.D, unit, []));
      await inPart(page, "Ghi chủ nhà").click();
      await part(page).locator("input").first().fill("[Tên] Chủ 03");
      await part(page).locator("input[inputmode=tel]").fill(phone);
    };
    /** The day has this many of a kind behind it, a colleague's. */
    const spent = (kind: "find-user" | "ask-friend", times: number) =>
      owner.query(
        `insert into messaging_tasks (company_id, channel_id, account, kind, requested_by, request_id, state, ended_at)
         select $1, c.id, 'x', $4, $2, gen_random_uuid(), 'done', now()
           from messaging_channels c, generate_series(1, $3) where c.company_id = $1`,
        [w.companyId, w.E.id, times, kind],
      );
    /** What was found and asked of this contact is a month and a day old. */
    const longAgo = (who: Person) =>
      owner.query(
        `update messaging_relations r set invited_at = invited_at - interval '31 days',
                found_at = found_at - interval '31 days', looked_at = looked_at - interval '31 days'
           from conversations v where v.id = r.conversation_id and v.contact_id = $1`,
        [who.contact],
      );
    const record = async (page: Page, who: { contact: string; name: string }) => {
      await page.goto(`/contacts?record=${who.contact}`);
      await regionReady(page);
      await pageReady(page);
      await expect(panel(page)).toContainText(who.name);
    };
    const lookBeside = (page: Page) =>
      panel(page).getByRole("button", { name: LOOK, exact: true }).click();
    /** The same person on Zalo under a colleague's contact, then under this one of D with another number. */
    async function elsewhere(page: Page, n: number): Promise<Person> {
      const theirs = await person(n, "none", w.E);
      const colleague = await another(page.context().browser()!, page, w.E.email, {
        viewport: { width: 1440, height: 900 },
      });
      await lookAt(colleague, theirs, NOT_FRIEND);
      await colleague.context().close();
      const mine = await person(n + 1, null);
      w.zalo.addPerson({
        ...{ user: theirs.user, phone: mine.phone, name: `[Tên] Zalo ${n}`, relation: "none" },
      });
      return mine;
    }

    test("Bảng hàng: ô thêm chủ nhà, tìm, mời", async ({ page }) => {
      w.zalo.addPerson({ user: "nguoi-moi", phone: "0900000099", name: "[Tên] Zalo 99" });
      await add(page, "MAU-0399", "0900 000 099");
      await shot(page, "bh-co-1", { dark: true });
      let asked = 0;
      page.on("request", (r) => {
        if (r.method() === "POST" && r.url().endsWith("/lookups/number")) asked += 1;
      });
      await typed(page).getByRole("button", { name: LOOK, exact: true }).click();
      // Red once at 1440 on another machine, 25/12/2026, with only the button there for 20 seconds and no cause found: a red run
      // says whether the press asked for anything, and what the number field answered.
      await expect(typed(page))
        .toContainText("[Tên] Zalo 99", SOON)
        .catch(async (red: Error) => {
          const field = await part(page).locator('[data-slot="record-field-error"]').allTextContents();
          throw new Error(
            `${red.message}\nlookups asked: ${asked}; the number field says: ${JSON.stringify(field)}`,
          );
        });
      await shot(page, "bh-co-2", { dark: true });
      await shot(page, "bh-toan-co-2", { whole: true });
      await inPart(page, "Lưu").click();
      await expect(inResult(page, INVITE)).toBeVisible(SOON);
      await shot(page, "bh-co-3", { dark: true });
      await add(page, "MAU-0398", "0900 000");
      await typed(page).getByRole("button", { name: LOOK, exact: true }).click();
      await expect(part(page)).toContainText("cần 10 chữ số");
      await shot(page, "bh-thieu-1");

      const a = await person(11);
      await openUnit(page, a.listing);
      await part(page)
        .getByRole("button", { name: /^Việc với/ })
        .click();
      await expect(page.getByRole("menuitem", { name: LOOK, exact: true })).toBeVisible();
      await shot(page, "bh-menu-1");
      await page.getByRole("menuitem", { name: LOOK, exact: true }).click();
      await shows(page, NOT_FRIEND);
      await shot(page, "bh-moi-1", { dark: true });
      await inResult(page, INVITE).click();
      await expect(greeting(page)).not.toHaveValue("");
      await shot(page, "bh-moi-2", { dark: true });
      await shot(page, "bh-toan-moi-2", { whole: true });
      await inResult(page, SEND).click();
      await shows(page, MARK);
      await shot(page, "bh-moi-3", { dark: true });
      await openUnit(page, a.listing);
      await shows(page, MARK);
      await shot(page, "bh-da-moi-1", { dark: true });
      await longAgo(a);
      await openUnit(page, a.listing);
      await expect(inResult(page, LOOK)).toBeVisible();
      await shot(page, "bh-qua-han-1");
    });

    test("Bảng hàng: mọi kết cục khác", async ({ page }) => {
      const none = await person(21, null);
      // Asked while the service is away: the task waits, so the screen stays on «Đang tìm…» as long as the frame takes.
      await w.kill(w.services[0]!);
      await openUnit(page, none.listing);
      await look(page);
      await shows(page, "Đang tìm…");
      await shot(page, "bh-khong-1");
      await w.pass(61);
      await shows(page, "Chưa tìm được: Zalo của sàn đang mất kết nối.");
      await shot(page, "bh-mat-1");
      w.startService();
      await w.asked(2);
      await w.ready();
      await lookAt(page, none, NOT_FOUND);
      await shot(page, "bh-khong-2");

      w.zalo.answerNext({ refuse: 221 });
      await lookAt(page, await person(22), "Chưa tìm được: Zalo từ chối lần tìm này.");
      await shot(page, "bh-loi-1");
      await lookAt(page, await person(23, "friend"), FRIEND);
      await shot(page, "bh-la-ban-1");
      await lookAt(page, await person(24, "asked-us"), "Người này đã mời kết bạn");
      await shot(page, "bh-ho-moi-1");
      await lookAt(page, await elsewhere(page, 25), "đang gắn với một liên hệ khác");
      await shot(page, "bh-khac-1");

      await lookAt(page, await person(27), NOT_FRIEND);
      w.zalo.answerNext({ refuse: 215 });
      await invite(page);
      await shows(page, "Chưa đi: Zalo từ chối lời mời này.");
      await shot(page, "bh-tu-choi-1");
      const lost = await person(28);
      await lookAt(page, lost, NOT_FRIEND);
      w.zalo.answerNext({ refuse: 999 });
      await invite(page);
      await shows(page, UNCLEAR);
      await shot(page, "bh-chua-ro-1");
      // The number answers nobody any more (the person added last holds it), so what became of that invitation stays open.
      w.zalo.addPerson({ user: "", phone: lost.phone });
      await inResult(page, LOOK).click();
      await shows(page, "Zalo không cho biết lời mời trước đã đi chưa.");
      await shot(page, "bh-van-chua-ro-1");
    });

    test("Bảng hàng: hết lượt, hết phiên, đã ngắt", async ({ page, browser }) => {
      const a = await person(31);
      await lookAt(page, a, NOT_FRIEND);
      await inResult(page, INVITE).click();
      await spent("ask-friend", 20);
      await inResult(page, SEND).click();
      await shows(page, "Hôm nay sàn đã hết lượt mời kết bạn.");
      await shot(page, "bh-het-luot-gui-1");
      await openUnit(page, a.listing);
      await shows(page, "Hôm nay sàn đã hết lượt mời kết bạn.");
      await shot(page, "bh-het-luot-1", { dark: true });
      const b = await person(32);
      await spent("find-user", 100);
      await openUnit(page, b.listing);
      await expect(part(page)).toContainText("Hôm nay sàn đã hết lượt tìm trên Zalo.");
      await shot(page, "bh-het-tim-1");

      w.zalo.refuse();
      await w.reaches("expired", "the account never expired", 60_000);
      await openUnit(page, b.listing);
      await expect(part(page)).toContainText("Zalo của sàn đã hết phiên.");
      await shot(page, "bh-het-phien-1");
      await record(page, b);
      await expect(panel(page)).toContainText("Zalo của sàn đã hết phiên.");
      await shot(page, "lh-hetphien");

      await w.connect();
      const admin = await another(browser, page, w.people.CompanyAdmin.email);
      const off = await admin.request.post("/api/v1/messaging/channel/disconnect", { data: {} });
      expect(off.ok(), await off.text()).toBe(true);
      await w.reaches("disconnected", "the account never disconnected", 30_000);
      await admin.context().close();
      await openUnit(page, b.listing);
      await expect(part(page)).not.toContainText("Zalo");
      await shot(page, "bh-tat-1");
      await add(page, "MAU-0399", "0900 000 099");
      await expect(part(page)).not.toContainText("Zalo");
      await shot(page, "bh-tat-2");
    });

    test("Liên hệ: hồ sơ, bảng, bộ lọc", async ({ page }) => {
      const a = await person(41);
      await record(page, a);
      await lookBeside(page);
      await shows(page, "[Tên] Zalo 41");
      await shot(page, "lh-thay", { dark: true });
      await inResult(page, INVITE).click();
      await expect(greeting(page)).not.toHaveValue("");
      await shot(page, "lh-chao", { dark: true });
      await inResult(page, SEND).click();
      await shows(page, MARK);
      await shot(page, "lh-moi");
      const old = await person(42);
      await record(page, old);
      await lookBeside(page);
      await shows(page, NOT_FRIEND);
      await invite(page);
      await shows(page, MARK);
      await longAgo(old);
      await record(page, old);
      await expect(inResult(page, LOOK)).toBeVisible();
      await shot(page, "lh-lai");
      const mine = await elsewhere(page, 43);
      await record(page, mine);
      await lookBeside(page);
      await shows(page, "đang gắn với một liên hệ khác");
      await shot(page, "lh-khac");
      const nobody = { contact: await w.contact("Khách 45", ["0900000045"]), name: "[Tên] Khách 45" };
      await record(page, nobody);
      await shows(page, "Chỉ kết bạn được với chủ nhà của căn bạn giữ.");
      await shot(page, "lh-khongchu");

      // The table with each word of the column in it.
      await lookAt(page, await person(46, "friend"), FRIEND);
      await lookAt(page, await person(47, null), NOT_FOUND);
      await lookAt(page, await person(48), NOT_FRIEND);
      for (const n of [49, 51, 52]) await person(n);
      await openContacts(page);
      await shot(page, "lh-bang", { dark: true });
      const more = page.locator('[data-slot="row-actions"]').filter({ visible: true }).first();
      if (width === 1440) {
        await filterZalo(page, "Chưa tìm");
        await shot(page, "lh-loc");
        await more.click();
      } else
        await page
          .getByRole("row")
          .filter({ hasText: "[Tên] Chủ 52" })
          .locator('[data-slot="row-actions"]')
          .click();
      await expect(page.getByRole("menuitem", { name: LOOK, exact: true })).toBeVisible();
      await shot(page, "lh-menu");
    });

    test("Hộp thư: vừa tìm thấy, lời chào, đã mời", async ({ page }) => {
      const a = await person(61);
      await openInbox(page);
      await search(page).fill(a.name);
      const row = page.getByRole("listitem").filter({ hasText: a.name });
      await row.getByRole("button", { name: LOOK, exact: true }).click();
      await expect(row).toContainText(NOT_FRIEND, { timeout: 30_000 });
      await shot(page, "ht-thay", { dark: true });
      await row.getByRole("button", { name: INVITE, exact: true }).click();
      const talk = page.getByRole("region", { name: `Cuộc trò chuyện với ${a.name}`, exact: true });
      const words = page.getByRole("textbox", { name: "Lời chào" });
      await expect(words).not.toHaveValue("");
      await shot(page, "ht-soan", { dark: true });
      await talk.first().getByRole("button", { name: SEND, exact: true }).click();
      await expect(words).toHaveCount(0, { timeout: 30_000 });
      await expect(talk.first()).toContainText(MARK);
      await shot(page, "ht-moi", { dark: true });
    });
  });
}
