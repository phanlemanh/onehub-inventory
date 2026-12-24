// Lane K `thong-bao-khong-che-menu`, AC-2, signed in, on the lane's Postgres, at 1440: the case of Review Focus 5 that
// went red on Mini M6, set up on purpose. The first refusal's notice is made to sit over «Xoá ảnh» of photo 2: the
// record is scrolled until the item's centre lies inside the notice, and elementFromPoint names the notice as the top
// element there. Red side: a mouse click at that centre lands on the notice, not on the item — the item gets no event,
// nothing is written, no new refusal, both photos stay, nothing moved; the menu closes, as for any click outside it.
// Green side: after thongBaoTat the menu opens again from the same «…» at the same scroll, the item's centre lies where
// the notice was and nothing covers it, and a click on it is done within 5 s with the second refusal. The pointer rests on the notice while the case is set up, so sonner holds
// the notice and the case does not race its timer. The red side clicks with page.mouse, never a locator: a locator
// click scrolls and tries again until the notice leaves, which would step around the very cover this file proves.
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import { suaTrang } from "../e2e/sua-trang";

import {
  addPhoto,
  openRecord,
  panel,
  photoWorld,
  signIn,
  thongBaoTat,
  tiles,
  toast,
  UNIT_1604,
} from "./anh-can-the-gioi";

let owner: pg.Client;
test.beforeAll(async () => {
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner.end();
});

const REFUSED = "Không đủ quyền làm việc này. Tải lại trang để thấy đúng các nút.";
const ITEM = "Xoá ảnh";
/** How many scrolls may bring the item under the notice before the case counts as not set up. */
const TRIES = 3;
/** The green side's click must be done within this. */
const GREEN_MS = 5_000;
/** Where photo 2's «…» starts, high on screen, so the scroll below brings it down without pushing it off the screen. */
const HIGH = 300;
const NOT_SET_UP = "điều kiện chưa đạt: mục menu không nằm dưới thông báo";
const NOT_RED = "chiều đỏ không đỏ: mục menu không còn bị che";
const MOVED = "vị trí đã đổi trong lúc bấm thử";
const NOT_SAME = "chiều xanh không cùng chỗ với chiều đỏ";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Spot {
  item: Box;
  notice: Box | null;
  /** The top of photo 2's «…», the item's anchor. */
  anchor: number;
  /** The top element at the item's centre: «thông báo», «mục» or a tag name. */
  top: string;
  scroll: number;
}

const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const within = (p: { x: number; y: number }, b: Box) =>
  p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h;
const covered = (s: Spot | null) =>
  !!s?.notice && within(centre(s.item), s.notice) && s.top === "thông báo";
const photos = async (listingId: string) =>
  Number(
    (
      await owner.query<{ n: string }>(
        "select count(*) as n from listing_photos where listing_id = $1 and removed_at is null",
        [listingId],
      )
    ).rows[0]!.n,
  );

/** Counts, in the page, the pointer and click events that reach `el` or anything inside it, from now on. */
function countHits(el: Element, mark: string): void {
  const root = document.documentElement;
  root.dataset[mark] = "0";
  for (const type of ["pointerdown", "mousedown", "click"])
    el.addEventListener(
      type,
      () => {
        root.dataset[mark] = String(Number(root.dataset[mark]) + 1);
      },
      true,
    );
}
const hits = (page: Page, mark: string) =>
  page.evaluate((m) => Number(document.documentElement.dataset[m] ?? "-1"), mark);

/** Marks photo 2's «…» and the element that scrolls the record around it, so the case can find and move them. */
async function markScroller(page: Page): Promise<void> {
  const found = await suaTrang(tiles(page).nth(1).locator('[data-slot="row-actions"]'), (el) => {
    el.setAttribute("data-k-che-nut", "");
    let s: HTMLElement | null = el.parentElement;
    while (
      s &&
      !(s.scrollHeight > s.clientHeight && /auto|scroll/.test(getComputedStyle(s).overflowY))
    )
      s = s.parentElement;
    s?.setAttribute("data-k-che-cuon", "");
    return !!s;
  });
  expect(found, `${NOT_SET_UP} (hồ sơ không cuộn được)`).toBe(true);
}

