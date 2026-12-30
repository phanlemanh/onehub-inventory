// The machine may refuse, fail, say nothing or be used up: the messages stand there as if it were not (row ZL-6, E6), through the
// screen. A server with no key is measured in tests/goi-y-tra-loi-goi-may.test.ts and tests/db/goi-y-tra-loi-doc.db.test.ts, for
// the dev server of this run has one.
import { expect, type Page, type Request } from "@playwright/test";

import { OWN_PRESS_MS } from "../../src/components/candidate/own-press";
import type { Scenes } from "./giao-san";
import { another, enter, entryOf, openInbox, rowOf, send } from "./hop-thu-san";
import {
  askDoor,
  callByHand,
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
  wordsIn,
} from "./goi-y-tra-loi-san";
import { until } from "./zalo-san";

export const SCENES: Scenes = {};
const scene = desk(SCENES);
/** How much later than with reading off a message may stand there. */
const SAME_MS = 200;
/**
 * How long a row of the list may keep a press waiting. Playwright tries again after 0, 20, 120, 220, 720 and 1220 ms: a busy
 * machine may lose one half second. Where every owner is known, the latest of 60 presses landed after 54 ms (30 December).
 */
const PRESS_MS = 1_000;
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
  // Anywhere on it; the one of Next.js says the name of the page to a screen reader.
  await expect(
    page.locator("[role=alert]:not(#__next-route-announcer__)").filter({ hasText: /\S/ }),
    what,
  ).toHaveCount(0);
  await expect(page.locator('[data-slot="reply-block"]'), what).toHaveCount(0);
}

/**
 * How long after the next press the words stand in the conversation, by the clock of the page and looked for at every frame.
 * `toBeVisible` looks after 0, 20, 70, 170, 270 and 770 ms, then every 500: past the fifth look a few milliseconds more read as
 * half a second. Called before the press; what it gives is asked for once the words are there. `at`: when the press landed.
 */
async function nextPress(page: Page, words: string) {
  const seen = await page.evaluateHandle((text) => {
    const isThere = () =>
      [...document.querySelectorAll("[role=log] [data-kind]")].some(
        (line) =>
          line.textContent.includes(text) &&
          line.getClientRects().length > 0 &&
          line.checkVisibility({ visibilityProperty: true }),
      );
    return {
      shown: new Promise<{ at: number; ms: number }>((tell) => {
        const pressed = ({ timeStamp }: Event) => {
          const look = () => {
            if (!isThere()) return void requestAnimationFrame(look);
            const at = Math.round(performance.timeOrigin + timeStamp);
            tell({ at, ms: Math.round(performance.now() - timeStamp) });
          };
          look();
        };
        addEventListener("pointerdown", pressed, { capture: true, once: true });
      }),
    };
  }, words);
  return () => seen.evaluate(({ shown }) => shown);
}

/** The ways of one round. Inside the rounds none comes right after the same other one twice, so what one leaves behind is spread. */
const inTurn = (ways: string[], round: number) =>
  [0, 5, 1, 4, 2, 3].map((place) => ways[(place + round) % ways.length]!);

/** A line that asks nothing is sent, and a call is written down by hand, both on the screen. */
async function asBefore(
  page: Page,
  w: Desk,
  what: string,
  listing: string,
  line = "Dạ em ghi nhận ạ",
) {
  await send(page, line);
  await callByHand(page, w, listing, what);
}

scene("E6 · máy hỏng kiểu nào thì tin vẫn đó và tối đa hai lần đọc", 900_000, async (page, w) => {
  const FAULTS: Record<string, Reads[string]> = {
    "từ chối": { as: "refusal" },
    "lỗi máy": { as: "status", status: 500 },
    "trả rác": { as: "text", text: "khong phai ket qua" },
    "im 11 giây": { as: "wait", ms: DEAF_MS, then: { as: "refusal" } },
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
    await asBefore(page, w, what, a.listing);
  }
  await until(() => w.calls("send-text").length === 4, "a message was not sent", LOOKED_MS);
});

