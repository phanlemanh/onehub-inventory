import { EventEmitter } from "node:events";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LIMITS } from "../../../src/modules/messaging/service-protocol.ts";
import {
  SessionEnded,
  SessionRefused,
  ZaloRefused,
  type CloseCause,
  type Incoming,
} from "../src/adapter.ts";

// The events and errors below are those of zca-js 2.4.0 (dist/zalo.js, dist/apis/loginQR.js, dist/apis/listen.js).
const lib = vi.hoisted(() => ({
  options: [] as Record<string, unknown>[],
  loginQR: vi.fn(),
  login: vi.fn(),
}));
vi.mock("zca-js", () => ({
  LoginQRCallbackEventType: {
    QRCodeGenerated: 0,
    QRCodeExpired: 1,
    QRCodeScanned: 2,
    QRCodeDeclined: 3,
    GotLoginInfo: 4,
  },
  ThreadType: { User: 0, Group: 1 },
  Zalo: class {
    loginQR = lib.loginQR;
    login = lib.login;
    constructor(options: Record<string, unknown>) {
      lib.options.push(options);
    }
  },
}));

const { createZaloAdapter } = await import("../src/zalo-adapter.ts");

class FakeListener extends EventEmitter {
  start = vi.fn();
  stop = vi.fn(() => void this.emit("closed", 1000, ""));
  requestOldMessages = vi.fn();
}

/** An error of the library: a number only when Zalo itself answered with one (dist/Errors/ZaloApiError.js). */
class ZaloApiError extends Error {
  code: number | null;
  constructor(message: string, code?: number) {
    super(message);
    this.name = "ZcaApiError";
    this.code = code ?? null;
  }
}

const KEY = { cookie: [{ key: "zpsid", value: "v" }], imei: "device-1", userAgent: "agent" };
const never = new AbortController().signal;
let listener: FakeListener;
const api = {
  getOwnId: () => "own",
  sendMessage: vi.fn(),
  findUser: vi.fn(),
  getUserInfo: vi.fn(),
  getFriendRequestStatus: vi.fn(),
  sendFriendRequest: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  lib.options.splice(0);
  listener = new FakeListener();
  listener.start.mockImplementation(() => queueMicrotask(() => listener.emit("connected")));
  lib.login.mockResolvedValue({ listener, ...api });
});

async function opened() {
  const connection = await createZaloAdapter().open(KEY, never);
  const causes: [CloseCause, number][] = [];
  connection.onClose((cause, code) => causes.push([cause, code]));
  return { connection, causes };
}

