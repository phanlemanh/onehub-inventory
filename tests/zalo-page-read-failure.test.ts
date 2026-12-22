// The settings page of the brokerage's Zalo shows «lỗi» when its first read fails; the server's log must say why, by code
// only (row ZL-1, round 1 of its grading).
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/modules/identity/server", () => ({
  currentSession: async () => ({ company: { id: "c" }, roles: ["CompanyAdmin"] }),
  sessionDoor: async () => ({ pool: {}, ctx: {} }),
  withCompany: async () => {
    throw Object.assign(new Error("marker of the row"), { code: "42501" });
  },
}));
vi.mock("@/modules/messaging/server", async () => ({
  readChannel: vi.fn(),
  errorCode: (await import("../src/modules/messaging/service-http")).errorCode,
}));
vi.mock("@/modules/messaging/ui", () => ({ ChannelSettings: () => null }));

const { default: Page } = await import("../src/app/(app)/settings/zalo/page");
const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
afterEach(() => said.mockClear());

it("says the code of a failed read in the log, and nothing of the error's text", async () => {
  await Page();
  expect(said.mock.calls).toEqual([["[messaging] channel page failed:", "42501"]]);
});