/** Where the item, its anchor and the notice are, and what is on top at the item's centre. */
async function spot(page: Page): Promise<Spot | null> {
  return page.evaluate((name) => {
    const box = (el: Element) => {
      const b = el.getBoundingClientRect();
      return {
        x: Math.round(b.x),
        y: Math.round(b.y),
        w: Math.round(b.width),
        h: Math.round(b.height),
      };
    };
    const item = [...document.querySelectorAll('[role="menuitem"]')].find((e) =>
      e.textContent?.includes(name),
    );
    const notice = document.querySelector("[data-sonner-toast]");
    const scroller = document.querySelector("[data-k-che-cuon]");
    const anchor = document.querySelector("[data-k-che-nut]");
    if (!item || !scroller || !anchor) return null;
    const i = box(item);
    const hit = document.elementFromPoint(i.x + i.w / 2, i.y + i.h / 2);
    const top = hit?.closest("[data-sonner-toast]")
      ? "thông báo"
      : hit && item.contains(hit)
        ? "mục"
        : (hit?.tagName.toLowerCase() ?? "không có");
    return {
      item: i,
      notice: notice ? box(notice) : null,
      anchor: box(anchor).y,
      top,
      scroll: Math.round(scroller.scrollTop),
    };
  }, ITEM);
}

/**
 * The spot once the menu and the notice have stopped moving: no animation runs, and two reads in a row agree. Two reads
 * alone are not enough: the notice slides up to its place, two close reads fall on one rounded pixel while it still has
 * up to 50 px to go, and it then leaves the item bare just before the click.
 */
async function still(page: Page): Promise<Spot | null> {
  let last: Spot | null = null;
  await expect
    .poll(async () => {
      const quiet = await page.evaluate(() =>
        document.getAnimations().every((a) => a.playState !== "running"),
      );
      const now = await spot(page);
      const same = quiet && now !== null && JSON.stringify(now) === JSON.stringify(last);
      last = quiet ? now : null;
      return same;
    })
    .toBe(true);
  return last;
}