describe("opening with a key", () => {
  it("turns off the library's log, update check, own messages and own retries", async () => {
    await opened();
    expect(lib.options[0]).toMatchObject({ logging: false, checkUpdate: false, selfListen: false });
    expect(lib.login).toHaveBeenCalledWith(KEY);
    expect(listener.start).toHaveBeenCalledWith({ retryOnClose: false });
  });

  it.each([
    [1000, "dropped"],
    [1006, "dropped"],
    [1011, "dropped"],
    [3000, "opened-elsewhere"],
    [3003, "kicked"],
  ])("reads close code %i as %s", async (code, cause) => {
    const { causes } = await opened();
    listener.emit("closed", code, "");
    expect(causes).toEqual([[cause, code]]);
  });

  it("gives no cause for a close we asked for", async () => {
    const { connection, causes } = await opened();
    connection.close();
    expect(listener.stop).toHaveBeenCalledTimes(1);
    expect(causes).toEqual([]);
  });

  it("tells a late listener about a close it missed", async () => {
    const connection = await createZaloAdapter().open(KEY, never);
    listener.emit("closed", 1006, "");
    const onClose = vi.fn();
    connection.onClose(onClose);
    expect(onClose).toHaveBeenCalledWith("dropped", 1006);
  });

  it("does not crash on an error event", async () => {
    const { causes } = await opened();
    expect(() => listener.emit("error", new Error("socket"))).not.toThrow();
    expect(causes).toEqual([]);
  });

  it("tells a message it could not read by the kind of fault only, and not a broken line", async () => {
    const { connection } = await opened();
    const faults: unknown[] = [];
    connection.onUnreadable((...told) => faults.push(told));
    listener.emit("error", new SyntaxError("marker of a message"));
    listener.emit("error", { type: "error", message: "marker of the socket" }); // the close that follows tells it
    expect(faults).toEqual([[{ fault: "answer" }]]);
  });

  it.each([500, 502])("keeps status %i of a login that failed", async (status) => {
    vi.stubGlobal("fetch", async () => new Response("", { status }));
    lib.login.mockImplementation(async () => {
      await (lib.options[0]!.polyfill as typeof fetch)("https://zalo.example.test/login");
      throw new Error("Failed to fetch login info: marker");
    });
    await expect(createZaloAdapter().open(KEY, never)).rejects.toMatchObject({
      fault: "answer",
      code: status,
    });
    vi.unstubAllGlobals();
  });

  it("keeps the close code of a socket that fell while it opened", async () => {
    listener.start.mockImplementation(() =>
      queueMicrotask(() => listener.emit("closed", 1006, "")),
    );
    await expect(createZaloAdapter().open(KEY, never)).rejects.toMatchObject({
      fault: "closed",
      code: 1006,
    });
  });

  it("reads a refusal by Zalo as SessionRefused", async () => {
    lib.login.mockRejectedValue(new Error("Đăng nhập thất bại"));
    await expect(createZaloAdapter().open(KEY, never)).rejects.toBeInstanceOf(SessionRefused);
  });

  it.each([401, 403])("reads status %i of the login as SessionRefused", async (status) => {
    vi.stubGlobal("fetch", async () => new Response("", { status }));
    lib.login.mockImplementation(async () => {
      await (lib.options[0]!.polyfill as typeof fetch)("https://zalo.example.test/login");
      throw new Error("Failed to fetch login info: ");
    });
    await expect(createZaloAdapter().open(KEY, never)).rejects.toBeInstanceOf(SessionRefused);
    vi.unstubAllGlobals();
  });

  it.each([
    ["the network", new TypeError("fetch failed")],
    ["a fault of Zalo", new Error("Failed to fetch login info: Bad Gateway")],
    ["an answer that is not JSON", new SyntaxError("Unexpected token '<'")],
  ])("does not read %s as a refusal", async (_what, error) => {
    lib.login.mockRejectedValue(error);
    const failure = await createZaloAdapter()
      .open(KEY, never)
      .catch((e: unknown) => e);
    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(SessionRefused);
    expect(failure).not.toBeInstanceOf(SessionEnded);
  });

  it("reads a fault of the network after an answered 403 as a fault, not a refusal", async () => {
    const answers = [
      async () => new Response("", { status: 403 }),
      async () => {
        throw new TypeError("fetch failed");
      },
    ];
    vi.stubGlobal("fetch", async () => answers.shift()!());
    lib.login.mockImplementation(async () => {
      const go = lib.options[0]!.polyfill as typeof fetch;
      await go("https://zalo.example.test/first"); // the library carries on after this one
      await go("https://zalo.example.test/login");
    });
    await expect(createZaloAdapter().open(KEY, never)).rejects.not.toBeInstanceOf(SessionRefused);
    vi.unstubAllGlobals();
  });

  it("does not carry a refusal of one login over to the next", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 401 }));
    const adapter = createZaloAdapter();
    lib.login.mockImplementationOnce(async () => {
      await (lib.options[0]!.polyfill as typeof fetch)("https://zalo.example.test/login");
      throw new Error("Failed to fetch login info: ");
    });
    await expect(adapter.open(KEY, never)).rejects.toBeInstanceOf(SessionRefused);
    lib.login.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(adapter.open(KEY, never)).rejects.not.toBeInstanceOf(SessionRefused);
    vi.unstubAllGlobals();
  });

  it("fails when the socket closes before it opened, and says when that is for good", async () => {
    listener.start.mockImplementation(() =>
      queueMicrotask(() => listener.emit("closed", 1006, "")),
    );
    await expect(createZaloAdapter().open(KEY, never)).rejects.not.toBeInstanceOf(SessionEnded);
    listener = new FakeListener();
    lib.login.mockResolvedValue({ listener, ...api });
    listener.start.mockImplementation(() =>
      queueMicrotask(() => listener.emit("closed", 3003, "")),
    );
    await expect(createZaloAdapter().open(KEY, never)).rejects.toMatchObject({
      reason: "kicked",
      code: 3003,
    });
  });

  it("stops at once when given up, and never opens later", async () => {
    let finish!: (session: unknown) => void;
    lib.login.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const abort = new AbortController();
    const opening = createZaloAdapter().open(KEY, abort.signal);
    abort.abort();
    await expect(opening).rejects.toThrow();
    finish({ listener, ...api });
    await new Promise((resolve) => setImmediate(resolve));
    expect(listener.start).not.toHaveBeenCalled();
  });

  it("closes a socket that was still opening when given up", async () => {
    listener.start.mockImplementation(() => undefined);
    const abort = new AbortController();
    const opening = createZaloAdapter().open(KEY, abort.signal);
    await vi.waitFor(() => expect(listener.start).toHaveBeenCalled());
    abort.abort();
    await expect(opening).rejects.toThrow();
    expect(listener.stop).toHaveBeenCalled();
  });
});

