import { describe, expect, it } from "vitest";

import { faultOf, ZaloFault } from "../src/fault.ts";

describe("what a failure is called in the log", () => {
  it.each([
    ["no network", new TypeError("fetch failed"), { fault: "network" }],
    [
      "a broken line",
      Object.assign(new Error("marker"), { code: "ECONNRESET" }),
      { fault: "network" },
    ],
    ["an answer that is not JSON", new SyntaxError("marker"), { fault: "answer" }],
    ["an answer of another shape", new TypeError("marker"), { fault: "answer" }],
    ["a status of Zalo", new ZaloFault("answer", 502), { fault: "answer", code: 502 }],
    [
      "an error of Zalo with its number",
      Object.assign(new Error("marker"), { code: 216 }),
      { fault: "zalo", code: 216 },
    ],
    ["anything else", new Error("marker"), { fault: "other" }],
    ["what is not an error", "marker", { fault: "other" }],
  ])("%s", (_what, error, want) => {
    expect(faultOf(error)).toEqual(want);
    expect(JSON.stringify(faultOf(error))).not.toContain("marker");
  });
});
