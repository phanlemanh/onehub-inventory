// Row 13a (lien-he-tren-luoi): the browser door over /api/v1/contacts with a stand-in fetch. It keeps the list the
// page read and every answer of a write; refusals become the screen's refusals; a typed number travels in a POST body
// only, never in an address or the browser's storage; offline nothing is sent.
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContactListItem } from "../contacts";

import { httpContactsDoor } from "./contacts-door";

const item = (id: string, over: Partial<ContactListItem> = {}): ContactListItem => ({
  id,
  fullName: `[Tên] ${id}`,
  contactTypes: ["Buyer"],
  phoneTail: "012",
  phoneCount: 1,
  ownerListings: [],
  createdBy: "[Tên] LA",
  createdAt: "2026-12-07T00:00:00.000Z",
  ownerMember: "[Tên] LA",
  ownerMemberId: "m-la",
  email: "",
  leadSource: null,
  notes: "",
  mine: true,
  canReveal: true,
  canEdit: true,
  version: 1,
  ...over,
});

type Sent = { url: string; method: string; body: unknown };

function fakeFetch(answer: (s: Sent) => { status: number; body?: unknown }) {
  const sent: Sent[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    const s = {
      url: String(url),
      method: init?.method ?? "GET",
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    sent.push(s);
    const a = answer(s);
    return new Response(a.body === undefined ? null : JSON.stringify(a.body), { status: a.status });
  }) as unknown as typeof fetch;
  return { f, sent };
}

const units = (id: string) => `unit-${id}`;

/** A browser store of the test's own: this file runs without a page, which has none (S4-r11 t7). */
function emptyStore() {
  const held = new Map<string, string>();
  return {
    setItem: (k: string, v: string) => void held.set(k, String(v)),
    getItem: (k: string) => held.get(k) ?? null,
    removeItem: (k: string) => void held.delete(k),
    text: () => [...held].flat().join(" "),
  };
}
beforeEach(() => {
  vi.stubGlobal("localStorage", emptyStore());
  vi.stubGlobal("sessionStorage", emptyStore());
  return () => vi.unstubAllGlobals();
});
/** Everything the browser's two stores hold, keys and values. */
const stored = () =>
  [globalThis.localStorage, globalThis.sessionStorage]
    .map((s) => (s as unknown as ReturnType<typeof emptyStore>).text())
    .join("");

