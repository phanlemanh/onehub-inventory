// Row ZL-2: every sentence of the inbox, held against the state table the owner approved (design.md, part 3).
import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import type { ChannelState, EntryView, NotSentReason, SendBlock } from "../../conversation";
import type { NotDone } from "../../service-protocol";
import {
  blockSentence,
  bodySentence,
  dayName,
  entryLine,
  gapSentence,
  INBOX_COPY,
  lookupSentence,
  noFindSentence,
  notConnectedSentence,
  notSentSentence,
  rowTime,
  unitsLine,
} from "./copy";
import type { Lookup } from "./use-inbox";

const tableOf = (row: string) =>
  readFileSync(`_acceptance/${row}/design.md`, "utf8")
    .split("<!-- <<<UX-STATE-TABLE -->")[1]!
    .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
const table = tableOf("hop-thu-doc-va-tra-loi");
const inTable = (sentence: string) => expect(table).toContain(sentence);
/** Row ZL-3 lets more people read and look up, so it says the locked states anew, each for whoever may look up and may not. */
const LOCKED = tableOf("hop-thu-giao-va-quyen");
/** Row ZL-4 has the sentence for a service that is older than the product: the table of ZL-2 has no row for it. */
const ofPeople = readFileSync("_acceptance/so-co-zalo-va-ket-ban/design.md", "utf8");

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const NOW = new Date("2026-12-24T05:00:00.000Z"); // 12:00 in Vietnam
const AT = "2026-12-24T01:12:00.000Z"; // 08:12
const LOST: ChannelState = { state: "lost", since: AT };
const EXPIRED: ChannelState = { state: "expired", since: AT, admins: ["[Tên]"] };
const NONE: ChannelState = { state: "not-connected", admins: ["[Tên]"] };