describe("messages", () => {
  const SENT = 1766373300000;
  const data = (more: object = {}) => ({
    msgId: "m1",
    uidFrom: "u1",
    msgType: "webchat",
    ts: `${SENT}`,
    content: "Chị gửi em số nhà ạ",
    dName: "marker",
    ...more,
  });
  const message = (more: object = {}, type = 0, isSelf = false) => ({
    type,
    isSelf,
    threadId: "u1",
    data: data(more),
  });
  async function listening() {
    const { connection } = await opened();
    const got: Incoming[] = [];
    const faults: unknown[] = [];
    connection.onMessage((incoming) => got.push(incoming));
    connection.onUnreadable((why) => faults.push(why));
    return { connection, got, faults };
  }

  it("brings a person's text with its id, its sender and its time, and no name", async () => {
    const { got } = await listening();
    listener.emit("message", message());
    expect(got).toEqual([
      {
        ref: "m1",
        from: "u1",
        at: new Date(SENT),
        body: { kind: "text", text: "Chị gửi em số nhà ạ" },
      },
    ]);
  });

  it.each([
    ["chat.photo", "photo"],
    ["share.file", "file"],
    ["chat.voice", "voice"],
    ["chat.sticker", "sticker"],
    ["chat.video.msg", "other"],
    ["chat.recommended", "other"],
  ])("brings %s as its kind, with no address and no caption", async (msgType, kind) => {
    const { got } = await listening();
    const content = {
      href: "https://files.example.test/marker",
      title: "marker",
      description: "x",
    };
    listener.emit("message", message({ msgType, content }));
    expect(got.map((m) => m.body)).toEqual([{ kind }]);
  });

  describe("a photo", () => {
    const PICTURES = ".zdn.vn";
    const SMALL = `https://photo-stal-1${PICTURES}/small.jpg?a=1`;
    const LARGE = `https://photo-stal-1${PICTURES}/large.jpg?a=1`;
    const bodyOf = async (content: object) => {
      const { got } = await listening();
      listener.emit("message", message({ msgType: "chat.photo", content }));
      return got[0]?.body;
    };

    it("brings where its two pictures are and the words with it", async () => {
      expect(
        await bodyOf({ thumb: SMALL, href: LARGE, description: "Phòng khách", title: "marker" }),
      ).toEqual({ kind: "photo", picture: { small: SMALL, large: LARGE, caption: "Phòng khách" } });
      expect(await bodyOf({ thumb: SMALL, href: LARGE, title: "", description: "" })).toEqual({
        kind: "photo",
        picture: { small: SMALL, large: LARGE },
      });
    });

    it.each([
      ["no small one", { href: LARGE }, LARGE],
      ["no large one", { thumb: SMALL }, SMALL],
      [
        "a small one from another host",
        { thumb: `https://photo-stal-1${PICTURES}.example.test/a`, href: LARGE },
        LARGE,
      ],
    ])("shows the one it has when there is %s", async (_what, content, one) => {
      expect(await bodyOf(content)).toEqual({
        kind: "photo",
        picture: { small: one, large: one },
      });
    });

    it.each([
      ["another host", "https://example.test/a.jpg"],
      ["a host that only ends alike", `https://evil${PICTURES.slice(1)}/a.jpg`],
      ["http", `http://photo-stal-1${PICTURES}/a.jpg`],
      ["no address", 7],
      ["an address no row can hold", `https://photo-stal-1${PICTURES}/${"a".repeat(2_048)}`],
    ])("stays a photo, without a picture and its words, with %s", async (_what, address) => {
      expect(await bodyOf({ thumb: address, href: address, description: "marker" })).toEqual({
        kind: "photo",
      });
    });

    it("cuts long words where a row ends, and leaves no half of a letter", async () => {
      const body = await bodyOf({ thumb: SMALL, description: `\0${"a".repeat(1_999)}😀b` });
      expect(body).toMatchObject({ picture: { caption: `${"a".repeat(1_999)}\ufffd` } });
    });

    it("brings the set it was sent in and its place there", async () => {
      const params = JSON.stringify({ group_layout_id: "1766373300", id_in_group: 2, width: 1 });
      const set = { id: "1766373300", index: 2 };
      expect(await bodyOf({ href: LARGE, params })).toMatchObject({ picture: { set } });
      const asNumber = JSON.stringify({ group_layout_id: 1766373300, id_in_group: "2" });
      expect(await bodyOf({ href: LARGE, params: asNumber })).toMatchObject({ picture: { set } });
    });

    it.each([
      ["nothing", undefined],
      ["no JSON", "{"],
      ["null", "null"],
      ["a photo of its own", JSON.stringify({ width: 1 })],
      ["no place", JSON.stringify({ group_layout_id: "7" })],
      ["a place that is none", JSON.stringify({ group_layout_id: "7", id_in_group: -1 })],
      ["a set no row can hold", JSON.stringify({ group_layout_id: "7 \0", id_in_group: 0 })],
    ])("brings the photo without a set when Zalo says %s of it", async (_what, params) => {
      expect(await bodyOf({ href: LARGE, params })).toEqual({
        kind: "photo",
        picture: { small: LARGE, large: LARGE },
      });
    });

    it("puts nothing of it in the log, also when a part of it cannot be read", async () => {
      const said = vi.spyOn(process.stdout, "write").mockReturnValue(true);
      try {
        const { got, faults } = await listening();
        const content = {
          thumb: SMALL,
          get href(): string {
            throw new Error(`marker ${LARGE}`);
          },
        };
        listener.emit("message", message({ msgType: "chat.photo", content }));
        listener.emit("message", message({ msgType: "chat.photo", content: { thumb: SMALL } }));
        expect(got).toHaveLength(1);
        expect(faults).toEqual([{ fault: "answer" }]);
        expect(JSON.stringify([said.mock.calls, faults])).not.toMatch(/zdn|marker/);
      } finally {
        said.mockRestore();
      }
    });
  });

  it("never brings a group's message or one of the account itself, live or caught up", async () => {
    const { got } = await listening();
    listener.emit("message", message({}, 1));
    listener.emit("message", message({}, 0, true));
    listener.emit("message", message({ uidFrom: "own" }));
    listener.emit("old_messages", [message({}, 1)], 1);
    listener.emit("old_messages", [message({}, 0, true), message({ uidFrom: "own" })], 0);
    expect(got).toEqual([]);
  });

  it("brings the recent messages Zalo gives when asked, without the recalled ones", async () => {
    const { connection, got } = await listening();
    listener.emit("cipher_key", "k");
    connection.catchUp();
    expect(listener.requestOldMessages.mock.calls).toEqual([[0]]);
    const recalled = message({ msgId: "m3", content: { deleteMsg: 1 } });
    listener.emit("old_messages", [message(), message({ msgId: "m2" }), recalled], 0);
    expect(got.map((m) => m.ref)).toEqual(["m1", "m2"]);
  });

  it("asks only once Zalo gave the key its answer is written with", async () => {
    const { connection } = await listening();
    connection.catchUp();
    expect(listener.requestOldMessages).not.toHaveBeenCalled();
    listener.emit("cipher_key", "k");
    expect(listener.requestOldMessages).toHaveBeenCalledTimes(1);
  });

  it("keeps what comes before anyone listens", async () => {
    const { connection } = await opened();
    listener.emit("message", message());
    const got: Incoming[] = [];
    connection.onMessage((incoming) => got.push(incoming));
    listener.emit("message", message({ msgId: "m2" }));
    expect(got.map((m) => m.ref)).toEqual(["m1", "m2"]);
  });

  it.each([
    ["no data", { type: 0, isSelf: false, data: null }],
    ["no id", message({ msgId: undefined })],
    ["no sender", message({ uidFrom: "" })],
  ])("says a message with %s was lost, and brings the ones around it", async (_what, broken) => {
    const { got, faults } = await listening();
    listener.emit("old_messages", [message(), broken, message({ msgId: "m2" })], 0);
    listener.emit("message", broken);
    expect(got.map((m) => m.ref)).toEqual(["m1", "m2"]);
    expect(faults).toEqual([{ fault: "answer" }, { fault: "answer" }]);
  });

  it("cuts a long text and says so, and drops what a database cannot hold", async () => {
    const { got } = await listening();
    listener.emit("message", message({ content: "a".repeat(12_000) }));
    listener.emit("message", message({ content: "a".repeat(LIMITS.receiveChars) }));
    listener.emit("message", message({ content: "a\0b" }));
    listener.emit("message", message({ content: `${"a".repeat(LIMITS.receiveChars - 1)}😀` }));
    expect(got.map((m) => m.body)).toEqual([
      { kind: "text", text: "a".repeat(LIMITS.receiveChars), cut: true },
      { kind: "text", text: "a".repeat(LIMITS.receiveChars) },
      { kind: "text", text: "ab" },
      { kind: "text", text: `${"a".repeat(LIMITS.receiveChars - 1)}\ufffd`, cut: true },
    ]);
  });

  it("uses the time it came when Zalo's is not a time", async () => {
    const { got } = await listening();
    listener.emit("message", message({ ts: "marker" }));
    expect(Math.abs(got[0]!.at.getTime() - Date.now())).toBeLessThan(5_000);
  });
});

