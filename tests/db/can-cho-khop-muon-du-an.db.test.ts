// Row can-cho-khop-muon-du-an, evals E1–E3 in the database: a company's pending unit, once matched to a catalog unit,
// borrows that unit's project (and complex) for the inventory, keeps its tower text, shows the catalog unit's code (row
// BH-2; it kept its own code before) while still found by its own, and an unmatched one
// borrows nothing. The pending unit comes from the import's real handlers (row 11), the match from the company layer's
// own matchPendingUnits, and the read is the real readInventory the inventory page calls — through the identity
// module's door, withCompany, under the API role, on this lane's Postgres.
import { afterEach, describe, expect, it, vi } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import { matchPendingUnits } from "@/modules/company-config/server";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { NO_CHOICES } from "@/modules/imports";
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { listingIdOf } from "@/modules/imports/server";
import { readInventory } from "@/modules/listings/inventory-read";

import { asPerson, dropWorld, world, type World } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

// The catalog's server door is imported by the read; outside Next.js its "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3489";
const PENDING_CODE = "SA5-99.99";
const PENDING_TOWER = "Sapphire 9";
const HEADERS = ["Mã căn", "Block", "DT"];

/**
 * A world with the sample catalog, and company A's one pending unit imported by its list agent through row 11, with
 * this tower text in its file (empty: the tower cell left blank).
 */
async function pendingWorld(suffix: string, tower = PENDING_TOWER) {
  const w = await world(`muon_du_an_${suffix}`);
  worlds.push(w);
  for (const s of catalogLoadStatements(sampleCatalog())) await w.db.owner.query(s.text, s.values);
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-muon-du-an", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const send = (url: string, body: unknown, c?: string) =>
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...(c ? { cookie: c } : {}) },
      body: JSON.stringify(body),
    });
  const email = w.email.LA;
  await auth.requestCode(send(`${ORIGIN}/api/v1/auth/code`, { email }));
  const otp = [...code.sent]
    .reverse()
    .find((m) => m.email === email)
    ?.text.match(/\b\d{6}\b/)?.[0];
  const signed = await auth.verifyCode(send(`${ORIGIN}/api/v1/auth/session`, { email, code: otp }));
  expect(signed.ok).toBe(true);
  const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;

  const imports = keepingAll(createImportsHandlers({ door, withCompany }));
  const rows = [[PENDING_CODE, tower, "80"]];
  const choices = {
    ...NO_CHOICES,
    columns: { 1: { target: { standard: "Unit.buildingName" } } },
    units: { [PENDING_CODE.toLowerCase()]: { pending: true } },
  };
  const preview = await imports.preview(
    send(`${ORIGIN}/api/v1/imports/preview`, { headers: HEADERS, rows, choices }, cookie),
  );
  expect(preview.status).toBe(200);
  const p = (await preview.json()) as { counts: Record<string, number>; createCount: number };
  const opened = await imports.open(
    send(
      `${ORIGIN}/api/v1/imports`,
      {
        headers: HEADERS,
        rows,
        choices,
        fileName: "bang-hang.xlsx",
        sheetName: "Sheet1",
        expected: { ...p.counts, createCount: p.createCount },
      },
      cookie,
    ),
  );
  expect(opened.status).toBe(201);
  const id = ((await opened.json()) as { id: string }).id;
  const batch = await imports.batch(
    send(
      `${ORIGIN}/api/v1/imports/${id}/batches`,
      { headers: HEADERS, rows, choices, batchNo: 0, rowOffset: 0, last: true },
      cookie,
    ),
    id,
  );
  expect(batch.status).toBe(200);
  const listingId = listingIdOf(id, 0);

  /** A catalog unit in a complex, with its project, complex and tower names. */
  const target = (
    await w.db.owner.query<{
      unit_key: string;
      subdivision_name: string;
      complex_name: string;
      building_name: string;
    }>(
      `select u.unit_key, p.name as subdivision_name, c.name as complex_name, u.building_name
         from catalog_units u
         join catalog_nodes p on p.slug = u.subdivision_key
         join catalog_nodes c on c.slug = u.complex_key
        where u.building_name <> $1
        order by u.unit_key limit 1`,
      [PENDING_TOWER],
    )
  ).rows[0]!;
  // Row BH-2 (AC-1): matched, the unit shows its catalog unit's code — the unit's first original code, as the sample
  // catalog stored it before the pending code was learned — and is still found by the code the company typed.
  const catalogCode = (
    await w.db.owner.query<{ code: string }>(
      `select regexp_replace(value, '^[^/]*/', '') as code from catalog_aliases
        where object_key = $1 and kind = 'ma_goc' and retired_at is null
        order by first_seen, id limit 1`,
      [target.unit_key],
    )
  ).rows[0]?.code;
  // The comparisons below mean something only when the catalog unit has a project, a complex, another tower and a
  // code of its own other than the pending one.
  expect(catalogCode).toBeTruthy();
  expect(catalogCode).not.toBe(PENDING_CODE);
  expect(target.subdivision_name).toBeTruthy();
  expect(target.complex_name).toBeTruthy();
  expect(target.building_name).not.toBe(PENDING_TOWER);

  /** The catalog learns the pending code, and the company matches its pending units (committed, as its route does). */
  const match = async () => {
    await w.db.owner.query(
      "insert into catalog_aliases (object_key, kind, value, source) values ($1, 'ma_goc', $2, 'test')",
      [target.unit_key, PENDING_CODE],
    );
    const m = await withCompany(w.pool, { userId: w.id.LA, companyId: w.A }, (c) =>
      matchPendingUnits((fn) => fn(c)),
    );
    expect(m.matched).toBe(1);
  };

  /** The unit the inventory shows for the pending listing, read as the list agent. */
  const shown = async () => {
    const read = await asPerson(w, "LA", w.A, (c) => readInventory(c, w.id.LA));
    const upi = read.listingUnits.find((x) => x.listingId === listingId)!.upi;
    expect(upi.startsWith("pending:")).toBe(true);
    return read.units.find((u) => u.upi === upi)!;
  };

  return { target, catalogCode: catalogCode!, match, shown };
}

