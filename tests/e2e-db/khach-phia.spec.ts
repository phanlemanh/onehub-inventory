// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E12), signed in, on the lane's Postgres, with the real service in front of the fake
// Zalo: somebody who sells through D and buys through K writes, and the team lead says what a line is about. The whole
// table of senders, lines and readers is measured in tests/db/khach-phia.db.test.ts.
import { expect, test } from "@playwright/test";

import { signInWithCode } from "./dang-nhap-vai";
import { openTalk } from "./giao-san";
import { another, door, entryOf, openInbox } from "./hop-thu-san";
import { openContact, panel, LOOK, result, SOON } from "./ket-ban-san";
import { buyersWorld, SEEN } from "./khach-san";

const WAITS = "Có tin mới, Trưởng nhóm đang xem.";
const world = buyersWorld();
const { at } = world;

test("the team lead places a line: D has it within 30 seconds, loses it when it moves, and K hears of nothing", async ({
  page,
  browser,
}) => {
  const P = await world.buyer(61, world.K, at.w.D);
  await signInWithCode(page, world.lead.email);
  await openContact(page, P.name);
  await panel(page).getByRole("button", { name: LOOK, exact: true }).click();
  await expect(result(page)).toContainText(P.zalo, SOON);
  const talk = await world.wrote(P, "[lời chưa rõ phía]");
  await openTalk(page, talk);
  const line = entryOf(page, "[lời chưa rõ phía]");
  await expect(line).toBeVisible(SEEN);
  const about = (name: string) => page.getByRole("button", { name, exact: true });

  const D = await another(browser, page, at.w.D.email);
  const K = await another(browser, page, world.K.email);
  await openInbox(D, { contactId: P.contact });
  await expect(D.getByText(WAITS).first()).toBeVisible(SEEN);
  await expect(D.getByText("[lời chưa rõ phía]")).toHaveCount(0);

  await about("Về căn đang bán").click();
  await expect(about("Về căn đang bán")).toHaveAttribute("aria-pressed", "true");
  await expect(entryOf(D, "[lời chưa rõ phía]")).toBeVisible(SEEN);
  await expect(D.getByText(WAITS)).toHaveCount(0);

  await about("Về việc mua").click();
  await expect(about("Về việc mua")).toHaveAttribute("aria-pressed", "true");
  await expect(D.getByText("[lời chưa rõ phía]")).toHaveCount(0, SEEN);

  // While P owns a unit, K is told neither of the line nor that somebody is looking at it.
  for (const path of ["/inbox", `/inbox/${P.contact}`]) {
    const { text } = await door(K, "GET", path);
    for (const told of [talk, "chưa rõ phía", "đang xem", "beingRead"])
      expect(text, `${path} tells K`).not.toContain(told);
  }
  await Promise.all([D, K].map((reader) => reader.context().close()));
});
