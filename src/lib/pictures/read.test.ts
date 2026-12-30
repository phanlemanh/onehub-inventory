// Row ZL-7 Task 3 (_acceptance/the-can-va-anh-chu-gui AC-5, AC-7; E4, E7): a picture is read only from the hosts named, as
// a stream, with its type taken from its first bytes; nothing of the address gets into an error or a log.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readPicture, type PictureRead, type PictureRules } from "./read";

const RULES: PictureRules = { hosts: ["anh.example"], maxBytes: 20 * 1024 ** 2, silenceMs: 10_000 };
const ADDRESS = "https://kho-1.anh.example/bi-mat/anh.jpg?khoa=bi-mat";

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 2, 3, 4, 5];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 7, 7];
const WEBP = [..."RIFF"]
  .map((c) => c.charCodeAt(0))
  .concat(
    [9, 0, 0, 0],
    [..."WEBPVP8 "].map((c) => c.charCodeAt(0)),
  );
const GIF = [..."GIF89a"].map((c) => c.charCodeAt(0)).concat([1, 0, 1, 0, 0, 0, 0, 0]);
const text = (s: string) => [...new TextEncoder().encode(s)];

/** A source that hands out `chunks`, each after `gapMs`, and counts what was taken and whether it was cancelled. */
function source(
  chunks: readonly number[][],
  gapMs = 0,
  then: "close" | "hang" | "break" = "close",
) {
  const seen = { taken: 0, cancelled: false };
  let at = 0;
  const body = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        if (gapMs > 0) await new Promise((r) => setTimeout(r, gapMs));
        const next = chunks[at++];
        if (next) {
          seen.taken += next.length;
          controller.enqueue(new Uint8Array(next));
        } else if (then === "close") controller.close();
        else if (then === "break") controller.error(new Error(`reset while reading ${ADDRESS}`));
        else await new Promise(() => {});
      },
      cancel() {
        seen.cancelled = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { body, seen };
}

/** A `send` that counts its calls and answers with one response. */
const answering = (response: () => Response | Promise<Response>) =>
  vi.fn<typeof fetch>(async () => response());

async function all(read: PictureRead): Promise<number[]> {
  if (read.kind !== "picture") throw new Error(`không phải ảnh: ${read.kind}`);
  return [...new Uint8Array(await new Response(read.body as BodyInit).arrayBuffer())];
}

