// The browser's photo door (row 15) against a recording fetch: the calls it sends, the outcome each answer means, no
// write while offline; the shrink size; the customer page's door selecting Sendable photos only.
import { describe, expect, it, vi } from "vitest";

import type { DbClient } from "@/modules/identity/server";

import { publicPhotosOf } from "../photos/public-photos";

import { httpPhotoDoor } from "./photo-door";
import { fitSize, fitsOneUpload, shrinkTypes } from "./photo-shrink";

vi.mock("server-only", () => ({}));

const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

describe("httpPhotoDoor", () => {
  it("sends each change to its route and reads the outcome", async () => {
    const calls: [string, string][] = [];
    const replies = [
      answer(200, {
        photos: [],
        seesInternal: false,
        canChange: { Sendable: true, Internal: false },
        storeReady: true,
      }),
      answer(201, { photo: { id: "p" } }),
      answer(400, { error: "refused", why: "not-image" }),
      answer(400, { error: "confirm" }),
      answer(403, { error: "forbidden" }),
      answer(503, { error: "store-not-ready" }),
    ];
    const fetch = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push([init?.method ?? "GET", url]);
      return replies.shift()!;
    }) as unknown as typeof globalThis.fetch;
    const door = httpPhotoDoor({ fetch, online: () => true });
    expect((await door.list("l"))?.storeReady).toBe(true);
    const file = {
      original: new Blob(["a"]),
      thumb: new Blob(["a"]),
      width: 1,
      height: 1,
      name: "a.jpg",
    };
    expect(await door.upload("l", "Sendable", file)).toEqual({ kind: "saved", photo: { id: "p" } });
    expect(await door.upload("l", "Sendable", file)).toEqual({ kind: "refused", why: "not-image" });
    expect(await door.move("l", "p", "Sendable")).toEqual({ kind: "refused", why: "fault" });
    expect(await door.cover("l", "p")).toEqual({ kind: "refused", why: "forbidden" });
    expect(await door.remove("l", "p")).toEqual({ kind: "refused", why: "store-not-ready" });
    expect(calls.map(([m, u]) => `${m} ${u}`)).toEqual([
      "GET /api/v1/listings/l/photos",
      "POST /api/v1/listings/l/photos",
      "POST /api/v1/listings/l/photos",
      "PATCH /api/v1/listings/l/photos/p",
      "PATCH /api/v1/listings/l/photos/p",
      "DELETE /api/v1/listings/l/photos/p",
    ]);
    expect(door.src("l", "p", "thumb")).toBe("/api/v1/listings/l/photos/p/file?size=thumb");
  });

  it("sends nothing while offline, and reads a failed list as nothing", async () => {
    const fetch = vi.fn(async () => {
      throw new Error("network");
    }) as unknown as typeof globalThis.fetch;
    expect(await httpPhotoDoor({ fetch, online: () => false }).remove("l", "p")).toEqual({
      kind: "refused",
      why: "offline",
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(await httpPhotoDoor({ fetch, online: () => true }).list("l")).toBeNull();
    expect(await httpPhotoDoor({ fetch, online: () => true }).cover("l", "p")).toEqual({
      kind: "refused",
      why: "fault",
    });
  });
});

describe("fitSize", () => {
  it("shrinks the long side to the limit and never enlarges", () => {
    expect(fitSize(4000, 3000, 2048)).toEqual({ width: 2048, height: 1536 });
    expect(fitSize(3000, 4000, 480)).toEqual({ width: 360, height: 480 });
    expect(fitSize(800, 600, 2048)).toEqual({ width: 800, height: 600 });
  });
});

describe("shrinkTypes and fitsOneUpload", () => {
  it("keeps a PNG as PNG first and falls back to JPEG; anything else goes as JPEG", () => {
    expect(shrinkTypes("image/png")).toEqual(["image/png", "image/jpeg"]);
    expect(shrinkTypes("image/jpeg")).toEqual(["image/jpeg"]);
    expect(shrinkTypes("image/webp")).toEqual(["image/jpeg"]);
  });
  it("says a shrunk PNG still over the upload limit does not fit, so the JPEG is tried", () => {
    const mb = 1024 * 1024;
    expect(fitsOneUpload(3 * mb, 100 * 1024)).toBe(true);
    expect(fitsOneUpload(4 * mb, 100 * 1024)).toBe(false);
  });
});

describe("publicPhotosOf", () => {
  it("asks for the Sendable drawer only, cover first, and gives id, url, width, height, isCover", async () => {
    const seen: string[] = [];
    const c = {
      query: async (text: string) => {
        seen.push(text.replace(/\s+/g, " "));
        return { rows: [{ id: "a", width: 10, height: 5, is_cover: true }], rowCount: 1 };
      },
    } as unknown as DbClient;
    expect(await publicPhotosOf(c, { pendingUnitId: "p" }, (id) => `/p/${id}`)).toEqual([
      { id: "a", url: "/p/a", width: 10, height: 5, isCover: true },
    ]);
    expect(seen[0]).toContain("drawer = 'Sendable'");
    expect(seen[0]).toContain("pending_unit_id = $1");
  });
});
