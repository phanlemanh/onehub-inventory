// @vitest-environment jsdom
// The frame marks every write of the page, and says so once one was refused for the mark (record trang-cu-khong-ghi-nham,
// AC-5, and the box of AC-6 and AC-8 without a server). The server's side is tests/db/trang-cu-cua-ghi.db.test.ts, the two
// together in a browser tests/e2e-db.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const HERE = "person-a company-a";
const MARK = "x-tab-owner";

type Sent = { address: string; method: string; mark: string | null; headers: Headers };
let sent: Sent[];
/** What the server says to a write, and to «who is signed in». */
let write: number;
let session: number | "lost" | "no company" | "no answer" | "never";

const own = window.fetch;
beforeEach(() => {
  sent = [];
  write = 200;
  session = 200;
  window.fetch = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const request = input instanceof Request ? input : null;
    const address = request?.url ?? String(input);
    const headers = new Headers(init.headers ?? request?.headers);
    const method = init.method ?? request?.method ?? "GET";
    sent.push({ address, method, mark: headers.get(MARK), headers });
    if (!address.endsWith("/api/v1/auth/session")) return new Response("{}", { status: write });
    if (session === "lost") throw new TypeError("Failed to fetch");
    if (session === "never")
      return new Promise<Response>((_, fail) =>
        init.signal?.addEventListener("abort", () => fail(new Error("too long"))),
      );
    if (session === "no answer") return new Response("<html>", { status: 200 });
    const company = session === "no company" ? null : { id: "company-b", name: "[Sàn] B" };
    return Response.json({ company }, { status: session === "no company" ? 200 : session });
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.fetch = own;
});

/** A page of its own: what the tab remembers begins anew. */
async function page(owner: string) {
  vi.resetModules();
  const { TabOwnerCalls } = await import("@/app/(app)/tab-owner-calls");
  const { HTTP_PHOTO_SOURCE } = await import("@/modules/listings/ui/photos/source");
  const { FRAME_COPY } = await import("@/components/templates/frame-copy");
  const drawn = render(<TabOwnerCalls owner={owner} />);
  return {
    photos: HTTP_PHOTO_SOURCE,
    copy: FRAME_COPY.tabOver,
    redraw: (next: string) => drawn.rerender(<TabOwnerCalls owner={next} />),
  };
}
const settled = async <T,>(call: Promise<T>): Promise<T | "waits"> => {
  let end: T | "waits" = "waits";
  void call.then((value) => (end = value));
  await act(async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  });
  return end;
};
const box = () => screen.queryByRole("dialog");

describe("the mark on the calls of a page", () => {
  it("goes with every write to /api/v1, however the call is written, and keeps what the call says", async () => {
    await page(HERE);
    const json = { "content-type": "application/json" };
    await fetch("/api/v1/listings", { method: "POST", headers: json, body: "{}" });
    await fetch("/api/v1/contacts/1", { method: "patch", headers: [["content-type", "a/b"]] });
    await fetch(new URL("/api/v1/members/1/roles", location.href), { method: "PUT" });
    await fetch(new Request(new URL("/api/v1/saved-views/1", location.href), { method: "DELETE" }));
    expect(sent.map((s) => s.mark)).toEqual([HERE, HERE, HERE, HERE]);
    expect(sent[0]!.headers.get("content-type")).toBe("application/json");
    expect(sent[1]!.headers.get("content-type")).toBe("a/b");
  });

  it("goes with no read, no call to another address, and none of the doors that compare nothing", async () => {
    await page(HERE);
    await fetch("/api/v1/listings/1/photos");
    await fetch("/api/v1/members", { method: "HEAD" });
    await fetch("https://example.test/api/v1/listings", { method: "POST" });
    await fetch(`//${location.hostname}:9/api/v1/listings`, { method: "POST" });
    await fetch("/other", { method: "POST" });
    await fetch("/api/v1/auth/session", { method: "DELETE" });
    await fetch("/api/v1/web-vitals", { method: "POST" });
    expect(sent.map((s) => s.mark)).toEqual(Array(7).fill(null));
  });

  it("is the mark of the frame now drawn", async () => {
    const { redraw } = await page(HERE);
    redraw("person-a company-b");
    await fetch("/api/v1/listings", { method: "POST" });
    expect(sent.map((s) => s.mark)).toEqual(["person-a company-b"]);
  });

  it("is a mark that fits nobody where the frame knows of nobody: signed out, or a session it could not read", async () => {
    // A write without a mark passes, for the pages of the version before. A frame that does not know whom it is for must not
    // send one: by the time of the press the session may be anybody's.
    const { redraw } = await page("");
    await fetch("/api/v1/listings", { method: "POST" });
    redraw(HERE);
    redraw("");
    await fetch("/api/v1/listings", { method: "POST" });
    expect(sent.map((s) => s.mark)).toEqual(["nobody", "nobody"]);
  });

  it("leaves a call that says for whom it is as it is", async () => {
    await page(HERE);
    await fetch("/api/v1/messaging/find", { method: "POST", headers: { [MARK]: "its own" } });
    expect(sent[0]!.mark).toBe("its own");
  });
});

/** An upload, which goes by XMLHttpRequest. */
function fakeRequest(status: number) {
  const seen: { headers: Record<string, string>; sent: number } = { headers: {}, sent: 0 };
  vi.stubGlobal(
    "XMLHttpRequest",
    class {
      status = 0;
      responseText = "{}";
      upload = {};
      onload: (() => void) | null = null;
      open() {}
      setRequestHeader(name: string, value: string) {
        seen.headers[name] = value;
      }
      send() {
        seen.sent += 1;
        this.status = status;
        this.onload?.();
      }
    },
  );
  return seen;
}
const parts = { full: new Blob(["a"]), thumb: new Blob(["b"]) };

