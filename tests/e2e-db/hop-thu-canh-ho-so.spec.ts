// Row hop-thu-canh-ho-so: an owner writes a price, the person who keeps the unit presses «Sửa» under it, and the unit's record
// opens beside the conversation. What the owner wrote stays readable while the call is written down, in every window from 1024 up,
// and the screen is as it was once the record is closed.
import { appendFileSync } from "node:fs";
import { join } from "node:path";

import { expect, type Locator, type Page } from "@playwright/test";

import { PIN_COOKIE } from "../../src/components/candidate/record-pin";
import {
  COLUMN_COOKIE,
  COLUMN_WIDTH,
  COLUMN_WIDTH_COOKIE,
} from "../../src/components/templates/app-shell/column-cookie";
import { dungYen } from "../e2e/dung-yen";
import { callGone, panel, saveCall } from "../e2e/goi-y-tra-loi-cuoc-goi";
import { chupAnh } from "../e2e/sua-trang";
import { runAll, type Scenes } from "./giao-san";
import { desk, edit, LOOKED_MS, offer, said, says, seller, type Desk } from "./goi-y-tra-loi-san";
import { enter, entryOf, inboxReady, rowOf, send, unitsOf } from "./hop-thu-san";

const SCENES: Scenes = {};
const scene = desk(SCENES);

const SAID = "Căn để 4 tỷ 1 nhé em";
const OFFER = "Hạ giá: 4,2 tỷ còn 4,1 tỷ";
/** Narrower than this a line of a message breaks after every few words. */
const READABLE = 360;
/** How far down the list of conversations is scrolled before «Sửa» is pressed. */
const SCROLLED = 120;
/** The sizes the owner's card names: here the message has to be readable. */
const WINDOWS = [
  [1024, 768],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1680, 1050],
  [1920, 1080],
] as const;
/**
 * A tablet held upright: measured and written down, not asked to be readable (out of scope 1). The columns still go and come back.
 */
const UPRIGHT = [
  [768, 1024],
  [900, 1100],
] as const;
/** The message is asked to be readable from here. */
const DESKTOP = 1024;
/** The units have a column of their own from here. */
const WIDE = 1280;

/** How wide the list and the column of units are: 320, with or without the line that parts them. */
const SIDES = [319, 320];

/** Said before, over two days: a conversation that scrolls. No digit, for numbers sent line by line may be a phone number. */
const EARLIER = [
  "Chào em, nhà chị vừa sơn lại xong",
  "Em dẫn khách qua xem lúc nào cũng được nhé",
  "Chìa khoá chị gửi ở quầy lễ tân dưới sảnh",
  "Đồ đạc chị để lại hết, khách thích thì dùng",
  "Bếp với máy lạnh còn mới, chị mới thay mùa hè",
  "Ban công nhìn ra hồ bơi, buổi chiều mát lắm",
  "Hàng xóm yên tĩnh, có trẻ nhỏ cũng tiện",
  "Khách hỏi gì thêm em cứ nhắn chị ở đây",
  "Cuối tuần chị có ở nhà, qua lúc nào báo trước",
  "Giấy tờ chị để sẵn trong ngăn tủ phòng khách",
];

/** What the brokerage wrote after the answer that is read. */
const ANSWERED = [
  "Dạ em cảm ơn chị, em ghi lại rồi ạ",
  "Bên em đang có vài khách quan tâm căn này, em sẽ dẫn khách qua xem nhà trong tuần này rồi báo lại chị ngay",
  "Trước khi qua em sẽ nhắn chị một tiếng để chị tiện sắp xếp, chị không cần phải ở nhà cả buổi đâu ạ",
  "Nếu khách hỏi thêm về nội thất hay giấy tờ thì em hỏi chị rồi trả lời khách sau",
  "Chị cần gì cứ nhắn em ở đây nhé",
];
/** Enough presses of Tab to go around the screen. */
const TABS = 90;

const PICTURES = process.env["CANH_HO_SO_ANH"];
/** A file name of plain letters. */
const plain = (words: string) =>
  words.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").replaceAll(" ", "-");