describe("can-cho-khop-muon-du-an", () => {
  it("chua-khop-de-trong: a pending unit the catalog has not matched shows no project and no complex", async () => {
    const { shown } = await pendingWorld("cho");

    const unit = await shown();

    expect(unit.unitNumber).toBe(PENDING_CODE);
    expect(unit.subdivisionName).toBeUndefined();
    expect(unit.complexName).toBeUndefined();
  });

  it("muon-du-an: a matched pending unit shows the project and complex of the catalog unit it matched", async () => {
    const { target, match, shown } = await pendingWorld("khop");
    expect((await shown()).subdivisionName).toBeUndefined();

    await match();
    const unit = await shown();

    expect(unit.subdivisionName).toBe(target.subdivision_name);
    expect(unit.complexName).toBe(target.complex_name);
  });

  it("giu-ma-va-toa: a matched pending unit shows its catalog unit's code, is found by its own, and keeps the tower of its file", async () => {
    const { catalogCode, match, shown } = await pendingWorld("toa");
    // Waiting, it shows the code the company typed.
    expect((await shown()).unitNumber).toBe(PENDING_CODE);

    await match();
    const unit = await shown();

    // Row BH-2 (AC-1) replaced «keeps its code» (row can-cho-khop-muon-du-an): the code belongs to the unit, not to the
    // listing, so a matched pending unit reads as a listing on its catalog unit does.
    expect(unit.unitNumber).toBe(catalogCode);
    expect(unit.unitCodes).toContain(PENDING_CODE);
    expect(unit.buildingName).toBe(PENDING_TOWER);
  });

  it("toa-trong-lay-danh-muc: a pending unit imported with no tower shows the catalog's tower once matched", async () => {
    const { target, catalogCode, match, shown } = await pendingWorld("toa_trong", "");
    expect((await shown()).buildingName).toBe("");

    await match();
    const unit = await shown();

    expect(unit.unitNumber).toBe(catalogCode);
    expect(unit.buildingName).toBe(target.building_name);
  });
});
