// The team lead looks owners up and invites them wherever a number stands (row ZL-3, E2): the inbox, the record of a unit, the record
// of a contact and the table of the contacts. One press is one call to Zalo. A buyer goes the same way since
// row ZL-8a; the buyer's agent and the admin are told nothing of an owner. Who may do it at the doors is giao-quyen.ts.
import { expect, type Locator, type Page } from "@playwright/test";

import { LABELS } from "../../src/generated/labels";
import { BUYER_COPY } from "../../src/modules/messaging/buyer-copy";
import { pageReady, themKieu } from "../e2e/sua-trang";
import { buyer as onlyBuys, into, pagesOf, type Crew, type Scenes, SEEN_MS } from "./giao-san";
import { door, openInbox, PHONE, search } from "./hop-thu-san";
import { pressOnceRead } from "./ket-ban-san";
import { allOver } from "./nhan-chu-nha-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

const LOOK = "Tìm trên Zalo";
const INVITE = "Kết bạn";
const GREETING = "Chào anh/chị, em gửi lời mời để tiện trao đổi về căn của mình.";

type Person = { contactId: string; phone: string; user: string; name: string };
/** Somebody of the contacts whom Zalo finds by their number, and who is no friend yet. */
async function person(w: Crew, name: string, n: number): Promise<Person> {
  const phone = PHONE(n);
  const user = `zalo-${n}`;
  w.zalo.addPerson({ user, phone, name: `[Tên] Zalo ${name}`, relation: "none" });
  return { contactId: await w.contact(name, [phone]), phone, user, name: `[Tên] ${name}` };
}

const record = (page: Page) => page.locator('[data-slot="record-panel"]');
const block = (page: Page) => page.locator('[data-slot="zalo-result"]:visible');
const visit = async (page: Page, path: string) => {
  await page.goto(path);
  await pageReady(page);
};
const more = async (page: Page, around: Locator, name: string) => {
  await around.getByRole("button", { name: `Việc với ${name}` }).click();
  await page.getByRole("menuitem", { name: LOOK }).click();
};

type Place = {
  /** Presses «Tìm trên Zalo» there. */
  look: (page: Page, of: Person & { listing?: string; code?: string }) => Promise<void>;
  /** Where the result and «Kết bạn» stand. */
  at: (page: Page) => Locator;
};
const PLACES: Record<string, Place> = {
  "the inbox": {
    look: async (page, { name, code }) => {
      await openInbox(page);
      await search(page).fill(code ?? name);
      await button(page, LOOK).click();
    },
    at: (page) => page.locator('[data-slot="fill-frame"]'),
  },
  "the record of a unit": {
    look: async (page, { listing, name }) => {
      await visit(page, `/inventory?record=${listing}`);
      await more(page, record(page), name);
    },
    at: block,
  },
  "the record of a contact": {
    look: async (page, { contactId }) => {
      await visit(page, `/contacts?record=${contactId}`);
      await button(page, LOOK).click();
    },
    at: block,
  },
  "the table of the contacts": {
    look: async (page, { name }) => {
      await visit(page, "/contacts");
      await more(page, page.getByRole("row").filter({ hasText: name }), name);
      // It opens the record of that person, where the result is.
      await expect(record(page)).toBeVisible();
    },
    at: block,
  },
};

