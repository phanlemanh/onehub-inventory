import { afterEach, describe, expect, it, vi } from "vitest";

import { log } from "../src/log.ts";

const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const lines: string[] = [];
vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
  lines.push(String(chunk));
  return true;
});
afterEach(() => void lines.splice(0));

describe("the log", () => {
  it("writes one JSON line with the time, the event and its numbers", () => {
    log("dropped", { channelId: CHANNEL, code: 1006, attempt: 2 });
    expect(lines).toHaveLength(1);
    expect(lines[0]!.endsWith("\n")).toBe(true);
    expect(JSON.parse(lines[0]!)).toEqual({
      at: expect.stringMatching(/^\d{4}-\d\d-\d\dT.*Z$/),
      event: "dropped",
      channelId: CHANNEL,
      code: 1006,
      attempt: 2,
    });
  });

  it("says which kind of fault it was", () => {
    log("login-failed", { channelId: CHANNEL, fault: "answer", code: 502 });
    expect(JSON.parse(lines[0]!)).toMatchObject({ fault: "answer", code: 502 });
  });

  it("says which kind of task began", () => {
    log("task-started", { channelId: CHANNEL, kind: "send-text" });
    expect(JSON.parse(lines[0]!)).toMatchObject({ event: "task-started", kind: "send-text" });
  });

  it("says how Zalo answered about a friendship, in its own three numbers", () => {
    log("friendship", { isFriend: 0, isRequested: 0, isRequesting: 1 });
    expect(JSON.parse(lines[0]!)).toEqual({
      at: expect.any(String),
      event: "friendship",
      isFriend: 0,
      isRequested: 0,
      isRequesting: 1,
    });
    // @ts-expect-error a flag is a number
    log("friendship", { isFriend: "marker" });
    expect(lines.join("")).not.toContain("marker");
  });

  it("does not take a field it does not know, nor text in a known one", () => {
    // @ts-expect-error a field that is not on the list
    log("dropped", { detail: "marker" });
    // @ts-expect-error an error of the library is not a number
    log("dropped", { code: new Error("marker") });
    log("dropped", { channelId: "marker" });
    // @ts-expect-error a fault that is not on the list
    log("login-failed", { fault: "marker" });
    // @ts-expect-error a kind that is not on the list
    log("task-ended", { kind: "marker" });
    // @ts-expect-error an event that is not on the list
    log("marker");
    expect(lines.join("")).not.toContain("marker");
  });
});
