// The two doors of a photo an owner sent (row ZL-7, evals E5 and E7): what each asks the permission table, what it refuses
// before a query or a call to the place the photo is kept, and what it answers of a photo. What they do to the rows is
// measured on a database: tests/db/the-can-anh-cua.db.test.ts.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const deep = vi.hoisted(() => ({
  pictureOf: vi.fn(),
  markGone: vi.fn(),
  addFromConversation: vi.fn(),
  sentPhotosOf: vi.fn(),
}));
vi.mock("./photo-store", () => deep);

import { createPhotosHandlers } from "./photos-http";
import { sendForm } from "./ui/inbox/inbox-api";
import { addEnd } from "./ui/inbox/photo-doors";

const ID = "22222222-2222-4222-8222-222222222222";
const OPEN = { pool: {}, ctx: { userId: "u", companyId: "c" }, scope: "own" };
const HOST = ".zdn.vn";
const ADDRESS = `https://photo${HOST}/a.jpg`;
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

let open = 0;
/** One person at the doors, and the place the photos are kept. */
function harness(door: unknown = OPEN, send: typeof fetch = vi.fn(async () => new Response(JPEG))) {
  const asked = vi.fn(async () => door as never);
  const withCompany = vi.fn(async (_pool, _ctx, run: (client: never) => Promise<unknown>) => {
    open += 1;
    try {
      return await run({} as never);
    } finally {
      open -= 1;
    }
  });
  const store = vi.fn();
  const h = createPhotosHandlers({
    door: asked,
    withCompany: withCompany as never,
    store,
    load: send,
  });
  return { h, asked, withCompany, send };
}
const get = (headers: Record<string, string> = {}) =>
  new Request("http://localhost/x", { headers });
