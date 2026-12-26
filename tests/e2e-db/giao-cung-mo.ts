// Two people have one conversation open, on the real clock (row ZL-3, E8): each is told within 15 seconds, and no longer a minute
// after the other is gone.
import { expect, type Page } from "@playwright/test";

import { into, listOf, openTalk, pagesOf, type Scenes, SEEN_MS, writes } from "./giao-san";
import { box, door, entryOf, openInbox, send } from "./hop-thu-san";
import { button } from "./zalo-san";

const TOLD_MS = 15_000;
const GONE_MS = 60_000;
export const SCENES: Scenes = {};
const scene = into(SCENES);
const line = (page: Page, name: string) =>
  page.getByText(`${name} cũng đang mở cuộc trò chuyện này.`);

scene("E8 · hai người cùng mở một cuộc", 600_000, async (page, w, browser) => {
  const { D, E, G, Q } = w;
  const a = await w.known("A", 1, "SA5 12.08");
  await w.known("B", 2, "T1 01.01", E);
  w.startService();
  await w.connect();
  const id = await writes(w, a.user, "chuoi-cua-A");
  const pages = await pagesOf(browser, page, { D, E, G, Q });

  await openInbox(page, a);
  await openTalk(pages.G, id);
  // Both at once: one after the other, the second would have twice the time.
  await Promise.all([
    expect(line(pages.G, D.name).first(), "G is not told of D").toBeVisible({ timeout: TOLD_MS }),
    expect(line(page, G.name).first(), "D is not told of G").toBeVisible({ timeout: TOLD_MS }),
  ]);

  await box(pages.G).fill("chữ G đang viết dở\ndòng hai");
  await send(page, "tin-cua-D");
  await expect(entryOf(pages.G, "tin-cua-D")).toBeVisible({ timeout: SEEN_MS });
  await expect(box(pages.G), "the words being written changed").toHaveValue(
    "chữ G đang viết dở\ndòng hai",
  );

  // Somebody who may not read the conversation hears no name, and is not written down.
  const outsider = await door(pages.E, "POST", `/conversations/${id}/here`, {});
  expect(outsider.status).toBe(404);
  expect(outsider.text, "a name to somebody who may not read it").not.toContain(D.name);
  expect(await listOf(pages.E)).not.toContain(id);

  // The tab is closed.
  await page.goto("about:blank");
  await expect(line(pages.G, D.name), "ghost viewer").toHaveCount(0, { timeout: GONE_MS });
  // The network is gone, and nobody can say good-bye.
  await openInbox(page, a);
  await expect(line(pages.G, D.name).first()).toBeVisible({ timeout: TOLD_MS });
  await page.context().setOffline(true);
  await expect(line(pages.G, D.name), "ghost viewer").toHaveCount(0, { timeout: GONE_MS });
  await page.context().setOffline(false);
  await openInbox(page, a);
  await expect(line(pages.G, D.name).first()).toBeVisible({ timeout: TOLD_MS });
  // The right is gone: the next time G asks, D is not among them.
  await w.handOver(a.listing, E);
  const asked = await door(pages.G, "POST", `/conversations/${id}/here`, {});
  expect(asked.body["others"], "somebody who may no longer read it is named").not.toContain(D.name);

  // The admin opens it ten times: one row for one person, and no history of who looked.
  for (let n = 0; n < 10; n += 1) await openTalk(pages.Q, id);
  const here = () =>
    w.rows<{ user_id: string; times: number }>(
      "select user_id, count(*)::int as times from conversation_viewers where conversation_id = $1 group by user_id",
      [id],
    );
  // Being here is told once the page stands, and again with the next beat when the good-bye of the opening before came later.
  await expect
    .poll(async () => (await here()).some((row) => row.user_id === Q.id), {
      message: "the admin is not written down",
      timeout: TOLD_MS,
    })
    .toBe(true);
  for (const { times } of await here()) expect(times, "a history of who looked").toBe(1);
  await expect(button(pages.Q, "Gửi")).toBeVisible();
});
