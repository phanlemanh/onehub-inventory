// @vitest-environment jsdom
// Row ZL-7: what the two photo doors answer, in the words the screen knows, and how a picture is read.
import { afterEach, describe, expect, it, vi } from "vitest";

import { TAB_OWNER } from "../../tab-owner";
import { readPicture, sendForm } from "./inbox-api";
import { addEnd, pictureEnd } from "./photo-doors";

afterEach(() => vi.unstubAllGlobals());

const MB = 1024 ** 2;
const answers = (answer: () => Response | Promise<Response>) => {
  const door = vi.fn((_path: string, _init: RequestInit) => Promise.resolve().then(answer));
  vi.stubGlobal("fetch", door);
  return door;
};
const picture = (bytes: number, more: { breaks?: boolean } = {}) => {
  let left = bytes;
  let taken = 0;
  let cancelled = false;
  const body = new ReadableStream<Uint8Array>({
    pull(to) {
      if (left <= 0) {
        if (more.breaks) to.error(new Error("cut"));
        else to.close();
        return;
      }
      const size = Math.min(left, MB);
      left -= size;
      taken += size;
      to.enqueue(new Uint8Array(size));
    },
    cancel: () => void (cancelled = true),
  });
  const answer = new Response(body, { headers: { "content-type": "image/webp" } });
  return { answer, taken: () => taken, cancelled: () => cancelled };
};

describe("reading a picture", () => {
  it("asks as the person of the tab, keeps no copy, and gives the bytes with their type", async () => {
    const door = answers(() => picture(3).answer);
    const read = await readPicture("a", "/photos/e1/small");
    expect(read).toMatchObject({ ok: true, body: { size: 3, type: "image/webp" } });
    const [path, init] = door.mock.calls[0]!;
    expect(path).toBe("/api/v1/messaging/photos/e1/small");
    expect(init).toMatchObject({ cache: "no-store", headers: { [TAB_OWNER]: "a" } });
  });
  it("19 MB come through; one byte past 20 MB is too large, and the rest is not read", async () => {
    answers(() => picture(19 * MB).answer);
    expect(await readPicture("a", "/p")).toMatchObject({ ok: true, body: { size: 19 * MB } });
    answers(() => picture(20 * MB).answer);
    expect(await readPicture("a", "/p")).toMatchObject({ ok: true });
    const long = picture(60 * MB);
    answers(() => long.answer);
    expect(await readPicture("a", "/p")).toEqual({ ok: false, why: "too-large" });
    expect(long.cancelled()).toBe(true);
    expect(long.taken()).toBeLessThan(23 * MB);
  });
  it("cut on its way, or no network at all: it may be tried again", async () => {
    answers(() => picture(3, { breaks: true }).answer);
    expect(await readPicture("a", "/p")).toEqual({ ok: false, why: "offline" });
    answers(() => Promise.reject(new TypeError("no network")));
    expect(await readPicture("a", "/p")).toEqual({ ok: false, why: "offline" });
  });
  it.each([
    [401, "signed-out"],
    [403, "forbidden"],
    [404, "not-found"],
    [410, "gone"],
    [413, "too-large"],
    [415, "bad"],
    [502, "error"],
  ])("%i is «%s»", async (status, why) => {
    answers(() => new Response("{}", { status }));
    expect(await readPicture("a", "/p")).toEqual({ ok: false, why });
  });
  it("says which rule refused it", async () => {
    answers(() => Response.json({ why: "another-owner" }, { status: 409 }));
    expect(await readPicture("a", "/p")).toEqual({
      ok: false,
      why: "conflict",
      rule: "another-owner",
    });
  });
});

it("a form goes as a form, as the person of the tab", async () => {
  const door = answers(() => Response.json({ units: [] }));
  const form = new FormData();
  expect(await sendForm("a", "/photos/e1/listings", form)).toEqual({
    ok: true,
    body: { units: [] },
  });
  const [, init] = door.mock.calls[0]!;
  expect(init).toMatchObject({ method: "POST", body: form, headers: { [TAB_OWNER]: "a" } });
  // The browser writes the type of a form itself, with its boundary.
  expect(JSON.stringify(init.headers)).not.toContain("content-type");
});

describe("in the words of the screen", () => {
  it.each([
    ["gone", "gone"],
    ["too-large", "too-large"],
    ["bad", "bad"],
    ["offline", "failed"],
    ["error", "failed"],
    ["not-found", "failed"],
    ["signed-out", "shut"],
    ["forbidden", "shut"],
    ["conflict", "shut"],
  ] as const)("a picture: %s → %s", (why, end) => {
    expect(pictureEnd({ ok: false, why })).toEqual({ ok: false, why: end });
  });
  it.each([
    [{ why: "conflict", rule: "photo-too-many" }, "full"],
    [{ why: "conflict", rule: "not-kept" }, "not-mine"],
    [{ why: "not-found" }, "not-mine"],
    [{ why: "conflict", rule: "another-owner" }, "shut"],
    [{ why: "signed-out" }, "shut"],
    [{ why: "forbidden" }, "shut"],
    [{ why: "offline" }, "unsure"],
    [{ why: "error" }, "unsure"],
    [{ why: "error", rule: "server-error" }, "unsure"],
    [{ why: "error", rule: "bad-request" }, "failed"],
    [{ why: "conflict", rule: "something new" }, "failed"],
  ] as const)("an add: %o → %s", (said, end) => {
    expect(addEnd({ ok: false, ...said })).toEqual({ ok: false, why: end });
  });
  it("what went well is just that", () => {
    const body = new Blob(["x"]);
    expect(pictureEnd({ ok: true, body })).toEqual({ ok: true, body });
    expect(addEnd({ ok: true, body: { units: [] } })).toEqual({ ok: true });
  });
});
