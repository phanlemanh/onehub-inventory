// What a person does in the tabs of trang-cu.spec.ts, and how those tests see it: the acts, the pages they stand on, the
// writes that leave a page, what a page says, and everything two companies hold (record trang-cu-khong-ghi-nham).
import { expect, type BrowserContext, type Page } from "@playwright/test";

import { answerable } from "../e2e/dung-yen";
import { pageReady } from "../e2e/sua-trang";
import { chooseSole, openDraft, priceInput, saveButton } from "../e2e-db/them-can-ban-nhap";
import { openInventory, rows, type World } from "../e2e-db/them-can-san";
import { gridRow } from "../e2e-db/them-can-tren-luoi-san";

export type By = "mouse" | "keys";
export interface Things {
  /** An open listing of the old company, and the code of a unit neither company lists. */
  listing: string;
  code: string;
}
/** One thing to do on a page of its own: up to the last press, and that press. */
export interface Act {
  open(page: Page, it: Things): Promise<void>;
  type(page: Page, it: Things, by: By): Promise<void>;
  press(page: Page, by: By): Promise<void>;
  /** The one write that press sends. */
  sends: RegExp;
}

export const phone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

/** Presses a button as a mouse does, or as a person does who came to it with the keyboard. */
async function pressIt(page: Page, slot: string, by: By): Promise<void> {
  const button = page.locator(slot).filter({ visible: true }).first();
  if (by === "mouse") return button.click();
  await button.focus();
  await page.keyboard.press("Enter");
}

const contactDraft = (page: Page) =>
  page.locator('[data-slot="contact-record"][data-record-mode="draft"]');

export const CONTACT: Act = {
  open: async (page) => {
    await page.goto("/contacts");
    await pageReady(page);
  },
  type: async (page) => {
    const draft = contactDraft(page);
    // A reload finds the draft open again, and empty.
    if ((await draft.count()) === 0)
      await page.locator('[data-slot="create-contact"]').filter({ visible: true }).first().click();
    await draft.locator('input[id$="-name"]').fill("[Tên] Khách từ trang cũ");
    if ((await draft.getByRole("checkbox", { checked: true }).count()) === 0)
      await draft.getByRole("checkbox").first().click();
    await draft.locator('input[id$="-phone-0"]').fill("0900 000 077");
  },
  press: (page, by) => pressIt(page, '[data-slot="record-edit-save"]', by),
  sends: /^POST \/api\/v1\/contacts$/,
};

export const LISTING: Act = {
  open: (page) => openInventory(page),
  type: async (page, { code }) => {
    await openDraft(page);
    await chooseSole(page, code);
    await priceInput(page).fill("4,65 tỷ");
  },
  press: async (page, by) => {
    if (by === "mouse") return saveButton(page).click();
    await saveButton(page).focus();
    await page.keyboard.press("Enter");
  },
  sends: /^POST \/api\/v1\/listings$/,
};

export const ZALO: Act = {
  open: async (page) => {
    await page.goto("/settings/zalo");
    await pageReady(page);
    await expect(page.locator('[data-slot="channel-settings"]')).toBeVisible();
  },
  type: async (page) => {
    await page
      .locator('[data-slot="channel-settings"]')
      .getByRole("button", { name: "Ngắt", exact: true })
      .click();
    await answerable(
      page
        .locator('[data-slot="confirm-change"]')
        .getByRole("button", { name: "Ngắt", exact: true }),
    );
  },
  press: async (page, by) => {
    const yes = page
      .locator('[data-slot="confirm-change"]')
      .getByRole("button", { name: "Ngắt", exact: true });
    if (by === "mouse") return yes.click();
    await yes.focus();
    await page.keyboard.press("Enter");
  },
  sends: /^POST \/api\/v1\/messaging\/channel\/disconnect$/,
};

/** A settings screen: what is typed there stays whatever another tab says. */
export const FEES: Act = {
  open: async (page) => {
    await page.goto("/settings/fee-schedule");
    await pageReady(page);
    await expect(page.locator('[data-part="fee-schedule"][data-state="ready"]')).toBeVisible();
  },
  type: (page) => page.locator('[data-fee="brokerage"]').getByRole("textbox").fill("1,7"),
  press: (page, by) => pressIt(page, '[data-slot="fee-save"]', by),
  sends: /^PUT \/api\/v1\/company\/fee-schedule$/,
};