test("a notice over a menu item holds a click on it, and the click passes once the notice is gone", async ({
  page,
}, info) => {
  // The case is defined at 1440, where the notice sits over the lower right of the record. AC-3 bars skip lines in this
  // branch, so other sizes end here; E2 and E4 run this file with --project=1440.
  if (info.project.name !== "1440") return;
  const w = await photoWorld(owner, info, "che");
  const listing = w.idOf(UNIT_1604);
  await signIn(page, w, "keeper");
  await addPhoto(page, listing);
  await addPhoto(page, listing);
  await openRecord(page, listing);
  const ready = panel(page).locator('[data-slot="record-ready"]');
  await expect(ready).toBeVisible();
  await owner.query(
    "update listings set list_agent_user_id = $2, list_agent_full_name = $3 where id = $1",
    [listing, w.people.otherAgent.id, w.people.otherAgent.name],
  );
  await ready.click();
  const notice = toast(page, REFUSED);
  await expect(notice).toBeVisible();
  // Rest the pointer on the notice: sonner holds a notice while the pointer is on it.
  const nb = (await notice.boundingBox())!;
  await page.mouse.move(nb.x + nb.width / 2, nb.y + nb.height / 2);

  // Open photo 2's menu from the keyboard, so the pointer stays on the notice, then scroll the record until «Xoá ảnh»
  // lies under the notice. The menu follows its trigger as the record scrolls.
  await markScroller(page);
  const trigger = page.locator("[data-k-che-nut]");
  // Start with «…» high on screen. Opened low, the menu flips upwards and the scroll below pushes «…» off the screen,
  // where the green side could not open it again at the same place.
  await page
    .locator("[data-k-che-cuon]")
    .evaluate(
      (el, high) =>
        el.scrollBy(
          0,
          document.querySelector("[data-k-che-nut]")!.getBoundingClientRect().y - high,
        ),
      HIGH,
    );
  await trigger.focus();
  await page.keyboard.press("Enter");
  const item = page.getByRole("menuitem", { name: ITEM });
  await expect(item).toBeVisible();
  let s = await still(page);
  for (let i = 0; i < TRIES && !covered(s) && s?.notice; i += 1) {
    const dy = centre(s.item).y - centre(s.notice).y;
    const before = s.item.y;
    await page
      .locator("[data-k-che-cuon]")
      .evaluate((el, by) => el.scrollBy(0, by), Math.round(dy));
    await expect.poll(async () => (await spot(page))?.item.y ?? before).not.toBe(before);
    s = await still(page);
  }
  expect(covered(s), `${NOT_SET_UP}: ${JSON.stringify(s)}`).toBe(true);
  const at = s!;
  const n = at.notice!;
  const c = centre(at.item);
  console.log(
    `K-CHE dieu-kien: tâm mục ${c.x},${c.y} nằm trong thông báo ${n.x},${n.y},${n.w},${n.h}; phần tử trên cùng: ${at.top}`,
  );

  // Red side: a real mouse click at the item's centre. Each side counts, in the page and at once, the events that reach
  // it; the writes, the refusals and the photos are read after the menu has closed.
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET") writes.push(`${r.method()} ${r.url()}`);
  });
  const refusals = page.locator("[data-sonner-toast]").filter({ hasText: REFUSED });
  await expect(refusals).toHaveCount(1);
  await suaTrang(item, countHits, "kCheMuc");
  await suaTrang(notice, countHits, "kCheThongBao");
  await page.mouse.click(c.x, c.y);
  const after = await spot(page);
  const toItem = await hits(page, "kCheMuc");
  const toNotice = await hits(page, "kCheThongBao");
  expect(toItem, `${NOT_RED} (mục nhận ${toItem} sự kiện)`).toBe(0);
  expect(toNotice, `${NOT_RED} (thông báo nhận ${toNotice} sự kiện)`).toBeGreaterThan(0);
  expect(after && [after.scroll, after.anchor], MOVED).toEqual([at.scroll, at.anchor]);
  await expect(item, "menu không đóng sau cú bấm ra ngoài").toBeHidden();
  expect(writes, NOT_RED).toEqual([]);
  await expect(refusals, NOT_RED).toHaveCount(1);
  expect(await photos(listing), NOT_RED).toBe(2);
  console.log(
    `K-CHE chieu-do: bấm chuột tại tâm mục — thông báo nhận ${toNotice} sự kiện, mục nhận 0, không ghi, không lời từ chối mới, ảnh còn 2, menu đóng; cuộn ${at.scroll}→${after!.scroll}, nút ${at.anchor}→${after!.anchor}`,
  );

  // Green side: the notice gone, the menu opens again at the same place and the same item takes the click. The record
  // goes back to the red side's scroll and the menu opens from the keyboard: a click on «…» would scroll it into view
  // first, and the green side would be read somewhere else.
  await thongBaoTat(page);
  await page.locator("[data-k-che-cuon]").evaluate((el, top) => (el.scrollTop = top), at.scroll);
  await trigger.evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
  await page.keyboard.press("Enter");
  await expect(item).toBeVisible();
  const again = await still(page);
  // A menu opened afresh may sit a few pixels from one that followed its «…» while the record scrolled: the same place
  // is the same scroll, the same «…», and the item's centre inside the notice's old box.
  expect(
    again && [again.scroll, again.anchor, again.top, within(centre(again.item), n)],
    NOT_SAME,
  ).toEqual([at.scroll, at.anchor, "mục", true]);
  const t0 = Date.now();
  await item.click({ timeout: GREEN_MS });
  const ms = Date.now() - t0;
  await expect(toast(page, REFUSED)).toBeVisible();
  await expect.poll(() => photos(listing)).toBe(2);
  console.log(
    `K-CHE chieu-xanh: menu mở lại từ nút ${again!.anchor}, cuộn ${again!.scroll}, tâm mục ${centre(again!.item).y} trong chỗ thông báo cũ, phần tử trên cùng: mục; bấm «${ITEM}» xong sau ${ms} ms; ảnh còn 2`,
  );
});