describe("the sentences of the state table, word for word", () => {
  it("those that never change", () => {
    const C = INBOX_COPY;
    for (const sentence of [
      C.notConnected,
      C.none,
      C.nothingHere,
      C.noMatch,
      C.noMatchWhy,
      C.sending,
      C.delivered,
      C.resend,
      C.reopen,
      C.unclear,
      C.held,
      C.others,
      C.finding,
      C.find,
      C.foundSilent,
      C.dayFull,
      C.dayFullTomorrow,
      C.noLongerMine,
      C.cannotResend,
      C.tooLong,
      C.blank,
      C.noPrice,
      C.notConfirmed,
      C.unitsTitle,
    ])
      inTable(sentence);
  });

  // A reason added to the type and not here does not compile, nor one the service may give (`NotDone`).
  const NOT_SENT: Record<NotSentReason | NotDone, true> = {
    refused: true,
    offline: true,
    waited: true,
    "not-allowed": true,
    "wrong-account": true,
    unsupported: true,
    "number-changed": true,
    locked: true,
    "unit-moved": true,
  };
  it("every reason the database writes on a message that did not go has its words", () => {
    // The last body of a function in the migrations is the one that runs.
    const bodyOf = (name: string) =>
      readdirSync("db/migrations")
        .sort()
        .flatMap((file) => [
          ...readFileSync(`db/migrations/${file}`, "utf8").matchAll(
            new RegExp(`function app\\.${name}\\([^]*?\\$f\\$;`, "g"),
          ),
        ])
        .at(-1)![0];
    const refused = [...bodyOf("messaging_refusal").matchAll(/return '([a-z-]+)'/g)];
    const written = /case v_why (when [^]*?) end\b/.exec(bodyOf("messaging_service_work"))![1]!;
    const instead = new Map(
      [...written.matchAll(/when '([a-z-]+)' then (?:'([a-z-]+)'|null)/g)].map((m) => [m[1], m[2]]),
    );
    const reasons = refused.map(([, why]) => (instead.has(why) ? instead.get(why) : why));
    expect(reasons).toEqual(expect.arrayContaining(["not-allowed", "wrong-account", "locked"]));
    for (const why of reasons)
      expect(notSentSentence(why as NotSentReason | undefined), why).not.toContain("undefined");
  });
  it.each(Object.keys(NOT_SENT) as NotSentReason[])("not sent: %s", (why) => {
    // Row ZL-3: whoever reads this may be somebody else than the sender, whose right may never have come from a unit.
    if (why === "not-allowed")
      return expect(notSentSentence(why)).toBe(
        "Chưa đi: Người gửi không còn quyền nhắn ở cuộc này.",
      );
    if (why === "locked") return expect(notSentSentence(why)).toBe("Chưa đi.");
    // Row ZL-5: a question about a unit that had another keeper or another owner when it was about to go.
    if (why === "unit-moved")
      return expect(notSentSentence(why)).toBe(
        `Chưa đi: ${LABELS.Unit.pref} này đã đổi người giữ hoặc đổi chủ nhà.`,
      );
    const [head, reason] = notSentSentence(why).split(": ");
    inTable(`«${head}:»`);
    if (why === "unsupported") expect(ofPeople).toContain(`«${reason}»`);
    else inTable(`«${reason}»`);
  });
  it("not sent, and nobody said why: only that", () => {
    expect(notSentSentence(undefined)).toBe("Chưa đi.");
  });

  it.each([
    ["number-changed", `Số của chủ nhà đã đổi. Tìm lại trên ${ZALO} trước khi gửi.`, true],
    ["number-changed", `Số của chủ nhà đã đổi. Nhờ ${LABELS.TeamLead.pref} tìm lại.`, false],
    [
      "old-account",
      `Cuộc này thuộc số ${ZALO} trước của sàn. Gọi chủ nhà, hoặc tìm lại trên ${ZALO}.`,
      true,
    ],
    [
      "old-account",
      `Cuộc này thuộc số ${ZALO} trước của sàn. Gọi chủ nhà, hoặc nhờ ${LABELS.TeamLead.pref} tìm lại.`,
      false,
    ],
  ] as const)("cannot send: %s, «%s»", (block, says, mayFind) => {
    const who = mayFind ? { find: { phones: 1, version: 1 } } : {};
    expect(blockSentence(block, { state: "connected" }, NOW, who)).toBe(says);
    expect(LOCKED).toContain(`«${says}»`);
  });
  it("cannot send: the words around a name and an hour", () => {
    expect(blockSentence("lost", LOST, NOW)).toBe(
      `${ZALO} của sàn mất kết nối từ 08:12, đang tự nối lại. Chữ bạn viết còn nguyên, nối xong thì gửi được.`,
    );
    expect(blockSentence("expired", EXPIRED, NOW)).toBe(
      `${ZALO} của sàn đã hết phiên. Nhờ ${LABELS.CompanyAdmin.pref} [Tên] quét lại mã ở ${LABELS.Settings.pref} › ${ZALO} của sàn.`,
    );
    expect(blockSentence("not-connected", NONE, NOW)).toBe(
      `${LABELS.Company.pref} chưa nối ${ZALO}. ${notConnectedSentence(NONE)}`,
    );
    expect(blockSentence("never-wrote", { state: "connected" }, NOW)).toBe(INBOX_COPY.foundSilent);
    expect(blockSentence(null, { state: "connected" }, NOW)).toBeNull();
    // The conversation on the screen stays closed though its owner was found again: why comes first.
    for (const [closed, why] of [
      ["old-account", `Cuộc này thuộc số ${ZALO} trước của sàn.`],
      ["number-changed", "Số của chủ nhà đã đổi."],
    ] as const) {
      const sentence = blockSentence("never-wrote", { state: "connected" }, NOW, { closed })!;
      expect(sentence).toBe(`${why} ${INBOX_COPY.foundSilent}`);
      inTable(`«${sentence}»`);
      const moved = { closed, wroteElsewhere: true } as const;
      expect(blockSentence("never-wrote", { state: "connected" }, NOW, moved)).toBe(why);
      inTable(`thì chỉ còn «${why}»`);
    }
    inTable(notConnectedSentence(NONE));
    inTable(`Cuộc này thuộc số ${ZALO} trước của sàn.`);
  });
  it("names two admins, and says it without a name when the brokerage has none", () => {
    expect(notConnectedSentence({ state: "not-connected", admins: ["[Tên] A", "[Tên] B"] })).toBe(
      `Nhờ ${LABELS.CompanyAdmin.pref} [Tên] A hoặc [Tên] B nối ở ${LABELS.Settings.pref} › ${ZALO} của sàn.`,
    );
    expect(notConnectedSentence({ state: "not-connected" })).toBe(
      `Nhờ ${LABELS.CompanyAdmin.pref} nối ở ${LABELS.Settings.pref} › ${ZALO} của sàn.`,
    );
  });

  it("nobody can be looked up now", () => {
    inTable(noFindSentence(LOST, true)!);
    inTable(noFindSentence(EXPIRED, true)!);
    expect(noFindSentence({ state: "connected" }, false)).toBe(INBOX_COPY.dayFull);
    expect(noFindSentence(NONE, true)).toContain("Chưa tìm được:");
    expect(noFindSentence({ state: "connected" }, true)).toBeNull();
    // The connection is said first: tomorrow does not help while nothing is connected.
    expect(noFindSentence(LOST, false)).toBe(noFindSentence(LOST, true));
  });

  it("how a lookup ended", () => {
    // An end added to the type and not here does not compile. The one that is not in the table is the store's own words
    // for a session that ended.
    const ENDS: Record<Lookup, "why" | "whole" | "nothing" | "not in the table"> = {
      refused: "why",
      offline: "why",
      waited: "why",
      unclear: "why",
      "not-found": "whole",
      attached: "whole",
      // Row ZL-3 wrote it, in its own table: held by lock-copy.test.ts.
      held: "not in the table",
      "day-full": "whole",
      forbidden: "whole",
      found: "nothing",
      error: "whole",
      "signed-out": "not in the table",
      // Of row ZL-8a, held by buyer-copy.test.ts.
      "buyer-day-full": "not in the table",
    };
    for (const [end, how] of Object.entries(ENDS) as [Lookup, string][]) {
      const sentence = lookupSentence(end);
      if (how === "nothing") expect(sentence, end).toBeNull();
      else if (how === "whole") inTable(sentence!);
      else if (how === "why") {
        const [head, reason] = sentence!.split(": ");
        inTable(`«${head}:»`);
        inTable(`«${reason}»`);
      } else {
        expect(sentence, end).toBeTruthy();
        expect(table, end).not.toContain(sentence);
      }
    }
  });

  it("the gap names both ends, with the day when it was not today", () => {
    expect(gapSentence({ from: AT, to: "2026-12-24T01:40:00.000Z" }, NOW)).toBe(
      `${ZALO} của sàn mất kết nối từ 08:12 tới 08:40, có thể thiếu tin.`,
    );
    expect(gapSentence({ from: "2026-12-23T16:30:00.000Z", to: AT }, NOW)).toBe(
      `${ZALO} của sàn mất kết nối từ 23:30 ngày 23/12/2026 tới 08:12, có thể thiếu tin.`,
    );
  });
});