/** On a phone the grid is a list of cards, and the price is changed in the record. */
export const PRICE: Act = {
  open: async (page, { listing }) => {
    if (phone(page)) return openInventory(page, `?record=${listing}`);
    await openInventory(page, "?status=Incomplete");
    await expect(gridRow(page, listing)).toBeVisible();
  },
  type: async (page, { listing }) => {
    if (phone(page)) {
      await page
        .locator('[data-slot="quick-edit-price-tap"]')
        .filter({ visible: true })
        .first()
        .click();
      const input = page.locator('[data-slot="quick-edit-price-input"]');
      await expect(input).toBeFocused();
      await input.fill("4,3 tỷ");
      return;
    }
    const cell = gridRow(page, listing).locator('td[data-col-id="Listing.listPrice"]');
    await cell.click({ position: { x: 3, y: 3 } });
    await expect(cell).toHaveAttribute("data-cell-focused", /.*/);
    await page.keyboard.press("Enter");
    await page.locator('[data-slot="cell-editor"] input').fill("4,3 tỷ");
  },
  press: async (page, by) => {
    if (phone(page)) return pressIt(page, '[data-slot="quick-edit-save"]', by);
    await page.locator('[data-slot="cell-editor"] input').press("Enter");
  },
  sends: /^PATCH \/api\/v1\/listings\/[^/]+$/,
};

export const DETAIL: Act = {
  open: (page, { listing }) => openInventory(page, `?record=${listing}`),
  type: async (page) => {
    await page.locator('[data-slot="record-edit"]').first().click();
    await page.locator("#record-edit-legalStatus").fill("[MAU] giấy tờ từ trang cũ");
  },
  press: (page, by) => pressIt(page, '[data-slot="record-edit-save"]', by),
  sends: /^PATCH \/api\/v1\/listings\/[^/]+$/,
};

/** A dialog that asks for a name: something typed stands in a dialog of its own when the answer comes. */
export const VIEW: Act = {
  open: (page) => openInventory(page, "?status=Active"),
  type: async (page) => {
    await page.locator('[data-slot="save-view"]').filter({ visible: true }).first().click();
    await page.getByRole("dialog").getByRole("textbox").fill("[MAU] Góc nhìn trang cũ");
  },
  press: async (page, by) => {
    const input = page.getByRole("dialog").getByRole("textbox");
    if (by === "keys") return input.press("Enter");
    await page.getByRole("dialog").locator('button[type="submit"]').click();
  },
  sends: /^POST \/api\/v1\/saved-views$/,
};

export const box = (page: Page) => page.locator('[data-slot="tab-over"]');
export const companyName = (page: Page) =>
  page.locator('[data-slot="app-shell-top-bar"] [data-slot="company-name"]');

/** The writes that leave a page, with what the server said, and every notice the page shows from now on. */
export async function watch(page: Page) {
  const sent: { what: string; status: number; body: string }[] = [];
  const open = new Set<Promise<void>>();
  const isWrite = (method: string, path: string) =>
    method !== "GET" && path.startsWith("/api/v1/") && !/vitals|\/auth\//.test(path);
  page.on("response", (answer) => {
    const what = `${answer.request().method()} ${new URL(answer.url()).pathname}`;
    if (!isWrite(...(what.split(" ") as [string, string]))) return;
    const read = answer
      .text()
      .catch(() => "")
      .then((body) => void sent.push({ what, status: answer.status(), body }))
      .finally(() => open.delete(read));
    open.add(read);
  });
  let left = 0;
  page.on("request", (r) => {
    if (isWrite(r.method(), new URL(r.url()).pathname)) left += 1;
  });
  const notices: string[] = [];
  await page.exposeFunction("noticeCame", (line: string) => void notices.push(line));
  await page.evaluate(() => {
    const heard = new WeakSet<Element>();
    new MutationObserver(() => {
      for (const one of document.querySelectorAll("[data-sonner-toast]")) {
        if (heard.has(one)) continue;
        heard.add(one);
        (window as unknown as { noticeCame: (line: string) => void }).noticeCame(
          one.textContent ?? "",
        );
      }
    }).observe(document, { childList: true, subtree: true });
  });
  return {
    notices,
    /** How many writes have left the page, answered or not. */
    left: () => left,
    sent: async () => {
      await Promise.all(open);
      return [...sent];
    },
  };
}

/** Everything the two companies hold, table by table: every table with a company, but for what a sign-in itself writes. */
export async function holdings(companies: readonly World[]): Promise<Record<string, string>> {
  const tables = await rows<{ name: string }>(
    `select c.table_name as name from information_schema.columns c
       join information_schema.tables t using (table_schema, table_name)
      where c.table_schema = 'public' and c.column_name = 'company_id' and t.table_type = 'BASE TABLE'
        and c.table_name <> 'web_vital_samples' order by 1`,
  );
  const found: Record<string, string> = {};
  for (const { name } of tables)
    found[name] = (
      await rows<{ all: string }>(
        `select count(*) || ' ' || md5(coalesce(string_agg(t::text, '|' order by t::text), '')) as all
           from "${name}" t where company_id = any($1::uuid[])`,
        [companies.map((c) => c.companyId)],
      )
    )[0]!.all;
  return found;
}

/** Keeps the news that another tab changed the session from every page this context opens from now on. */
export const keepNewsOut = (context: BrowserContext) =>
  context.addInitScript(() => {
    delete (window as { BroadcastChannel?: unknown }).BroadcastChannel;
  });
