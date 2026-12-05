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