describe("messages in words", () => {
  it.each(["photo", "file", "voice", "sticker", "other", "unreadable"] as const)(
    "%s is said, never shown empty",
    (body) => {
      expect(bodySentence(body)).toMatch(/\p{L}.*\.$/u);
    },
  );
  const base = { id: "e", seq: 1 };
  it.each([
    [{ ...base, kind: "in", body: "text", text: "Còn không?", wroteAt: AT }, "Còn không?"],
    [{ ...base, kind: "in", body: "photo", wroteAt: AT }, bodySentence("photo")],
    [
      { ...base, kind: "out", text: "Dạ còn", author: "[Tên]", at: AT, delivery: "delivered" },
      `${LABELS.Company.pref}: Dạ còn`,
    ],
  ] as [EntryView, string][])("the line of a conversation in the list: %j", (entry, line) => {
    expect(entryLine(entry)).toBe(line);
  });
});

describe("days and times, for a person in Vietnam", () => {
  it.each([
    [AT, LABELS.Today.pref, "08:12"],
    ["2026-12-23T16:59:00.000Z", "Hôm qua", "Hôm qua"],
    ["2026-12-20T03:00:00.000Z", "20/12/2026", "20/12"],
    ["2025-12-20T03:00:00.000Z", "20/12/2025", "20/12/2025"],
  ])("%s", (at, day, row) => {
    expect(dayName(at, NOW)).toBe(day);
    expect(rowTime(at, NOW)).toBe(row);
  });
});

it("the units of a row: the first code, then how many more", () => {
  expect(unitsLine(["SA5 12.08"])).toBe("SA5 12.08");
  expect(unitsLine(["SA5 12.08", "A", "B"])).toBe(
    `SA5 12.08 +2 ${LABELS.Unit.pref.toLocaleLowerCase("vi")}`,
  );
  expect(unitsLine([])).toBe(`Chưa có mã ${LABELS.Unit.pref.toLocaleLowerCase("vi")}`);
});

it("no block goes without a sentence", () => {
  const all: Record<Exclude<SendBlock, null | "locked">, true> = {
    lost: true,
    expired: true,
    "not-connected": true,
    "number-changed": true,
    "old-account": true,
    "never-wrote": true,
  };
  for (const block of Object.keys(all) as Exclude<SendBlock, null | "locked">[])
    expect(blockSentence(block, LOST, NOW)).toBeTruthy();
});
