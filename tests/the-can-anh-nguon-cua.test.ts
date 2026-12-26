// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui E5, E8), without a database: the photo form other doors read too, and the
// purge an erase asks for at once. The rules on real rows are in tests/db/the-can-anh-nguon.db.test.ts.
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import type { DbClient, DoorError, OpenedDoor } from "@/modules/identity/server";
import {
  createPhotoHandlers,
  PHOTO_BODY_LIMIT,
  readPhotoForm,
} from "@/modules/listings/photos-http";

import { jpeg } from "./fixtures/anh/sinh-anh";

afterEach(() => vi.restoreAllMocks());

const FULL = jpeg(64, 48);
const THUMB = jpeg(32, 24);
const file = (b: Uint8Array) => new Blob([b as BlobPart], { type: "image/jpeg" });

function request(fill: (f: FormData) => void, renditions = true): Request {
  const f = new FormData();
  if (renditions) {
    f.set("full", file(FULL), "a.jpg");
    f.set("thumb", file(THUMB), "b.jpg");
  }
  fill(f);
  return new Request("http://127.0.0.1/x", { method: "POST", body: f });
}

describe("the photo form", () => {
  const Fields = z.object({ listingId: z.uuid(), tab: z.enum(["Public", "Private"]) }).strict();
  const ID = "11111111-1111-4111-8111-111111111111";
  const right = (f: FormData) => {
    f.set("listingId", ID);
    f.set("tab", "Private");
  };

  it("gives the caller's fields and the two renditions", async () => {
    expect(await readPhotoForm(request(right), Fields)).toEqual({
      listingId: ID,
      tab: "Private",
      full: FULL,
      thumb: THUMB,
    });
  });

  it.each<[string, (f: FormData) => void, boolean?]>([
    ["a field the caller does not name", (f) => (right(f), f.set("source", "x"))],
    ["a field given twice", (f) => (right(f), f.append("tab", "Public"))],
    ["a file in a field's place", (f) => (right(f), f.set("listingId", file(FULL), "x"))],
    ["a rendition given twice", (f) => (right(f), f.append("full", file(FULL), "x"))],
    ["a missing field", (f) => f.set("tab", "Private")],
    ["no renditions", right, false],
    ["a rendition that is text", (f) => (right(f), f.set("full", "abc"))],
  ])("is refused with %s", async (_what, fill, renditions = true) => {
    expect(await readPhotoForm(request(fill, renditions), Fields)).toBeNull();
  });

  it("is refused over the body limit, and when it is no form", async () => {
    const big = new Request("http://127.0.0.1/x", {
      method: "POST",
      headers: {
        "content-type": "multipart/form-data; boundary=x",
        "content-length": String(PHOTO_BODY_LIMIT + 1),
      },
      body: "x",
    });
    expect(await readPhotoForm(big, Fields)).toBeNull();
    const json = new Request("http://127.0.0.1/x", { method: "POST", body: "{}" });
    expect(await readPhotoForm(json, Fields)).toBeNull();
  });
});

describe("the purge an erase asks for", () => {
  const SECRET = "https://photo.example.test/khach-0900000001.jpg";
  /** Handlers whose purge finds `rounds` full pages of due photos, then nothing. */
  function handlers(over: {
    door?: OpenedDoor | DoorError;
    rounds?: number;
    remove?: () => Promise<void>;
  }) {
    let left = over.rounds ?? 0;
    const opened: string[] = [];
    let transactions = 0;
    const client = {
      query: async (text: string) => {
        if (!/^\s*select id, company_id/.test(text)) return { rows: [], rowCount: 1 };
        if (left === 0) return { rows: [], rowCount: 0 };
        left -= 1;
        return { rows: [{ id: "p", company_id: "c" }], rowCount: 1 };
      },
      release: () => {},
    } as unknown as DbClient;
    const h = createPhotoHandlers({
      door: async (_req, action) => {
        opened.push(action);
        return (
          over.door ?? {
            pool: { connect: async () => client },
            ctx: { userId: "u", companyId: "c" },
            scope: "company",
          }
        );
      },
      withCompany: async (_pool, _ctx, fn) => {
        transactions += 1;
        return fn(client);
      },
      store: () => ({
        put: async () => {},
        get: async () => null,
        remove: over.remove ?? (async () => {}),
      }),
    });
    return { h, opened, transactions: () => transactions };
  }
  const req = () => new Request("http://127.0.0.1/x", { method: "DELETE" });

  it("runs, a transaction each, until nothing is due", async () => {
    const t = handlers({ rounds: 3 });
    await t.h.purgeDue(req());
    expect(t.opened).toEqual(["removeListingPhoto"]);
    expect(t.transactions()).toBe(4);
  });

  it("does nothing for a person without the photo door", async () => {
    const t = handlers({ door: "forbidden", rounds: 1 });
    await t.h.purgeDue(req());
    expect(t.transactions()).toBe(0);
  });

  it("never throws, and its log carries the code alone", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const t = handlers({
      rounds: 2,
      remove: async () => {
        throw Object.assign(new Error(`cannot remove ${SECRET}`), { code: "E_STORE" });
      },
    });
    await expect(t.h.purgeDue(req())).resolves.toBeUndefined();
    expect(t.transactions()).toBe(1);
    expect(JSON.stringify(said.mock.calls)).toContain("E_STORE");
    expect(JSON.stringify(said.mock.calls)).not.toContain("example.test");
  });
});
