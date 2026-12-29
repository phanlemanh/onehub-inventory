// Row hom-nay-dung-khung-chung (AC-4), signed in, on Postgres: signing out and changing the company take the person off the open
// record too. Each asks before the server is: «Ở lại» leaves the session, the company and every word as they were, and «Bỏ thay
// đổi» goes. The ways out that need no session are in tests/e2e/roi-trang-hoi-truoc.spec.ts.
import { expect, test, type Page } from "@playwright/test";

import { label } from "../../src/modules/company-config";
import { dungYen } from "../e2e/dung-yen";
import { pageReady } from "../e2e/sua-trang";
import { openAccountMenu, shellReady } from "./dang-nhap-vai";
import { dueUnits, keepNothing } from "./hom-nay-san";
import { closeOwner, makeWorld, openInventory, rows, signedIn, type World } from "./them-can-san";

const NOTE = "[Tên] hẹn chiều mai";
const SESSION = "/api/v1/auth/session";

test.skip(({ viewport }) => viewport?.width !== 1440, "beside a list, one width");
test.afterAll(closeOwner);

const note = (page: Page) => page.locator('[data-call-field="note"]');
const question = (page: Page) => page.locator('[data-slot="record-leave"]');
/** Menus, lists and boxes that stand over the page, those a question hides from a screen reader too. */
const layers = (page: Page) =>
  page.locator(
    '[data-base-ui-portal] :is([role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"])',
  );
const companyName = (page: Page) =>
  page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');

/** Each screen with the call of its unit open. */
const SCREENS: Record<string, { at: string; open: (page: Page, id: string) => Promise<void> }> = {
  "Hôm nay": {
    at: "/",
    open: async (page) => {
      await page.goto("/");
      await pageReady(page);
      await page
        .getByRole("button", { name: /^Ghi cuộc gọi · / })
        .first()
        .click();
    },
  },
  "Bảng hàng": {
    at: "/inventory",
    open: async (page, id) => {
      await openInventory(page, `?record=${id}`);
      await page.locator('[data-slot="record-call-open"]').click();
    },
  },
};

/** Each way out: the press, what it asks the server to do, and what stands on the page once it went. */
const WAYS: Record<
  string,
  {
    go: (page: Page, to: string) => Promise<void>;
    asks: string;
    gone: (page: Page, to: string) => Promise<void>;
  }
> = {
  "menu tài khoản, «Đăng xuất»": {
    go: async (page) => {
      await openAccountMenu(page);
      await page.getByRole("menuitem", { name: label("SignOut") }).click();
    },
    asks: `DELETE ${SESSION}`,
    gone: (page) => expect.poll(() => new URL(page.url()).pathname).toBe("/login"),
  },
  "menu tài khoản, «Đổi sàn»": {
    go: async (page, to) => {
      await openAccountMenu(page);
      await page.getByRole("menuitem", { name: "Đổi sàn" }).click();
      await page.getByRole("menuitemradio", { name: to }).click();
    },
    asks: `PUT ${SESSION}/company`,
    gone: (page, to) => expect(companyName(page)).toHaveText(to),
  },
  "thanh trên, tên sàn": {
    go: async (page, to) => {
      await companyName(page).click();
      await page.getByRole("menuitemradio", { name: to }).click();
    },
    asks: `PUT ${SESSION}/company`,
    gone: (page, to) => expect(companyName(page)).toHaveText(to),
  },
};

/** The list agent belongs to a second company too, from now on. */
async function secondCompany(w: World): Promise<string> {
  const name = `[Sàn thứ hai ${w.stamp}]`;
  const { userId, name: person } = w.people.ListAgent!;
  await rows(
    `with made as (insert into companies (name) values ($1) returning id)
     insert into company_members (company_id, user_id, name, roles) select id, $2, $3, $4 from made`,
    [name, userId, person, ["ListAgent"]],
  );
  return name;
}

for (const [screen, { at, open }] of Object.entries(SCREENS))
  for (const [way, { go, asks, gone }] of Object.entries(WAYS))
    test(`${screen} × ${way}: hỏi trước khi gọi máy chủ, «Ở lại» giữ phiên, sàn và chữ`, async ({
      browser,
    }, info) => {
      const w = await makeWorld(info, "doi-phien", ["ListAgent"]);
      await keepNothing(w);
      const [id] = await dueUnits(w, [{ status: "Active" }]);
      // Signed in while there is one company to choose from, so the session begins in it.
      const { context, page } = await signedIn(browser, info, w, "ListAgent");
      const to = await secondCompany(w);
      await open(page, id!);
      await shellReady(page);
      await expect(note(page)).toBeVisible();
      await note(page).fill(NOTE);
      await dungYen(page);
      const asked: string[] = [];
      page.on("request", (r) => {
        const { pathname } = new URL(r.url());
        if (pathname.startsWith(SESSION) && r.method() !== "GET")
          asked.push(`${r.method()} ${pathname}`);
      });

      await go(page, to);
      await expect(question(page), "no question came").toBeVisible();
      // Not by its role: the question hides what is under it from a screen reader, and such a query passes it over.
      await expect(page.locator('[role="menu"]'), "a menu stands under the question").toHaveCount(
        0,
      );
      await dungYen(page);
      await page.locator('[data-slot="record-leave-stay"]').click();
      await expect(question(page)).toHaveCount(0);
      await expect(layers(page), "something still stands over the page").toHaveCount(0);
      await expect(note(page)).toHaveValue(NOTE);
      await expect(note(page), "the keys do not go on from where they were").toBeFocused();
      expect(new URL(page.url()).pathname).toBe(at);
      await expect(companyName(page)).toHaveText(w.name);
      expect(asked, "the server was asked though the person stayed").toEqual([]);

      await go(page, to);
      await expect(question(page), "it does not ask a second time").toBeVisible();
      await dungYen(page);
      await page.locator('[data-slot="record-leave-drop"]').click();
      await gone(page, to);
      expect(asked).toEqual([asks]);
      await expect(note(page), "the words are still there").toHaveCount(0);
      await context.close();
    });
