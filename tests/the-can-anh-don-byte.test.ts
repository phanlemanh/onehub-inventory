// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui E8): an erase that went through, and the removal of a unit, ask at once for
// the bytes of the photos that went with them; one that was refused does not, and the answer is the door's own.
import { afterEach, expect, it, vi } from "vitest";

const deep = vi.hoisted(() => ({ purgeDue: vi.fn(), erase: vi.fn(), remove: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/modules/contacts/server", () => ({ contactsHandlers: () => ({ erase: deep.erase }) }));
vi.mock("@/modules/listings/server", () => ({
  listingsHandlers: () => ({}),
  photoHandlers: () => ({ purgeDue: deep.purgeDue }),
  removeListingHandler: () => deep.remove,
}));

import { POST } from "@/app/api/v1/contacts/[id]/erase/route";
import { DELETE } from "@/app/api/v1/listings/[id]/route";

afterEach(() => vi.resetAllMocks());
const ctx = { params: Promise.resolve({ id: "x" }) };

it.each([
  ["the erase of a person", deep.erase, POST],
  ["the removal of a unit", deep.remove, DELETE],
])("%s: the bytes go after it, and only when it went through", async (_what, door, call) => {
  const req = new Request("http://127.0.0.1/x", { method: "POST" });
  for (const status of [403, 409, 500]) {
    door.mockResolvedValue(new Response(null, { status }));
    expect((await call(req, ctx)).status).toBe(status);
  }
  expect(deep.purgeDue).not.toHaveBeenCalled();
  const done = Response.json({ ok: true });
  door.mockResolvedValue(done);
  expect(await call(req, ctx)).toBe(done);
  expect(deep.purgeDue).toHaveBeenCalledExactlyOnceWith(req);
});
