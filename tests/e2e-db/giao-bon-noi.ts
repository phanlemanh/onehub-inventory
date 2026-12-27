// The team lead looks owners up and invites them wherever a number stands (row ZL-3, E2): the inbox, the record of a unit, the record
// of a contact and the table of the contacts. One press is one call to Zalo. For a buyer there is nothing to press and the doors
// refuse; for the buyer's agent and the admin the two screens are what they were. Who may do it at the doors is giao-quyen.ts.
import { randomUUID } from "node:crypto";

import { expect, type Locator, type Page } from "@playwright/test";

import { LABELS } from "../../src/generated/labels";
import { pressAnswer } from "../e2e/dung-yen";
import { pageReady } from "../e2e/sua-trang";
import { signInWithCode } from "./dang-nhap-vai";
import {
  buyer as onlyBuys,
  into,
  pagesOf,
  type Crew,
  type Scenes,
  SEEN_MS,
  writes,
  written,
} from "./giao-san";
import { another, door, openInbox, PHONE, search } from "./hop-thu-san";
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
      // It may come up under the press on «Kết bạn»: any sooner is still that press.
      await pressAnswer(at(lead).getByRole("button", { name: "Gửi lời mời", exact: true }));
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

scene("E2 · khách mua: không có nút nào, và cửa từ chối", 240_000, async (page, w, browser) => {
  const buyer = {
    contactId: await onlyBuys(w, "KhachMua", PHONE(1)),
    phone: PHONE(1),
    name: "[Tên] KhachMua",
  };
  w.zalo.addPerson({ user: "zalo-1", phone: PHONE(1), relation: "none" });
  const seller = await person(w, "ChuNha", 2);
  await w.unit(w.D, "SA5 02.08", [seller.contactId]);
  w.startService();
  await w.connect();
  const { G } = await pagesOf(browser, page, { G: w.G });

  // The same screen has it for an owner, so that a page without any of it does not pass.
  await visit(G, `/contacts?record=${seller.contactId}`);
  await expect(button(G, LOOK)).toBeVisible();
  /** What is known on Zalo has come: from here on, no button is an answer and not a page still being drawn. */
  const known = () =>
    expect(G.locator('tr, [role="row"]').filter({ hasText: seller.name }).first()).toContainText(
      "Chưa tìm",
      { timeout: SEEN_MS },
    );
  await visit(G, `/contacts?record=${buyer.contactId}`);
  await expect(record(G)).toBeVisible();
  await known();
  for (const name of [LOOK, INVITE])
    await expect(button(G, name), `a buyer can be looked up or invited: ${name}`).toHaveCount(0);
  await visit(G, "/contacts");
  await known();
  await G.getByRole("row")
    .filter({ hasText: buyer.name })
    .getByRole("button", { name: `Việc với ${buyer.name}` })
    .click();
  await expect(G.getByRole("menu")).toBeVisible();
  await expect(G.getByRole("menuitem", { name: LOOK }), "a buyer can be looked up").toHaveCount(0);
  await openInbox(G);
  await search(G).fill(buyer.name);
  // Said only once everybody was asked for.
  await expect(G.getByText("Không có cuộc nào khớp").first()).toBeVisible({ timeout: SEEN_MS });
  await expect(button(G, LOOK), "a buyer can be looked up").toHaveCount(0);

  // The buyer writes: for the inbox they are somebody unknown, whom nobody may invite from there either.
  const talk = await writes(w, "zalo-1", "chuoi-khach-mua");
  const before = await written(w);
  const { contactId } = buyer;
  for (const [path, body] of [
    ["/lookups/contact", { contactId }],
    ["/find", { contactId, phone: 0 }],
  ] as const) {
    const { status } = await door(G, "POST", path, { requestId: randomUUID(), ...body });
    expect([403, 404], `${path} looked a buyer up`).toContain(status);
  }
  const invited = await door(G, "POST", "/invitations", {
    requestId: randomUUID(),
    conversationId: talk,
    greeting: GREETING,
  });
  expect([403, 404, 409], "a buyer was invited").toContain(invited.status);
  expect([403, 404]).toContain((await door(G, "GET", `/relations/${contactId}`)).status);
  expect(await written(w), "a refused lookup wrote something").toEqual(before);
  expect(w.zalo.calls.filter((call) => call.kind !== "read-profile")).toEqual([]);
});

scene(
  "E2 · Đầu khách và Quản trị sàn: hai màn ấy như khi sàn chưa nối Zalo",
  300_000,
  async (page, w, browser) => {
    const a = await person(w, "ChuNha", 1);
    const listing = await w.unit(w.D, "SA5 12.08", [a.contactId]);
    const paths = ["/contacts", `/contacts?record=${a.contactId}`, `/inventory?record=${listing}`];
    // Not through the inbox: a buyers' agent may not open it.
    await signInWithCode(page, w.K.email);
    const pages = {
      K: page,
      Q: await another(browser, page, w.Q.email),
      G: await another(browser, page, w.G.email),
    };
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
        expect(now[i], `${who} ${path}: not what it was before`).toBe(before[who][i]);
        await visit(pages[who], path);
        await expect(pages[who].locator('[data-slot^="zalo-"]')).toHaveCount(0);
      }
      const said = await door(pages[who], "GET", `/relations/${a.contactId}`);
      expect([403, 404], `${who} reads the relation`).toContain(said.status);
    }
  },
);