async function picture(page: Page, name: string): Promise<void> {
  if (!PICTURES) return;
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    await chupAnh(page, { path: join(PICTURES, `${name}-${colorScheme}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** How much of it a person can see, in hundredths: inside its scroller, before the record, with nothing over its middle. */
const seen = (what: Locator) =>
  what.first().evaluate((el) => {
    const at = el.getBoundingClientRect();
    const view = el.closest('[data-slot="message-scroller-viewport"]')!.getBoundingClientRect();
    const record = document.querySelector('[data-slot="record-panel"]')?.getBoundingClientRect();
    const [l, r] = [
      Math.max(at.left, view.left, 0),
      Math.min(at.right, view.right, record?.left ?? innerWidth),
    ];
    const [t, b] = [Math.max(at.top, view.top, 0), Math.min(at.bottom, view.bottom, innerHeight)];
    const part = Math.max(0, r - l) * Math.max(0, b - t);
    const top = part > 0 ? document.elementFromPoint((l + r) / 2, (t + b) / 2) : null;
    return top && el.contains(top) ? Math.round((100 * part) / (at.width * at.height)) : 0;
  });

/** Where the parts of the screen stand, and what has the focus. */
const layout = async (page: Page) => {
  await dungYen(page);
  return page.evaluate(() => {
    const at = (el: Element | null | undefined) => {
      if (!el || !el.checkVisibility({ visibilityProperty: true })) return null;
      const { x, width } = el.getBoundingClientRect();
      return { x: Math.round(x), width: Math.round(width) };
    };
    let scroller = document.querySelector("[data-contact]")?.parentElement ?? null;
    while (scroller && getComputedStyle(scroller).overflowY !== "auto")
      scroller = scroller.parentElement;
    return {
      list: at(scroller),
      listTop: scroller?.scrollTop ?? -1,
      talk: at(document.querySelector('[data-slot="message-scroller-viewport"]')),
      units: at(document.querySelector('aside[aria-label="Căn của chủ nhà này"]')),
      strip: at(document.querySelector('[data-slot="unit-strip"]')),
      record: at(document.querySelector('[data-slot="record-panel"]')),
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
};
const unitsButton = (page: Page) => page.getByRole("button", { name: /^(Đóng|Mở) cột căn$/ });
const change = (page: Page) => offer(page).getByRole("button", { name: "Sửa", exact: true });

/** Sixteen owners who wrote, so that the list scrolls; the first of them writes a price last. */
async function written(w: Desk) {
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  const a = await seller(w, 1, "S1.01-0901");
  for (let n = 2; n <= 16; n++) {
    const one = await seller(w, n, `S1.01-09${String(n).padStart(2, "0")}`);
    await said(w, one, `Chị nhận được tin rồi em nhé ${n}`);
  }
  await said(w, a, ...EARLIER);
  // Of two days before: the answer that is read is the last line alone.
  await w.owner.query(
    `update conversation_entries e set wrote_at = e.wrote_at - interval '2 days'
       from conversations v where v.id = e.conversation_id and v.contact_id = $1 and e.kind = 'in'`,
    [a.contactId],
  );
  await said(w, a, SAID);
  return a;
}
type Owner = Awaited<ReturnType<typeof written>>;

/** Opens the conversation at this size, with its list scrolled. A team lead's inbox opens on what nobody was given yet. */
async function opens(
  page: Page,
  a: Owner,
  [width, height]: readonly [number, number],
  leads: boolean,
) {
  await page.setViewportSize({ width, height });
  await page.goto(`/inbox/${a.contactId}${leads ? "?place=mine" : ""}`);
  await inboxReady(page);
  await expect(offer(page).getByText(OFFER), "nothing offered").toBeVisible({ timeout: LOOKED_MS });
  await expect(rowOf(page, a)).toHaveCount(1);
  await page.evaluate((top) => {
    let el = document.querySelector("[data-contact]")?.parentElement ?? null;
    while (el && getComputedStyle(el).overflowY !== "auto") el = el.parentElement;
    if (el) el.scrollTop = top;
  }, SCROLLED);
}

/** While the call is written down: the conversation is readable, and what has no room is out of sight and out of reach. */
async function readableBeside(page: Page, a: Owner, at: string): Promise<void> {
  const open = await layout(page);
  const under = (open.talk?.x ?? 0) + (open.talk?.width ?? 0) - (open.record?.x ?? 0);
  expect.soft(under, `the conversation runs on under the record: ${at}`).toBeLessThanOrEqual(0);
  const [sight, width] = [await seen(entryOf(page, SAID)), page.viewportSize()!.width];
  if (PICTURES)
    appendFileSync(
      join(PICTURES, "be-rong.jsonl"),
      `${JSON.stringify({ at, talk: open.talk?.width ?? 0, sight })}\n`,
    );
  if (width >= DESKTOP) {
    expect.soft(sight, `the message is not in sight: ${at}`).toBe(100);
    expect
      .soft(open.talk?.width ?? 0, `the conversation is too narrow to read: ${at}`)
      .toBeGreaterThanOrEqual(READABLE);
  }
  expect.soft(open.sideways, `the page scrolls sideways: ${at}`).toBe(0);
  expect
    .soft([open.list, open.units], `a column stands beside the record: ${at}`)
    .toEqual([null, null]);
  // Asked by role as well: what the eye does not see is not read out either, and Tab does not go there.
  await expect
    .soft(page.getByRole("searchbox"), `the list is still in reach: ${at}`)
    .toHaveCount(0);
  await expect
    .soft(rowOf(page, a).filter({ visible: true }), `a row stands there: ${at}`)
    .toHaveCount(0);
  await expect.soft(unitsOf(page), `the units are still in reach: ${at}`).toHaveCount(0);
  await expect.soft(unitsButton(page), `a button that does nothing: ${at}`).toHaveCount(0);
}

/** Scrolls up to it with the wheel, as a person does: after a jump that is nobody's the conversation goes back to its end. */
async function wheelToIt(page: Page): Promise<void> {
  await page.getByRole("log").hover();
  for (let n = 0; n < 60 && (await seen(entryOf(page, SAID))) < 100; n++) {
    await page.mouse.wheel(0, -40);
    await dungYen(page);
  }
}

const cancel = (page: Page) =>
  panel(page).getByRole("button", { name: "Thôi", exact: true }).click();

/** One size, from the press on «Sửa» until the record is closed, by «Thôi» unless another way is asked for. */
async function andBack(
  page: Page,
  a: Owner,
  size: readonly [number, number],
  who: string,
  leads: boolean,
  close = cancel,
) {
  const at = `${who}, ${size[0]}`;
  await opens(page, a, size, leads);
  const [before, sight] = [await layout(page), await seen(entryOf(page, SAID))];
  expect(before.listTop, `the list does not scroll: ${at}`).toBe(SCROLLED);
  expect(SIDES, `the list is not as wide as it was: ${at}`).toContain(before.list?.width);
  expect(size[0] >= WIDE ? SIDES : [undefined], `the units' column: ${at}`).toContain(
    before.units?.width,
  );
  await edit(page);
  await readableBeside(page, a, at);
  await picture(page, `${plain(who)}-${size[0]}`);
  await close(page);
  await callGone(page);
  expect.soft(await layout(page), `the screen is not as it was: ${at}`).toEqual(before);
  expect.soft(await seen(entryOf(page, SAID)), `the message is gone after: ${at}`).toBe(sight);
  await expect.soft(change(page), `the focus is not back on «Sửa»: ${at}`).toBeFocused();
}

scene("đầu chủ: đọc được tin cạnh hồ sơ ở mọi cỡ màn", 600_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  for (const size of [...UPRIGHT, ...WINDOWS]) await andBack(page, a, size, "đầu chủ", false);
});

scene(
  "trưởng nhóm: đọc được tin cạnh hồ sơ, cột nhóm cuộc mở hay đóng",
  900_000,
  async (page, w) => {
    const a = await written(w);
    await w.leads(w.D, true);
    await enter(page, w.D.email, a);
    for (const open of [true, false]) {
      await page
        .context()
        .addCookies([
          { name: COLUMN_COOKIE, value: open ? "1" : "0", url: new URL(page.url()).origin },
        ]);
      await opens(page, a, [1440, 900], true);
      await expect(
        page.locator('[data-slot="app-shell-second-column"]'),
        "the column of places",
      ).toBeVisible({ visible: open });
      for (const size of [...UPRIGHT, ...WINDOWS])
        await andBack(page, a, size, `trưởng nhóm cột ${open ? "mở" : "đóng"}`, true);
    }
  },
);

scene(
  "lưu cuộc gọi: hai cột và chỗ cuộn trở lại, con trỏ ở dòng đã ghi",
  420_000,
  async (page, w) => {
    const a = await written(w);
    await enter(page, w.D.email, a);
    await opens(page, a, [1366, 768], false);
    const before = await layout(page);
    await edit(page);
    await readableBeside(page, a, "lưu, 1366");
    await saveCall(page).click();
    await says(page, /Đã ghi cho S1\.01-0901: Hạ giá còn 4,1 tỷ/);
    await callGone(page);
    expect(await layout(page), "the screen is not as it was after the save").toEqual(before);
    const has = await page.evaluate(() => document.activeElement?.textContent ?? "");
    expect(has, "the focus is not on what was written down").toContain("Đã ghi cho S1.01-0901");
  },
);

scene("đóng hồ sơ bằng «×», phím Esc và nút Quay lại", 420_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  const cross = () => panel(page).getByRole("button", { name: "Đóng", exact: true }).click();
  const escape = () => panel(page).press("Escape");
  const back = async () => {
    await page.goBack();
  };
  await andBack(page, a, [1366, 768], "nút đóng", false, cross);
  await andBack(page, a, [1366, 768], "phím Esc", false, escape);
  await andBack(page, a, [1366, 768], "nút Quay lại", false, back);
});

