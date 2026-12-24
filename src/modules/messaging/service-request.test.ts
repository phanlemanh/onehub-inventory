import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import type { ServiceRequest } from "./service-protocol";
import { readServiceRequest, serviceKeyAccepted } from "./service-request";

const KEY = randomBytes(32).toString("base64");
const ID = "0b9f2c1e-6f0a-4d57-9d0c-1f2e3a4b5c6d";
const FULL: ServiceRequest = {
  instance: ID,
  holds: [{ companyId: ID, generation: 3 }],
  channels: [
    { channelId: ID, generation: 3, state: "open", sinceMs: 0, lastMessageAgoMs: 1_200 },
    { channelId: ID, generation: 3, state: "expired", sinceMs: 5, reason: "kicked" },
  ],
  attempts: [
    { attemptId: ID, step: "waiting", image: "iVBORw0KGgo=" },
    { attemptId: ID, step: "scanned", name: "[Tên]" },
  ],
};
const read = (body: unknown) =>
  readServiceRequest(
    new Request("http://localhost/", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const withAttempt = (attempt: object) => ({
  ...FULL,
  attempts: [{ attemptId: ID, step: "waiting", ...attempt }],
});

describe("the key of the service", () => {
  it("is accepted only as the exact bearer of a configured key", () => {
    expect(serviceKeyAccepted(`Bearer ${KEY}`, KEY)).toBe(true);
    for (const header of [null, "", KEY, `Bearer ${KEY}x`, `Bearer ${KEY.slice(1)}`, "Bearer "])
      expect(serviceKeyAccepted(header, KEY), String(header)).toBe(false);
  });

  it("opens nothing while the product has no key, or a short one", () => {
    const short = KEY.slice(0, 31);
    for (const configured of [undefined, "", short])
      expect(serviceKeyAccepted(`Bearer ${configured ?? ""}`, configured)).toBe(false);
    expect(serviceKeyAccepted("Bearer undefined", undefined)).toBe(false);
    expect(serviceKeyAccepted(`Bearer ${KEY.slice(0, 32)}`, KEY.slice(0, 32))).toBe(true);
  });
});

describe("the report of the service", () => {
  it("is read as it was sent", async () => {
    expect(await read(FULL)).toEqual(FULL);
  });

  it.each([
    ["no JSON", "{"],
    ["null", "null"],
    ["an unknown field", { ...FULL, text: "x" }],
    ["an unknown field of a channel", { ...FULL, channels: [{ ...FULL.channels[0], text: "x" }] }],
    ["an unknown field of a code", withAttempt({ cookie: "x" })],
    ["an unknown state", { ...FULL, channels: [{ ...FULL.channels[0], state: "new" }] }],
    ["a negative age", { ...FULL, channels: [{ ...FULL.channels[0], sinceMs: -1 }] }],
    ["an id that is no id", { ...FULL, instance: "x" }],
    ["an image that is no base64", withAttempt({ image: "<svg>" })],
    ["an image over 200 KB", withAttempt({ image: "A".repeat(200 * 1024 + 4) })],
    ["a body over 300 KB", JSON.stringify(FULL) + " ".repeat(300 * 1024)],
  ])("is refused with %s", async (_, body) => {
    expect(await read(body)).toBeNull();
  });

  it("stops reading a body that is too long, whatever length it announces", async () => {
    let pulled = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(new Uint8Array(64 * 1024));
        if (pulled === 1_000) controller.close();
      },
    });
    const init = { method: "POST", body, duplex: "half", headers: { "content-length": "10" } };
    expect(await readServiceRequest(new Request("http://localhost/", init))).toBeNull();
    expect(pulled).toBeLessThan(10);
  });

  it("keeps an odd account name from blocking every later report", async () => {
    const report = await read(withAttempt({ step: "scanned", name: `A\u0000B${"c".repeat(300)}` }));
    expect(report?.attempts[0]?.name).toBe(`AB${"c".repeat(198)}`);
    // Half an emoji is text the database refuses, whether it came that way or was cut here.
    const half = await read(withAttempt({ step: "scanned", name: `\ud83d${"🏠".repeat(201)}` }));
    expect(half?.attempts[0]?.name).toBe("🏠".repeat(200));
  });
});