describe("httpContactsDoor", () => {
  it("control: a number kept in either browser store is seen by the two checks on storage below", () => {
    globalThis.localStorage.setItem("k", "0900000012");
    expect(stored()).toContain("0900000012");
    globalThis.localStorage.removeItem("k");
    globalThis.sessionStorage.setItem("0900000012", "");
    expect(stored()).toContain("0900000012");
  });

  it("starts from the page's list, names the units of the listings a contact owns", () => {
    const door = httpContactsDoor([item("a", { ownerListings: ["l1", "l2"] })], units, {
      fetch: fakeFetch(() => ({ status: 200 })).f,
    });
    expect(door.rows()[0]!.ownerOf).toEqual(["unit-l1", "unit-l2"]);
  });

  it("whole number: the lookup posts the number in the body, never in the address or storage", async () => {
    const { f, sent } = fakeFetch(() => ({ status: 200, body: { id: "a" } }));
    const door = httpContactsDoor([item("a")], units, { fetch: f });
    expect(await door.lookup("0900000012")).toEqual({ kind: "found", id: "a" });
    expect(sent).toEqual([
      { url: "/api/v1/contacts/lookup", method: "POST", body: { phone: "0900000012" } },
    ]);
    expect(globalThis.location?.href ?? "").not.toContain("900000012");
    expect(stored()).toBe("");
  });

  it("whole number: an unknown number is no match; a lookup that failed says why, never no match (S4-r8 t6)", async () => {
    const none = httpContactsDoor([], units, {
      fetch: fakeFetch(() => ({ status: 200, body: { id: null } })).f,
    });
    expect(await none.lookup("0900000013")).toEqual({ kind: "none" });
    for (const [status, why] of [
      [429, "fault"],
      [500, "fault"],
      [401, "expired"],
      [403, "forbidden"],
    ] as const) {
      const refused = httpContactsDoor([], units, {
        fetch: fakeFetch(() => ({ status, body: {} })).f,
      });
      expect(await refused.lookup("0900000013"), String(status)).toEqual({ kind: "refused", why });
    }
    const unread = httpContactsDoor([], units, {
      fetch: fakeFetch(() => ({ status: 200, body: {} })).f,
    });
    expect(await unread.lookup("0900000013")).toEqual({ kind: "refused", why: "fault" });
    const cut = httpContactsDoor([], units, {
      fetch: () => Promise.reject(new TypeError("network")),
    });
    expect(await cut.lookup("0900000013")).toEqual({ kind: "refused", why: "fault" });
    const away = httpContactsDoor([], units, {
      fetch: fakeFetch(() => ({ status: 200, body: { id: null } })).f,
      online: () => false,
    });
    expect(await away.lookup("0900000013")).toEqual({ kind: "refused", why: "offline" });
  });

  // Row 18e: was «that contact's row» (the newest one alone); now every removed contact of the number.
  it("whole number of a removed contact (row 18b, Hỏi-10): the team lead's answer is every removed contact's row, not in the list", async () => {
    const removed = item("r", { fullName: "[Tên] Chủ 02", phoneTail: "012", version: 4 });
    const door = httpContactsDoor([item("a")], units, {
      fetch: fakeFetch(() => ({ status: 200, body: { id: null, removed: [removed] } })).f,
    });
    const found = await door.lookup("0900000012");
    expect(found).toMatchObject({
      kind: "removed",
      rows: [{ id: "r", fullName: "[Tên] Chủ 02", phoneTail: "012", version: 4 }],
      more: false,
    });
    // The removed contact is not one of the grid's rows: only the erase may reach it.
    expect(door.rows().map((r) => r.id)).toEqual(["a"]);
  });

  it("an added contact heads the list; an edit sends the version it started from", async () => {
    const { f, sent } = fakeFetch((s) =>
      s.method === "POST"
        ? { status: 201, body: item("b") }
        : { status: 200, body: item("a", { fullName: "[Tên] Đổi", version: 2 }) },
    );
    const door = httpContactsDoor([item("a")], units, { fetch: f });
    await door.add({ fullName: "[Tên] b", contactTypes: ["Buyer"], phones: ["0900000014"] });
    expect(door.rows().map((r) => r.id)).toEqual(["b", "a"]);
    const r = await door.update("a", 1, {
      fullName: "[Tên] Đổi",
      contactTypes: ["Buyer"],
      phones: ["0900000012"],
    });
    expect(r.kind).toBe("saved");
    expect(sent[1]).toMatchObject({
      url: "/api/v1/contacts/a",
      method: "PATCH",
      body: { version: 1 },
    });
    expect(door.rows().find((x) => x.id === "a")?.version).toBe(2);
  });

  it("refusals: number taken, conflict with who saved, still owner, expired session", async () => {
    const answers: Record<string, { status: number; body: unknown }> = {
      POST: {
        status: 409,
        body: { error: "number-taken", taken: { id: "a", fullName: "[Tên] a", index: 0 } },
      },
      PATCH: {
        status: 409,
        body: { error: "conflict", latest: item("a", { version: 3 }), by: "[Tên] TL" },
      },
      DELETE: { status: 409, body: { error: "still-owner", units: 2 } },
    };
    const door = httpContactsDoor([item("a")], units, {
      fetch: fakeFetch((s) => answers[s.method]!).f,
    });
    const taken = await door.add({
      fullName: "[Tên] c",
      contactTypes: ["Buyer"],
      phones: ["0900000012"],
    });
    expect(taken).toMatchObject({
      kind: "refused",
      why: "number-taken",
      taken: { id: "a", index: 0 },
    });
    const stale = await door.update("a", 1, {
      fullName: "[Tên] a",
      contactTypes: ["Buyer"],
      phones: [],
    });
    expect(stale).toMatchObject({
      kind: "refused",
      why: "conflict",
      by: "[Tên] TL",
      latest: { version: 3 },
    });
    expect(await door.remove("a")).toEqual({ kind: "refused", why: "still-owner", units: 2 });
    const expired = httpContactsDoor([item("a")], units, {
      fetch: fakeFetch(() => ({ status: 401, body: {} })).f,
    });
    expect(await expired.reveal("a")).toEqual({ kind: "refused", why: "expired" });
  });

  it("offline: nothing is sent", async () => {
    const { f, sent } = fakeFetch(() => ({ status: 200 }));
    const door = httpContactsDoor([item("a")], units, { fetch: f, online: () => false });
    expect(await door.remove("a")).toEqual({ kind: "refused", why: "offline" });
    expect(sent).toEqual([]);
  });

  it("a rename sends the name and the version only, never the numbers", async () => {
    const { f, sent } = fakeFetch(() => ({
      status: 200,
      body: item("a", { fullName: "[Tên] Mới", version: 2 }),
    }));
    const door = httpContactsDoor([item("a")], units, { fetch: f });
    expect((await door.rename("a", 1, "[Tên] Mới")).kind).toBe("saved");
    expect(sent).toEqual([
      { url: "/api/v1/contacts/a", method: "PATCH", body: { fullName: "[Tên] Mới", version: 1 } },
    ]);
    expect(door.rows()[0]).toMatchObject({ fullName: "[Tên] Mới", version: 2 });
  });

  it("a merge posts the kept contact's version and drops the other from the list", async () => {
    const { f, sent } = fakeFetch(() => ({ status: 200, body: item("a", { version: 2 }) }));
    const door = httpContactsDoor([item("a"), item("b")], units, { fetch: f });
    expect((await door.merge("a", "b")).kind).toBe("saved");
    expect(sent[0]).toMatchObject({
      url: "/api/v1/contacts/a/merge",
      body: { from: "b", version: 1 },
    });
    expect(door.rows().map((r) => r.id)).toEqual(["a"]);
  });
});