scene(
  "E2 · Trưởng nhóm tìm và mời ở bốn nơi, mỗi lần bấm một việc",
  600_000,
  async (page, w, browser) => {
    const { D, G } = w;
    type Cell = { where: string; whom: string; of: Person & { listing?: string; code?: string } };
    const cells: Cell[] = [];
    let n = 0;
    for (const where of Object.keys(PLACES)) {
      n += 1;
      const owner = await person(w, `ChuCuaDongNghiep${n}`, n);
      const code = `SA5 ${String(n).padStart(2, "0")}.08`;
      const listing = await w.unit(D, code, [owner.contactId]);
      cells.push({ where, whom: "owner of a colleague's unit", of: { ...owner, listing, code } });
      // Whoever owns no unit stands in no record of one.
      if (where === "the record of a unit") continue;
      n += 1;
      const nobody = await person(w, `ChuaCoCan${n}`, n);
      cells.push({ where, whom: "owner of nothing yet", of: nobody });
    }
    expect(cells).toHaveLength(7);
    w.startService();
    await w.connect();
    const { G: lead } = await pagesOf(browser, page, { G });
    const asked = (kind: string) => w.zalo.calls.filter((call) => call.kind === kind);

    for (const [i, { where, whom, of }] of cells.entries()) {
      const { look, at } = PLACES[where]!;
      const cell = `${where}, ${whom}`;
      await look(lead, of);
      const invite = at(lead).getByRole("button", { name: INVITE, exact: true });
      await expect(invite, `${cell}: no way to invite`).toBeVisible({ timeout: SEEN_MS });
      expect(asked("find-user"), `${cell}: one press, one lookup`).toHaveLength(i + 1);
      expect(asked("ask-friend"), `${cell}: invited without a press`).toHaveLength(i);

      await invite.click();
      const words = at(lead).getByRole("textbox", { name: "Lời chào" });
      await words.fill(`${GREETING} ${i}`);
      expect(asked("ask-friend"), `${cell}: invited while writing`).toHaveLength(i);
      await pressOnceRead(at(lead).getByRole("button", { name: "Gửi lời mời", exact: true }));
      // Told to whoever pressed, on whichever screen: the page is still theirs.
      await expect(
        lead.getByText(`${LABELS.Sent.pref} lời mời kết bạn tới ${of.name}.`),
        `${cell}: sent without a word`,
      ).toBeVisible({ timeout: SEEN_MS });
      await expect(
        at(lead)
          .getByText(/^Đã mời kết bạn/)
          .first(),
        cell,
      ).toBeVisible({
        timeout: SEEN_MS,
      });
      expect(asked("ask-friend"), `${cell}: one press, one invitation`).toHaveLength(i + 1);
      expect(asked("ask-friend").at(-1), cell).toMatchObject({
        to: of.user,
        greeting: `${GREETING} ${i}`,
      });
    }
    const tasks = await w.rows<{ kind: string; n: number }>(
      "select kind, count(*)::int as n from messaging_tasks where company_id = $1 group by kind order by kind",
      [w.companyId],
    );
    expect(tasks).toEqual([
      { kind: "ask-friend", n: 7 },
      { kind: "find-user", n: 7 },
    ]);
  },
);

// Row ZL-8a (083) took away the refusal this scene held until then: a team lead looks buyers up too. What stays is that one press
// is one call and that nobody is invited without a press; tests/e2e-db/khach-tim.spec.ts has the buyer's agent.
scene(
  "E2 · khách mua: Trưởng nhóm tìm được, một lần bấm một việc",
  240_000,
  async (page, w, browser) => {
    const [phone, user] = [PHONE(1), "zalo-1"];
    w.zalo.addPerson({ user, phone, name: "[Tên] Zalo KhachMua", relation: "none" });
    const contactId = await onlyBuys(w, "KhachMua", phone);
    w.startService();
    await w.connect();
    const { G } = await pagesOf(browser, page, { G: w.G });
    const asked = (kind: string) => w.zalo.calls.filter((call) => call.kind === kind);

    await visit(G, `/contacts?record=${contactId}`);
    await button(G, LOOK).click();
    await expect(block(G).getByRole("button", { name: INVITE, exact: true })).toBeVisible({
      timeout: SEEN_MS,
    });
    await allOver(w);
    expect(asked("find-user"), "one press, one lookup").toHaveLength(1);
    expect(asked("ask-friend"), "invited without a press").toHaveLength(0);
    expect((await door(G, "GET", `/relations/${contactId}`)).status).toBe(200);
  },
);

