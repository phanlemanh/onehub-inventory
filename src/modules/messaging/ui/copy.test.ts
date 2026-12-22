import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import type { ChannelView, CodeView } from "../channel";
import { channelSentence, codeShown, codeTimeLeft, noticeOf } from "./copy";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const SIGN_IN = LABELS.SignIn.pref;
const NOW = new Date("2026-12-22T05:00:00.000Z"); // 12:00 in Vietnam
const AT = "2026-12-22T02:12:00.000Z"; // 09:12 the same day
const YESTERDAY = "2026-12-21T02:12:00.000Z";
const say = (view: Partial<ChannelView>) =>
  channelSentence({ state: "new", notice: null, ...view }, NOW);

describe("the sentence under the state", () => {
  it.each([
    [{ state: "new" }, `${LABELS.Company.pref} chưa nối số ${ZALO} nào.`],
    [{ state: "connected" }, "Sản phẩm đang nhận tin tới số này."],
    [
      { state: "lost", lostBy: "zalo", since: AT },
      "Mất kết nối từ 09:12. Đang tự nối lại, không cần quét lại mã.",
    ],
    [
      { state: "lost", lostBy: "service", since: AT },
      `Dịch vụ nối ${ZALO} không phản hồi từ 09:12.`,
    ],
    [
      { state: "expired", reason: "refused", since: AT },
      `${ZALO} đã kết thúc phiên lúc 09:12. Quét lại mã để nối tiếp.`,
    ],
    [
      { state: "expired", reason: "kicked", since: AT },
      `Phiên này đã bị đăng xuất khỏi ${ZALO} lúc 09:12. Quét lại mã để nối tiếp.`,
    ],
    [
      { state: "expired", reason: "opened-elsewhere", since: AT },
      `Số này được mở ở ${ZALO} trên máy tính hoặc trình duyệt lúc 09:12. Quét lại mã để nối tiếp.`,
    ],
    [
      { state: "expired", reason: "key-missing", since: AT },
      "Dịch vụ không còn giữ phiên đăng nhập từ 09:12. Quét lại mã để nối tiếp.",
    ],
    [
      { state: "disconnected", disconnectedBy: "[Tên] 04", disconnectedAt: AT },
      "[Tên] 04 ngắt lúc 09:12 ngày 22/12/2026.",
    ],
    [{ state: "disconnected", disconnectedAt: AT }, "Đã ngắt lúc 09:12 ngày 22/12/2026."],
  ] as const)("%o", (view, sentence) => {
    expect(say(view)).toBe(sentence);
  });

  it("names the day when it was not today in Vietnam", () => {
    expect(say({ state: "lost", lostBy: "service", since: YESTERDAY })).toBe(
      `Dịch vụ nối ${ZALO} không phản hồi từ 09:12 ngày 21/12/2026.`,
    );
    // 23:30 and 00:30 in Vietnam are one UTC day, and two days for the reader.
    const late = "2026-12-21T16:30:00.000Z";
    const view = { state: "lost", lostBy: "service", since: late, notice: null } as const;
    expect(channelSentence(view, new Date("2026-12-21T17:30:00.000Z"))).toContain(
      "23:30 ngày 21/12/2026",
    );
  });
});

describe("the time a code has left", () => {
  const left = (seconds: number) =>
    codeTimeLeft(new Date(NOW.getTime() + seconds * 1_000).toISOString(), NOW);
  it.each([
    [92, "Mã còn dùng được 1 phút 32 giây"],
    [60, "Mã còn dùng được 1 phút"],
    [59.2, "Mã còn dùng được 1 phút"],
    [8, "Mã còn dùng được 8 giây"],
    [0, null],
    [-5, null],
  ])("%s s", (seconds, text) => {
    expect(left(seconds)).toBe(text);
  });
});

describe("the notice on every screen", () => {
  it("says which of the two happened, and since when no message comes", () => {
    const at = (view: Partial<ChannelView>) =>
      noticeOf({ state: "expired", notice: null, since: AT, ...view }, `${ZALO} của sàn`, NOW);
    expect(at({ notice: "expired" })).toEqual({
      title: `${ZALO} của sàn hết phiên`,
      detail: `Từ 09:12 sản phẩm không nhận được tin ${ZALO} mới.`,
    });
    expect(at({ state: "lost", notice: "lost" })).toEqual({
      title: `${ZALO} của sàn mất kết nối`,
      detail: `Từ 09:12 sản phẩm không nhận được tin ${ZALO} mới.`,
    });
    expect(at({})).toBeNull();
  });
});

describe("what the dialog shows at each step of a scan", () => {
  const IMAGE = "iVBORw0KGgo=";
  const expiresAt = new Date(NOW.getTime() + 92_000).toISOString();
  const at = (code: Partial<CodeView>, waitedMs = 0) =>
    codeShown({ attemptId: "a", step: "asking", ...code }, waitedMs, NOW);

  it("waits for the code, and says after 20 seconds that the service is not running", () => {
    const waiting = { picture: "waiting", line: `Đang lấy mã từ ${ZALO}…` };
    expect(at({})).toEqual(waiting);
    expect(at({}, 19_999)).toEqual(waiting);
    expect(at({}, 20_000)).toEqual({
      picture: "over",
      line: `Dịch vụ nối ${ZALO} chưa chạy.`,
      next: "retry",
    });
    expect(codeShown(null, 0, NOW)).toEqual(waiting);
    expect(codeShown(null, 20_000, NOW).next).toBe("retry");
  });

  it("shows the code with the time it has left, however long the wait was", () => {
    expect(at({ step: "waiting", image: IMAGE, expiresAt }, 60_000)).toEqual({
      picture: "ready",
      image: IMAGE,
      line: "Mã còn dùng được 1 phút 40 giây",
      ticking: "Mã còn dùng được 1 phút 32 giây",
    });
  });

  it("treats a code past its time as expired before the service says so", () => {
    const past = new Date(NOW.getTime() - 1).toISOString();
    expect(at({ step: "waiting", image: IMAGE, expiresAt: past })).toEqual({
      picture: "over",
      line: "Mã đã hết hạn.",
      next: "new-code",
    });
  });

  it.each([
    [
      { step: "scanned", name: "[Tên]" },
      { picture: "over", line: `Đã quét bằng [Tên]. Bấm ${SIGN_IN} trên điện thoại để nối xong.` },
    ],
    [
      { step: "scanned" },
      { picture: "over", line: `Đã quét. Bấm ${SIGN_IN} trên điện thoại để nối xong.` },
    ],
    [{ step: "expired" }, { picture: "over", line: "Mã đã hết hạn.", next: "new-code" }],
    [
      { step: "declined" },
      { picture: "over", line: "Điện thoại đã từ chối đăng nhập.", next: "new-code" },
    ],
    [{ step: "failed" }, { picture: "over", line: `Chưa nối được với ${ZALO}.`, next: "new-code" }],
    [{ step: "cancelled" }, { picture: "over", line: "Lần quét này đã dừng.", next: "new-code" }],
  ] as const)("%o", (code, shown) => {
    expect(at(code)).toEqual(shown);
  });
});
