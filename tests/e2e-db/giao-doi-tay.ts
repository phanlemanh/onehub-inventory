// The unit changes hands and the conversation goes with it (row ZL-3, E5), through the real doors: the keeper, a handover and its
// undo, locking, roles. Who sees it after each step is written here by hand; every pair of works is in the database's tests.
import { randomUUID } from "node:crypto";

import { expect, type APIResponse, type Page } from "@playwright/test";

import { openAccountMenu, signInWithCode } from "./dang-nhap-vai";
import {
  allOver,
  assignmentOf,
  charge,
  type Crew,
  give,
  giveOnScreen,
  into,
  listOf,
  openTalk,
  pagesOf,
  rowOfTalk,
  type Scenes,
  SEEN_MS,
  writes,
} from "./giao-san";
import { another, box, door, entryOf, openInbox, send } from "./hop-thu-san";
import { button } from "./zalo-san";

const STOPPED = "Chưa đi: Người gửi không còn quyền nhắn ở cuộc này.";
export const SCENES: Scenes = {};
const scene = into(SCENES);
const done = async (said: APIResponse, what: string) => {
  expect(said.ok(), `${what}: ${await said.text()}`).toBe(true);
  return (await said.json()) as Record<string, unknown>;
};
/** Q gives somebody other roles, through the door the members screen uses: it asks which roles Q saw them hold. */
async function changeRoles(Q: Page, w: Crew, who: { id: string }, roles: string[]) {
  const { rows } = await w.owner.query<{ roles: string[] }>(
    "select roles from company_members where company_id = $1 and user_id = $2",
    [w.companyId, who.id],
  );
  return Q.request.put(`/api/v1/members/${who.id}/roles`, {
    data: { seen: rows[0]!.roles, roles },
  });
}
type Agents = Record<"D" | "E" | "F", Page>;
/** Who has it in a list of their own; whoever is locked has no list at all. */
async function sees(agents: Agents, id: string): Promise<string[]> {
  const who: string[] = [];
  for (const [name, page] of Object.entries(agents)) {
    const { status, text } = await door(page, "GET", "/inbox");
    if (status === 200 ? text.includes(id) : (expect([401, 403]).toContain(status), false))
      who.push(name);
  }
  return who;
}
async function atUnassigned(lead: Page, id: string, there: boolean): Promise<void> {
  await openInbox(lead);
  await expect(rowOfTalk(lead, id), "conversation in no place").toHaveCount(there ? 1 : 0);
  expect(await listOf(lead), "conversation in no place").toContain(id);
}