scene("cột căn đã đóng sẵn, và hồ sơ đang ghim", 420_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  // Closed by the person: the strip stands in its place, and beside a record its buttons would open nothing.
  await opens(page, a, [1440, 900], false);
  await unitsButton(page).click();
  const closed = await layout(page);
  expect([closed.units, closed.strip === null], "the strip does not take over").toEqual([
    null,
    false,
  ]);
  await edit(page);
  await readableBeside(page, a, "cột căn đóng, 1440");
  expect((await layout(page)).strip, "a strip whose buttons open nothing").toBeNull();
  await cancel(page);
  await callGone(page);
  expect(await layout(page), "the closed column is not as it was").toEqual(closed);

  await page
    .context()
    .addCookies([{ name: PIN_COOKIE, value: "1:600", url: new URL(page.url()).origin }]);
  for (const size of [
    [1024, 768],
    [1440, 900],
  ] as const)
    await andBack(page, a, size, "hồ sơ ghim", false, async () => {
      await expect(panel(page), "not pinned").toHaveAttribute("data-record-layout", "pinned");
      await cancel(page);
    });
});

scene("sau câu trả lời còn nhiều tin của sàn", 600_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  await expect(offer(page).getByText(OFFER), "nothing offered").toBeVisible({ timeout: LOOKED_MS });
  for (const line of ANSWERED) await send(page, line);
  for (const size of [
    [1024, 768],
    [1440, 900],
  ] as const) {
    await opens(page, a, size, false);
    // Read again from above: the offer is no longer at the end of the conversation.
    await wheelToIt(page);
    const [before, sight] = [await layout(page), await seen(entryOf(page, SAID))];
    expect(sight, `not in sight before: ${size[0]}`).toBe(100);
    await edit(page);
    await readableBeside(page, a, `còn tin phía sau, ${size[0]}`);
    await picture(page, `con-tin-sau-${size[0]}`);
    await cancel(page);
    await callGone(page);
    expect.soft(await layout(page), `the screen is not as it was: ${size[0]}`).toEqual(before);
    expect.soft(await seen(entryOf(page, SAID)), `the message is gone after: ${size[0]}`).toBe(100);
  }
});