describe("a call Zalo never answers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const stalled = () =>
    vi.fn(
      (_: unknown, init?: RequestInit) =>
        new Promise<Response>((_done, fail) =>
          init?.signal?.addEventListener("abort", () => fail(init.signal!.reason)),
        ),
    );
  const ask = () =>
    (lib.options[0]!.polyfill as typeof fetch)("https://zalo.example.test/send", {
      method: "POST",
    });

  it("is stopped when the task gives it up, so that it cannot arrive later", async () => {
    vi.stubGlobal("fetch", stalled());
    const given = new AbortController();
    const limit = vi.spyOn(AbortSignal, "timeout").mockReturnValue(given.signal);
    await opened();
    const call = ask();
    given.abort(new Error("given up"));
    await expect(call).rejects.toThrow("given up");
    expect(limit).toHaveBeenCalledExactlyOnceWith(LIMITS.zaloCallMs);
  });

  it("is not timed while a person still scans the code", async () => {
    const fetched = stalled();
    vi.stubGlobal("fetch", fetched);
    const limit = vi.spyOn(AbortSignal, "timeout");
    lib.loginQR.mockImplementation(async () => void ask());
    void createZaloAdapter()
      .requestCode(
        { onCode: vi.fn(), onScanned: vi.fn(), onExpired: vi.fn(), onDeclined: vi.fn() },
        never,
      )
      .catch(() => undefined);
    expect(fetched).toHaveBeenCalledOnce();
    expect(limit).not.toHaveBeenCalled();
  });
});

