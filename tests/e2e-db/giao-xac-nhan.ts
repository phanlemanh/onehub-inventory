// A call opens what a lookup cannot (row ZL-3, E13): the dialog says whom to call, on which number and what to ask, only a team lead
// has it, and the press itself sends nothing. The four locks and every way back are in tests/db/giao-xac-nhan.db.test.ts.
import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/modules/messaging/ui/inbox/own-press";
import {
  type Crew,
  hidden,
  into,
  openTalk,
  pagesOf,
  type Scenes,
  SEEN_MS,
  writes,
  written,
} from "./giao-san";
import { another, door, entryOf, PHONE, send } from "./hop-thu-san";
import { button, until } from "./zalo-san";

const UNLOCK = "Mở khoá gửi";
const YES = "Đúng là họ nhắn";
/** As somebody who has read the question: a press that began with it, or before it, is no answer. */
const answerYes = async (page: Page) => {
  await expect(button(page, YES)).toBeVisible();
  await page.waitForTimeout(OWN_PRESS_MS);
  await button(page, YES).click();
};
export const SCENES: Scenes = {};
const scene = into(SCENES);

scene(
  "E13 · có số chắc: gọi xong thì mở, người khác không mở được",
  420_000,
  async (page, w, browser) => {
    const { D, F, G, K, Q } = w;
    const own = await w.contact("A", [PHONE(1)]);
    await w.unit(D, "SA5 12.08", [own]);
    const x = hidden(w, "zalo-x", PHONE(9));
    const next = await w.neighbour();
    const G2 = await w.person("TeamLead", "TruongBenCanh", next.companyId);
    w.startService();
    await w.connect();
    const id = await writes(w, x.user, "chuoi-cua-X");
    const pages = await pagesOf(browser, page, { G, D, F, Q, G2 });
    const at = `/conversations/${id}`;
    const claim = {
      requestId: randomUUID(),
      name: "[Tên] X",
      phone: PHONE(1),
      contactType: "Seller",
    };
    expect((await door(page, "POST", `${at}/contact`, claim)).body).toMatchObject({
      known: "owner",
    });

    // Locked, and there is something to look up yet: no call before that.
    await openTalk(page, id);
    await expect(button(page, "Tìm trên Zalo").first()).toBeVisible({ timeout: SEEN_MS });
    await expect(button(page, UNLOCK), "call confirmed before the lookup").toHaveCount(0);
    expect((await door(page, "GET", `${at}/unlock`)).status).toBe(409);
    await button(page, "Tìm trên Zalo").first().click();
    await expect(button(page, UNLOCK)).toBeVisible({ timeout: SEEN_MS });
    await expect(button(page, "Gửi")).toHaveCount(0);

    const before = await written(w);
    const buyers = await another(browser, page, K.email);
    for (const [who, theirs] of Object.entries({
      D: pages.D,
      F: pages.F,
      Q: pages.Q,
      K: buyers,
      G2: pages.G2,
    })) {
      const body = { requestId: randomUUID(), number: randomUUID() };
      for (const said of [
        await door(theirs, "GET", `${at}/unlock`),
        await door(theirs, "POST", `${at}/unlock`, body),
      ]) {
        expect([403, 404], `${who} unlocked the conversation`).toContain(said.status);
        expect(said.text, who).not.toContain(PHONE(1).slice(-3));
      }
    }
    await openTalk(pages.Q, id);
    await expect(pages.Q.getByRole("log")).toBeVisible();
    await expect(button(pages.Q, UNLOCK), "company admin unlocked the conversation").toHaveCount(0);
    const after = await written(w);
    expect([after[0], after[1], after[2]]).toEqual([before[0], before[1], before[2]]);

    const calls = w.zalo.calls.length;
    await button(page, UNLOCK).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(
      `Gọi [Tên] A bằng số trong sổ, đuôi ${PHONE(1).slice(-3)}. Không gọi số nào khác nhận trong cuộc trò chuyện này.`,
    );
    await expect(dialog, "dialog does not ask who is on the phone").toContainText(
      "có phải chủ nhà căn SA5 12.08 không",
    );
    await expect(dialog, "dialog does not ask about this Zalo account").toContainText(
      /có nhắn cho sàn qua Zalo lúc \d\d:\d\d không\?/,
    );
    await expect(dialog).not.toContainText(PHONE(1));
    await button(page, "Chưa chắc").click();
    await expect(dialog).toHaveCount(0);
    await expect(button(page, UNLOCK), "not sure, and it opened").toBeVisible();

    await button(page, UNLOCK).click();
    await answerYes(page);
    await expect(page.getByText("Đã mở khoá gửi.").first()).toBeVisible();
    await w.asked(2);
    expect(w.zalo.calls, "the press itself did something on Zalo").toHaveLength(calls);
    const trace = `${G.name} đã gọi, chủ nhà nhận là họ nhắn`;
    for (const theirs of [page, pages.D, pages.Q]) {
      await openTalk(theirs, id);
      await expect(theirs.getByText(trace), "unlock left no trace").toHaveCount(1);
    }
    await send(pages.D, "tra-loi-cua-D");
    await expect(entryOf(pages.D, "tra-loi-cua-D")).toContainText("Đã chuyển", {
      timeout: SEEN_MS,
    });
    expect(w.calls("send-text").map(({ to }) => to)).toEqual([x.user]);

    // The number that was called is changed: locked again, and the old call counts for nothing.
    await w.renumber(own, PHONE(41));
    await openTalk(pages.D, id);
    await expect(entryOf(pages.D, "tra-loi-cua-D")).toBeVisible({ timeout: SEEN_MS });
    await expect(button(pages.D, "Gửi"), "old confirmation survived a new number").toHaveCount(0);
    const late = { requestId: randomUUID(), text: "sau khi đổi số" };
    expect((await door(pages.D, "POST", `${at}/messages`, late)).status).toBe(409);
    expect(w.calls("send-text")).toHaveLength(1);
    await buyers.context().close();
  },
);