scene("phím Tab không dừng ở hai cột đã cất", 420_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  await opens(page, a, [1366, 768], false);
  await edit(page);
  const stops = new Set<string>();
  for (let n = 0; n < TABS; n++) {
    await page.keyboard.press("Tab");
    stops.add(
      await page.evaluate(() => {
        const el = document.activeElement;
        if (el?.closest('aside[aria-label="Căn của chủ nhà này"]')) return "units";
        if (el?.closest("[data-contact]") || el?.matches('input[type="search"]')) return "list";
        return el?.closest('[data-slot="record-panel"]') ? "record" : "elsewhere";
      }),
    );
  }
  expect([...stops].sort(), "Tab stops in a column that is away").toEqual(["elsewhere", "record"]);
});

scene(
  "cột nhóm cuộc kéo rộng nhất: giới hạn đã biết ở 1024, đọc trọn từ 1280",
  420_000,
  async (page, w) => {
    const a = await written(w);
    await w.leads(w.D, true);
    await enter(page, w.D.email, a);
    const url = new URL(page.url()).origin;
    await page.context().addCookies([
      { name: COLUMN_COOKIE, value: "1", url },
      { name: COLUMN_WIDTH_COOKIE, value: String(COLUMN_WIDTH.max), url },
    ]);
    for (const size of WINDOWS.slice(1))
      await andBack(page, a, size, "trưởng nhóm cột rộng nhất", true);
    // A known limit, held as it is: with the column of places at its widest the message is there, but not without scrolling.
    // Red here because it got better means that the record's known limits have one line too many.
    await opens(page, a, WINDOWS[0], true);
    await edit(page);
    const { talk, list, units } = await layout(page);
    expect([list, units], "a column stands beside the record").toEqual([null, null]);
    expect(talk?.width, "the known limit is not what the record says").toBe(287);
    expect(await seen(entryOf(page, SAID)), "in sight without scrolling").toBeLessThan(100);
    await wheelToIt(page);
    expect(await seen(entryOf(page, SAID)), "out of reach even by scrolling").toBe(100);
  },
);

scene("điện thoại: vẫn hai bước, và ghi cuộc gọi trong ngăn", 420_000, async (page, w) => {
  const a = await written(w);
  await enter(page, w.D.email, a);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/inbox/${a.contactId}`);
  await inboxReady(page);
  await expect(offer(page).getByText(OFFER), "nothing offered").toBeVisible({ timeout: LOOKED_MS });
  const before = await layout(page);
  expect([before.list, before.units, before.talk?.width], "not the conversation alone").toEqual([
    null,
    null,
    390,
  ]);
  await edit(page);
  await cancel(page);
  await callGone(page);
  expect(await layout(page), "the screen is not as it was on a phone").toEqual(before);
  await expect(change(page), "the focus is not back on «Sửa» on a phone").toBeFocused();
});

runAll(SCENES);
