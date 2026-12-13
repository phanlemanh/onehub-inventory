// Row 13 (so-chu-nha): the real owner door reads each answer of /api/v1 as one outcome the owner part can say — an ended
// session, a refusal, a number already on the listing, a server fault — and sends nothing while offline.
import { describe, expect, it, vi } from "vitest";

import { httpOwnerDoor } from "./owner-door";

const INPUT = { fullName: "[Tên] Chủ 01", phone: "0900 000 012", contactType: "Seller" as const };
const answer = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("httpOwnerDoor (row 13)", () => {
  it.each([
    [401, { error: "unauthenticated" }, "expired"],
    [403, { error: "forbidden" }, "forbidden"],
    [404, { error: "not-found" }, "not-found"],
    [400, { error: "invalid", fields: ["phone"] }, "invalid"],
    [409, { error: "already-owner" }, "already-owner"],
    [500, { error: "server-error" }, "fault"],
  ])("an answer %i reads as %s", async (status, body, why) => {
    const door = httpOwnerDoor({ fetch: answer(status, body), online: () => true });
    expect(await door.add("l-1", INPUT)).toEqual({ kind: "refused", why });
    expect(await door.remove("l-1", "o-1")).toEqual({ kind: "refused", why });
  });

  it("offline: nothing is sent", async () => {
    const sent = answer(201, {});
    const door = httpOwnerDoor({ fetch: sent, online: () => false });
    expect(await door.add("l-1", INPUT)).toEqual({ kind: "refused", why: "offline" });
    expect(await door.reveal("l-1", "o-1")).toEqual({ kind: "refused", why: "offline" });
    expect(sent).not.toHaveBeenCalled();
  });

  it("a network failure while saving reads as a fault, not as saved", async () => {
    const failing = vi.fn(async () => {
      throw new TypeError("network");
    }) as unknown as typeof fetch;
    const door = httpOwnerDoor({ fetch: failing, online: () => true });
    expect(await door.add("l-1", INPUT)).toEqual({ kind: "refused", why: "fault" });
  });

  it("the list: 403 reads as forbidden, a failure as null", async () => {
    expect(await httpOwnerDoor({ fetch: answer(403, {}) }).list("l-1")).toBe("forbidden");
    expect(await httpOwnerDoor({ fetch: answer(500, {}) }).list("l-1")).toBeNull();
  });
});

// Row 18b (AC-6): editing an owner from the unit record goes through the contact's own doors of row 13a — one PATCH of
// /api/v1/contacts/<id> with the version the person saw, and the reveal of /api/v1/contacts/<id>/reveal before it.
describe("httpOwnerDoor · edit the owner's contact (row 18b)", () => {
  it("«Lưu» sends one PATCH of the contact with its version, and reads the saved name and version", async () => {
    const sent = answer(200, { id: "c-1", fullName: "[Tên] Chủ 01 Mới", version: 4 });
    const door = httpOwnerDoor({ fetch: sent, online: () => true });
    const got = await door.edit("c-1", 3, {
      fullName: "[Tên] Chủ 01 Mới",
      phones: ["0900 000 012", "0900 000 014"],
    });
    expect(got).toEqual({ kind: "saved", fullName: "[Tên] Chủ 01 Mới", version: 4 });
    const calls = (sent as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls;
    expect(calls).toHaveLength(1);
    expect(calls[0]![0]).toBe("/api/v1/contacts/c-1");
    expect(calls[0]![1].method).toBe("PATCH");
    expect(JSON.parse(String(calls[0]![1].body))).toEqual({
      fullName: "[Tên] Chủ 01 Mới",
      phones: ["0900 000 012", "0900 000 014"],
      version: 3,
    });
  });

  it("a save from an old version reads as conflict, with who saved meanwhile and the version now", async () => {
    const door = httpOwnerDoor({
      fetch: answer(409, { error: "conflict", by: "[Tên] Đồng nghiệp 02", latest: { version: 5 } }),
      online: () => true,
    });
    expect(
      await door.edit("c-1", 3, { fullName: "[Tên] Chủ 01", phones: ["0900 000 012"] }),
    ).toEqual({ kind: "refused", why: "conflict", by: "[Tên] Đồng nghiệp 02", version: 5 });
  });

  it.each([
    [
      409,
      { error: "number-taken", taken: { id: "c-2", fullName: "[Tên] Chủ 02", index: 0 } },
      "number-taken",
    ],
    [409, { error: "erased" }, "not-found"],
    [403, { error: "forbidden" }, "forbidden"],
    [400, { error: "invalid" }, "invalid"],
  ])("an answer %i %o reads as %s", async (status, body, why) => {
    const door = httpOwnerDoor({ fetch: answer(status, body), online: () => true });
    expect(
      await door.edit("c-1", 3, { fullName: "[Tên] Chủ 01", phones: ["0900 000 012"] }),
    ).toEqual({ kind: "refused", why });
  });

  it("the numbers to edit come from the contact's reveal; offline nothing is sent", async () => {
    const sent = answer(200, { phones: ["0900000012"] });
    const door = httpOwnerDoor({ fetch: sent, online: () => true });
    expect(await door.contactPhones("c-1")).toEqual({ kind: "shown", phones: ["0900000012"] });
    const calls = (sent as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls;
    expect(calls[0]![0]).toBe("/api/v1/contacts/c-1/reveal");
    expect(calls[0]![1].method).toBe("POST");
    const quiet = answer(200, {});
    const off = httpOwnerDoor({ fetch: quiet, online: () => false });
    expect(await off.edit("c-1", 3, { fullName: "[Tên] Chủ 01", phones: [] })).toEqual({
      kind: "refused",
      why: "offline",
    });
    expect(await off.contactPhones("c-1")).toEqual({ kind: "refused", why: "offline" });
    expect(quiet).not.toHaveBeenCalled();
  });
});
