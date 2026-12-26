// Given by hand on top of the unit, step by step, in the browsers of D, E, F and two team leads (row ZL-3, E4). Who sees the
// conversation after each step is written here from the criterion.
import { expect, type Page } from "@playwright/test";

import {
  assignmentOf,
  charge,
  give,
  giveOnScreen,
  into,
  letGo,
  listOf,
  openTalk,
  pagesOf,
  rowOfTalk,
  type Scenes,
  SEEN_MS,
  writes,
  written,
} from "./giao-san";
import { door, entryOf, noteBox, openInbox, send, tab } from "./hop-thu-san";
import { button } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);
const sees = async (pages: Record<string, Page>, id: string) => {
  const who: string[] = [];
  for (const [name, page] of Object.entries(pages))
    if ((await listOf(page)).includes(id)) who.push(name);
  return who;
};

scene("E4 · giao, giao tiếp, bỏ giao, nhận căn trống", 420_000, async (page, w, browser) => {
  const { D, E, F, G } = w;
  const N = await w.person("ListAgent", "N");
  const a = await w.known("A", 1, "SA5 12.08");
  const free = await w.unit(D, "S2 03.11", [a.contactId]);
  await letGo(w, free);
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "tin-truoc-luc-giao");
  for (const text of ["tin-thu-hai", "tin-thu-ba"]) await writes(w, a.user, text);
  const pages = await pagesOf(browser, page, { D, E, F, N, G });
  const agents = { D: pages.D, E: pages.E, F: pages.F, N: pages.N };

  await openInbox(page, a);
  await tab(page, "Ghi chú nội bộ").click();
  await noteBox(page).fill("ghi-chu-truoc-luc-giao");
  await button(page, "Lưu ghi chú").click();
  await expect(entryOf(page, "ghi-chu-truoc-luc-giao")).toBeVisible();
  expect(await sees(agents, id), "given to nobody: whoever keeps the unit").toEqual(["D"]);
  await openTalk(pages.G, id);
  await expect(charge(pages.G)).toContainText(D.name);

  /** The clock of the database, before and after each time it is given. */
  const at: number[] = [];
  const clock = async () =>
    void at.push(
      (await w.rows<{ ms: number }>("select extract(epoch from now())::float8 * 1000 as ms"))[0]!
        .ms,
    );
  // F waits at the list, and it comes without the page being loaded again.
  await openInbox(pages.F);
  await pages.F.evaluate(() => void Object.assign(window, { sameLoad: true }));
  await clock();
  await giveOnScreen(pages.G, F.name);
  await expect(pages.G.getByText(`Đã giao cuộc này cho ${F.name}.`).first()).toBeVisible();
  await clock();
  await expect(rowOfTalk(pages.F, id), "not seen within 30 seconds").toBeVisible({
    timeout: SEEN_MS,
  });
  await expect(rowOfTalk(pages.F, id)).toContainText(`${G.name} giao cho bạn`);
  expect(await pages.F.evaluate(() => "sameLoad" in window), "the page was loaded again").toBe(
    true,
  );
  expect(await sees(agents, id), "keeper lost the conversation").toEqual(["D", "F"]);

  await rowOfTalk(pages.F, id).click();
  for (const text of [
    "tin-truoc-luc-giao",
    "ghi-chu-truoc-luc-giao",
    `${G.name} giao cuộc này cho ${F.name}`,
  ])
    await expect(pages.F.getByRole("log"), "history is missing").toContainText(text);
  // Every message by its id, as the keeper reads them: the newest alone would look the same in the list.
  const read = async (whose: Page) =>
    ((await door(whose, "GET", `/conversations/${id}`)).body["entries"] as { id: string }[]).map(
      (entry) => entry.id,
    );
  const all = await read(page);
  expect(all.length, "three messages, a note and the assignment").toBeGreaterThanOrEqual(5);
  expect(await read(pages.F), "history is missing").toEqual(all);
  await expect(rowOfTalk(pages.F, id)).not.toContainText("giao cho bạn", { timeout: SEEN_MS });
  await send(pages.F, "tra-loi-cua-F");
  await expect(entryOf(pages.F, "tra-loi-cua-F")).toContainText("Đã chuyển", { timeout: SEEN_MS });
  await button(pages.F, "Xong").click();
  await expect(button(pages.F, "Mở lại")).toBeVisible();
  await button(pages.F, "Mở lại").click();
  await expect(
    page.getByRole("textbox", { name: /^(Tin nhắn|Ghi chú)/ }),
    "keeper lost the conversation",
  ).toBeVisible();

  await clock();
  await giveOnScreen(pages.G, E.name);
  await expect(charge(pages.G)).toContainText(E.name);
  await clock();
  expect(await sees(agents, id), "given on: F has it no more").toEqual(["D", "E"]);
  await expect(pages.F.getByText("Cuộc này không còn là của bạn.").first()).toBeVisible({
    timeout: SEEN_MS,
  });

  // An agent takes the unit nobody keeps: they have the conversation by it, and the assignment stands.
  const claimed = await pages.N.request.post(`/api/v1/listings/${free}/claim`);
  expect(claimed.status(), await claimed.text()).toBe(200);
  expect(await sees(agents, id), "assignment ended by a claim").toEqual(["D", "E", "N"]);

  await clock();
  await giveOnScreen(pages.G, "Không giao cho ai");
  await expect(pages.G.getByText("Đã bỏ giao cuộc này.").first()).toBeVisible();
  await clock();
  expect(await sees(agents, id)).toEqual(["D", "N"]);

  const lines = await w.rows<{ by: string; to: string | null; ms: number }>(
    `select author_name as by, about_name as to, extract(epoch from arrived_at)::float8 * 1000 as ms
       from conversation_entries where conversation_id = $1 and kind = 'assign' order by seq`,
    [id],
  );
  expect(
    lines.map(({ by, to }) => ({ by, to })),
    "one line for each time",
  ).toEqual([F.name, E.name, null].map((to) => ({ by: G.name, to })));
  for (const [n, { ms }] of lines.entries())
    expect(ms >= at[2 * n]! && ms <= at[2 * n + 1]!, `line ${n + 1} at another hour`).toBe(true);
});

