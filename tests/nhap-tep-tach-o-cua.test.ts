// Task 4 of NT-C3 at the HTTP door, written before the code: the answer to a sale proposal travels in
// `choices.proposals`, and the choices schema stays strict — only `sold`, only a boolean, nothing to remember.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const previewImport = vi.hoisted(() => vi.fn(async (..._args: unknown[]) => ({ counts: {} })));
vi.mock("@/modules/imports/store", () => ({ BATCH_ROWS: 200, previewImport }));

import { createImportsHandlers } from "@/modules/imports/imports-http";

const handlers = createImportsHandlers({
  door: (async () => ({
    pool: {} as never,
    ctx: { userId: "me", companyId: "A" },
    scope: "own",
  })) as never,
  withCompany: async (_p, _c, fn) => fn({} as never),
});
const preview = (choices: unknown) =>
  handlers.preview(
    new Request("http://x/api/v1/imports", {
      method: "POST",
      body: JSON.stringify({ headers: ["Mã căn"], rows: [["TO-1"]], choices }),
    }),
  );

describe("choices.proposals at the door", () => {
  it.each([true, false])("a proposal answered %s reaches the preview as sent", async (sold) => {
    previewImport.mockClear();
    expect((await preview({ proposals: { sold } })).status).toBe(200);
    expect(previewImport.mock.calls[0]?.[2]).toEqual({
      columns: {},
      values: {},
      units: {},
      proposals: { sold },
    });
  });

  it("no proposal sends none", async () => {
    previewImport.mockClear();
    expect((await preview({})).status).toBe(200);
    expect(previewImport.mock.calls[0]?.[2]).not.toHaveProperty("proposals");
  });

  it.each([
    ["a word for yes", { sold: "yes" }],
    ["a proposal to remember", { sold: true, remember: true }],
    ["a deposit proposal", { deposit: true }],
    ["a list", [true]],
  ])("the strict schema refuses %s", async (_, proposals) => {
    expect((await preview({ proposals })).status, "a proposal reached the dictionary").toBe(400);
  });
});
