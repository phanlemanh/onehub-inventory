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

// Q11 (rule 56 sweep): an answer to a question one row asks travels in `choices.cells`, keyed «row:column» in the
// whole file, a value and nothing else — the dictionary never learns from it.
describe("choices.cells at the door", () => {
  it("a row answer reaches the preview as sent", async () => {
    previewImport.mockClear();
    const cells = { "4:2": { value: "Active" }, "7:2": { value: null } };
    expect((await preview({ cells })).status).toBe(200);
    expect(previewImport.mock.calls[0]?.[2]).toEqual({
      columns: {},
      values: {},
      units: {},
      cells,
    });
  });

  it("no row answer sends none", async () => {
    previewImport.mockClear();
    expect((await preview({})).status).toBe(200);
    expect(previewImport.mock.calls[0]?.[2]).not.toHaveProperty("cells");
  });

  it.each([
    ["a row answer to remember", { "4:2": { value: "Active", remember: true } }],
    ["a spelling sent with it", { "4:2": { value: "Active", raw: "Đang bán" } }],
    ["a column key", { "2|dang ban": { value: "Active" } }],
    ["a row without a column", { "4": { value: "Active" } }],
  ])("the strict schema refuses %s", async (_, cells) => {
    expect((await preview({ cells })).status, "a row answer reached the dictionary").toBe(400);
  });
});