scene("E4 · hai người giao cùng lúc, và hoàn tác muộn", 300_000, async (page, w, browser) => {
  const { D, E, F, G } = w;
  const G2 = await w.person("TeamLead", "G2");
  const a = await w.known("A", 1, "SA5 12.08");
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const pages = await pagesOf(browser, page, { D, G, G2, E, F });
  const agents = { D: pages.D, E: pages.E, F: pages.F };
  await openTalk(pages.G, id);
  await openTalk(pages.G2, id);

  // Both have chosen before either reads what the other did: the second answer is held to the version it saw.
  await charge(pages.G2).click();
  const second = pages.G2.getByRole("option", { name: E.name });
  await expect(second).toBeVisible();
  await give(pages.G, w, id, F.id);
  const first = await assignmentOf(w, id);
  await second.click();
  await expect(
    pages.G2.getByText(`${G.name} vừa giao cuộc này cho ${F.name}.`).first(),
    "second assignment overwrote the first",
  ).toBeVisible();
  expect(await assignmentOf(w, id), "second assignment overwrote the first").toBe(first);
  await expect(charge(pages.G2)).toContainText(F.name);
  expect(await sees(agents, id), "the one who came second gave it too").toEqual(["D", "F"]);

  // G gives it to E on the screen, G2 gives it on; the undo that is still there changes nothing and says whose it is.
  await expect(charge(pages.G)).toContainText(F.name, { timeout: SEEN_MS });
  await giveOnScreen(pages.G, E.name);
  await expect(button(pages.G, "Hoàn tác")).toBeVisible();
  await give(pages.G2, w, id, F.id);
  const before = await written(w);
  await button(pages.G, "Hoàn tác").click();
  await expect(
    pages.G.getByText(`${G2.name} vừa giao cuộc này cho ${F.name}.`).first(),
    "an undo over somebody else's assignment",
  ).toBeVisible();
  // Who has the page open is written down all the time; the conversation and its lines are not.
  const after = await written(w);
  expect([after[0], after[1]], "a late undo changed something").toEqual([before[0], before[1]]);
  expect(await sees(agents, id), "a late undo changed who has it").toEqual(["D", "F"]);
});