scene(
  "E13 · không có số chắc: hộp nói bước kế, không mở được",
  300_000,
  async (page, w, browser) => {
    const { D, G } = w;
    const x = hidden(w, "zalo-x", PHONE(9));
    w.startService();
    await w.connect();
    const id = await writes(w, x.user, "chuoi-cua-X");
    // The owner's number came into the book after they first wrote.
    const own = await w.contact("A", [PHONE(1)]);
    await w.unit(D, "SA5 12.08", [own]);
    const pages = await pagesOf(browser, page, { G, D });
    const at = `/conversations/${id}`;
    const claim = {
      requestId: randomUUID(),
      name: "[Tên] X",
      phone: PHONE(1),
      contactType: "Seller",
    };
    expect((await door(page, "POST", `${at}/contact`, claim)).status).toBe(200);
    await openTalk(page, id);
    await button(page, "Tìm trên Zalo").first().click();
    await button(page, UNLOCK).click({ timeout: SEEN_MS });
    const dialog = page.getByRole("dialog");
    for (const says of [
      "Chưa có số nào chắc là của chủ nhà, nên cuộc này không mở khoá gửi được.",
      "Cần trao đổi với chủ nhà thì gọi bằng số không lấy từ cuộc trò chuyện này.",
    ])
      await expect(dialog, "locked dialog without a next step").toContainText(says);
    await expect(button(page, YES), "dialog offers the stranger number").toHaveCount(0);
    const [number] = await w.rows<{ id: string }>(
      "select id from contact_numbers where contact_id = $1",
      [own],
    );
    const press = { requestId: randomUUID(), number: number!.id };
    expect(
      await door(page, "POST", `${at}/unlock`, press),
      "unlocked without an old number",
    ).toMatchObject({
      status: 409,
      body: { why: "no-sure-number" },
    });
    const body = { requestId: randomUUID(), text: "thử gửi" };
    for (const theirs of [page, pages.D])
      expect([403, 404, 409]).toContain(
        (await door(theirs, "POST", `${at}/messages`, body)).status,
      );
    await w.asked(2);
    expect(w.calls("send-text")).toHaveLength(0);
  },
);

// The other three locks. Each brings X to the owner by another way; what a call does about it is the same.

/** Looks a number of the contact up, the first one unless told, and waits for the answer. */
async function lookUp(page: Page, w: Crew, contactId: string, phone?: number): Promise<void> {
  const body = { requestId: randomUUID(), contactId };
  const said =
    phone === undefined
      ? await door(page, "POST", "/lookups/contact", body)
      : await door(page, "POST", "/find", { ...body, phone });
  expect(said.status, `not looked up: ${said.text}`).toBe(200);
  const answered = "select 1 from messaging_tasks where id = $1 and state = 'done'";
  const task = said.body["taskId"];
  expect(task, `nobody was looked up: ${said.text}`).toBeDefined();
  await until(async () => (await w.rows(answered, [task])).length === 1, "no answer", SEEN_MS);
}
const versionOf = async (w: Crew, id: string) =>
  (await w.rows<{ version: number }>("select version from contacts where id = $1", [id]))[0]!
    .version;
/** Somebody the brokerage knows by the number X writes with goes into the owner. */
async function mergeInto(page: Page, w: Crew, own: string, from: string): Promise<void> {
  const data = { from, version: await versionOf(w, own) };
  const said = await page.request.post(`/api/v1/contacts/${own}/merge`, { data });
  expect(said.status(), await said.text()).toBe(200);
}