scene(
  "E2 · Đầu khách và Quản trị sàn: không có gì của Zalo về một chủ nhà",
  300_000,
  async (page, w, browser) => {
    const a = await person(w, "ChuNha", 1);
    const listing = await w.unit(w.D, "SA5 12.08", [a.contactId]);
    const paths = ["/contacts", `/contacts?record=${a.contactId}`, `/inventory?record=${listing}`];
    const pages = await pagesOf(browser, page, { K: w.K, Q: w.Q, G: w.G });
    // Row ZL-8a gives a buyer's agent two things on the contacts: the column «Zalo» and one sentence in a record. They are left out
    // of the comparison and read below, word for word; everything else of the page is still what it was.
    const ADDED = '[data-col-id="custom.zalo"], [data-slot^="zalo-"]';
    const hasAdded = (who: "K" | "Q", path: string) => who === "K" && path.startsWith("/contacts");
    /** What each of the two screens says last: without it, two pages read too early are the same and nothing was compared. */
    const hasCome = async (main: Locator, path: string, who: "K" | "Q") => {
      // A company admin may not open the contacts: the screen says so, and has nothing else to say.
      if (!path.startsWith("/inventory")) {
        // The name also stands in the list: an address that opens the record waits for the record itself.
        const place =
          who === "K" && path.includes("record=")
            ? main.locator('[data-slot="record-panel"]')
            : main;
        return expect(place).toContainText(who === "K" ? a.name : "Không đủ quyền");
      }
      await expect(main.getByRole("tab", { name: /^Gửi được \d+$/ })).toBeVisible();
      await expect(main.locator('[data-slot="listing-history"]')).toContainText(
        "Chưa có việc nào được ghi cho căn này.",
      );
    };
    const treesOf = async (who: "K" | "Q") => {
      const of = pages[who];
      const trees: string[] = [];
      for (const path of paths) {
        await visit(of, path);
        if (hasAdded(who, path))
          await themKieu(of, { content: `${ADDED} { display: none !important; }` });
        // The photos and the history of a record come after the page: what is compared is a page that has them, waits for
        // nothing more and has come to rest. On a cold server a page also stands still while it waits.
        const main = of.locator("main").first();
        let tree = "";
        await expect(async () => {
          const seen = tree;
          await hasCome(main, path, who);
          await expect(main.locator('[aria-busy="true"]')).toHaveCount(0);
          tree = await main.ariaSnapshot();
          expect(tree).toBe(seen);
        }).toPass({ intervals: [500], timeout: SEEN_MS });
        trees.push(tree);
      }
      return trees;
    };
    const before = { K: await treesOf("K"), Q: await treesOf("Q") };
    w.startService();
    await w.connect();
    // Somebody was found, so that there is something to show.
    await visit(pages.G, `/contacts?record=${a.contactId}`);
    await button(pages.G, LOOK).click();
    await expect(block(pages.G).getByRole("button", { name: INVITE, exact: true })).toBeVisible({
      timeout: SEEN_MS,
    });
    for (const who of ["K", "Q"] as const) {
      const now = await treesOf(who);
      for (const [i, path] of paths.entries()) {
        // Row ZL-8a gives a buyer's agent the column «Zalo» in their contacts, for their own buyers; of an owner it says nothing.
        expect(now[i], `${who} ${path}: not what it was before`).toBe(before[who][i]);
        await visit(pages[who], path);
        if (hasAdded(who, path))
          await expect(
            pages[who]
              .getByRole("row")
              .filter({ hasText: a.name })
              .locator('td[data-col-id="custom.zalo"]'),
            `${who} ${path}: the column says something of an owner`,
          ).toHaveAccessibleName("—");
        // To a buyer's agent one sentence, the same for an owner and for somebody else's buyer; to the admin nothing at all.
        // The record opens after the page is ready: the sentence is waited for, since the comparison above leaves it out.
        const told = pages[who].locator('[data-slot^="zalo-"]:visible');
        if (hasAdded(who, path) && path.includes("?record="))
          await expect(told, `${who} ${path}`).toHaveText([BUYER_COPY["not-from-inbox"]]);
        else await expect(told, `${who} ${path}`).toHaveCount(0);
        await expect(button(pages[who], LOOK)).toHaveCount(0);
      }
      const said = await door(pages[who], "GET", `/relations/${a.contactId}`);
      expect([403, 404], `${who} reads the relation`).toContain(said.status);
    }
  },
);