scene(
  "E6 · tin hiện không chờ máy im 11 giây",
  1_200_000,
  async (page, w) => {
    const TIMES = 5;
    /** How the machine may fail, and the two ways it is not asked at all; `null` is reading off, beside which each is held. */
    const WAYS: Record<string, Reads[string] | "spent" | null> = {
      off: null,
      deaf: { as: "wait", ms: DEAF_MS, then: { as: "refusal" } },
      refuses: { as: "refusal" },
      "answers 500": { as: "status", status: 500 },
      "says rubbish": { as: "text", text: "khong phai ket qua" },
      "used up": "spent",
    };
    // By turns, so that a busy minute of this machine weighs on all of them, and in another order each time: a reading that is
    // still running when the next conversations open weighs on no one way alone.
    const turns = Array.from({ length: TIMES }, (_, round) =>
      inTurn(Object.keys(WAYS), round),
    ).flat();
    const words = (n: number) => `Để 4 tỷ 1 nhé, lần ${n}.`;
    // The first conversation of a page is built by the dev server; it counts for no side.
    const owners: Awaited<ReturnType<typeof seller>>[] = [];
    for (const [n, way] of ["off", ...turns].entries()) {
      const a = await seller(w, n + 1, `S1.01-${1001 + n}`);
      const is = WAYS[way];
      if (is && is !== "spent") w.reads({ [words(n)]: is });
      w.zalo.message({ from: a.user, text: words(n) });
      owners.push(a);
    }
    await until(
      async () =>
        (await w.rows("select 1 from conversation_entries where company_id = $1", [w.companyId]))
          .length === owners.length,
      "message lost",
      LOOKED_MS,
    );
    // A list agent sees a conversation once its owner is known (app.my_conversations), at the next read of the list, 15 seconds
    // apart. The service finds out who wrote one after the other, about two seconds each: before that there is no row to press.
    await until(
      async () =>
        (
          await w.rows(
            "select 1 from conversations where company_id = $1 and contact_id = any($2)",
            [w.companyId, owners.map((a) => a.contactId)],
          )
        ).length === owners.length,
      "an owner was not recognised",
      3 * LOOKED_MS,
    );
    await w.pass(25);
    await enter(page, w.D.email);
    await rowOf(page, owners[0]!).click();
    await expect(entryOf(page, words(0))).toBeVisible();
    /** From the press, and from when the person was about to press. */
    const times: Record<string, { shown: number; whole: number }[]> = {};
    /** Of which conversations the machine was asked, in turn. */
    const read = () => [
      ...new Set(w.machine.requests.map((one) => /lần \d+/.exec(wordsIn(one).said.join(" "))?.[0])),
    ];
    const asked: string[] = [];
    // What the page itself asks of the suggestion, and has no answer to yet.
    const open: Request[] = [];
    let ended = 0;
    const done = (one: Request) => {
      const at = open.indexOf(one);
      if (at < 0) return;
      open.splice(at, 1);
      ended += 1;
    };
    page.on("request", (one) => {
      if (one.method() === "POST" && /\/conversations\/[^/]+\/reply$/.test(one.url()))
        open.push(one);
    });
    page.on("requestfinished", done);
    page.on("requestfailed", done);
    for (const [i, way] of turns.entries()) {
      const n = i + 1;
      await spend(w, WAYS[way] === "spent" ? 200 : 1);
      await turn(w, way !== "off");
      const before = ended;
      // Rows of the list come up at one place as it scrolls: a press there right after the last one is a double click
      // (second-press.ts), and opens nothing.
      await page.waitForTimeout(OWN_PRESS_MS);
      const shown = await nextPress(page, words(n));
      const waiting = open.length;
      const from = Date.now();
      await rowOf(page, owners[n]!).click();
      await expect(entryOf(page, words(n))).toBeVisible({ timeout: LOOKED_MS });
      const { at, ms } = await shown();
      const late = at - from;
      (times[way] ??= []).push({ shown: ms, whole: late + ms });
      console.log(`E6, ${n} ${way}: ${ms} ms, pressed after ${late}, ${waiting} unanswered`);
      expect(late, `a row cannot be pressed: ${way}, opened ${n}`).toBeLessThan(PRESS_MS);
      if (way !== "off" && way !== "used up") {
        asked.push(`lần ${n}`);
        await expect
          .poll(read, { message: `not asked, or asked for another: ${way}`, timeout: LOOKED_MS })
          .toEqual(asked);
      }
      // What the page asks while there is nothing to spend is answered before the readings of the day are given back.
      else
        await expect
          .poll(() => [open.length, ended > before], {
            message: `the page still waits for an answer: ${way}`,
            timeout: LOOKED_MS,
            intervals: [500],
          })
          .toEqual([0, true]);
      await quiet(page, `${way}, opened ${n}`);
    }
    expect(read(), "asked while off or used up").toEqual(asked);
    // The dev server mounts a page twice, and the second one asks again where the first reading failed. Never a third time.
    expect(w.machine.requests.length, "asked too often").toBeLessThanOrEqual(2 * asked.length);
    const middle = (of: number[]) => [...of].sort((x, y) => x - y)[Math.floor(of.length / 2)]!;
    for (const from of ["shown", "whole"] as const) {
      const said = Object.entries(times).map(
        ([way, of]) => [way, middle(of.map((one) => one[from]))] as const,
      );
      console.log(`E6, ${from}: ${said.map(([way, ms]) => `${way} ${ms} ms`).join(", ")}`);
      const off = middle(times["off"]!.map((one) => one[from]));
      for (const [way, ms] of said)
        expect(ms - off, `thread waits for the model: ${way}, ${from}`).toBeLessThan(SAME_MS);
    }
  },
  { reading: false },
);