const spies: ReturnType<typeof vi.spyOn>[] = [];
beforeEach(() => {
  for (const level of ["log", "info", "warn", "error", "debug"] as const)
    spies.push(vi.spyOn(console, level).mockImplementation(() => {}));
});
afterEach(() => {
  // No case of this file may write a log line: a line could only hold what the address or its answer says.
  for (const spy of spies.splice(0)) expect(spy).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("which addresses are called at all", () => {
  it.each([
    ["http:", "http://kho-1.anh.example/a.jpg"],
    ["the machine itself", "https://127.0.0.1/a.jpg"],
    ["the host as a prefix of another", "https://anh.example.example.com/a.jpg"],
    ["the host as the tail of a word", "https://evilanh.example/a.jpg"],
    ["a user name", "https://ai@photo.anh.example/a.jpg"],
    ["a password", "https://:khoa@photo.anh.example/a.jpg"],
    ["the host as a user name", "https://photo.anh.example@example.com/a.jpg"],
    ["a port", "https://photo.anh.example:8443/a.jpg"],
    ["no address", ""],
    ["not an address", "anh.jpg"],
  ])("%s: no call, failed", async (_what, address) => {
    const send = answering(() => new Response(new Uint8Array(JPEG)));
    const end = await readPicture(address, RULES, send);
    expect(send, "left the picture hosts").not.toHaveBeenCalled();
    expect(end).toEqual({ kind: "failed" });
  });

  it.each(["https://anh.example/a.jpg", "https://PHOTO.ANH.EXAMPLE/a.jpg", ADDRESS])(
    "%s: one call",
    async (address) => {
      const send = answering(() => new Response(new Uint8Array(JPEG)));
      expect((await readPicture(address, RULES, send)).kind).toBe("picture");
      expect(send).toHaveBeenCalledTimes(1);
    },
  );

  it("the call follows no redirect, keeps no copy, and carries no cookie and no referrer", async () => {
    const send = answering(() => new Response(new Uint8Array(JPEG)));
    await readPicture(ADDRESS, RULES, send);
    const init = send.mock.calls[0]![1]!;
    expect(init.redirect, "left the picture hosts").toBe("manual");
    expect(init).toMatchObject({
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    expect(new Headers(init.headers).has("cookie")).toBe(false);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});

describe("what the answer means", () => {
  it.each([
    [301, "failed"],
    [302, "failed"],
    [404, "gone"],
    [410, "gone"],
    [403, "failed"],
    [500, "failed"],
  ] as const)("%i is %s, after one call", async (status, kind) => {
    const { body, seen } = source([JPEG]);
    const send = answering(
      () =>
        new Response(body as BodyInit, { status, headers: { location: "https://example.com/" } }),
    );
    expect(await readPicture(ADDRESS, RULES, send)).toEqual({ kind });
    expect(send).toHaveBeenCalledTimes(1);
    expect(seen).toEqual({ taken: 0, cancelled: true });
  });

  it("a thrown error is failed, and says nothing of the address", async () => {
    const send = answering(() => Promise.reject(new TypeError(`fetch failed: ${ADDRESS}`)));
    expect(await readPicture(ADDRESS, RULES, send)).toEqual({ kind: "failed" });
  });

  it.each([
    ["JPEG", JPEG, "image/jpeg"],
    ["PNG", PNG, "image/png"],
    ["WebP", WEBP, "image/webp"],
  ])("%s by its first bytes, whatever the answer calls it", async (_name, bytes, mime) => {
    const send = answering(
      () => new Response(new Uint8Array(bytes), { headers: { "content-type": "text/plain" } }),
    );
    const read = await readPicture(ADDRESS, RULES, send);
    expect(read).toMatchObject({ kind: "picture", mime });
    expect(await all(read)).toEqual(bytes);
  });

  it.each([
    ["a sign-in page", text("<!doctype html><title>Sign in</title>")],
    ["a GIF", GIF],
    ["a RIFF file that is no WebP", [...WEBP.slice(0, 8), ...text("WAVEfmt ")]],
    ["the first two bytes of a JPEG alone", JPEG.slice(0, 2)],
  ])("%s is not a picture, whatever the answer calls it", async (_what, bytes) => {
    const { body, seen } = source([bytes], 0, "close");
    const send = answering(
      () => new Response(body as BodyInit, { headers: { "content-type": "image/jpeg" } }),
    );
    expect(await readPicture(ADDRESS, RULES, send)).toEqual({ kind: "not-a-picture" });
    expect(seen.taken).toBe(bytes.length);
  });

  it("first bytes split over three chunks: still recognised, and every byte comes out once", async () => {
    const { body } = source([WEBP.slice(0, 3), WEBP.slice(3, 9), WEBP.slice(9), [1, 2, 3]]);
    const read = await readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    expect(read).toMatchObject({ kind: "picture", mime: "image/webp" });
    expect(await all(read)).toEqual([...WEBP, 1, 2, 3]);
  });
});

// The trial with the real chat service (2026-12-25): the first call for a new picture was answered 202 with no byte,
// five times of five, and the second one, 0.1 to 0.5 seconds later, with the picture.
describe("an answer that is not ready yet", () => {
  const picture = () => new Response(new Uint8Array(JPEG));
  const NOT_READY: [string, () => Response][] = [
    ["202 with an empty body", () => new Response(new Uint8Array(0), { status: 202 })],
    ["202 with no body", () => new Response(null, { status: 202 })],
    ["200 with an empty body", () => new Response(new Uint8Array(0))],
    ["200 with no body", () => new Response(null)],
  ];
  const inTurn = (...answers: (() => Response)[]) => {
    let at = 0;
    return answering(() => answers[Math.min(at++, answers.length - 1)]!());
  };

  it.each(NOT_READY)(
    "%s, then the picture: the picture, whole, within a second",
    async (_what, first) => {
      vi.useFakeTimers();
      const send = inTurn(first, picture);
      const read = readPicture(ADDRESS, RULES, send);
      await vi.advanceTimersByTimeAsync(1_000);
      expect(await all(await read)).toEqual(JPEG);
      expect(send).toHaveBeenCalledTimes(2);
    },
  );

  it.each(NOT_READY)(
    "%s for ever: failed within ten seconds, after a few calls",
    async (_what, first) => {
      vi.useFakeTimers();
      const send = inTurn(first);
      const read = readPicture(ADDRESS, RULES, send);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await read).toEqual({ kind: "failed" });
      expect(send).toHaveBeenCalledTimes(5);
      await vi.advanceTimersByTimeAsync(60_000);
      expect(send).toHaveBeenCalledTimes(5);
    },
  );

  it("a later call that says nothing is given up ten seconds after the first one", async () => {
    vi.useFakeTimers();
    let calls = 0;
    const send = vi.fn<typeof fetch>(async () =>
      calls++ === 0 ? new Response(null, { status: 202 }) : new Promise<Response>(() => {}),
    );
    const read = readPicture(ADDRESS, RULES, send);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await read).toEqual({ kind: "failed" });
    expect(send.mock.calls[1]![1]!.signal!.aborted).toBe(true);
  });

  it("not ready, then gone: gone, and not one call more", async () => {
    vi.useFakeTimers();
    const send = inTurn(
      () => new Response(null, { status: 202 }),
      () => new Response(null, { status: 404 }),
    );
    const read = readPicture(ADDRESS, RULES, send);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await read).toEqual({ kind: "gone" });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("a 202 that carries bytes is not taken for the picture", async () => {
    vi.useFakeTimers();
    const send = inTurn(() => new Response(new Uint8Array(JPEG), { status: 202 }), picture);
    const read = readPicture(ADDRESS, RULES, send);
    await vi.advanceTimersByTimeAsync(1_000);
    expect((await read).kind).toBe("picture");
    expect(send).toHaveBeenCalledTimes(2);
  });
});

describe("how much is read", () => {
  it("21 MB declared: too-large, not one byte read", async () => {
    const { body, seen } = source([JPEG]);
    const send = answering(
      () =>
        new Response(body as BodyInit, { headers: { "content-length": String(21 * 1024 ** 2) } }),
    );
    expect(await readPicture(ADDRESS, RULES, send)).toEqual({ kind: "too-large" });
    expect(seen).toEqual({ taken: 0, cancelled: true });
  });

  it.each([100, 5])(
    "an endless body ends after exactly %i + 1 bytes, its source cancelled",
    async (maxBytes) => {
      const { body, seen } = source(
        Array.from({ length: 50 }, () => [...JPEG]),
        0,
        "hang",
      );
      const read = await readPicture(
        ADDRESS,
        { ...RULES, maxBytes },
        answering(() => new Response(body as BodyInit)),
      );
      expect(await all(read), "read past the limit").toHaveLength(maxBytes + 1);
      expect(seen.cancelled).toBe(true);
      expect(seen.taken, "read past the limit").toBeLessThan(maxBytes + 1 + 2 * JPEG.length);
    },
  );

  it("a body of exactly the limit comes out whole", async () => {
    const { body } = source([JPEG]);
    const rules = { ...RULES, maxBytes: JPEG.length };
    expect(
      await all(
        await readPicture(
          ADDRESS,
          rules,
          answering(() => new Response(body as BodyInit)),
        ),
      ),
    ).toEqual(JPEG);
  });

  it("nothing past the first bytes is taken before somebody reads", async () => {
    const { body, seen } = source([JPEG, JPEG, JPEG]);
    await readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    expect(seen.taken).toBe(JPEG.length);
  });

  it("the reader goes away: the source is cancelled", async () => {
    const { body, seen } = source([JPEG, JPEG, JPEG], 0, "hang");
    const read = await readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    if (read.kind !== "picture") throw new Error(read.kind);
    const reader = read.body.getReader();
    await reader.read();
    await reader.cancel();
    expect(seen.cancelled).toBe(true);
  });
});

describe("ten seconds without a byte", () => {
  it("no headers for ten seconds is failed, and the call is given up; one second less is not", async () => {
    vi.useFakeTimers();
    const after = (ms: number) =>
      vi.fn<typeof fetch>(
        () => new Promise((r) => setTimeout(() => r(new Response(new Uint8Array(JPEG))), ms)),
      );
    const late = after(10_001);
    const read = readPicture(ADDRESS, RULES, late);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await read).toEqual({ kind: "failed" });
    expect(late.mock.calls[0]![1]!.signal!.aborted).toBe(true);

    const inTime = readPicture(ADDRESS, RULES, after(9_000));
    await vi.advanceTimersByTimeAsync(9_000);
    expect((await inTime).kind).toBe("picture");
  });

  it("silence before the first bytes is failed", async () => {
    vi.useFakeTimers();
    const { body } = source([JPEG.slice(0, 2)], 0, "hang");
    const read = readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await read).toEqual({ kind: "failed" });
  });

  it("nine seconds before each of four chunks: the whole picture", async () => {
    vi.useFakeTimers();
    const { body } = source([JPEG, [1], [2], [3]], 9_000);
    const read = readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    await vi.advanceTimersByTimeAsync(9_000);
    const bytes = all(await read);
    await vi.advanceTimersByTimeAsync(40_000);
    expect(await bytes).toEqual([...JPEG, 1, 2, 3]);
  });

  it.each(["hang", "break"] as const)(
    "a body that stops halfway (%s) breaks the stream, without the address",
    async (then) => {
      vi.useFakeTimers();
      const { body } = source([JPEG], 0, then);
      const read = await readPicture(
        ADDRESS,
        RULES,
        answering(() => new Response(body as BodyInit)),
      );
      const said = all(read).then(
        () => "whole",
        (err: unknown) => `${String(err)} ${String((err as Error).cause ?? "")}`,
      );
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await said).not.toBe("whole");
      expect(await said).not.toContain("anh.example");
      expect(await said).not.toContain("bi-mat");
    },
  );

  it("a slow reader is not silence of the source", async () => {
    vi.useFakeTimers();
    const { body } = source([JPEG, [1], [2]]);
    const read = await readPicture(
      ADDRESS,
      RULES,
      answering(() => new Response(body as BodyInit)),
    );
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await all(read)).toEqual([...JPEG, 1, 2]);
  });
});