function form(change: (form: FormData) => void = () => {}, headers: Record<string, string> = {}) {
  const body = new FormData();
  body.append("listing", ID);
  body.append("full", new Blob([JPEG]), "full");
  body.append("thumb", new Blob([JPEG]), "thumb");
  change(body);
  return new Request("http://localhost/x", { method: "POST", body, headers });
}
beforeEach(() => {
  deep.pictureOf.mockResolvedValue(ADDRESS);
  deep.addFromConversation.mockResolvedValue({ units: [] });
  deep.sentPhotosOf.mockResolvedValue({ internal: 0, kept: [] });
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

type H = ReturnType<typeof createPhotosHandlers>;
const DOORS: [string, string, (h: H, headers?: Record<string, string>) => Promise<Response>][] = [
  ["picture", "viewConversations", (h, headers) => h.picture(get(headers), ID, "small")],
  ["add", "addPhotoFromConversation", (h, headers) => h.add(form(undefined, headers), ID)],
  ["ofContact", "eraseContactPersonalData", (h, headers) => h.ofContact(get(headers), ID)],
];
describe.each(DOORS)("%s", (_name, action, call) => {
  it.each([
    ["forbidden", 403],
    ["unauthenticated", 401],
    ["server-error", 500],
  ])("a door that answers %s: %i, no query, no call", async (refusal, status) => {
    const { h, asked, withCompany, send } = harness(refusal);
    expect((await call(h)).status).toBe(status);
    expect(asked).toHaveBeenCalledExactlyOnceWith(expect.any(Request), action);
    expect(withCompany).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("the tab of another person, or of another company: 409, no query, no call", async () => {
    for (const owner of ["v c", "u d", ""]) {
      const { h, withCompany, send } = harness();
      const res = await call(h, { "x-tab-owner": owner });
      expect([res.status, await res.json()]).toEqual([
        409,
        { error: "conflict", why: "another-owner" },
      ]);
      expect(withCompany).not.toHaveBeenCalled();
      expect(send).not.toHaveBeenCalled();
    }
    expect((await call(harness().h, { "x-tab-owner": "u c" })).status).toBe(200);
  });

  it("a failure answers 500 and logs its code alone", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { h, withCompany } = harness();
    withCompany.mockRejectedValue(Object.assign(new Error(ADDRESS), { code: "XX000" }));
    expect((await call(h)).status).toBe(500);
    expect(JSON.stringify(log.mock.calls)).toContain("XX000");
    expect(JSON.stringify(log.mock.calls)).not.toContain(HOST);
  });
});

describe("a photo to look at", () => {
  it("comes as the bytes it has, kept by nobody, and by its first bytes, whatever the other side says", async () => {
    const said = vi.fn(async () => {
      expect(open, "a connection is held while the photo is fetched").toBe(0);
      return new Response(JPEG, { headers: { "content-type": "text/html", "set-cookie": "a=b" } });
    });
    const res = await harness(OPEN, said).h.picture(get(), ID, "large");
    expect(res.status).toBe(200);
    expect(Object.fromEntries(res.headers)).toEqual({
      "content-type": "image/jpeg",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-security-policy": "sandbox",
    });
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(JPEG);
    expect(deep.pictureOf).toHaveBeenCalledWith(expect.anything(), ID, "large");
    expect(said).toHaveBeenCalledOnce();
  });

  it.each([
    ["it is no longer there", () => new Response("", { status: 404 }), 410, "gone"],
    ["the other side fails", () => new Response("", { status: 500 }), 502, "failed"],
    [
      "it sends the person elsewhere",
      () => new Response(null, { status: 302, headers: { location: "https://example.com/a" } }),
      502,
      "failed",
    ],
    [
      "it is over 20 MB",
      () => new Response(JPEG, { headers: { "content-length": String(20 * 1024 ** 2 + 1) } }),
      413,
      "too-large",
    ],
    ["it is no picture", () => new Response("<html><body>x"), 415, "not-a-picture"],
  ])("%s: said, with no address, and only «gone» is kept", async (_what, answer, status, code) => {
    const res = await harness(
      OPEN,
      vi.fn(async () => answer()),
    ).h.picture(get(), ID, "small");
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ error: code });
    expect(deep.markGone).toHaveBeenCalledTimes(code === "gone" ? 1 : 0);
  });

  it("known to be gone: said without asking again; not theirs, no photo, no such size: not found", async () => {
    const { h, send } = harness();
    deep.pictureOf.mockResolvedValue("gone");
    expect((await h.picture(get(), ID, "small")).status).toBe(410);
    deep.pictureOf.mockResolvedValue(null);
    expect((await h.picture(get(), ID, "small")).status).toBe(404);
    deep.pictureOf.mockResolvedValue(ADDRESS);
    expect((await h.picture(get(), ID, "full")).status).toBe(404);
    expect((await h.picture(get(), "x", "small")).status).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });

  it("an address of any other place is never called", async () => {
    for (const address of [
      "https://example.com/a",
      `http://photo${HOST}/a`,
      `https://${HOST}x/a`,
    ]) {
      deep.pictureOf.mockResolvedValue(address);
      const { h, send } = harness();
      expect((await h.picture(get(), ID, "small")).status).toBe(502);
      expect(send).not.toHaveBeenCalled();
    }
  });
});

describe("a photo into a unit", () => {
  it("takes the unit and the two copies this browser drew, and answers the marks", async () => {
    const marks = { units: [{ listingId: ID, code: "S1-01" }], elsewhere: true };
    deep.addFromConversation.mockResolvedValue(marks);
    const res = await harness().h.add(form(), ID);
    expect([res.status, await res.json()]).toEqual([200, marks]);
    const [, who, entry, sent] = deep.addFromConversation.mock.calls[0]!;
    expect([who, entry, sent]).toEqual([OPEN.ctx, ID, { listing: ID, full: JPEG, thumb: JPEG }]);
  });

  it.each([
    ["a tab", (f: FormData) => f.append("tab", "Public")],
    ["a second unit", (f: FormData) => f.append("listing", ID)],
    ["no unit", (f: FormData) => f.delete("listing")],
    ["a unit that is no id", (f: FormData) => f.set("listing", "S1-01")],
    ["one copy alone", (f: FormData) => f.delete("thumb")],
    ["an address", (f: FormData) => f.append("address", ADDRESS)],
  ])("with %s: 400, no query", async (_what, change) => {
    const { h, withCompany } = harness();
    expect((await h.add(form(change), ID)).status).toBe(400);
    expect(withCompany).not.toHaveBeenCalled();
  });

  // Before a row or a byte is written: the screen may say that this one is not in, and not that nobody knows.
  it.each(["unread", "by what it is"])(
    "refused %s: it says why, and the screen says it is not in",
    async (when) => {
      if (when === "by what it is") deep.addFromConversation.mockResolvedValue("bad-request");
      const { h } = harness();
      const body = form(when === "unread" ? (f) => f.delete("thumb") : undefined);
      const res = await h.add(body, ID);
      vi.stubGlobal("fetch", async () => res.clone());
      const heard = await sendForm("u c", `/photos/${ID}`, new FormData());
      expect(addEnd(heard), "the screen takes a refusal for an answer that was lost").toEqual({
        ok: false,
        why: "failed",
      });
      expect([res.status, await res.json()]).toEqual([
        400,
        { error: "bad-request", why: "bad-request" },
      ]);
    },
  );

  it("a refusal says its rule", async () => {
    deep.addFromConversation.mockResolvedValue({ refused: "not-kept" });
    const res = await harness().h.add(form(), ID);
    expect([res.status, await res.json()]).toEqual([409, { error: "conflict", why: "not-kept" }]);
  });
});

describe("the photos an erase would take and leave", () => {
  it("answers what the store read, kept by nobody", async () => {
    const list = {
      internal: 2,
      kept: [{ photoId: ID, unitCode: "S1.01-0905", href: "/inventory", thumb: "/x" }],
    };
    deep.sentPhotosOf.mockResolvedValue(list);
    const res = await harness().h.ofContact(get(), ID);
    expect([res.status, await res.json()]).toEqual([200, list]);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(deep.sentPhotosOf.mock.calls.map(([, id]) => id)).toEqual([ID]);
  });

  it("a contact nobody here has: 404; an id that is none: 404 and no query", async () => {
    deep.sentPhotosOf.mockResolvedValue("not-found");
    expect((await harness().h.ofContact(get(), ID)).status).toBe(404);
    const { h, withCompany } = harness();
    expect((await h.ofContact(get(), "x")).status).toBe(404);
    expect(withCompany).not.toHaveBeenCalled();
  });
});