describe("what the task table may ask", () => {
  it("knows the account that is connected", async () => {
    expect((await opened()).connection.ownId).toBe("own");
  });

  it("sends the text as it is to one person", async () => {
    const { connection } = await opened();
    api.sendMessage.mockResolvedValue({ message: { msgId: 987 }, attachment: [] });
    expect(await connection.sendText("u1", "Dạ em gửi ạ\n@u2")).toEqual({ ref: "987" });
    expect(api.sendMessage.mock.calls).toEqual([["Dạ em gửi ạ\n@u2", "u1", 0]]);
  });

  it("a send answered with a number: nobody knows, and the number is kept for the log", async () => {
    const { connection } = await opened();
    api.sendMessage.mockRejectedValue(new ZaloApiError("marker", -201));
    const failure = await connection.sendText("u1", "a").catch((e: unknown) => e);
    expect(failure).not.toBeInstanceOf(ZaloRefused);
    expect(failure).toMatchObject({ fault: "zalo", code: -201 });
    expect(String(failure)).not.toContain("marker");
  });

  it.each([
    ["status 500", new ZaloApiError("Request failed with status code 500")],
    ["an answer nobody can read", new ZaloApiError("Failed to parse response data")],
    ["a call that was cut, whose error has a number too", new DOMException("cut", "AbortError")],
    ["the network", new TypeError("fetch failed")],
  ])("does not read %s as a refusal", async (_what, error) => {
    const { connection } = await opened();
    api.sendMessage.mockRejectedValue(error);
    const failure = await connection.sendText("u1", "a").catch((e: unknown) => e);
    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(ZaloRefused);
  });

  it.each([{ message: null, attachment: [] }, { message: {} }, undefined])(
    "does not know what became of a send answered with %j",
    async (answer) => {
      const { connection } = await opened();
      api.sendMessage.mockResolvedValue(answer);
      const failure = await connection.sendText("u1", "a").catch((e: unknown) => e);
      expect(failure).toBeInstanceOf(Error);
      expect(failure).not.toBeInstanceOf(ZaloRefused);
    },
  );

  describe("an invitation to be friends (row ZL-4)", () => {
    it("carries the greeting as it is to one person, once: the words first, as the library wants them", async () => {
      const { connection } = await opened();
      api.sendFriendRequest.mockResolvedValue("");
      expect(await connection.askFriend("u1", "Chào anh chị\nêm 🙂")).toEqual({ now: "asked" });
      expect(api.sendFriendRequest.mock.calls).toEqual([["Chào anh chị\nêm 🙂", "u1"]]);
    });

    // The note on sendFriendRequest in zca-js 2.4.0: 225 friends already, 222 they had asked us, so this accepts them.
    it.each([225, 222])("answered with %i: they are friends now", async (code) => {
      const { connection } = await opened();
      api.sendFriendRequest.mockRejectedValue(new ZaloApiError("marker", code));
      expect(await connection.askFriend("u1", "a")).toEqual({ now: "friend" });
      expect(api.sendFriendRequest).toHaveBeenCalledTimes(1);
    });

    it("answered with 215, they block us: refused, with the number", async () => {
      const { connection } = await opened();
      api.sendFriendRequest.mockRejectedValue(new ZaloApiError("marker", 215));
      const failure = await connection.askFriend("u1", "a").catch((e: unknown) => e);
      expect(failure).toBeInstanceOf(ZaloRefused);
      expect(failure).toMatchObject({ code: 215 });
      expect(String(failure)).not.toContain("marker");
    });

    it.each([-201, 0, 216, 221])(
      "answered with %i, which nobody explains: not a refusal, and the number is kept for the log",
      async (code) => {
        const { connection } = await opened();
        api.sendFriendRequest.mockRejectedValue(new ZaloApiError("marker", code));
        const failure = await connection.askFriend("u1", "a").catch((e: unknown) => e);
        expect(failure, "unknown code reported as refused").not.toBeInstanceOf(ZaloRefused);
        expect(failure).toMatchObject({ fault: "zalo", code });
        expect(String(failure)).not.toContain("marker");
      },
    );

    it.each([
      ["status 500", new ZaloApiError("Request failed with status code 500")],
      ["a call that was cut, whose error has a number too", new DOMException("cut", "AbortError")],
      ["the network", new TypeError("fetch failed")],
      [
        "another error that has the number of a friend",
        Object.assign(new Error("x"), { code: 225 }),
      ],
    ])("does not know what became of it after %s", async (_what, error) => {
      const { connection } = await opened();
      api.sendFriendRequest.mockRejectedValue(error);
      const failure = await connection.askFriend("u1", "a").catch((e: unknown) => e);
      expect(failure).toBeInstanceOf(Error);
      expect(failure).not.toBeInstanceOf(ZaloRefused);
    });
  });

  it("finds nobody when Zalo says 216 or nothing", async () => {
    const { connection } = await opened();
    api.findUser.mockRejectedValueOnce(new ZaloApiError("marker", 216));
    expect(await connection.findUser("0900000001", true)).toEqual({ found: false });
    for (const nothing of [null, undefined, {}, { uid: "" }]) {
      api.findUser.mockResolvedValueOnce(nothing);
      expect(await connection.findUser("0900000001", true)).toEqual({ found: false });
    }
    expect(api.findUser).toHaveBeenCalledWith("0900000001");
  });

  it("reads another number of a look-up as a refusal", async () => {
    const { connection } = await opened();
    api.findUser.mockRejectedValue(new ZaloApiError("marker", 221));
    await expect(connection.findUser("0900000001", false)).rejects.toMatchObject({ code: 221 });
  });

  const PICTURES = ".zadn.vn";
  const PERSON = {
    ...{ uid: "u1", display_name: "[Tên]", avatar: `https://s120${PICTURES}/a.jpg` },
    // What the library tells beside it and nobody here asked for (row ZL-4, AC-8).
    ...{ gender: 1, dob: 1, sdob: "01/01/1970", cover: `https://s120${PICTURES}/b.jpg` },
    ...{ status: "[Ghi chú]", zalo_name: "[Tên khác]", globalId: "g1" },
  };
  const NO_MORE = "more is told of the person than was asked for";

  it("gives the friendship and no name and no picture without a card", async () => {
    const { connection } = await opened();
    api.findUser.mockResolvedValue(PERSON);
    api.getFriendRequestStatus.mockResolvedValue({
      ...{ is_friend: 1, is_requested: 0, is_requesting: 0 },
    });
    expect(
      await connection.findUser("0900000001", false),
      "whether they are friends is not known without a card",
    ).toEqual({
      found: true,
      user: "u1",
      relation: "friend",
    });
    expect(api.getFriendRequestStatus).toHaveBeenCalledExactlyOnceWith("u1");
  });

  it.each([
    [{ is_friend: 1, is_requested: 0, is_requesting: 0 }, "friend"],
    // What the real Zalo answered on 25/12/2026, the brokerage having asked and nobody accepted yet (row ZL-4).
    [{ is_friend: 0, is_requested: 1, is_requesting: 0 }, "asked"],
    [{ is_friend: 0, is_requested: 0, is_requesting: 1 }, "asked-us"],
    [{ is_friend: 0, is_requested: 0, is_requesting: 0 }, "none"],
    // Zalo leaves one out: nobody can say that they are strangers.
    [{}, "unknown"],
    [{ is_friend: 0 }, "unknown"],
    [{ is_friend: 0, is_requested: 0 }, "unknown"],
    [{ is_requested: 0, is_requesting: 0 }, "unknown"],
    [{ is_friend: 0, is_requested: 1 }, "asked"],
    [null, "unknown"],
    [new ZaloApiError("marker", 1), "unknown"],
  ])("gives the card with the friendship %j as %s", async (status, relation) => {
    const { connection } = await opened();
    api.findUser.mockResolvedValue(PERSON);
    if (status instanceof Error) api.getFriendRequestStatus.mockRejectedValue(status);
    else api.getFriendRequestStatus.mockResolvedValue(status);
    expect(await connection.findUser("0900000001", true), NO_MORE).toEqual({
      found: true,
      user: "u1",
      relation,
      name: "[Tên]",
      avatarUrl: PERSON.avatar,
    });
  });

  describe("a friendship Zalo is slow to tell (row ZL-4)", () => {
    const LOST = "a person who was found is lost because Zalo was slow about the friendship";
    const CALL_MS = LIMITS.zaloCallMs;
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    /** Looks somebody up with a lookup that takes `lookupMs`; `at` tells what came of it by then. */
    async function looking(lookupMs: number, status: Promise<unknown>, card = false) {
      vi.useRealTimers();
      const { connection } = await opened();
      vi.useFakeTimers();
      const lines: object[] = [];
      vi.spyOn(process.stdout, "write").mockImplementation((line) => {
        lines.push(JSON.parse(String(line)) as object);
        return true;
      });
      api.getFriendRequestStatus.mockReset().mockReturnValue(status);
      api.findUser.mockImplementation(
        () => new Promise((found) => setTimeout(() => found(PERSON), lookupMs)),
      );
      let answer: unknown;
      let spent = 0;
      void connection.findUser("0900000001", card).then((found) => (answer = found));
      return {
        lines,
        async at(ms: number) {
          await vi.advanceTimersByTimeAsync(ms - spent);
          spent = ms;
          return answer;
        },
      };
    }
    const never = new Promise<never>(() => {});
    const SAID_LATE = [{ at: expect.any(String), event: "friendship", fault: "timeout" }];

    it.each([false, true])(
      "never told: found all the same, not known, and the log says it took too long (card: %s)",
      async (card) => {
        const { lines, at } = await looking(100, never, card);
        expect(await at(4_000), "given up at once").toBeUndefined();
        expect(await at(6_000), LOST).toMatchObject({
          ...{ found: true, user: "u1", relation: "unknown" },
          ...(card && { name: "[Tên]" }),
        });
        expect(lines, "who it was, or nothing, in the log").toEqual(SAID_LATE);
      },
    );

    it.each([15_500, 17_000, 18_900, 19_500])(
      "a lookup that took %i ms leaves only the rest: found before the whole task is given up",
      async (lookupMs) => {
        const { lines, at } = await looking(lookupMs, never);
        expect(await at(CALL_MS - 100), LOST).toMatchObject({ found: true, relation: "unknown" });
        expect(lines).toEqual(SAID_LATE);
      },
    );

    it.each([
      ["an answer", (tell: (status: unknown) => void) => tell({ is_friend: 1 })],
      ["an error", (_: unknown, fail: (error: Error) => void) => fail(new Error("marker"))],
    ])("%s that comes too late changes nothing and breaks nothing", async (_what, comes) => {
      const unheard = vi.fn();
      process.on("unhandledRejection", unheard);
      let tell!: (status: unknown) => void;
      let fail!: (error: Error) => void;
      const status = new Promise<unknown>((yes, no) => ((tell = yes), (fail = no)));
      const { lines, at } = await looking(100, status);
      const found = await at(6_000);
      comes(tell, fail);
      expect(await at(7_000)).toBe(found);
      vi.useRealTimers();
      await new Promise((done) => setTimeout(done, 5));
      process.off("unhandledRejection", unheard);
      expect(unheard, "an error nobody caught").not.toHaveBeenCalled();
      expect(lines, "a second line, taken for the next lookup").toEqual(SAID_LATE);
    });

    it("told in time: the log has the numbers only, and no clock is left running", async () => {
      const { lines, at } = await looking(
        100,
        Promise.resolve({ is_friend: 0, is_requested: 0, is_requesting: 0 }),
      );
      expect(await at(200)).toMatchObject({ relation: "none" });
      expect(vi.getTimerCount(), "a clock left running").toBe(0);
      await at(10_000);
      expect(lines).toEqual([expect.not.objectContaining({ fault: expect.anything() as unknown })]);
    });
  });

  it("logs the three numbers of a friendship as Zalo gave them, and nothing of who it is", async () => {
    const { connection } = await opened();
    const out = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    api.findUser.mockResolvedValue(PERSON);
    api.getFriendRequestStatus.mockResolvedValue({
      is_friend: 0,
      is_requested: 0,
      is_requesting: 1,
      addFriendPrivacy: 7,
    });
    await connection.findUser("0900000001", true);
    const lines = out.mock.calls.map(([line]) => JSON.parse(String(line)) as object);
    out.mockRestore();
    expect(lines).toEqual([
      {
        at: expect.any(String),
        event: "friendship",
        isFriend: 0,
        isRequested: 0,
        isRequesting: 1,
      },
    ]);
  });

  it.each([
    `http://s120${PICTURES}/a.jpg`,
    `https://s120${PICTURES}.example.test/a.jpg`,
    "https://pictures.example.test/a.jpg",
    "javascript:alert(1)",
    "",
    undefined,
  ])("leaves out a picture at %s", async (avatar) => {
    const { connection } = await opened();
    api.findUser.mockResolvedValue({ ...PERSON, avatar });
    api.getFriendRequestStatus.mockResolvedValue(null);
    expect(await connection.findUser("0900000001", true)).not.toHaveProperty("avatarUrl");
  });

  it.each([
    ["84900000001", "0900000001"],
    ["+84900000001", "0900000001"],
    ["0900000001", "0900000001"],
    ["", undefined],
    ["840900000001", undefined],
    ["1234", undefined],
    [undefined, undefined],
  ])("reads the number %s of a profile as %s", async (phoneNumber, phone) => {
    const { connection } = await opened();
    api.getUserInfo.mockResolvedValue({ changed_profiles: { u1_0: { phoneNumber } } });
    expect(await connection.readProfile("u1")).toEqual(phone ? { phone } : {});
    expect(api.getUserInfo).toHaveBeenCalledWith("u1");
  });

  it("gives no number of somebody else, and none when Zalo gives no profile", async () => {
    const { connection } = await opened();
    api.getUserInfo.mockResolvedValue({
      changed_profiles: { u2_0: { phoneNumber: "0900000002" } },
    });
    expect(await connection.readProfile("u1")).toEqual({});
    api.getUserInfo.mockResolvedValue({ changed_profiles: {}, unchanged_profiles: {} });
    expect(await connection.readProfile("u1")).toEqual({});
  });
});

