// Row ZL-3 (E7, E13): every sentence of a locked conversation, against the state table the owner approved (design.md).
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { LOCKS, type LockView } from "../../lock";
import {
  askSentence,
  callSentence,
  confirmedLine,
  lockSentence,
  STILL_THEM,
  UNLOCK_COPY,
} from "./lock-copy";

const table = readFileSync("_acceptance/hop-thu-giao-va-quyen/design.md", "utf8")
  .split("<!-- <<<UX-STATE-TABLE -->")[1]!
  .split("<!-- UX-STATE-TABLE>>> -->")[0]!;
const line = (id: string) => table.split("\n").find((row) => row.startsWith(`| ${id} |`))!;
const LEAD = LABELS.TeamLead.pref;
const CONTACT = LABELS.Contact.pref;
const ZALO = LABELS.LeadSourceSocialZalo.pref;

describe("lockSentence", () => {
  it.each<[string, LockView, string]>([
    [
      "ST-inbox-tu-khai-la-chu-nha",
      { why: "claimed-owner", find: "mine" },
      `Số này là của một chủ nhà trong sàn. Tìm trên ${ZALO} trước khi trả lời.`,
    ],
    ["ST-inbox-hai-lien-he", { why: "claimed-two" }, "Số này nằm ở hai liên hệ. Gọi để kiểm."],
    [
      "ST-inbox-so-gan-nguoi-khac",
      { why: "claimed-other-person" },
      `Số này đã gắn với một người ${ZALO} khác. Gọi để kiểm.`,
    ],
    [
      "ST-inbox-khoa-sau-gop",
      { why: "merged", find: "mine" },
      `${CONTACT} này đã được gộp. Tìm lại trên ${ZALO} bằng số của chủ nhà trước khi gửi.`,
    ],
    [
      "ST-inbox-khoa-sau-gop-khong-so",
      { why: "merged-no-number", mayAddNumber: true },
      `${CONTACT} này đã được gộp. Thêm số của chủ nhà rồi tìm trên ${ZALO}. Đừng lấy số trong cuộc trò chuyện này, có thể là số của người khác.`,
    ],
    [
      "ST-inbox-khoa-sau-gop-khong-so",
      { why: "merged-no-number" },
      `${CONTACT} này đã được gộp. Nhờ ${LEAD} thêm số của chủ nhà.`,
    ],
    [
      "ST-inbox-nhac-so-moi",
      { why: "merged-late" },
      "Số này vẫn ra đúng người trong cuộc trò chuyện này, nên chưa chắc là chủ nhà. Gọi chủ nhà bằng số không lấy từ cuộc trò chuyện này.",
    ],
    [
      "ST-inbox-xac-nhan-het-chac",
      { why: "late-message" },
      "Có tin cũ vừa về. Số đã gọi được ghi sau khi người này nhắn, nên chưa chắc là của chủ nhà.",
    ],
  ])("%s", (id, lock, sentence) => {
    expect(lockSentence(lock)).toBe(sentence);
    expect(line(id)).toContain(`«${sentence}»`);
  });

  it("whoever may not look up is told whom to ask", () => {
    expect(lockSentence({ why: "claimed-owner", find: "lead" })).toBe(
      `Số này là của một chủ nhà trong sàn. Nhờ ${LEAD} tìm.`,
    );
    expect(lockSentence({ why: "merged", find: "lead" })).toBe(
      `${CONTACT} này đã được gộp. Nhờ ${LEAD} tìm lại.`,
    );
  });

  it("asks for a call only where one can be made, and never the team lead", () => {
    const asks = `Nhờ ${LEAD} gọi xác nhận.`;
    expect(line("ST-inbox-goi-xac-nhan")).toContain(`«${asks}»`);
    for (const why of LOCKS) {
      expect(lockSentence({ why, call: "lead", sure: true }).endsWith(` ${asks}`), why).toBe(true);
      expect(lockSentence({ why, call: "mine" }), why).not.toContain(asks);
      expect(lockSentence({ why }), why).not.toContain(asks);
    }
  });

  it("nothing is said to look up when nothing is left to look up, and nobody is told to merge", () => {
    for (const why of LOCKS) {
      if (why !== "merged" && why !== "merged-no-number")
        expect(lockSentence({ why }), why).not.toMatch(/Tìm/);
      expect(lockSentence({ why }), why).not.toMatch(/gộp hai/);
    }
  });

  it("the reminder of an open conversation is the same sentence", () => {
    expect(STILL_THEM).toBe(lockSentence({ why: "merged-late" }));
  });
});

describe("the dialog", () => {
  const NOW = new Date("2026-12-24T05:00:00.000Z"); // 12:00 in Vietnam
  const box = line("ST-inbox-hop-xac-nhan");
  const [call, question] = [...box.matchAll(/«([^»]+)»/g)].map((m) => m[1]!);

  it("names whom to call, the last digits, and no other number", () => {
    expect(callSentence("[Tên] A", "0xx")).toBe(call);
  });
  it("asks who is on the phone, and whether they wrote from this account at that hour", () => {
    expect(
      askSentence(["[mã]"], "2026-12-24T02:12:00.000Z", NOW),
      "dialog does not ask about this account",
    ).toBe(question);
    expect(askSentence(["S1.01", "S1.02"], "2026-12-23T02:12:00.000Z", NOW)).toBe(
      `Hỏi: có phải chủ nhà căn S1.01, S1.02 không, và có nhắn cho sàn qua ${ZALO} lúc 09:12 hôm qua không?`,
    );
    expect(askSentence([], "2026-12-20T02:12:00.000Z", NOW)).toContain(
      "lúc 09:12 20/12/2026 không?",
    );
  });
  it("has the buttons of the table", () => {
    for (const word of [UNLOCK_COPY.yes, UNLOCK_COPY.unsure]) expect(box).toContain(`«${word}»`);
    const without = line("ST-inbox-hop-khong-so-chac");
    for (const word of [UNLOCK_COPY.noSureNumber, UNLOCK_COPY.noSureNumberNext, UNLOCK_COPY.close])
      expect(without).toContain(`«${word}»`);
    expect(line("ST-inbox-goi-xac-nhan")).toContain(`«${UNLOCK_COPY.open}»`);
  });
  it("leaves one line in the conversation", () => {
    expect(line("ST-inbox-da-xac-nhan")).toContain(`«${confirmedLine("[Tên] G")} · `);
  });
});
