// Row ZL-5, eval E9: what a door of a question to an owner writes into the product's log when it fails. Its code, and nothing of the
// message or of the person: the words of a database error can hold the whole row.
import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { createAskHandlers, type AskHandlers } from "@/modules/messaging/ask-http";

const ID = "22222222-2222-4222-8222-222222222222";
const WORDS = "Căn này mình còn bán không ạ?";
const request = (search = "", body?: object) =>
  new Request(`http://localhost/api/v1/messaging/asks${search}`, {
    ...(body && { method: "POST", body: JSON.stringify(body) }),
  });
const DOORS: Record<keyof AskHandlers, (h: AskHandlers) => Promise<Response>> = {
  list: (h) => h.list(request()),
  open: (h) => h.open(request(), ID),
  send: (h) =>
    h.send(request("", { requestId: ID, contactId: ID, conversationId: ID, text: WORDS }), ID),
  tasks: (h) => h.tasks(request()),
  talks: (h) => h.talks(request(`?contact=${ID}`)),
};

afterEach(() => vi.restoreAllMocks());

it.each(Object.entries(DOORS))("%s: a failure leaves its code in the log", async (_name, call) => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const failure = Object.assign(new Error(`(${WORDS}, [Tên])`), { code: "XX000" });
  const h = createAskHandlers({
    door: async () => ({
      pool: {} as never,
      ctx: { userId: "u", companyId: "c" },
      scope: "own" as const,
    }),
    withCompany: async () => {
      throw failure;
    },
  });
  expect((await call(h)).status).toBe(500);
  // As text: an error is an empty object in JSON.
  const lines = log.mock.calls.flat().map(String).join("\n");
  expect(lines).toContain("XX000");
  for (const words of [WORDS, "[Tên]"])
    expect(lines, "src/modules/messaging/inbox-http.ts logs the message").not.toContain(words);
});
