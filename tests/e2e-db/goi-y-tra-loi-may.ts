// The machine may refuse, fail, say nothing or be used up: the messages stand there as if it were not (row ZL-6, E6), through the
// screen. A server with no key is measured in tests/goi-y-tra-loi-goi-may.test.ts and tests/db/goi-y-tra-loi-doc.db.test.ts, for
// the dev server of this run has one.
import { expect, type Page } from "@playwright/test";

import type { Scenes } from "./giao-san";
import { another, enter, entryOf, openInbox, rowOf, send } from "./hop-thu-san";
import {
  askDoor,
  callsOf,
  counted,
  desk,
  type Desk,
  ended,
  LOOKED_MS,
  nothingOffered,
  offer,
  type Reads,
  said,
  seller,
  spend,
  turn,
  ty,
} from "./goi-y-tra-loi-san";
import { until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
/** How much later than with reading off a message may stand there. */
const SAME_MS = 200;
const DEAF_MS = 11_000;

const readsOf = async (w: Desk, talk: string) =>
  (
    await w.rows<{ reads: number; state: string }>(
      "select reads, state from owner_reply_suggestions where conversation_id = $1",
      [talk],
    )
  )[0];
/** Nothing on the page says that something went wrong. */
async function quiet(page: Page, what: string) {
  await expect(offer(page), `something is suggested: ${what}`).toHaveCount(0);
  await expect(page.getByRole("log").getByRole("alert"), what).toHaveCount(0);
  await expect(page.locator('[data-slot="reply-block"]'), what).toHaveCount(0);
}

scene("E6 · máy hỏng kiểu nào thì tin vẫn đó và tối đa hai lần đọc", 900_000, async (page, w) => {
  const FAULTS: Record<string, Reads[string]> = {
    "từ chối": { as: "refusal" },
    "lỗi máy": { as: "status", status: 500 },
    "trả rác": { as: "text", text: "khong phai ket qua" },
  };
  await enter(page, w.D.email);
  let paid = 0;
  for (const [n, [what, fault]] of Object.entries(FAULTS).entries()) {
    const a = await seller(w, n + 1, `S1.01-090${n + 1}`);
    const words = `Để 4 tỷ 1 nhé (${what})`;
    w.reads({ [words]: fault });
    const id = await said(w, a, words);
    const before = w.machine.requests.length;
    for (let open = 1; open <= 5; open += 1) {
      await openInbox(page, a);
      await expect(entryOf(page, words), what).toBeVisible();
      await until(
        async () => {
          const row = await readsOf(w, id);
          return row?.state === "failed" && row.reads === Math.min(open, 2);
        },
        `the reading never ended: ${what}, opened ${open} times`,
        LOOKED_MS,
      );
      await quiet(page, what);
    }
    paid += 2;
    expect(w.machine.requests.length - before, `asked too often: ${what}`).toBe(2);
    expect(await counted(w), what).toBe(paid);

    // What was there before this row works as it did.
    await send(page, `Dạ em ghi nhận ${n + 1}`);
    const byHand = await page.request.patch(`/api/v1/listings/${a.listing}`, {
      data: { version: 1, change: { field: "call", outcome: "PriceLowered", listPrice: ty(4.1) } },
    });
    expect(byHand.status(), await byHand.text()).toBe(200);
    expect(await callsOf(w, a.listing), what).toEqual([
      { outcome: "PriceLowered", source: "Call", note: null },
    ]);
  }
  await until(() => w.calls("send-text").length === 3, "a message was not sent", LOOKED_MS);
});

scene(
  "E6 · tin hiện không chờ máy im 11 giây",
  600_000,
  async (page, w) => {
    const TIMES = 5;
    const owners: Awaited<ReturnType<typeof seller>>[] = [];
    for (let n = 1; n <= TIMES * 2; n += 1) {
      const a = await seller(w, n, `S1.01-${1000 + n}`);
      w.zalo.message({ from: a.user, text: `Để 4 tỷ 1 nhé, lần ${n}.` });
      owners.push(a);
    }
    await until(
      async () =>
        (await w.rows("select 1 from conversation_entries where company_id = $1", [w.companyId]))
          .length === owners.length,
      "message lost",
      LOOKED_MS,
    );
    await w.pass(25);
    const deaf: Reads[string] = { as: "wait", ms: DEAF_MS, then: { as: "refusal" } };
    w.reads({ "Để 4 tỷ 1 nhé": deaf });
    await enter(page, w.D.email);
    // The first conversation of a page is built by the dev server; it counts for neither side.
    await rowOf(page, owners[0]!).click();
    await expect(entryOf(page, "lần 1.")).toBeVisible();
    const took = async (n: number) => {
      const from = performance.now();
      await rowOf(page, owners[n - 1]!).click();
      await expect(entryOf(page, `lần ${n}.`)).toBeVisible({ timeout: LOOKED_MS });
      return performance.now() - from;
    };
    // By turns, so that a busy minute of this machine weighs on both.
    const times: Record<"on" | "off", number[]> = { on: [], off: [] };
    for (let n = 2; n <= TIMES * 2; n += 1) {
      const on = n % 2 === 0;
      await turn(w, on);
      times[on ? "on" : "off"].push(await took(n));
      if (on)
        await until(
          () => w.machine.requests.length === times.on.length,
          "the machine was not asked",
          LOOKED_MS,
        );
      await quiet(page, `opened ${n}`);
    }
    const middle = (of: number[]) => [...of].sort((x, y) => x - y)[Math.floor(of.length / 2)]!;
    const [on, off] = [middle(times.on), middle(times.off)];
    console.log(
      `E6: ${Math.round(on)} ms with the machine deaf, ${Math.round(off)} ms with reading off`,
    );
    expect(on - off, "thread waits for the model").toBeLessThan(SAME_MS);
  },
  { reading: false },
);

scene("E6 · hết lượt trong ngày và đang tắt thì không gọi", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  await said(w, a, "Để 4 tỷ 1 nhé em");
  await enter(page, w.D.email);
  for (const [what, set] of [
    ["used up", () => spend(w, 200)],
    ["turned off", () => turn(w, false)],
  ] as const) {
    await set();
    await openInbox(page, a);
    await expect(entryOf(page, "Để 4 tỷ 1")).toBeVisible();
    await nothingOffered(page, w, what);
    await quiet(page, what);
    expect(w.machine.requests, `over the daily cap: ${what}`).toEqual([]);
  }
  // The same reply is read once it may be: nothing else stood in the way.
  await turn(w, true);
  await spend(w, 199);
  await openInbox(page, a);
  await expect(offer(page)).toBeVisible({ timeout: LOOKED_MS });
  expect(await counted(w)).toBe(200);
});

