// A number somebody gives of themselves proves nothing (row ZL-3, E7): through the screen, the real service and the fake Zalo. Every
// combination of the rule is measured in the database (tests/db/giao-chuyen-that.db.test.ts); these are the ways a person walks.
import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

import {
  allOver,
  type Crew,
  giveOnScreen,
  hidden,
  into,
  listOf,
  openTalk,
  pagesOf,
  rowOfTalk,
  type Scenes,
  SEEN_MS,
  writes,
} from "./giao-san";
import { box, door, entryOf, openInbox, PHONE, send, unitsOf } from "./hop-thu-san";
import { button, until } from "./zalo-san";

const THEIRS = "Số này là của một chủ nhà trong sàn.";
const MERGED = "Liên hệ này đã được gộp. Tìm lại trên Zalo bằng số của chủ nhà trước khi gửi.";
export const SCENES: Scenes = {};
const scene = into(SCENES);

/** Nobody of these gets a word to them: no button, the door refuses, and Zalo is not called. */
async function shutTo(w: Crew, id: string, pages: Page[], why: string): Promise<void> {
  const calls = w.calls("send-text").length;
  for (const page of pages) {
    const body = { requestId: randomUUID(), text: "thử gửi" };
    const said = await door(page, "POST", `/conversations/${id}/messages`, body);
    expect([403, 404, 409], `${why}: ${said.text}`).toContain(said.status);
  }
  await allOver(w);
  expect(w.calls("send-text"), why).toHaveLength(calls);
}
/** Saves whoever wrote with the dialog of the screen. */
async function save(page: Page, name: string, phone: string): Promise<void> {
  await button(page, "Lưu thành liên hệ").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "Tên liên hệ" }).fill(name);
  await dialog.getByRole("textbox", { name: "Số liên hệ" }).fill(phone);
  await dialog.getByRole("combobox", { name: "Loại liên hệ" }).click();
  await page.getByRole("option", { name: "Chủ bán" }).click();
  await button(page, "Lưu thành liên hệ").click();
}
/** The keeper writes down who owns the unit, by the door of the unit's record. */
async function writeOwner(page: Page, listing: string, name: string, phone: string) {
  const said = await page.request.post(`/api/v1/listings/${listing}/owners`, {
    data: { fullName: name, phone, contactType: "Seller" },
  });
  expect(said.ok(), await said.text()).toBe(true);
}

scene(
  "E7 · mạo danh: khai số chủ nhà trước khi sàn ghi chủ nhà",
  420_000,
  async (page, w, browser) => {
    const { D, F, G, Q } = w;
    const listing = await w.unit(D, "SA5 12.08", []);
    const x = hidden(w, "zalo-x", PHONE(9));
    w.startService();
    await w.connect();
    const id = await writes(w, x.user, "chuoi-cua-X");
    const pages = await pagesOf(browser, page, { D, F, G, Q });
    await openTalk(pages.G, id);
    await giveOnScreen(pages.G, F.name);
    await openInbox(pages.F);
    await rowOfTalk(pages.F, id).click();
    await save(pages.F, "[Tên] X", x.phone);
    await expect(pages.F.getByText("[Tên] X · số tự khai, chưa kiểm").first()).toBeVisible({
      timeout: SEEN_MS,
    });
    const made = await w.rows("select 1 from contacts where company_id = $1 and phone_key = $2", [
      w.companyId,
      x.phone,
    ]);
    expect(made, "second contact for one number").toHaveLength(1);

    await writeOwner(page, listing, "[Tên] X", x.phone);
    expect(await listOf(page), "attached without a lookup").toEqual([]);
    expect((await door(page, "GET", `/conversations/${id}`)).status).toBe(404);
    await openTalk(pages.G, id);
    await expect(
      pages.G.getByText(`${THEIRS} Tìm trên Zalo trước khi trả lời.`).first(),
    ).toBeVisible({ timeout: SEEN_MS });
    await expect(button(pages.G, "Gửi")).toHaveCount(0);
    await expect(
      unitsOf(pages.G).getByText("SA5 12.08"),
      "the unit of the number stands beside it",
    ).toHaveCount(0);
    await shutTo(w, id, [page, pages.F, pages.G, pages.Q], "message sent to an unverified owner");

    // The lookup shows that very person: whoever keeps the unit has the conversation, and one press is one call.
    await button(pages.G, "Tìm trên Zalo").first().click();
    await expect(button(pages.G, "Gửi")).toBeVisible({ timeout: SEEN_MS });
    expect(w.calls("find-user"), "one press, one lookup").toHaveLength(1);
    await expect(async () => expect(await listOf(page)).toEqual([id])).toPass({ timeout: SEEN_MS });
    await openTalk(page, id);
    await expect(entryOf(page, "chuoi-cua-X")).toBeVisible();
    const calls = w.calls("send-text").length;
    await send(page, "tra-loi-cua-D");
    await expect(entryOf(page, "tra-loi-cua-D")).toContainText("Đã chuyển", { timeout: SEEN_MS });
    expect(
      w
        .calls("send-text")
        .slice(calls)
        .map(({ to }) => to),
    ).toEqual([x.user]);
  },
);