scene("E6 · hết lượt trong ngày và đang tắt thì không gọi", 420_000, async (page, w) => {
  const a = await seller(w, 1, "S1.01-0905");
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"] });
  // One for each turn: the same call on the same unit within minutes is asked about before it is kept once more.
  const others = [
    await w.unit(w.D, "S1.01-1203", [a.contactId], { price: ty(4.2) }),
    await w.unit(w.D, "S1.01-1204", [a.contactId], { price: ty(4.2) }),
  ] as const;
  await said(w, a, "Để 4 tỷ 1 nhé em");
  await enter(page, w.D.email);
  for (const [what, set, line, other] of [
    ["used up", () => spend(w, 200), "Dạ em ghi nhận ạ", others[0]],
    ["turned off", () => turn(w, false), "Dạ được ạ, em cảm ơn chị", others[1]],
  ] as const) {
    await set();
    await openInbox(page, a);
    await expect(entryOf(page, "Để 4 tỷ 1")).toBeVisible();
    await nothingOffered(page, w, what);
    await quiet(page, what);
    expect(w.machine.requests, `over the daily cap: ${what}`).toEqual([]);
    // Another unit of this owner takes the call, so that the reply still says something new of the first.
    await asBefore(page, w, what, other, line);
  }
  await until(() => w.calls("send-text").length === 2, "a message was not sent", LOOKED_MS);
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
      `select v.id from conversations v where v.company_id = $1 and v.contact_id is not null
          and exists (select 1 from conversation_entries e where e.conversation_id = v.id and e.kind = 'in')`,
      [w.companyId],
    );
  await until(
    async () => (await talks()).length === MANY,
    "an owner was not recognised",
    LOOKED_MS,
  );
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
  // The second reading has the whole reply, the first words with it: what they came to in the end is looked for first.
  w.reads({ "4 tỷ 1": ["PriceLowered", "4 tỷ 1"], "chưa quyết": ["none"] });
  const id = await said(w, a, "Chào em", "Chị còn chưa quyết");
  await enter(page, w.D.email, a);
  await ended(w, id, "none", "never read");
  await said(w, a, "Chị nghĩ rồi", "căn này", "để 4 tỷ 1 nhé");
  await openInbox(page, a);
  await expect(offer(page)).toContainText("Hạ giá: 4,2 tỷ còn 4,1 tỷ", { timeout: LOOKED_MS });
  expect(w.machine.requests.map((one) => wordsIn(one).said)).toEqual([
    ["Chào em", "Chị còn chưa quyết"],
    ["Chào em", "Chị còn chưa quyết", "Chị nghĩ rồi", "căn này", "để 4 tỷ 1 nhé"],
  ]);
  expect(await counted(w), "over the daily cap").toBe(2);
});