describe("a write the server refused", () => {
  it("brings up the box with the owner's words, and its screen never hears back", async () => {
    const { copy } = await page(HERE);
    expect(box()).toBeNull();
    write = 401;
    expect(await settled(fetch("/api/v1/contacts", { method: "POST" }))).toBe("waits");
    expect(box()?.textContent).toBe(copy.title + copy.why + copy.reload);
    expect(copy).toEqual({
      title: "Việc vừa bấm chưa được làm",
      why: "Trình duyệt này đã đổi sàn hoặc đổi người đăng nhập sau khi bạn mở trang. Bạn tải lại trang rồi làm lại; chữ đang gõ ở đây sẽ mất.",
      reload: "Tải lại trang",
    });
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("keeps the focus when the person presses beside it", async () => {
    await page(HERE);
    write = 401;
    await settled(fetch("/api/v1/contacts", { method: "POST" }));
    const only = screen.getByRole("button", { name: "Tải lại trang" });
    // A browser moves the focus to nowhere on such a press, unless the press is told not to; on the button it works as ever.
    expect(fireEvent.mouseDown(document.body), "a press beside the box moves the focus").toBe(
      false,
    );
    expect(fireEvent.mouseDown(only)).toBe(true);
    expect(box()).not.toBeNull();
  });

  it("is not closed by Escape, which nothing behind it hears, and nothing more is sent", async () => {
    await page(HERE);
    write = 401;
    await settled(fetch("/api/v1/contacts", { method: "POST" }));
    const behind = vi.fn();
    document.addEventListener("keydown", behind);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    document.removeEventListener("keydown", behind);
    expect(behind).not.toHaveBeenCalled();
    expect(box()).not.toBeNull();
    const before = sent.length;
    expect(await settled(fetch("/api/v1/contacts", { method: "POST" }))).toBe("waits");
    expect(sent.length).toBe(before);
    const upload = fakeRequest(201);
    const { HTTP_PHOTO_SOURCE } = await import("@/modules/listings/ui/photos/source");
    expect(await settled(HTTP_PHOTO_SOURCE.upload("1", "Public", parts, () => {}))).toBe("waits");
    expect(upload.sent).toBe(0);
  });

  it("is answered as before when nobody works in a company now, or that cannot be asked", async () => {
    await page(HERE);
    write = 401;
    for (const answer of [401, 500, "lost", "no company", "no answer"] as const) {
      session = answer;
      const got = await settled(fetch("/api/v1/contacts", { method: "POST" }));
      expect(got === "waits" ? got : got.status, String(answer)).toBe(401);
    }
    expect(box()).toBeNull();
  });

  it("is answered as before once asking takes too long, and is not sent again", async () => {
    // The timer of AbortSignal is the browser's own, out of reach of a made-up clock: a signal the test ends stands for it.
    const late = new AbortController();
    const asked = vi.spyOn(AbortSignal, "timeout").mockReturnValue(late.signal);
    await page(HERE);
    write = 401;
    session = "never";
    const answer = fetch("/api/v1/contacts", { method: "POST" });
    expect(await settled(answer)).toBe("waits");
    expect(asked).toHaveBeenCalledWith(5_000);
    late.abort();
    expect((await answer).status).toBe(401);
    expect(box()).toBeNull();
    expect(sent.map((s) => s.method)).toEqual(["POST", "GET"]);
    asked.mockRestore();
  });

  it("is answered as before where the frame knows of nobody: the box would say the browser changed hands, and it may not have", async () => {
    const { photos } = await page("");
    write = 401;
    const got = await settled(fetch("/api/v1/contacts", { method: "POST" }));
    expect(got === "waits" ? got : got.status).toBe(401);
    fakeRequest(401);
    expect(await settled(photos.upload("1", "Public", parts, () => {}))).toEqual({
      kind: "failed",
      why: "expired",
    });
    expect(box()).toBeNull();
    expect(
      sent.map((s) => [s.method, s.mark]),
      "one write, marked, and no question",
    ).toEqual([["POST", "nobody"]]);
  });

  it("asks nothing after any other answer", async () => {
    await page(HERE);
    for (const status of [200, 400, 403, 409, 500]) {
      write = status;
      expect((await fetch("/api/v1/contacts", { method: "POST" })).status).toBe(status);
    }
    expect(sent).toHaveLength(5);
    expect(box()).toBeNull();
  });
});

describe("a photo going up", () => {
  it("carries the mark, and brings up the same box when it is refused", async () => {
    const { photos } = await page(HERE);
    const good = fakeRequest(201);
    expect(await settled(photos.upload("1", "Public", parts, () => {}))).toEqual({ kind: "added" });
    expect(good.headers).toEqual({ [MARK]: HERE });
    fakeRequest(401);
    expect(await settled(photos.upload("1", "Public", parts, () => {}))).toBe("waits");
    expect(box()).not.toBeNull();
  });

  it("carries the mark that fits nobody where the frame knows of nobody", async () => {
    const { photos } = await page("");
    const seen = fakeRequest(201);
    await settled(photos.upload("1", "Public", parts, () => {}));
    expect(seen.headers).toEqual({ [MARK]: "nobody" });
  });
});

describe("a page without the frame", () => {
  it("marks nothing: the sign-in pages and the customer page draw no owner", async () => {
    vi.resetModules();
    const { markFor } = await import("@/modules/identity");
    expect(markFor("/api/v1/listings", "POST")).toBeNull();
  });
});
