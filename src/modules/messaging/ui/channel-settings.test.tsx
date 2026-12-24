// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LABELS } from "@/generated/labels";

import type { ChannelView, CodeView } from "../channel";
import { CHANNEL_API } from "./channel-api";
import { ChannelSettings } from "./channel-settings";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const NOW = "2026-12-22T05:00:00.000Z"; // 12:00 in Vietnam
const AT = "2026-12-22T02:12:00.000Z"; // 09:12
const IMAGE = "iVBORw0KGgo=";
const NEW: ChannelView = { state: "new", notice: null };
const CONNECTED: ChannelView = {
  state: "connected",
  notice: null,
  accountName: "[Tên] A",
  connectedBy: "[Tên] 04",
  connectedAt: AT,
};

type Call = { path: string; body: unknown };
let calls: Call[];
/** What the doors answer now; a number is a refusal with that status, a promise an answer that comes later. */
let channel: ChannelView;
let code: CodeView | number | Promise<CodeView>;
let watch: CodeView | number;

const to = (path: string) => calls.filter((c) => c.path === path);
const CODE = `${CHANNEL_API}/code`;
const WATCH = `${CHANNEL_API}/code/watch`;
const OFF = `${CHANNEL_API}/disconnect`;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(NOW) });
  calls = [];
  channel = NEW;
  code = { attemptId: "a1", step: "asking" };
  watch = code;
  vi.stubGlobal("fetch", async (path: string, init?: RequestInit) => {
    calls.push({ path, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    const answer = await (path === CODE ? code : path === WATCH ? watch : channel);
    return typeof answer === "number"
      ? new Response("{}", { status: answer })
      : Response.json(answer);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const press = async (name: string) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await pass(0);
};
const open = (initial: ChannelView = NEW) =>
  render(<ChannelSettings initial={initial} now={NOW} name="[Mục]" />);
const line = () => within(screen.getByRole("dialog")).getByRole("status").textContent;
const names = () => screen.getAllByRole("button").map((b) => b.textContent);

describe("the state of the connection", () => {
  it.each([
    [NEW, "Chưa nối", [`Nối ${ZALO}`]],
    [CONNECTED, "Đã nối", ["Ngắt"]],
    [{ ...CONNECTED, state: "lost", lostBy: "zalo", since: AT }, "Mất kết nối", ["Ngắt"]],
    [{ ...CONNECTED, state: "expired", reason: "kicked", since: AT }, "Hết phiên", ["Quét lại mã"]],
    [
      { state: "disconnected", notice: null, disconnectedBy: "[Tên] 04", disconnectedAt: AT },
      "Đã ngắt",
      [`Nối ${ZALO}`],
    ],
  ] as [ChannelView, string, string[]][])("%o", (view, word, buttons) => {
    open(view);
    expect(screen.getByText(word)).toBeTruthy();
    expect(names()).toEqual(buttons);
  });

  it("says who connected which account and when the last message came", () => {
    open(CONNECTED);
    expect(screen.getByText("[Tên] A")).toBeTruthy();
    expect(screen.getByText("[Tên] 04 · 09:12 ngày 22/12/2026")).toBeTruthy();
    expect(screen.getByText("Chưa có")).toBeTruthy();
    cleanup();
    const { connectedBy: _, ...left } = CONNECTED;
    open({ ...left, lastMessageAt: AT });
    expect(screen.getAllByText("09:12 ngày 22/12/2026")).toHaveLength(2);
  });

  it("tells what to know before connecting, and only then", () => {
    open();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    cleanup();
    open(CONNECTED);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("asks again every 30 seconds", async () => {
    open(CONNECTED);
    channel = { ...CONNECTED, state: "lost", lostBy: "service", since: AT };
    await pass(29_000);
    expect(calls).toHaveLength(0);
    await pass(1_000);
    expect(screen.getByText("Mất kết nối")).toBeTruthy();
    await pass(30_000);
    expect(to(CHANNEL_API)).toHaveLength(2);
  });
});

describe("a scan", () => {
  const waiting: CodeView = {
    attemptId: "a1",
    step: "waiting",
    image: IMAGE,
    get leftMs() {
      return Date.parse(NOW) + 100_000 - Date.now();
    },
  };

  it("goes from the code to connected, and the dialog closes by itself", async () => {
    open();
    await press(`Nối ${ZALO}`);
    expect(to(CODE).map((c) => c.body)).toEqual([{ fresh: false }]);
    expect(line()).toBe(`Đang lấy mã từ ${ZALO}…`);
    watch = waiting;
    await pass(2_000);
    expect(to(WATCH).at(-1)?.body).toEqual({ attemptId: "a1" });
    expect(screen.getByRole("img").getAttribute("src")).toContain(IMAGE);
    expect(screen.getByText("Mã còn dùng được 1 phút 38 giây")).toBeTruthy();
    await pass(1_000);
    expect(screen.getByText("Mã còn dùng được 1 phút 37 giây")).toBeTruthy();
    watch = { attemptId: "a1", step: "scanned", name: "[Tên] A" };
    await pass(1_000);
    expect(line()).toContain("Đã quét bằng [Tên] A.");
    watch = { attemptId: "a1", step: "connected" };
    channel = CONNECTED;
    await pass(2_000);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Đã nối")).toBeTruthy();
  });

  it("shows a code that can be scanned on a computer whose clock runs ten minutes fast", async () => {
    open();
    code = watch = { attemptId: "a1", step: "waiting", image: IMAGE, leftMs: 90_000 };
    vi.setSystemTime(Date.parse(NOW) + 600_000);
    await press(`Nối ${ZALO}`);
    expect(screen.getByRole("img").getAttribute("src")).toContain(IMAGE);
    expect(screen.getByText("Mã còn dùng được 1 phút 30 giây")).toBeTruthy();
    await pass(1_000);
    expect(screen.getByText("Mã còn dùng được 1 phút 29 giây")).toBeTruthy();
  });

  it("says after 20 seconds that the service is not running, and drops a late code of that try", async () => {
    open();
    let late!: (code: CodeView) => void;
    code = new Promise((resolve) => (late = resolve));
    await press(`Nối ${ZALO}`);
    await pass(19_000);
    expect(line()).toBe(`Đang lấy mã từ ${ZALO}…`);
    await pass(2_000);
    expect(line()).toBe(`Dịch vụ nối ${ZALO} chưa chạy.`);
    code = { attemptId: "a2", step: "asking" };
    watch = code;
    await press("Thử lại");
    expect(to(CODE).at(-1)?.body).toEqual({ fresh: true });
    late(waiting);
    await pass(100);
    expect(line()).toBe(`Đang lấy mã từ ${ZALO}…`);
    expect(screen.queryByRole("img")).toBeNull();
    await pass(2_000);
    expect(to(WATCH).at(-1)?.body).toEqual({ attemptId: "a2" });
  });

  it("gets a new code when the old one is over", async () => {
    open();
    code = watch = { attemptId: "a1", step: "declined" };
    await press(`Nối ${ZALO}`);
    expect(line()).toBe("Điện thoại đã từ chối đăng nhập.");
    code = watch = { ...waiting, attemptId: "a2" };
    await press("Lấy mã mới");
    expect(to(CODE).at(-1)?.body).toEqual({ fresh: true });
    expect(screen.getByRole("img")).toBeTruthy();
  });

  it("follows the code another admin asked for", async () => {
    open();
    await press(`Nối ${ZALO}`);
    watch = { ...waiting, attemptId: "b7" };
    await pass(2_000);
    expect(screen.getByRole("img")).toBeTruthy();
    await pass(2_000);
    expect(to(WATCH).at(-1)?.body).toEqual({ attemptId: "b7" });
  });

  it("is no longer watched once the dialog is closed", async () => {
    open();
    await press(`Nối ${ZALO}`);
    await pass(2_000);
    const before = to(WATCH).length;
    expect(before).toBeGreaterThan(0);
    await press("Đóng");
    await pass(20_000);
    expect(to(WATCH)).toHaveLength(before);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("offers another try when the product does not answer, and none to who may not", async () => {
    open();
    code = 500;
    await press(`Nối ${ZALO}`);
    expect(line()).toBe("Chưa lấy được mã.");
    code = 403;
    await press("Thử lại");
    expect(line()).toContain("Không đủ quyền");
    expect(
      within(screen.getByRole("dialog")).queryByRole("button", { name: "Thử lại" }),
    ).toBeNull();
  });

  it("shows the connection when someone else has made it meanwhile", async () => {
    open();
    code = 409;
    channel = CONNECTED;
    await press(`Nối ${ZALO}`);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText("Đã nối")).toBeTruthy();
  });

  it("keeps the last step through one watch that fails", async () => {
    open();
    code = watch = waiting;
    await press(`Nối ${ZALO}`);
    watch = 500;
    await pass(2_000);
    expect(screen.getByRole("img")).toBeTruthy();
  });
});

describe("disconnecting", () => {
  it("asks first, with keeping the connection ready to press", async () => {
    open(CONNECTED);
    await press("Ngắt");
    await pass(100);
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain(`đăng xuất nó trong ${ZALO} trên điện thoại`);
    const keep = within(dialog).getByRole("button", { name: "Giữ kết nối" });
    expect(document.activeElement).toBe(keep);
    fireEvent.click(keep);
    await pass(100);
    expect(to(OFF)).toHaveLength(0);
    expect(screen.getByText("Đã nối")).toBeTruthy();
  });

  it("shows who disconnected at once", async () => {
    open(CONNECTED);
    await press("Ngắt");
    channel = {
      state: "disconnected",
      notice: null,
      disconnectedBy: "[Tên] 04",
      disconnectedAt: AT,
    };
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Ngắt" }));
    await pass(100);
    expect(to(OFF)).toHaveLength(1);
    expect(screen.getByText("[Tên] 04 ngắt lúc 09:12 ngày 22/12/2026.")).toBeTruthy();
  });
});
