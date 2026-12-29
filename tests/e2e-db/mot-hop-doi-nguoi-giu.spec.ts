// «Đổi người giữ» of a unit's record is one box, and who hears the screen finds it. Beside a conversation two places stand for it:
// the record and the owner's words (row ZL-6). Drawn in both, the boxes lay one on the other and hid each other from a
// screen reader, while the eye saw one. A role is asked of the page here on purpose: what is hidden from a reader has none.
import { join } from "node:path";

import { expect, type Page } from "@playwright/test";

import { dungYen, pressAnswer } from "../e2e/dung-yen";
import { chupAnh, pageReady } from "../e2e/sua-trang";
import { letGo, runAll, type Scenes } from "./giao-san";
import {
  desk,
  due,
  edit,
  offered,
  openToday,
  press,
  RECORD,
  said,
  says,
  seller,
  unitOf,
  workOf,
} from "./goi-y-tra-loi-san";
import { enter, openInbox } from "./hop-thu-san";

const SCENES: Scenes = {};
const scene = desk(SCENES);
const CODE = "S1.01-0905";
const HEIGHT = { 1440: 900, 1024: 768, 768: 1024 } as const;
const WIDTHS = [1440, 1024, 768] as const;

/** The pictures of the record of this row are taken on the way, when they are asked for. */
const PICTURES = process.env["MOT_HOP_ANH"];
async function picture(page: Page, name: string): Promise<void> {
  if (!PICTURES) return;
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await dungYen(page);
    await chupAnh(page, { path: join(PICTURES, `${name}-${colorScheme}.png`) });
  }
  await page.emulateMedia({ colorScheme: "light" });
}

const drawn = (page: Page) => page.locator('[data-slot="keeper-change"]');
const heard = (page: Page, code = CODE) =>
  page.getByRole("dialog", { name: `Đổi người giữ ${code}` });

async function oneBox(page: Page, code = CODE): Promise<void> {
  await expect(drawn(page).first(), "no box came up").toBeVisible();
  // The people to choose from are read once the box stands, and a second box would come with the first.
  await expect(drawn(page).first().locator("#keeper-change-agent")).toBeVisible();
  await dungYen(page);
  expect(await drawn(page).count(), "the box stands more than once").toBe(1);
  await expect(heard(page, code), "a screen reader finds no box").toHaveCount(1);
  await expect(
    heard(page, code).getByRole("combobox"),
    "a screen reader finds nobody to choose",
  ).toHaveCount(1);
  await expect(
    heard(page, code).getByRole("button", { name: "Thôi", exact: true }),
    "a screen reader finds no way out",
  ).toHaveCount(1);
}

async function fromTheRecord(page: Page): Promise<void> {
  const more = page.locator('[data-slot="record-more"]').filter({ visible: true });
  await more.getByRole("button").click();
  await page.getByRole("menuitem", { name: /^Đổi người giữ/ }).click();
}

async function gone(page: Page): Promise<void> {
  await expect(drawn(page), "the box stays after «Thôi»").toHaveCount(0);
  await dungYen(page);
  expect(await drawn(page).count(), "the box came up again").toBe(0);
}

/** Chooses F and saves with two presses, as a hand that doubts does; the unit goes to F, once. */
async function changesOnce(
  page: Page,
  w: Parameters<Parameters<typeof scene>[2]>[1],
  listing: string,
  code = CODE,
): Promise<void> {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "PATCH" && r.url().includes("/list-agent")) sent.push(r.url());
  });
  await heard(page, code).getByRole("combobox").click();
  await page.getByRole("option", { name: w.F.name }).click();
  await heard(page, code).getByRole("button", { name: "Đổi người giữ", exact: true }).dblclick();
  await expect(drawn(page), "the box stays after the change").toHaveCount(0);
  const [kept] = await w.rows<{ id: string | null }>(
    "select list_agent_user_id::text as id from listings where id = $1",
    [listing],
  );
  expect(kept?.id, "the unit is not F's").toBe(w.F.id);
  expect(sent, "changed more than once").toHaveLength(1);
}

