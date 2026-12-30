// The switch that lets the machine read what owners write (row ZL-6, E7, and its four rows of the state table, E11): who may turn
// it, what is said beside it, and the very bytes that leave once it is on. The dev server is given the two marks this needs, made
// up in playwright.db.config.ts. With E2E_OWNER_REPLY_MARKS='' it has what the repository holds, with `measured` the measure alone
// and not the word on the transfer file; then other scenes run: nobody can turn it on. Every way of writing a number or a name is asked of the rule in tests/goi-y-tra-loi-{che,ten}.test.ts.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

import { MEASURED, TRANSFER_REVIEWED } from "../../src/modules/messaging/reply/release-marks";
import { dungYen } from "../e2e/dung-yen";
import type { Scenes } from "./giao-san";
import { another, door, enter, entryOf, openInbox, send } from "./hop-thu-san";
import {
  desk,
  type Desk,
  LOOKED_MS,
  nothingOffered,
  offer,
  said,
  seller,
  spend,
  turn,
  turnedAway,
  ty,
  wordsIn,
} from "./goi-y-tra-loi-san";
import { openPage, until } from "./zalo-san";

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const SCENES: Scenes = {};
const scene = desk(SCENES);
const HANDED = process.env["E2E_OWNER_REPLY_MARKS"];
const MARKED = HANDED !== "" && HANDED !== "measured";

// Word for word from the design the owner approved, and never from the code.
const NAME = "Gợi ý kết quả từ tin của chủ nhà";
const FACTS = [
  "Bật thì câu trả lời của chủ nhà và câu hỏi ngay trước đó được gửi cho Claude, một dịch vụ AI ở nước ngoài, khi Đầu chủ mở cuộc trò chuyện.",
  "Trước khi gửi, máy che số điện thoại, số tài khoản, số giấy tờ, email, tên chủ nhà và tên người của sàn. Vẫn có thể còn sót: tên người khác, tên viết không dấu, biệt danh, địa chỉ, số viết bằng chữ hoặc bị chữ chen giữa, và số tài khoản hay số giấy tờ không ghi rõ là số gì.",
  "Claude xoá trong 30 ngày, trừ khi luật đòi giữ hay tin bị gắn cờ vi phạm.",
  "Tắt thì không tin nào được gửi đi.",
];
/** The one people see: while the page streams in, a hidden copy of it stands at the end of the body. */
const part = (page: Page) => page.locator('[data-slot="reading-switch"]').filter({ visible: true });
const lever = (page: Page) => page.getByRole("switch", { name: NAME });
const READING_DOOR = "**/api/v1/messaging/reading";
/** Whoever asks which side the switch is on gets no answer. */
export const unanswered = (page: Page) =>
  page.route(READING_DOOR, (asks) =>
    asks.request().method() === "GET" ? asks.abort() : asks.continue(),
  );
const readingDoor = (page: Page, on: boolean) => door(page, "PUT", "/reading", { on });
const isOn = async (w: Desk) =>
  (
    await w.rows<{ reading: boolean }>(
      "select reading from owner_reply_switches where company_id = $1",
      [w.companyId],
    )
  )[0]?.reading ?? false;