const LOCKS: Record<string, (page: Page, w: Crew, own: string) => Promise<string>> = {
  "chủ nhà đã gắn người cũ, số của họ nay ra người khác": async (page, w, own) => {
    w.zalo.addPerson({ user: "zalo-cu", phone: PHONE(1) });
    await lookUp(page, w, own);
    // The number changes hands on Zalo.
    const id = await writes(w, hidden(w, "zalo-x", PHONE(1)).user, "chuoi-cua-X");
    await lookUp(page, w, own);
    return id;
  },
  "gộp, số riêng của chủ nhà không có Zalo": async (page, w, own) => {
    const b = await w.contact("X", [PHONE(9)]);
    const id = await writes(w, hidden(w, "zalo-x", PHONE(9)).user, "chuoi-cua-X");
    await lookUp(page, w, b);
    await mergeInto(page, w, own, b);
    await lookUp(page, w, own);
    return id;
  },
  "gộp, số riêng không ra ai, số thêm sau ra đúng họ": async (page, w, own) => {
    const b = await w.contact("X", [PHONE(9)]);
    const id = await writes(w, hidden(w, "zalo-x", PHONE(9)).user, "chuoi-cua-X");
    await lookUp(page, w, b);
    await mergeInto(page, w, own, b);
    const phones = [PHONE(1), PHONE(9), PHONE(41)];
    const data = { phones, version: await versionOf(w, own) };
    const said = await page.request.patch(`/api/v1/contacts/${own}`, { data });
    expect(said.status(), await said.text()).toBe(200);
    w.zalo.addPerson({ user: "zalo-x", phone: PHONE(41) });
    await lookUp(page, w, own);
    await lookUp(page, w, own, phones.indexOf(PHONE(41)));
    return id;
  },
};

/** Merged, and nobody knows whose the unit was: it was recorded by a number both may have, so its row says no side. */
const UNKNOWN = ", không rõ căn của bên nào";
const LOCKS_OF_UNKNOWN = Object.fromEntries(
  Object.entries(LOCKS)
    .filter(([name]) => name.startsWith("gộp"))
    .map(([name, build]): [string, (typeof LOCKS)[string]] => [
      `${name}${UNKNOWN}`,
      async (page, w, own) => {
        const id = await build(page, w, own);
        await w.rows("update listing_owners set side = null where contact_id = $1", [own]);
        const units = "select side from listing_owners where contact_id = $1";
        expect(await w.rows(units, [own]), "the unit still says whose it is").toEqual([
          { side: null },
        ]);
        return id;
      },
    ]),
);

for (const [name, build] of Object.entries({ ...LOCKS, ...LOCKS_OF_UNKNOWN }))
  scene(
    `E13 · ${name}: gọi rồi mới gửi được, đúng một lời gọi`,
    420_000,
    async (page, w, browser) => {
      const { D, G, Q } = w;
      const own = await w.contact("A", [PHONE(1)]);
      await w.unit(D, "SA5 12.08", [own]);
      w.startService();
      await w.connect();
      const pages = await pagesOf(browser, page, { G, D, Q });
      const id = await build(page, w, own);
      const at = `/conversations/${id}`;

      await openTalk(page, id);
      await expect(button(page, UNLOCK)).toBeVisible({ timeout: SEEN_MS });
      await expect(button(page, "Gửi")).toHaveCount(0);
      for (const theirs of [page, pages.D, pages.Q]) {
        const body = { requestId: randomUUID(), text: "thử gửi" };
        expect([403, 404, 409]).toContain(
          (await door(theirs, "POST", `${at}/messages`, body)).status,
        );
      }
      await w.asked(2);
      expect(w.calls("send-text"), "a message reached them before the call").toHaveLength(0);

      const calls = w.zalo.calls.length;
      await button(page, UNLOCK).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog, "dialog offers the stranger number").toContainText(
        `Gọi [Tên] A bằng số trong sổ, đuôi ${PHONE(1).slice(-3)}.`,
      );
      await answerYes(page);
      await expect(page.getByText("Đã mở khoá gửi.").first()).toBeVisible();
      await w.asked(2);
      expect(w.zalo.calls, "the press itself did something on Zalo").toHaveLength(calls);

      const trace = `${G.name} đã gọi, chủ nhà nhận là họ nhắn`;
      for (const theirs of [page, pages.D, pages.Q]) {
        await openTalk(theirs, id);
        await expect(theirs.getByText(trace), "unlock left no trace").toHaveCount(1);
      }
      await send(pages.D, "tra-loi-cua-D");
      await expect(entryOf(pages.D, "tra-loi-cua-D")).toContainText("Đã chuyển", {
        timeout: SEEN_MS,
      });
      expect(
        w.calls("send-text").map(({ to }) => to),
        "sent to somebody else",
      ).toEqual(["zalo-x"]);
    },
  );