for (const width of WIDTHS)
  scene(`hộp thư ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
    await said(w, a, "Căn để 4 tỷ 1 nhé em");
    await enter(page, w.D.email, a);
    await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
    await edit(page);
    await fromTheRecord(page);
    await oneBox(page);
    await picture(page, `hop-thu-${width}`);
    await heard(page).getByRole("button", { name: "Thôi", exact: true }).click();
    await gone(page);
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

scene("hộp thư: nút dưới tin vẫn mở hộp khi chưa có hồ sơ nào", 420_000, async (page, w) => {
  const a = await seller(w, 1, CODE);
  await letGo(w, a.listing);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Căn để 4 tỷ 1 nhé em");
  await enter(page, w.G.email, a);
  const button = page.getByRole("log").getByRole("button", { name: "Đổi người giữ" });
  await pressAnswer(button);
  await oneBox(page);
  await heard(page).getByRole("button", { name: "Thôi", exact: true }).click();
  await gone(page);
  await pressAnswer(button);
  await oneBox(page);
  await changesOnce(page, w, a.listing);
});

scene("hộp thư: nút dưới tin, khi hồ sơ của căn khác đang mở", 420_000, async (page, w) => {
  const other = "S1.01-0906";
  const a = await seller(w, 1, CODE);
  const b = await w.unit(w.F, other, [a.contactId], { price: 4_200_000_000 });
  await letGo(w, b);
  await w.leads(w.D, true);
  w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, `Căn ${CODE} để 4 tỷ 1 nhé em`);
  await enter(page, w.D.email, a);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
  await edit(page);
  await pressAnswer(page.getByRole("log").getByRole("button", { name: "Đổi người giữ" }));
  await oneBox(page, other);
  await changesOnce(page, w, b, other);
});

// The answer of a save may come when the session is another company's, moved there in another tab (SP-1). The box is reached by
// what is drawn on top and by a real press, not by its role: the scene also runs on the code that drew two.
scene(
  "hộp thư: sang công ty khác khi đang lưu, không câu nào của công ty trước",
  420_000,
  async (page, w) => {
    const next = await w.neighbour();
    const nameOf = async (id: string) =>
      (await w.rows<{ name: string }>("select name from companies where id = $1", [id]))[0]!.name;
    const [here, there] = [await nameOf(w.companyId), await nameOf(next.companyId)];
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    w.reads({ "để 4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
    await said(w, a, "Căn để 4 tỷ 1 nhé em");
    await enter(page, w.D.email, a);
    await w.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{ListAgent,TeamLead}')",
      [next.companyId, w.D.id, w.D.name],
    );
    await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
    await edit(page);

    // Every notice of the corner, kept as it comes: one that left by itself was said all the same.
    const notices: string[] = [];
    await page.exposeFunction("noticeCame", (line: string) => void notices.push(line));
    const listens = () => {
      const heardOf = new WeakSet<Element>();
      // The first notice comes together with the list that holds it, so what is new is looked for in the whole corner.
      new MutationObserver(() => {
        for (const one of document.querySelectorAll("[data-sonner-toast]")) {
          if (heardOf.has(one)) continue;
          heardOf.add(one);
          void (window as unknown as { noticeCame: (line: string) => void }).noticeCame(
            one.textContent ?? "",
          );
        }
      }).observe(document, { childList: true, subtree: true });
    };
    await page.evaluate(listens);
    const told = () => notices.filter((line) => line.includes(CODE));
    const company = (tab: Page) =>
      tab.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');
    const chooses = async (name: string) => {
      await fromTheRecord(page);
      const box = drawn(page).last();
      await box.locator("#keeper-change-agent").click();
      await page.locator('[role="option"]').filter({ hasText: name }).click();
      await box.locator('button[type="submit"]').click();
    };

    // Where the person stays, the corner says it once: the scene hears what is said.
    await chooses(w.F.name);
    await expect.poll(told, { message: "nothing is said to who stays" }).toHaveLength(1);
    await expect(drawn(page)).toHaveCount(0);

    // The inbox loads itself anew at the first answer that tells it whose session this is now. What is looked at is the time before.
    await page.route("**/api/v1/messaging/**", () => {});
    const opened = () => page.evaluate(() => performance.timeOrigin);
    const before = await opened();
    let letCome = () => {};
    const held = new Promise<void>((done) => (letCome = done));
    let kept = false;
    await page.route("**/list-agent", async (route) => {
      if (route.request().method() !== "PATCH") return route.fallback();
      const response = await route.fetch();
      kept = response.ok();
      await held;
      await route.fulfill({ response });
    });
    await chooses(w.D.name);
    await expect.poll(() => kept, { message: "the change was not kept" }).toBe(true);
    const other = await page.context().newPage();
    await other.goto("/");
    await pageReady(other);
    await expect(company(other)).toContainText(here);
    await company(other).click();
    await other.getByRole("menuitemradio", { name: there }).click();
    await expect(company(other)).toContainText(there);
    await page.bringToFront();
    await expect(company(page), "the page is another one by then").toContainText(here);
    letCome();
    // The page reads again once the answer is there, and is the other company's from then on.
    await expect(company(page), "the page did not read again").toContainText(there);
    await dungYen(page);
    expect(await opened(), "the page that sent it is gone").toBe(before);
    expect(told(), "a unit of the company before is named").toHaveLength(1);
    await other.close();
  },
);

for (const width of WIDTHS)
  scene(`bảng hàng ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    await enter(page, w.D.email, a);
    await page.goto(`/inventory?record=${a.listing}`);
    await pageReady(page);
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

for (const width of [1440, 1024] as const)
  scene(`hôm nay ${width}: một hộp, trình đọc màn tìm được`, 420_000, async (page, w) => {
    await page.setViewportSize({ width, height: HEIGHT[width] });
    const a = await seller(w, 1, CODE);
    await w.leads(w.D, true);
    await due(w);
    await enter(page, w.D.email, a);
    await openToday(page);
    await pressAnswer(workOf(page, a).getByRole("button", { name: /^Ghi cuộc gọi/ }));
    await fromTheRecord(page);
    await oneBox(page);
    await changesOnce(page, w, a.listing);
  });

// The last that is left to read of a call, once the unit is gone from every list.
scene("dòng đã ghi của một căn đã xoá: nói đã xoá, không dẫn đi đâu", 420_000, async (page, w) => {
  const a = await seller(w, 1, CODE);
  await w.leads(w.D, true);
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Để 4 tỷ 1 nhé em");
  await enter(page, w.D.email, a);
  await offered(page, a, "Hạ giá: 4,2 tỷ còn 4,1 tỷ", "nothing offered");
  await pressAnswer(press(page, RECORD));
  const recorded = page.getByRole("log").locator('[data-slot="reply-block"]');
  await says(page, /Đã ghi cho S1\.01-0905: Hạ giá còn 4,1 tỷ/);
  await expect(recorded.getByRole("link", { name: CODE }), "no way to the unit").toHaveCount(1);

  const { version } = await unitOf(w, a.listing);
  const gone = await page.request.delete(`/api/v1/listings/${a.listing}`, { data: { version } });
  expect(gone.status(), await gone.text()).toBe(204);
  await openInbox(page, a);
  await says(
    page,
    /Đã ghi cho một căn đã xoá: Hạ giá còn 4,1 tỷ · \[Tên\] D, \d\d:\d\d/,
    "the removed unit is not said",
  );
  await expect(recorded.getByRole("link"), "a way to a record nobody can open").toHaveCount(0);
  await picture(page, "can-da-xoa-1440");
});

runAll(SCENES);