const today = () =>
  new Intl.DateTimeFormat("vi-VN", {
    ...{ day: "2-digit", month: "2-digit", year: "numeric" },
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

/** Goes from the top of the page to the switch with Tab alone. */
async function tabTo(page: Page): Promise<void> {
  await page.locator("body").press("Home");
  for (let presses = 0; presses < 120; presses += 1) {
    if (await lever(page).evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("the keyboard never comes to the switch");
}

const NOW_IN = (page: Page) =>
  page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');
async function moveTo(page: Page, company: string) {
  await NOW_IN(page).click();
  await page.getByRole("menuitemradio", { name: company }).click();
  await expect(NOW_IN(page)).toContainText(company);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
}

/** To the foot of the page by the wheel, and no further: past the end macOS lets a page bounce, and a frame shows it there. */
export async function toTheFoot(page: Page): Promise<void> {
  const place = () =>
    page.evaluate(() => {
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
      return { gone: scrollTop, left: Math.round(scrollHeight - clientHeight - scrollTop) };
    });
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height / 2);
  await page.mouse.wheel(0, (await place()).left);
  await expect.poll(async () => (await place()).left, "it never comes to the foot").toBeLessThan(2);
  expect((await place()).gone, "the page fits the screen: nothing was scrolled").toBeGreaterThan(0);
  await dungYen(page);
}

/** One row of the state table: its words, at the four sizes, in light and dark. */
async function state(
  page: Page,
  name: "off" | "on" | "spent" | "unavailable",
  line: string | null,
) {
  await openPage(page);
  await expect(part(page), `state sentence differs: ${name}`).toHaveAttribute("data-state", name);
  const whole = page.viewportSize()!;
  for (const [width, height] of [
    [360, 800],
    [414, 896],
    [1024, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await part(page).scrollIntoViewIfNeeded();
    expect(
      await part(page).getByRole("listitem").allInnerTexts(),
      `state sentence differs: ${name} at ${width}`,
    ).toEqual(FACTS);
    if (line)
      await expect(
        part(page).getByText(line, { exact: true }),
        `state sentence differs: ${name} at ${width}: ${line}`,
      ).toBeVisible();
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sideways, `${name} scrolls sideways at ${width}`).toBe(0);
    await expect(part(page).locator("button:disabled, [aria-disabled=true]")).toHaveCount(0);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await dungYen(page);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-slot="reading-switch"]')
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.map((v) => v.id),
        `${name} at ${width}, ${colorScheme}`,
      ).toEqual([]);
    }
  }
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize(whole);
}

if (MARKED) {
  scene(
    "E7 · sàn mới thì tắt, Quản trị sàn bật và tắt",
    600_000,
    async (page, w, browser) => {
      const a = await seller(w, 1, "S1.01-0905");
      w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
      await said(w, a, "Để 4 tỷ 1 nhé em");
      const OTHERS = ["D", "F", "G", "K"] as const;
      const theirs = {} as Record<(typeof OTHERS)[number], Page>;
      await enter(page, w.Q.email);
      for (const who of OTHERS) theirs[who] = await another(browser, page, w[who].email);
      await openInbox(theirs.D, a);
      await expect(entryOf(theirs.D, "Để 4 tỷ 1")).toBeVisible();
      await nothingOffered(theirs.D, w, "reading on for a new company");
      expect(w.machine.requests, "reading on for a new company").toEqual([]);

      await state(page, "off", null);
      for (const who of OTHERS)
        for (const on of [true, false]) {
          const { status, text } = await readingDoor(theirs[who], on);
          expect(status, `${who} may turn the switch: ${text}`).toBe(403);
        }
      expect(await isOn(w)).toBe(false);

      // By the keyboard alone.
      await openPage(page);
      await expect(lever(page)).not.toBeChecked();
      await tabTo(page);
      await page.keyboard.press("Space");
      await expect(lever(page)).toBeChecked();
      const since = `${w.Q.name} bật ngày ${today()}.`;
      await expect(part(page).getByText(since)).toBeVisible();
      expect(await isOn(w)).toBe(true);
      for (const who of OTHERS)
        expect((await readingDoor(theirs[who], false)).status, who).toBe(403);
      await state(page, "on", since);

      await openInbox(theirs.D, a);
      await expect(offer(theirs.D)).toBeVisible({ timeout: LOOKED_MS });
      expect(w.machine.requests).toHaveLength(1);
      await spend(w, 200);
      await state(page, "spent", "Hôm nay sàn đã hết 200 lượt đọc tin. Mai máy đọc tiếp.");

      await openPage(page);
      await tabTo(page);
      await page.keyboard.press("Space");
      await expect(lever(page)).not.toBeChecked();
      await until(async () => !(await isOn(w)), "not turned off by the keyboard", LOOKED_MS);
      await expect(part(page)).toHaveAttribute("data-state", "off");
      await openInbox(theirs.D, a);
      await expect(entryOf(theirs.D, "Để 4 tỷ 1")).toBeVisible();
      await nothingOffered(theirs.D, w, "still suggested with reading off");
      expect(w.machine.requests, "asked with reading off").toHaveLength(1);
    },
    { reading: false },
  );

  // A bar stands over the foot of the page on a phone: what is said of the data that leaves may not end under it.
  scene(
    "E11 · điện thoại: cuộn hết trang thì đọc trọn bốn câu trên thanh đáy",
    240_000,
    async (page, w) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await enter(page, w.Q.email);
      for (const on of [false, true]) {
        await turn(w, on);
        await openPage(page);
        await expect(part(page)).toHaveAttribute("data-state", on ? "on" : "off");
        await toTheFoot(page);
        const boxOf = async (slot: string) =>
          (await page.locator(`[data-slot="${slot}"]`).filter({ visible: true }).boundingBox())!;
        const [above, below] = [
          await boxOf("app-shell-top-bar"),
          await boxOf("app-shell-bottom-bar"),
        ];
        for (const fact of FACTS) {
          const line = await part(page)
            .getByRole("listitem")
            .filter({ hasText: fact })
            .boundingBox();
          expect(line!.y + line!.height, `under the bar at the foot: ${fact}`).toBeLessThanOrEqual(
            below.y,
          );
          expect(line!.y, `under the bar at the top: ${fact}`).toBeGreaterThanOrEqual(
            above.y + above.height,
          );
        }
      }
    },
    { reading: false },
  );

  // A switch of company is a soft refresh, and another tab hears nothing of it (SP-1). Company A is the one of the scene.
  scene(
    "E7 · người của hai sàn: công tắc là của sàn đang mở",
    300_000,
    async (page, w) => {
      const next = await w.neighbour();
      const nameOf = async (companyId: string) =>
        (
          await w.rows<{ name: string }>("select name from companies where id = $1", [companyId])
        )[0]!.name;
      const [here, name] = [await nameOf(w.companyId), await nameOf(next.companyId)];
      const readingIn = async (companyId: string) =>
        (
          await w.rows<{ reading: boolean }>(
            "select reading from owner_reply_switches where company_id = $1",
            [companyId],
          )
        )[0]?.reading ?? false;
      await enter(page, w.Q.email);
      await w.owner.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{CompanyAdmin}')",
        [next.companyId, w.Q.id, w.Q.name],
      );
      await turn(w, true);

      // In one tab, there and back: on here, off next door.
      await openPage(page);
      await expect(lever(page)).toBeChecked();
      await moveTo(page, name);
      await expect(lever(page), "the switch of the company before").not.toBeChecked();
      await moveTo(page, here);
      await expect(lever(page), "the switch of the company before").toBeChecked();

      // In two: the page of this company, pressed once the session is next door.
      await turn(w, false);
      await openPage(page);
      await expect(lever(page)).not.toBeChecked();
      const other = await page.context().newPage();
      await openPage(other);
      await moveTo(other, name);
      await page.bringToFront();
      await expect(NOW_IN(page), "this tab heard of it by itself").toContainText(here);
      const door = page.waitForResponse(
        (answer) => answer.request().method() === "PUT" && answer.url().endsWith("/reading"),
      );
      await lever(page).click();
      const status = (await door).status();
      expect(await readingIn(next.companyId), "reading turned on in another company").toBe(false);
      expect(await readingIn(w.companyId)).toBe(false);
      expect(status).toBe(409);
      await expect(NOW_IN(page), "the page of the company before stays").toContainText(name);
      await expect(lever(page)).not.toBeChecked();
      // Once the page is next door's, the same press is its own.
      await lever(page).click();
      await expect(lever(page)).toBeChecked();
      // The switch shows the side it was moved to at once, before the door has answered.
      await until(() => readingIn(next.companyId), "not turned on next door", LOOKED_MS);
      expect(await readingIn(w.companyId), "reading turned on in another company").toBe(false);
    },
    { reading: false },
  );

  // The browser's own «back» draws the page the router kept, with what the server had read before the press.
  scene(
    "E7 · quay lại trang: công tắc nói đúng bên đang bật",
    240_000,
    async (page, w) => {
      await enter(page, w.Q.email);
      await openPage(page);
      await expect(lever(page)).not.toBeChecked();
      await lever(page).click();
      await until(() => isOn(w), "not turned on", LOOKED_MS);
      await page.locator('a[href="/settings/profile"]:visible').first().click();
      await expect(part(page)).toHaveCount(0);
      // Every side it shows from here on, for however short a time.
      await page.evaluate(() => {
        const seen: string[] = [];
        Object.assign(window, { seenSides: seen });
        new MutationObserver(() => {
          const side = document.querySelector('[data-slot="reading-switch"]');
          if (side instanceof HTMLElement) seen.push(side.dataset["state"] ?? "");
        }).observe(document, { subtree: true, childList: true, attributes: true });
      });
      await page.goBack();
      await expect(lever(page), "says off while replies are sent out").toBeChecked();
      const sides = await page.evaluate(
        () => (window as unknown as { seenSides: string[] }).seenSides,
      );
      expect(sides, "nothing was watched").toContain("on");
      expect(sides, "says off while replies are sent out").not.toContain("off");
    },
    { reading: false },
  );

  scene(
    "E7 · không hỏi được máy chủ: nói chưa rõ, có mạng lại thì đọc lại",
    240_000,
    async (page, w) => {
      await enter(page, w.Q.email);
      await unanswered(page);
      await openPage(page);
      await expect(part(page), "says a side nobody knows").toHaveAttribute("data-state", "unknown");
      await expect(lever(page), "says a side nobody knows").toHaveCount(0);
      await expect(part(page)).toContainText("Chưa rõ đang bật hay tắt. Tải lại trang để xem.");
      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        await dungYen(page);
        const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
      }
      await page.unroute(READING_DOOR);
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      await expect(lever(page), "never read again").not.toBeChecked();
    },
    { reading: false },
  );

  scene("E7 · đúng những chữ rời khỏi sàn", 420_000, async (page, w) => {
    const P = await w.person("ListAgent", "Quyên");
    const a = await seller(w, 1, "S1.01-0905", { keeper: P, name: "Hằng" });
    const b = await seller(w, 2, "S1.01-0906", { keeper: P, name: "Hạnh" });
    await w.owner.query(
      `insert into owner_calls (company_id, listing_id, outcome, note, caller_user_id, caller_roles, called_at)
       values ($1, $2, 'Talked', 'chuoi-ghi-chu-noi-bo', $3, '{ListAgent}', now() - interval '3 days')`,
      [w.companyId, a.listing, P.id],
    );
    w.reads({ "4.100.000.000": ["PriceLowered", "4.100.000.000"] });
    const PRICE = "Đăng giá 4.100.000.000 nhé";
    // No letter and number side by side in the link: that reads as the name of a tower, and a reply about another unit is silent.
    const OTHERS = ["ten@example.test", "example.test/xem-nha", "Quyên"];
    const NEVER = ["chuoi-tin-hom-truoc", "chuoi-ghi-chu-noi-bo", "S1.01-090", a.user, b.user];

    /** Asks the owner of `who`, has them answer with these lines, and gives what left the company for it. */
    const answered = async (who: typeof a, hidden: string[], lines: string[]) => {
      const before = w.machine.requests.length;
      await said(w, who, "chuoi-tin-hom-truoc");
      await openInbox(page, who);
      await until(() => w.machine.requests.length === before + 1, "never read", LOOKED_MS);
      await send(page, "Chị ơi, chị để giá bao nhiêu ạ?");
      await until(
        async () =>
          (await w.entries(who.contactId)).some(
            (e) => e.kind === "out" && e.delivery === "delivered",
          ),
        "the question was not sent",
        LOOKED_MS,
      );
      for (const words of hidden)
        expect(lines.join("\n"), `${words} was never written`).toContain(words);
      await said(w, who, ...lines);
      await openInbox(page, who);
      await until(() => w.machine.requests.length === before + 2, "never read again", LOOKED_MS);
      const last = w.machine.requests.at(-1)!;
      const sent = wordsIn(last);
      expect(sent.asked, "the question before it is missing").toContain("giá bao nhiêu");
      for (const words of [...hidden, ...NEVER])
        expect(last.raw, `personal data left the company: ${words}`).not.toContain(words);
      expect(JSON.stringify(sent).length).toBeLessThanOrEqual(2_000);
      return sent.said.join("\n");
    };

    await enter(page, P.email);
    // A word that names an account: no long number leaves at all, the price as little as the account and the phones.
    const PHONES = ["0900000001", "0900.000.001", "0900 000 001", "+84 900 000 001"];
    const shut = await answered(
      a,
      [...PHONES, ...OTHERS, "1234567890123", "Hằng", "chị hằng", "001234567890"],
      [
        "nhắn chị hằng nhé, cccd 001234567890",
        "Chị Hằng đây em Quyên, số chị 0900000001 hay 0900.000.001, 0900 000 001, +84 900 000 001",
        "stk 1234567890123, thư ten@example.test, xem https://example.test/xem-nha",
        PRICE,
      ],
    );
    expect(shut, "a long number left beside an account").not.toMatch(/\d(?:[ .-]?\d){5}/);
    expect(shut, "the words around it did not get through").toContain("Đăng giá");
    await nothingOffered(page, w, "a price nobody read was offered");

    // Another owner, whose lines name no account: the price is read whole, and everything else stays here all the same.
    const open = await answered(
      b,
      [...OTHERS, "0900000002", "Hạnh", "chi hanh"],
      [
        "chi hanh day em",
        "Chị Hạnh đây em Quyên, số chị 0900000002",
        "thư ten@example.test, xem https://example.test/xem-nha",
        PRICE,
      ],
    );
    expect(open, "the price did not get through").toContain("4.100.000.000");
    await expect(offer(page)).toContainText("Hạ giá: 4,2 tỷ còn 4,1 tỷ", { timeout: LOOKED_MS });
    expect(w.machine.requests, "sent more often than read").toHaveLength(4);
  });
} else {
  const SHUT =
    MEASURED || HANDED === "measured"
      ? "Chưa bật được: phần hồ sơ gửi dữ liệu ra nước ngoài chưa xem xong."
      : "Chưa bật được: phần đọc tin chưa đo đạt mức đúng.";
  const OPENED = "switch opened without the owner's word on the transfer file";

  scene(
    "E7 · bản giao ra không ai bật được",
    300_000,
    async (page, w) => {
      expect(TRANSFER_REVIEWED, OPENED).toBeNull();
      await enter(page, w.Q.email);
      await state(page, "unavailable", SHUT);
      await expect(lever(page), OPENED).toHaveCount(0);
      const { status, body, text } = await readingDoor(page, true);
      expect(turnedAway(status) || "refused" in body, `${OPENED}: ${text}`).toBe(true);
      expect(await isOn(w), OPENED).toBe(false);
      expect(w.machine.requests, OPENED).toEqual([]);
    },
    { reading: false },
  );

  scene(
    "E7 · sàn đang bật mà dấu không còn thì không đọc, tắt vẫn được",
    420_000,
    async (page, w, browser) => {
      const a = await seller(w, 1, "S1.01-0905", { price: ty(4.2) });
      w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
      await said(w, a, "Để 4 tỷ 1 nhé em");
      await enter(page, w.Q.email);
      const theirs = await another(browser, page, w.D.email);
      await openInbox(theirs, a);
      await expect(entryOf(theirs, "Để 4 tỷ 1")).toBeVisible();
      await nothingOffered(theirs, w, OPENED);
      expect(w.machine.requests, OPENED).toEqual([]);

      await state(page, "unavailable", SHUT);
      await expect(lever(page)).toBeChecked();
      await lever(page).click();
      await expect(lever(page)).toHaveCount(0);
      expect(await isOn(w)).toBe(false);
      // Off, it is as shut here as in a brokerage that never had it on.
      const { status, body, text } = await readingDoor(page, true);
      expect(turnedAway(status) || "refused" in body, `${OPENED}: ${text}`).toBe(true);
      expect(await isOn(w), OPENED).toBe(false);
      expect(w.machine.requests, OPENED).toEqual([]);
    },
  );
}