scene("E5 · đổi người giữ, bàn giao, hoàn tác, khoá", 480_000, async (page, w, browser) => {
  const { D, E, F, G, Q } = w;
  const a = await w.known("A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const pages = await pagesOf(browser, page, { D, E, F, G, Q });
  const agents = { D: pages.D, E: pages.E, F: pages.F };
  const keeper = async (from: string | null, to: string | null) =>
    done(
      await pages.G.request.patch(`/api/v1/listings/${a.listing}/list-agent`, {
        data: { from, to },
      }),
      "keeper",
    );
  const member = async (who: { id: string }, what: "lock" | "unlock") =>
    done(await pages.Q.request.post(`/api/v1/members/${who.id}/${what}`), what);
  const entries = async () =>
    (await w.entries(a.contactId)).filter(({ kind }) => kind === "in").length;

  expect(await sees(agents, id)).toEqual(["D"]);
  await give(pages.G, w, id, F.id);
  // The unit goes while its keeper has the conversation open and is writing in it.
  await openTalk(pages.D, id);
  await expect(entryOf(pages.D, "chuoi-cua-A")).toBeVisible();
  await box(pages.D).fill("viết dở");
  await keeper(D.id, E.id);
  await expect(entryOf(pages.D, "chuoi-cua-A"), "still on the screen").toHaveCount(0, {
    timeout: SEEN_MS,
  });
  await expect(box(pages.D), "the words being written are gone").toHaveValue("viết dở");
  await expect(rowOfTalk(pages.D, id), "still in the list").toHaveCount(0, { timeout: SEEN_MS });
  expect(await sees(agents, id), "assignment ended by a transfer").toEqual(["E", "F"]);
  await openTalk(pages.E, id);
  await expect(
    entryOf(pages.E, "chuoi-cua-A"),
    "the new keeper misses what was said",
  ).toBeVisible();

  // Locked, handed over, and the handover undone while they are still locked: it goes back to nobody who works.
  await give(pages.G, w, id, null);
  await member(E, "lock");
  expect(await sees(agents, id)).toEqual([]);
  await atUnassigned(pages.G, id, true);
  const { handover } = (await done(
    await pages.G.request.post("/api/v1/handovers", {
      data: { from: E.id, listingsTo: D.id, contactsTo: D.id },
    }),
    "handover",
  )) as { handover: { id: string } };
  expect(await sees(agents, id)).toEqual(["D"]);
  await atUnassigned(pages.G, id, false);
  await done(await pages.G.request.post(`/api/v1/handovers/${handover.id}/undo`), "undo");
  expect(await sees(agents, id)).toEqual([]);
  await atUnassigned(pages.G, id, true);

  await member(E, "unlock");
  await keeper(E.id, null);
  await atUnassigned(pages.G, id, true);
  await keeper(null, D.id);

  // Whoever it was given to is locked, and has it again once unlocked.
  await give(pages.G, w, id, F.id);
  await member(F, "lock");
  expect(await sees(agents, id)).toEqual(["D"]);
  await member(F, "unlock");
  // Locking ended their session: they sign in again.
  const back = await another(browser, page, F.email);
  expect(await sees({ ...agents, F: back }, id)).toEqual(["D", "F"]);
  await back.context().close();

  // Taken back on the screen while they are locked: once unlocked they have nothing any more.
  await member(F, "lock");
  await openTalk(pages.G, id);
  await expect(charge(pages.G)).toContainText(D.name);
  await giveOnScreen(pages.G, "Không giao cho ai");
  await expect(
    pages.G.getByText("Đã bỏ giao cuộc này.").first(),
    "not taken back from somebody who is locked",
  ).toBeVisible();
  await member(F, "unlock");
  const again = await another(browser, page, F.email);
  expect(await sees({ ...agents, F: again }, id), "not taken back").toEqual(["D"]);
  await again.context().close();
  expect(await entries(), "a message was lost").toBe(1);
});

/** F has pressed «Gửi» while no service takes it; then something happens; then the service is back. */
const waiting = (
  name: string,
  happens: (w: Crew, pages: Record<"D" | "F" | "G" | "Q", Page>, id: string) => Promise<void>,
) =>
  scene(`E5 · tin đang chờ mà ${name}: không đi, có lý do`, 300_000, async (page, w, browser) => {
    const { D, F, G, Q } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    const service = w.startService();
    await w.connect();
    const id = await writes(w, a.user, "chuoi-cua-A");
    const pages = await pagesOf(browser, page, { D, F, G, Q });
    await give(pages.G, w, id, F.id);
    await openTalk(pages.F, id);
    await w.kill(service);
    await send(pages.F, "tin-dang-cho");
    await happens(w, pages, id);
    w.startService();
    await openTalk(page, id);
    await expect(entryOf(page, "tin-dang-cho")).toContainText(STOPPED, { timeout: 60_000 });
    expect(w.calls("send-text"), "sent for somebody who may no longer").toHaveLength(0);
    expect((await w.entries(a.contactId)).map(({ kind }) => kind)).toEqual(["in", "assign", "out"]);
  });
waiting("người gửi bị khoá", async (w, { Q }) => {
  const said = await Q.request.post(`/api/v1/members/${w.F.id}/lock`);
  expect(said.status(), await said.text()).toBe(200);
});
waiting("người gửi bị gỡ khỏi sàn", async (w, { Q }) => {
  // Only somebody locked can be removed.
  for (const step of ["lock", "remove"]) {
    const said = await Q.request.post(`/api/v1/members/${w.F.id}/${step}`);
    expect(said.status(), await said.text()).toBe(200);
  }
});
waiting("người gửi mất vai", async (w, { Q }) => {
  const said = await changeRoles(Q, w, w.F, ["BuyerAgent"]);
  expect(said.status(), await said.text()).toBe(200);
});

scene(
  "E5 · Trưởng nhóm mất vai khi đang mở cuộc: lần gọi kế không đọc, không giao, không gửi",
  300_000,
  async (page, w, browser) => {
    const { G, Q, F } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    w.startService();
    await w.connect();
    const id = await writes(w, a.user, "chuoi-cua-A");
    const pages = await pagesOf(browser, page, { G, Q });
    await openTalk(page, id);
    await box(page).fill("viết dở");
    const said = await changeRoles(pages.Q, w, G, ["BuyerAgent"]);
    expect(said.status(), await said.text()).toBe(200);
    const at = `/conversations/${id}`;
    for (const [method, path, body] of [
      ["GET", at],
      ["POST", `${at}/messages`, { requestId: randomUUID(), text: "chào" }],
      ["POST", `${at}/assignment`, { requestId: randomUUID(), to: F.id, seen: null }],
    ] as const) {
      const answer = await door(page, method, path, body);
      expect([401, 403, 404], `${method} ${path}`).toContain(answer.status);
      expect(answer.text).not.toContain("chuoi-cua-A");
    }
    // Since row ZL-8a a buyer's agent has an inbox of their own buyers: it opens, and this conversation is not in it.
    const own = await door(page, "GET", "/inbox");
    expect(own.status, own.text).toBe(200);
    expect(own.body["conversations"]).toEqual([]);
    for (const word of ["chuoi-cua-A", id, a.contactId]) expect(own.text).not.toContain(word);
    await expect(entryOf(page, "chuoi-cua-A"), "still on the screen").toHaveCount(0, {
      timeout: SEEN_MS,
    });
    await expect(button(page, "Gửi")).toHaveCount(0);
    await allOver(w);
    expect(w.calls("send-text")).toHaveLength(0);
    expect(
      await w.rows("select 1 from conversations where id = $1 and assigned_to is not null", [id]),
    ).toEqual([]);
  },
);

scene(
  "E5 · hai căn mà đổi một, mất vai, gỡ rồi mời lại, lên Trưởng nhóm",
  480_000,
  async (page, w, browser) => {
    const { D, E, F, G, Q } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    const second = await w.unit(D, "SA5 14.02", [a.contactId]);
    w.startService();
    await w.connect();
    const id = await writes(w, a.user, "chuoi-cua-A");
    const pages = await pagesOf(browser, page, { D, E, F, G, Q });
    const agents = { D: pages.D, E: pages.E, F: pages.F };
    const keeper = async (listing: string, from: string | null, to: string | null) =>
      done(
        await pages.G.request.patch(`/api/v1/listings/${listing}/list-agent`, {
          data: { from, to },
        }),
        "keeper",
      );
    const roles = async (who: { id: string }, ...some: string[]) =>
      done(await changeRoles(pages.Q, w, who, some), "roles");

    // One of the two units goes: both keepers have it. The other goes too: only the new one.
    await keeper(a.listing, D.id, E.id);
    expect(await sees(agents, id), "one unit of two").toEqual(["D", "E"]);
    await keeper(second, D.id, E.id);
    expect(await sees(agents, id)).toEqual(["E"]);
    await keeper(a.listing, E.id, D.id);
    await keeper(second, E.id, null);

    // D is no list agent any more, and is still named on the unit.
    await roles(D, "BuyerAgent");
    expect(await sees(agents, id), "a former agent reads it").toEqual([]);
    await atUnassigned(pages.G, id, true);
    await roles(D, "ListAgent");
    expect(await sees(agents, id)).toEqual(["D"]);

    // F is removed and invited again: what was given before is not theirs.
    await give(pages.G, w, id, F.id);
    for (const step of ["lock", "remove"])
      await done(await pages.Q.request.post(`/api/v1/members/${F.id}/${step}`), step);
    await done(
      await pages.Q.request.post("/api/v1/members", {
        data: { name: F.name, email: F.email, roles: ["ListAgent"] },
      }),
      "invited again",
    );
    const back = await another(browser, page, F.email);
    expect(
      await sees({ ...agents, F: back }, id),
      "given before they were removed, and theirs again",
    ).toEqual(["D"]);
    await back.context().close();

    // D leads a team now: what they keep stands in «Của tôi».
    await roles(D, "TeamLead", "ListAgent");
    await pages.D.goto("/inbox?place=mine");
    await expect(rowOfTalk(pages.D, id)).toHaveCount(1, { timeout: SEEN_MS });
  },
);

scene(
  "E5 · người khác đăng nhập ở thẻ khác khi hộp giao đang mở",
  300_000,
  async (page, w, browser) => {
    const { F, G } = w;
    const a = await w.known("A", 1, "SA5 12.08");
    w.startService();
    await w.connect();
    const id = await writes(w, a.user, "chuoi-cua-A");
    await pagesOf(browser, page, { G });
    await openTalk(page, id);
    await box(page).fill("chữ của Trưởng nhóm");
    await charge(page).click();
    await expect(page.getByRole("option", { name: F.name })).toBeVisible({ timeout: SEEN_MS });

    const second = await page.context().newPage();
    await openInbox(second);
    await openAccountMenu(second);
    await second.getByRole("menuitem", { name: "Đăng xuất" }).click();
    await second.waitForURL(/\/login/);
    await signInWithCode(second, F.email);
    // F has no conversation: nothing of the lead's stays in the first tab, and nothing can be given from it.
    await expect(entryOf(page, "chuoi-cua-A"), "the tab of the lead").toHaveCount(0, {
      timeout: SEEN_MS,
    });
    await expect(page.getByRole("option"), "the people of the lead's box").toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Tin nhắn" })).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("chữ của Trưởng nhóm");
    await allOver(w);
    expect(w.calls("send-text"), "sent for the person before").toHaveLength(0);
    expect(await assignmentOf(w, id), "given for the person before").toBeNull();
    await second.close();
  },
);