// Row 18b (AC-1): erasing a contact's name and numbers at that person's request. One POST of …/erase with the version
// the grid holds and the day the request came; the contact then leaves the grid (Hỏi-4).
describe("httpContactsDoor · erase (row 18b)", () => {
  it("posts the version and the request day once, and the contact leaves the list", async () => {
    const { f, sent } = fakeFetch(() => ({ status: 200, body: { version: 2 } }));
    const door = httpContactsDoor([item("a"), item("b")], units, { fetch: f });
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({ kind: "erased" });
    expect(sent).toEqual([
      {
        url: "/api/v1/contacts/a/erase",
        method: "POST",
        body: { version: 1, requestedOn: "2026-12-13" },
      },
    ]);
    expect(door.rows().map((r) => r.id)).toEqual(["b"]);
  });

  // S4-r7 t7, t6: the number typed to reach a removed contact travels in the body only, and what the server says is left
  // or not looked up reaches the screen.
  // Row 18e: was «and count» (unchecked); the server no longer counts numbers it could not read, it compares them.
  it("erased with the typed number: it is in the body alone, and the answer's due contacts come back with their day", async () => {
    const { f, sent } = fakeFetch(() => ({
      status: 200,
      body: {
        version: 2,
        left: [item("c", { version: 4, eraseDueOn: "2026-12-13" })],
        more: true,
      },
    }));
    const door = httpContactsDoor([item("b")], units, { fetch: f });
    const got = await door.erase!("a", 1, "2026-12-13", "0900000012");
    expect(got).toEqual({
      kind: "erased",
      left: [expect.objectContaining({ id: "c", version: 4, eraseDueOn: "2026-12-13" })],
      more: true,
    });
    expect(sent).toEqual([
      {
        url: "/api/v1/contacts/a/erase",
        method: "POST",
        body: { version: 1, requestedOn: "2026-12-13", phone: "0900000012" },
      },
    ]);
    expect(stored()).toBe("");
  });

  it("row ZL-4: an erasure that went back by itself names nobody and reads no other version", async () => {
    const { f, sent } = fakeFetch(() => ({ status: 409, body: { error: "not-erased" } }));
    const door = httpContactsDoor([item("a")], units, { fetch: f });
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({ kind: "refused", why: "not-erased" });
    expect(sent.map((x) => x.method)).toEqual(["POST"]);
    expect(door.rows().map((r) => r.id)).toEqual(["a"]);
  });

  it("refusals: a save meanwhile names who saved, an erased contact, a refusal; offline sends nothing", async () => {
    const answers: { status: number; body: unknown }[] = [
      {
        status: 409,
        body: { error: "conflict", by: "[Tên] Đồng nghiệp 02", latest: { version: 4 } },
      },
      // S4-r2 t1: the conflict is followed by one read of the list, which carries the colleague's save.
      {
        status: 200,
        body: { contacts: [item("a", { version: 4, notes: "Chủ hẹn gọi lại sau Tết" })] },
      },
      { status: 403, body: { error: "forbidden" } },
      { status: 400, body: { error: "invalid" } },
      { status: 409, body: { error: "erased" } },
    ];
    const { f, sent } = fakeFetch(() => answers.shift()!);
    const door = httpContactsDoor([item("a")], units, { fetch: f });
    expect(door.rows().find((r) => r.id === "a")?.version).toBe(1);
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({
      kind: "refused",
      why: "conflict",
      by: "[Tên] Đồng nghiệp 02",
      latest: 4,
      // S4-r8: the record read again goes with the answer, so the box can show what the next press erases.
      row: door.rows().find((r) => r.id === "a"),
    });
    // S4-r2 t1 (AC-6): the cached row becomes the record the server sent — the colleague's notes with the newer
    // version — never the newer version on the old fields, which would let the next edit overwrite those notes.
    const fresh = httpContactsDoor(
      [item("a", { version: 4, notes: "Chủ hẹn gọi lại sau Tết" })],
      units,
      { fetch: f },
    ).rows()[0];
    expect(door.rows().find((r) => r.id === "a")).toEqual(fresh);
    expect(sent.slice(0, 2).map((x) => `${x.method} ${x.url}`)).toEqual([
      "POST /api/v1/contacts/a/erase",
      "GET /api/v1/contacts",
    ]);
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({ kind: "refused", why: "forbidden" });
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({ kind: "refused", why: "invalid" });
    expect(door.rows().map((r) => r.id)).toEqual(["a"]);
    // S4-r6 t3: someone else erased this person already, so their name and number tail leave this screen too.
    expect(await door.erase!("a", 1, "2026-12-13")).toEqual({ kind: "refused", why: "erased" });
    expect(door.rows()).toEqual([]);
    const quiet = fakeFetch(() => ({ status: 200 }));
    const off = httpContactsDoor([item("a")], units, { fetch: quiet.f, online: () => false });
    expect(await off.erase!("a", 1, "2026-12-13")).toEqual({ kind: "refused", why: "offline" });
    expect(quiet.sent).toEqual([]);
  });

  // S4-r8, the class of t6: a 200 whose body could not be read is no answer, so it never reads as «none».
  it("an answer that could not be read: the erase leaves the numbers unchecked, and a reveal is a fault", async () => {
    const unread = () =>
      httpContactsDoor([item("a", { phoneCount: 2 })], units, {
        fetch: fakeFetch(() => ({ status: 200, body: {} })).f,
      });
    expect(await unread().erase!("a", 1, "2026-12-13")).toEqual({ kind: "erased", unread: true });
    expect(await unread().reveal("a")).toEqual({ kind: "refused", why: "fault" });
  });

  // S4-r6 t3, the class: the rows this door holds are what the screen draws, so each command drops the erased person.
  it("409 erased from any command drops that person's row; a merge names two, so the list says which one", async () => {
    const erased = () => ({ status: 409, body: { error: "erased" } });
    const input = { fullName: "[Tên] Đổi", contactTypes: [], phones: [] } as never;
    const commands: Record<string, (d: ReturnType<typeof httpContactsDoor>) => Promise<unknown>> = {
      update: (d) => d.update("a", 1, input),
      rename: (d) => d.rename("a", 1, "[Tên] Đổi"),
      remove: (d) => d.remove("a"),
      reveal: (d) => d.reveal("a"),
      erase: (d) => d.erase("a", 1, "2026-12-13"),
    };
    for (const [name, run] of Object.entries(commands)) {
      const { f, sent } = fakeFetch(erased);
      const door = httpContactsDoor([item("a"), item("b")], units, { fetch: f });
      expect(await run(door), name).toEqual({ kind: "refused", why: "erased" });
      expect(
        door.rows().map((r) => r.id),
        name,
      ).toEqual(["b"]);
      expect(sent, name).toHaveLength(1);
    }
    for (const [keep, gone] of [
      ["a", "b"],
      ["b", "a"],
    ] as const) {
      const { f } = fakeFetch((s) =>
        s.method === "GET" ? { status: 200, body: { contacts: [item("b")] } } : erased(),
      );
      const door = httpContactsDoor([item("a"), item("b")], units, { fetch: f });
      expect(await door.merge(keep, gone)).toEqual({ kind: "refused", why: "erased" });
      expect(door.rows().map((r) => r.id)).toEqual(["b"]);
    }
    // The list cannot be read: neither name is kept on a guess; a reload brings back the one still there.
    const { f } = fakeFetch((s) => (s.method === "GET" ? { status: 503 } : erased()));
    const door = httpContactsDoor([item("a"), item("b"), item("c")], units, { fetch: f });
    await door.merge("a", "b");
    expect(door.rows().map((r) => r.id)).toEqual(["c"]);
  });
});

