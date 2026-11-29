// Row 15 (anh-va-san-sang-ban), eval E11 (AC-9) in the database: the one readiness rule at the write door the record
// button, the grid's status editor and a pasted status cell all use — PATCH /api/v1/listings/[id], read from and written
// to this lane's Postgres. Every status the moves table lets into Active, ready or lacking each part; an Active listing
// that loses a part is refused and kept. The file import's door is tests/db/nhap-excel.db.test.ts (status cases).
//   DB_LANE=n DB_PORT=5563 npx vitest run -c vitest.db.config.ts tests/db/san-sang-ban-cua.db.test.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { READY_PARTS, type ReadyPart } from "@/modules/listings";
import { createListingsHandlers } from "@/modules/listings/server";

import { dropWorld, world, type World } from "./bang-quyen-world";

vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
let w: World;
let units: string[] = [];
let next = 0;
let cookie = "";

const COLUMN: Record<ReadyPart, [string, unknown]> = {
  ListPrice: ["list_price", 4_650_000_000],
  FeeInclusion: ["fee_inclusion", "Included"],
  LegalStatus: ["legal_status", "Sổ hồng"],
  OccupantType: ["occupant_type", "Vacant"],
};

async function listing(status: string, lacking: ReadyPart | null) {
  const id = crypto.randomUUID();
  const parts = READY_PARTS.filter((p) => p !== lacking);
  await w.db.owner.query(
    `insert into listings (id, company_id, standard_status, ${parts.map((p) => COLUMN[p][0]).join(", ")})
     values ($1, $2, $3, ${parts.map((_, i) => `$${i + 4}`).join(", ")})`,
    [id, w.A, status, ...parts.map((p) => COLUMN[p][1])],
  );
  await w.db.owner.query(
    "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
    [id, w.A, units[next++]!],
  );
  return id;
}

const handlers = () =>
  createListingsHandlers({ door: (r, a) => openDoor(() => w.pool, tokenFrom(r), a), withCompany });

async function patch(id: string, change: unknown) {
  const version = (
    await w.db.owner.query<{ v: number }>("select version as v from listings where id = $1", [id])
  ).rows[0]!.v;
  const res = await handlers().change(
    new Request(`${ORIGIN}/api/v1/listings/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify({ version, change }),
    }),
    id,
  );
  return {
    status: res.status,
    body: (await res.json()) as { why?: { rule: string; missing: string[] } },
  };
}
const statusOf = async (id: string) =>
  (
    await w.db.owner.query<{ s: string }>(
      "select standard_status as s from listings where id = $1",
      [id],
    )
  ).rows[0]!.s;

beforeAll(async () => {
  w = await world("san_sang_ban_cua");
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  units = (
    await w.db.owner.query<{ upi: string }>("select upi from catalog_units order by upi")
  ).rows.map((r) => r.upi);
  const mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-san-sang-ban", sender: mail.sender };
  const auth = createAuthHandlers(() => deps);
  const json = (url: string, method: string, body: unknown, c?: string) =>
    new Request(url, {
      method,
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  await auth.requestCode(json(`${ORIGIN}/api/v1/auth/code`, "POST", { email: w.email.TL }));
  const otp = mail.sent.at(-1)!.text.match(/\b\d{6}\b/)![0];
  const res = await auth.verifyCode(
    json(`${ORIGIN}/api/v1/auth/session`, "POST", { email: w.email.TL, code: otp }),
  );
  cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
}, 120_000);

afterAll(async () => {
  if (w) await dropWorld(w);
});

describe("san-sang-ban-cua (database)", () => {
  it("lets every source status into Active when ready, and refuses not-ready with the missing part, writing nothing", async () => {
    const SOURCES = ["Incomplete", "Pending", "Hold"];
    expect(SOURCES).toHaveLength(3);
    for (const from of SOURCES) {
      const ready = await listing(from, null);
      expect(
        (await patch(ready, { field: "standardStatus", standardStatus: "Active" })).status,
      ).toBe(200);
      expect(await statusOf(ready), `san-sang-ban-cua: ${from} đủ mà không vào`).toBe("Active");
      for (const part of READY_PARTS) {
        const id = await listing(from, part);
        const r = await patch(id, { field: "standardStatus", standardStatus: "Active" });
        expect(
          [r.status, r.body.why],
          `san-sang-ban-cua: ${from} thiếu ${part} vẫn vào Đang bán`,
        ).toEqual([400, { rule: "not-ready", missing: [part] }]);
        expect(await statusOf(id)).toBe(from);
      }
    }
  });

  it("refuses an edit that takes a part from an Active listing; the listing keeps it", async () => {
    const id = await listing("Active", null);
    const r = await patch(id, { field: "details", legalStatus: null });
    expect([r.status, r.body.why]).toEqual([400, { rule: "not-ready", missing: ["LegalStatus"] }]);
    const kept = await w.db.owner.query<{ legal_status: string }>(
      "select legal_status from listings where id = $1",
      [id],
    );
    expect(kept.rows[0]!.legal_status).toBe("Sổ hồng");
  });

  it("does not move back an Active listing that lacked a part before row 15, and lets it change its price", async () => {
    const id = await listing("Active", "LegalStatus");
    expect((await patch(id, { field: "listPrice", listPrice: 4_700_000_000 })).status).toBe(200);
    expect(await statusOf(id)).toBe("Active");
  });
});