scene(
  "E7 · số tự khai là của người khác: khoá, còn đủ tin, sửa được số",
  420_000,
  async (page, w, browser) => {
    const { G, D } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    const x = hidden(w, "zalo-x", PHONE(9));
    w.startService();
    await w.connect();
    const id = await writes(w, x.user, "chuoi-cua-X");
    const pages = await pagesOf(browser, page, { G, D });
    const contacts = () => w.rows("select id from contacts where company_id = $1", [w.companyId]);
    const before = await contacts();
    await openTalk(page, id);
    await save(page, "[Tên] X", a.phone);
    await expect(page.getByText("Số này đã có trong sàn, là của [Tên] A.").first()).toBeVisible();
    expect(await contacts(), "second contact for one number").toHaveLength(before.length);
    await shutTo(w, id, [page, pages.D], "message sent to an unverified owner");

    await button(page, "Tìm trên Zalo").first().click();
    await expect(
      page.getByText("Số này trên Zalo là của người khác, nên chưa gắn.").first(),
    ).toBeVisible({ timeout: SEEN_MS });
    await expect(entryOf(page, "chuoi-cua-X"), "lookup deleted messages").toBeVisible();
    await expect(button(page, "Gửi")).toHaveCount(0);
    await shutTo(w, id, [page, pages.D], "message sent to an unverified owner");
    // The owner themself is in no way touched by it.
    const theirs = await writes(w, a.user, "chuoi-cua-A");
    expect(theirs).not.toBe(id);
    expect(await listOf(pages.D)).toEqual([theirs]);

    await button(page, "Sửa số tự khai").first().click();
    await page.getByRole("dialog").getByRole("textbox", { name: "Số liên hệ" }).fill(x.phone);
    await page.getByRole("dialog").getByRole("button", { name: "Sửa số tự khai" }).click();
    await expect(button(page, "Gửi"), "the corrected number is not judged anew").toBeVisible({
      timeout: SEEN_MS,
    });
    await expect(
      page.getByText("Số này trên Zalo là của người khác, nên chưa gắn."),
      "what was said of the number before stands under the new one",
    ).toHaveCount(0);
    await expect(box(page)).toBeVisible();
  },
);

scene(
  "E7 · gộp người đã kiểm vào chủ nhà: khoá tới khi số của chủ nhà ra họ",
  420_000,
  async (page, w, browser) => {
    const { G, D, Q } = w;
    const own = await w.contact("A", [PHONE(1)]);
    await w.unit(D, "SA5 12.08", [own]);
    const b = await w.contact("X", [PHONE(9)]);
    w.zalo.addPerson({ user: "zalo-x", phone: PHONE(9), shows: PHONE(9) });
    const spare = await w.unit(D, "S2 03.11", [b]);
    w.startService();
    await w.connect();
    const id = await writes(w, "zalo-x", "chuoi-cua-X");
    await w.disown(spare, b);
    const pages = await pagesOf(browser, page, { G, D, Q });
    const [{ version }] = (await w.rows<{ version: number }>(
      "select version from contacts where id = $1",
      [own],
    )) as [{ version: number }];
    const merged = await page.request.post(`/api/v1/contacts/${own}/merge`, {
      data: { from: b, version },
    });
    expect(merged.status(), await merged.text()).toBe(200);

    await openTalk(pages.D, id);
    await expect(entryOf(pages.D, "chuoi-cua-X"), "whoever keeps the unit reads it").toBeVisible();
    // Both say it: a conversation that is open has the box to write in where this sentence stands.
    await expect(pages.D.getByText(MERGED).first(), "kept stranger can receive").toBeVisible();
    await expect(button(pages.D, "Gửi"), "kept stranger can receive").toHaveCount(0);
    await shutTo(w, id, [page, pages.D, pages.Q], "kept stranger can receive");

    // The number that is looked up is the owner's own. Nobody holds it: locked still, and a call is what is left.
    await button(pages.D, "Tìm trên Zalo").first().click();
    await until(() => w.calls("find-user").length === 1, "nobody was looked up", SEEN_MS);
    expect(w.calls("find-user")[0]!["phone"], "carried number unlocked sending").toBe(PHONE(1));
    await expect(button(pages.D, "Tìm trên Zalo")).toHaveCount(0, { timeout: SEEN_MS });
    await expect(button(pages.D, "Gửi"), "lookup lifted the merge lock").toHaveCount(0);
    await shutTo(w, id, [page, pages.D, pages.Q], "lookup lifted the merge lock");
  },
);