// Row 18e (xoa-du-lieu-khong-sot, E1, E2): who is due to be erased is the server's to say, so the door reads it again.
describe("httpContactsDoor · refresh (row 18e)", () => {
  const due = (id: string, on: string) => item(id, { fullName: `[Tên] ${id}`, eraseDueOn: on });

  it("câu trả lời bị mất: an erase whose fetch rejects answers fault, and refresh() reads due rows from GET", async () => {
    const sent: string[] = [];
    const f = (async (url: string, init?: RequestInit) => {
      const what = `${init?.method ?? "GET"} ${String(url)}`;
      sent.push(what);
      // The erase reached the server, which did it; the answer never came back.
      if (what.endsWith("/erase")) throw new TypeError("the connection closed");
      return new Response(
        JSON.stringify({
          contacts: [item("b")],
          due: {
            rows: [due("r1", "2026-12-16"), due("r4", "2026-12-16")],
            more: false,
            since: "2026-12-16",
          },
        }),
        { status: 200 },
      );
    }) as unknown as typeof fetch;
    const door = httpContactsDoor([item("a"), item("b")], units, { fetch: f, online: () => true });
    expect(await door.erase!("a", 1, "2026-12-16")).toEqual({ kind: "refused", why: "fault" });
    const got = await door.refresh!();
    expect(got).toEqual({
      ok: true,
      due: {
        rows: [
          expect.objectContaining({ id: "r1", eraseDueOn: "2026-12-16" }),
          expect.objectContaining({ id: "r4", eraseDueOn: "2026-12-16" }),
        ],
        more: false,
        since: "2026-12-16",
      },
    });
    // The rows held are the server's now: «a», erased though its answer was lost, is gone.
    expect(door.rows().map((r) => r.id)).toEqual(["b"]);
    expect(sent).toEqual(["POST /api/v1/contacts/a/erase", "GET /api/v1/contacts"]);
    // A list without due rows, and a read that fails, are told apart.
    const none = httpContactsDoor([], units, {
      fetch: fakeFetch(() => ({ status: 200, body: { contacts: [] } })).f,
    });
    expect(await none.refresh!()).toEqual({ ok: true, due: null });
    const failed = httpContactsDoor([item("a")], units, {
      fetch: fakeFetch(() => ({ status: 503 })).f,
    });
    expect(await failed.refresh!()).toEqual({ ok: false });
    expect(
      failed.rows().map((r) => r.id),
      "a failed read keeps the rows held",
    ).toEqual(["a"]);
  });

  it("whole number of removed contacts: the lookup answers every row", async () => {
    const door = httpContactsDoor([], units, {
      fetch: fakeFetch(() => ({
        status: 200,
        body: { id: null, removed: [item("r1"), item("r4")], more: true },
      })).f,
    });
    expect(await door.lookup("0900000011")).toEqual({
      kind: "removed",
      rows: [expect.objectContaining({ id: "r1" }), expect.objectContaining({ id: "r4" })],
      more: true,
    });
  });

  it("nothing of the screen in localStorage or sessionStorage after refresh", async () => {
    const door = httpContactsDoor([item("a")], units, {
      fetch: fakeFetch(() => ({
        status: 200,
        body: {
          contacts: [item("a")],
          due: { rows: [due("r1", "2026-12-16")], more: false, since: "2026-12-16" },
        },
      })).f,
    });
    expect((await door.refresh!()).ok).toBe(true);
    expect(stored(), "nothing of the screen kept in the browser").toBe("");
    // Control of the same check: the store is the one the door would write to.
    globalThis.sessionStorage.setItem("due", "[Tên] r1");
    expect(stored()).toContain("[Tên] r1");
  });
});

