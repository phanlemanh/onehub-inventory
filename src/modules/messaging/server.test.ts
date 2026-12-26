// The wiring of the doors (row ZL-6). A door that opens a conversation without the limits of reading works and stays silent about a
// unit nobody keeps, so nothing but this says that one of them was forgotten.
import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const made = vi.hoisted(() => ({ asks: vi.fn(() => ({})), inbox: vi.fn(() => ({})) }));
vi.mock("./ask-http", async (actual) => ({
  ...(await actual<typeof import("./ask-http")>()),
  createAskHandlers: made.asks,
}));
vi.mock("./inbox-http", async (actual) => ({
  ...(await actual<typeof import("./inbox-http")>()),
  createInboxHandlers: made.inbox,
}));

import { readingLimits } from "./reply-http";
import { askHandlers, inboxHandlers } from "./server";

it.each([
  ["the inbox", inboxHandlers, made.inbox],
  ["the drawer of Today", askHandlers, made.asks],
])("%s opens a conversation with the limits of reading", (_name, handlers, create) => {
  handlers();
  expect(create).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ replies: expect.any(Function) }),
  );
  const [[deps]] = create.mock.calls as unknown as [[{ replies: () => object }]];
  expect(deps.replies()).toEqual({ limits: readingLimits(), now: expect.any(Function) });
});