scene("E6 · hai mươi cuộc mở cùng lúc khi còn một lượt", 600_000, async (page, w) => {
  const MANY = 20;
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  for (let n = 1; n <= MANY; n += 1) {
    const a = await seller(w, n, `S1.01-${1000 + n}`);
    w.zalo.message({ from: a.user, text: "Để 4 tỷ 1 nhé" });
  }
  const talks = () =>
    w.rows<{ id: string }>(
      `select v.id from conversations v where v.company_id = $1
          and exists (select 1 from conversation_entries e where e.conversation_id = v.id and e.kind = 'in')`,
      [w.companyId],
    );
  await until(async () => (await talks()).length === MANY, "message lost", LOOKED_MS);
  await w.pass(25);
  await enter(page, w.D.email);
  await spend(w, 199);
  const answers = await Promise.all((await talks()).map(({ id }) => askDoor(page, id)));
  for (const { status, text } of answers) expect(status, text).toBe(200);
  expect(w.machine.requests, "over the daily cap").toHaveLength(1);
  expect(await counted(w), "over the daily cap").toBe(200);
  expect(answers.filter(({ body }) => body["suggestion"])).toHaveLength(1);
});

scene("E6 · hai người mở cùng một câu trả lời", 300_000, async (page, w, browser) => {
  const a = await seller(w, 1, "S1.01-0905");
  await w.unit(w.E, "S2.05-1508", [a.contactId], { price: ty(5) });
  w.reads({ "giữ giá": ["PriceKept"] });
  await said(w, a, "Chị vẫn giữ giá nhé");
  await enter(page, w.D.email);
  const theirs = await another(browser, page, w.E.email);
  await Promise.all([openInbox(page, a), openInbox(theirs, a)]);
  for (const one of [page, theirs])
    await expect(offer(one), "one of them sees nothing").toBeVisible({ timeout: LOOKED_MS });
  expect(w.machine.requests, "read twice").toHaveLength(1);
  expect(await counted(w)).toBe(1);
});

scene("E6 · một loạt tin có hai lần ngừng thì đọc hai lần", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "chưa quyết": ["none"], "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  const id = await said(w, a, "Chào em", "Chị còn chưa quyết");
  await enter(page, w.D.email, a);
  await ended(w, id, "none", "never read");
  await said(w, a, "Chị nghĩ rồi", "căn này", "để 4 tỷ 1 nhé");
  await openInbox(page, a);
  await expect(offer(page)).toContainText("Hạ giá: 4,2 tỷ còn 4,1 tỷ", { timeout: LOOKED_MS });
  expect(w.machine.requests).toHaveLength(2);
  expect(await counted(w), "over the daily cap").toBe(2);
});