// Row 18f (dong-hop-xoa-ca-lop, AC-5, AC-6): after an erase whose answer was lost, the screen asks the server, read-only,
// whether the contact was erased. Only a readable {erased} answer is an answer: anything else is unknown, never «not
// erased».
describe("httpContactsDoor · hỏi đã xoá chưa — cửa (row 18f)", () => {
  const door = (answer: () => { status: number; body?: unknown } | "throw") => {
    const sent: string[] = [];
    const f = (async (url: string, init?: RequestInit) => {
      sent.push(`${init?.method ?? "GET"} ${String(url)}`);
      const a = answer();
      if (a === "throw") throw new TypeError("the connection closed");
      return new Response(a.body === undefined ? null : JSON.stringify(a.body), {
        status: a.status,
      });
    }) as unknown as typeof fetch;
    return { d: httpContactsDoor([item("a")], units, { fetch: f, online: () => true }), sent };
  };

  it("hỏi đã xoá chưa — cửa: true → erased and the row leaves; false → not erased; one GET of …/a/erase", async () => {
    const yes = door(() => ({ status: 200, body: { erased: true } }));
    expect(await yes.d.checkErased("a")).toBe("erased");
    expect(yes.d.rows().map((r) => r.id)).toEqual([]);
    expect(yes.sent).toEqual(["GET /api/v1/contacts/a/erase"]);
    const no = door(() => ({ status: 200, body: { erased: false } }));
    expect(await no.d.checkErased("a")).toBe("not-erased");
    expect(no.d.rows().map((r) => r.id)).toEqual(["a"]);
  });

  it("hỏi hết phiên là chưa rõ: 401, 403, 404, 500, a broken connection or an unreadable body → unknown", async () => {
    for (const a of [
      { status: 401, body: { error: "unauthorized" } },
      { status: 403, body: { error: "forbidden" } },
      { status: 404, body: { error: "not-found" } },
      { status: 500 },
      { status: 200, body: { erased: "yes" } },
      { status: 200 },
      "throw" as const,
    ])
      expect(await door(() => a).d.checkErased("a"), JSON.stringify(a)).toBe("unknown");
  });

  it("hỏi đã xoá chưa — cửa: offline asks nothing and is unknown", async () => {
    const sent: string[] = [];
    const f = (async (url: string) => {
      sent.push(String(url));
      return new Response("{}");
    }) as unknown as typeof fetch;
    const d = httpContactsDoor([item("a")], units, { fetch: f, online: () => false });
    expect(await d.checkErased("a")).toBe("unknown");
    expect(sent).toEqual([]);
  });
});