describe("a code", () => {
  type Emit = (event: { type: number; data: unknown; actions: unknown }) => void;
  function scanning() {
    const abort = vi.fn();
    let emit!: Emit;
    let settle!: { resolve(v: unknown): void; reject(e: unknown): void };
    lib.loginQR.mockImplementation(
      (_options: unknown, callback: Emit) =>
        new Promise((resolve, reject) => {
          settle = { resolve, reject };
          emit = callback;
        }),
    );
    const events = {
      onCode: vi.fn(),
      onScanned: vi.fn(),
      onExpired: vi.fn(),
      onDeclined: vi.fn(),
    };
    const given = new AbortController();
    const login = createZaloAdapter().requestCode(events, given.signal);
    login.catch(() => undefined);
    const say = (type: number, data: unknown = null) =>
      emit({ type, data, actions: type === 4 ? null : { abort } });
    return { abort, events, given, login, say, settle: () => settle };
  }

  it("shows the code, the name that scanned, then gives the key and opens", async () => {
    const s = scanning();
    s.say(0, { image: "UE5H", code: "c", token: "t" });
    s.say(2, { display_name: "[Tên]", avatar: "marker" });
    s.say(4, { cookie: KEY.cookie, imei: KEY.imei, userAgent: KEY.userAgent });
    s.settle().resolve({ listener, ...api });
    const login = await s.login;
    expect(s.events.onCode).toHaveBeenCalledWith("UE5H");
    expect(s.events.onScanned).toHaveBeenCalledWith("[Tên]");
    expect(login.key).toEqual(KEY);
    expect(login.name).toBe("[Tên]");
    expect(listener.start).not.toHaveBeenCalled();
    await login.open();
    expect(listener.start).toHaveBeenCalledTimes(1);
  });

  it("says when the code ran out", async () => {
    const s = scanning();
    s.say(0, { image: "UE5H" });
    s.say(1);
    s.settle().reject(new Error("Cannot get scan result"));
    await expect(s.login).rejects.toThrow();
    expect(s.events.onExpired).toHaveBeenCalledTimes(1);
  });

  it("keeps the status of a code Zalo did not give", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 429 }));
    lib.loginQR.mockImplementation(async () => {
      await (lib.options[0]!.polyfill as typeof fetch)("https://zalo.example.test/code");
      throw new Error("marker");
    });
    const events = {
      onCode: vi.fn(),
      onScanned: vi.fn(),
      onExpired: vi.fn(),
      onDeclined: vi.fn(),
    };
    await expect(createZaloAdapter().requestCode(events, never)).rejects.toMatchObject({
      fault: "answer",
      code: 429,
    });
    vi.unstubAllGlobals();
  });

  it("ends a declined code itself, because the library never does", async () => {
    const s = scanning();
    s.say(0, { image: "UE5H" });
    s.say(3, { code: "c" });
    await expect(s.login).rejects.toThrow();
    expect(s.events.onDeclined).toHaveBeenCalledTimes(1);
    expect(s.abort).toHaveBeenCalled();
  });

  it("aborts the library when given up, and shows nothing after that", async () => {
    const s = scanning();
    s.say(0, { image: "UE5H" });
    s.given.abort();
    await expect(s.login).rejects.toThrow();
    expect(s.abort).toHaveBeenCalledTimes(1);
    s.say(2, { display_name: "[Tên]" });
    expect(s.events.onScanned).not.toHaveBeenCalled();
  });

  it("aborts a code that arrives after it was given up", async () => {
    const s = scanning();
    s.given.abort();
    await expect(s.login).rejects.toThrow();
    s.say(0, { image: "UE5H" });
    expect(s.events.onCode).not.toHaveBeenCalled();
    expect(s.abort).toHaveBeenCalledTimes(1);
  });
});
