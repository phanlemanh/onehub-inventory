import { EventEmitter } from "node:events";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { SessionEnded, SessionRefused, type CloseCause } from "../src/adapter.ts";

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
}

const KEY = { cookie: [{ key: "zpsid", value: "v" }], imei: "device-1", userAgent: "agent" };
const never = new AbortController().signal;
let listener: FakeListener;

beforeEach(() => {
  vi.clearAllMocks();
  lib.options.splice(0);
  listener = new FakeListener();
  listener.start.mockImplementation(() => queueMicrotask(() => listener.emit("connected")));
  lib.login.mockResolvedValue({ listener });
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
    lib.login.mockResolvedValue({ listener });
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
    finish({ listener });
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
  const message = (type: number) => ({
    type,
    threadId: "marker",
    data: { ts: "1766373300000", content: "marker", dName: "marker", uidFrom: "marker" },
  });

  it("passes the time of a person's message and nothing else", async () => {
    const { connection } = await opened();
    const onMessage = vi.fn();
    connection.onMessage(onMessage);
    listener.emit("message", message(0));
    expect(onMessage.mock.calls).toEqual([[new Date(1766373300000)]]);
  });

  it("drops a group's message", async () => {
    const { connection } = await opened();
    const onMessage = vi.fn();
    connection.onMessage(onMessage);
    listener.emit("message", message(1));
    expect(onMessage).not.toHaveBeenCalled();
  });

  it("uses the time it came when Zalo's is not a time", async () => {
    const { connection } = await opened();
    const onMessage = vi.fn();
    connection.onMessage(onMessage);
    listener.emit("message", { type: 0, data: { ts: "marker" } });
    const [at] = onMessage.mock.calls[0] as [Date];
    expect(Math.abs(at.getTime() - Date.now())).toBeLessThan(5_000);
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
    s.settle().resolve({ listener });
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
