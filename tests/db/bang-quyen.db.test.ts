// Permission table in the database (row 9a, _acceptance/bang-quyen-theo-vai/evals.yaml E4, E6, E7, E10, E11, E13). Every
// call goes through the door under the API role. Each check returns its failures as pinned lines, so the same check
// runs on a clean scratch database (no failure) and on a broken one (the pinned line).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { ACTIONS, PERMISSION_EXEMPT, type ActionSpec, type Role } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import { catalogLoadStatements } from "@/modules/catalog/load-sql";
import type { DbClient } from "@/modules/identity/with-company";

import {
  asPerson,
  doorScope,
  dropWorld,
  liveRows,
  ROLE_OF,
  world,
  type Person,
  type World,
} from "./bang-quyen-world";

const worlds: World[] = [];
async function make(suffix: string, breakFile?: string, upTo?: number): Promise<World> {
  const w = await world(suffix, breakFile, upTo);
  worlds.push(w);
  return w;
}
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const FOUR = ["LA", "BA", "TL", "CA"] as const;
type Seen = "company" | "own" | null;
// Written before the code (evals.yaml): 10 database doors × 4 roles, plus row 7d's 8 doors × 4 roles (five catalog
// tables read; company codes read, add, change) — 40 + 32; plus row 2c's 4 saved-view doors × 4 roles — 16; plus row
// 7e's company layer: five tables read and added (10 doors), changed by edit and retire on four tables and by retire
// and match on pending units (10 action doors) — 20 × 4 roles — 80; plus row 19's fee items: read by readFeeSchedule,
// added and changed by setFeeSchedule (3 action doors) × 4 roles — 12; plus row 10's listings: two tables read by
// viewListings and listings changed by updateListing (3 doors) × 4 roles — 12; plus row 11: the pending-unit links read
// by viewListings, three tables added to by createListing, the import table added to and the list agents of
// importListings, the import table read by viewImports and written by continueImport, and the import table and the
// listings of undoImport (10 doors) × 4 roles — 40; plus row 15's unit photos: two tables read by viewUnitPhotos, the
// Internal drawer's function of viewInternalPhotos, and manageUnitPhotos' function and four table doors (8 doors) × 4
// roles — 32.
const DB_CELLS = 264;
// Written before the code (evals.yaml): the exempt database doors.
const EXEMPT_DB = [
  "function app.current_company_id()",
  "function app.allowed(text)",
  "function app.login_request_code(text, text, integer, integer, integer)",
  "function app.login_verify_code(text, text, text, integer, integer)",
  "function app.session_read(text, integer, integer)",
  "function app.session_companies(text)",
  "function app.session_set_company(text, uuid)",
  "function app.session_end(text)",
];

const code = (err: unknown) => (err as { code?: string }).code;

// Row 7d: the shared catalog and one company code in A and one in B, loaded once per world by the owner.
const catalogs = new WeakMap<World, Promise<{ unit: string; codeA: string }>>();
function catalogFixture(w: World): Promise<{ unit: string; codeA: string }> {
  let p = catalogs.get(w);
  if (!p) {
    p = (async () => {
      const c = sampleCatalog();
      for (const s of catalogLoadStatements(c)) await w.db.owner.query(s.text, s.values);
      const unit = c.units[0]!.unitKey;
      const add = (company: string) =>
        w.db.owner.query(
          "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'SA5-12.08') returning id",
          [company, unit],
        );
      const codeA = ((await add(w.A)).rows[0] as { id: string }).id;
      await add(w.B);
      return { unit, codeA };
    })();
    catalogs.set(w, p);
  }
  return p;
}

// Row 10: one listing of A and one of B, each on its own unit, loaded once per world by the owner.
const listingsOf = new WeakMap<World, Promise<string>>();
function listingFixture(w: World): Promise<string> {
  let p = listingsOf.get(w);
  if (!p) {
    p = (async () => {
      await catalogFixture(w);
      const units = sampleCatalog().units;
      const add = async (company: string, upi: string) => {
        const id = crypto.randomUUID();
        await w.db.owner.query(
          "insert into listings (id, company_id, standard_status, list_price) values ($1, $2, 'Incomplete', 3000000000)",
          [id, company],
        );
        await w.db.owner.query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [id, company, upi],
        );
        return id;
      };
      const idOfA = await add(w.A, units[0]!.upi);
      await add(w.B, units[1]!.upi);
      return idOfA;
    })();
    listingsOf.set(w, p);
  }
  return p;
}

// Row 11: for each person of A, an import they made for themselves and the listing it created (version 1, on no unit
// yet), one pending unit of A, and one listing on a pending unit in A and in B — loaded once per world by the owner.
interface ImportRows {
  run: Record<string, string>;
  listing: Record<string, string>;
  pendingA: string;
}
const importsOf = new WeakMap<World, Promise<ImportRows>>();
function importFixture(w: World): Promise<ImportRows> {
  let p = importsOf.get(w);
  if (!p) {
    p = (async () => {
      const q = (sql: string, v: unknown[]) => w.db.owner.query(sql, v);
      const newRun = async (company: string, by: string) => {
        const id = crypto.randomUUID();
        await q(
          `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
           values ($1, $2, $3, $3, 'bang.xlsx', '{ma can}', 1)`,
          [id, company, by],
        );
        return id;
      };
      const newListing = async (company: string, keeper: string, run: string | null) => {
        const id = crypto.randomUUID();
        await q(
          `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name,
                                 import_run_id)
           values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]', $4)`,
          [id, company, keeper, run],
        );
        return id;
      };
      const newPending = async (company: string) =>
        (
          (
            await q(
              "insert into company_pending_units (company_id, raw_code) values ($1, 'ZZ-' || floor(random() * 1e6)::int) returning id::text",
              [company],
            )
          ).rows[0] as { id: string }
        ).id;
      const run: Record<string, string> = {};
      const listing: Record<string, string> = {};
      for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
        run[who] = await newRun(w.A, w.id[who]);
        listing[who] = await newListing(w.A, w.id[who], run[who]!);
      }
      await newRun(w.B, w.id.Y);
      const pendingA = await newPending(w.A);
      for (const company of [w.A, w.B]) {
        const on = await newListing(company, company === w.A ? w.id.LA : w.id.Y, null);
        await q(
          "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
          [on, company, await newPending(company)],
        );
      }
      return { run, listing, pendingA };
    })();
    importsOf.set(w, p);
  }
  return p;
}

/** A write tried for oneself and for someone else of A: own when only one's own goes through, company when both do. */
async function ownOrCompany(
  w: World,
  who: Person,
  write: (c: DbClient, target: Person) => Promise<number>,
): Promise<Seen> {
  const tryOne = (target: Person) =>
    asPerson(w, who, w.A, async (c) => {
      try {
        return await write(c, target);
      } catch (err) {
        if (code(err) === "42501") return 0;
        throw err;
      }
    });
  const own = await tryOne(who);
  const other = await tryOne(otherOf(who));
  return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
}

// Row 7e: one row of A and one of B in each table of the company layer, loaded once per world by the owner.
const LAYER_ROWS: Record<string, { insert: string; update: string }> = {
  company_labels: {
    insert:
      "insert into company_labels (company_id, concept, label) values ($1, 'Unit' || floor(random() * 1e6)::int, 'Căn hộ') returning id::text",
    update: "update company_labels set label = 'Lô' where id::text = $1",
  },
  company_fields: {
    insert:
      "insert into company_fields (company_id, code, name, kind, position) values ($1, 'ghi_chu_' || floor(random() * 1e6)::int, 'Ghi chú ' || floor(random() * 1e6)::int, 'text', 9) returning code",
    update: "update company_fields set name = 'Đổi tên' where code = $1",
  },
  company_value_aliases: {
    insert:
      "insert into company_value_aliases (company_id, field, raw, raw_fold, value) values ($1, 'standardStatus', 'còn ' || floor(random() * 1e6)::int, 'con ' || floor(random() * 1e6)::int, 'Active') returning id::text",
    update: "update company_value_aliases set value = 'Hold' where id::text = $1",
  },
  company_pending_units: {
    insert:
      "insert into company_pending_units (company_id, raw_code) values ($1, 'SA5-' || floor(random() * 1e6)::int) returning id::text",
    update: "update company_pending_units set retired_at = now() where id::text = $1",
  },
  company_import_templates: {
    insert:
      "insert into company_import_templates (company_id, name, signature, columns) values ($1, 'Mẫu', array['ma can ' || floor(random() * 1e6)::int], '[{\"target\":\"Listing.unitNumber\"}]') returning id::text",
    update: "update company_import_templates set name = 'Mẫu mới' where id::text = $1",
  },
  // Row 19: one added fee item of A and one of B.
  company_fee_items: {
    insert:
      "insert into company_fee_items (company_id, code, kind, name, rate_bp, included, position, changed_by, changed_by_name) values ($1, 'k' || floor(random() * 1e6)::int, 'Own', 'Phí ' || floor(random() * 1e6)::int, 10, true, 1, '00000000-0000-4000-8000-0000000000ff', '[Tên]') returning id::text",
    update: "update company_fee_items set rate_bp = 20 where id::text = $1",
  },
};
const layers = new WeakMap<World, Promise<Record<string, string>>>();
function layerFixture(w: World): Promise<Record<string, string>> {
  let p = layers.get(w);
  if (!p) {
    p = (async () => {
      const idsOfA: Record<string, string> = {};
      for (const [table, sql] of Object.entries(LAYER_ROWS)) {
        const a = await w.db.owner.query(sql.insert, [w.A]);
        idsOfA[table] = Object.values(a.rows[0] as Record<string, string>)[0]!;
        await w.db.owner.query(sql.insert, [w.B]);
      }
      return idsOfA;
    })();
    layers.set(w, p);
  }
  return p;
}

/** Reads, adds or changes one row of a company-layer table as one person of A; refused or nothing seen is no cell. */
async function layerDoor(w: World, who: Person, table: string, cmd: string): Promise<Seen> {
  const idsOfA = await layerFixture(w);
  return asPerson(w, who, w.A, async (c) => {
    try {
      if (cmd === "select") {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== w.A)) return "?" as Seen;
        return (r.length >= 1 ? "company" : null) as Seen;
      }
      if (cmd === "insert") {
        await c.query(LAYER_ROWS[table]!.insert, [w.A]);
        return "company" as Seen;
      }
      const r = await c.query(LAYER_ROWS[table]!.update, [idsOfA[table]]);
      return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
    } catch (err) {
      if (code(err) === "42501") return null;
      throw err;
    }
  });
}

/** Reads one shared catalog table: every role reads it, a role without the cell gets permission denied. */
const readShared = (w: World, who: Person, table: string) =>
  catalogFixture(w).then(() =>
    asPerson(w, who, w.A, async (c) => {
      try {
        const { rows } = await c.query(`select count(*)::int as n from ${table}`);
        return ((rows[0] as { n: number }).n > 0 ? "company" : "?0") as Seen;
      } catch (err) {
        if (code(err) === "42501") return null;
        throw err;
      }
    }),
  );

// Row 2c: one saved view per person of A (X too) and one of Y in B, loaded once per world by the owner.
const views = new WeakMap<World, Promise<Record<string, string>>>();
function viewFixture(w: World): Promise<Record<string, string>> {
  let p = views.get(w);
  if (!p) {
    p = (async () => {
      const ids: Record<string, string> = {};
      for (const [who, company] of [
        ["LA", w.A],
        ["BA", w.A],
        ["TL", w.A],
        ["CA", w.A],
        ["X", w.A],
        ["Y", w.B],
      ] as const) {
        const { rows } = await w.db.owner.query<{ id: string }>(
          `insert into saved_view (company_id, user_id, screen, name, view)
           values ($1, $2, 'inventory', 'Của ' || $3, '{"filters":{},"sort":[],"grouped":false,"hidden":[]}')
           returning id`,
          [company, w.id[who], who],
        );
        ids[who] = rows[0]!.id;
      }
      return ids;
    })();
    views.set(w, p);
  }
  return p;
}

// Row 15: one catalog unit kept by each person of A (Y, of B only, keeps none: its probes use CA's), each with a Sendable cover and an Internal photo (the Internal one
// has only its original, so a probe can add the thumbnail), loaded once per world by the owner.
const PHOTO_KEEPERS = ["LA", "BA", "TL", "CA", "X"] as const;
type PhotoFixture = Record<string, { upi: string; sendable: string; internal: string }>;
const photoFixtures = new WeakMap<World, Promise<PhotoFixture>>();
function photoFixture(w: World): Promise<PhotoFixture> {
  let p = photoFixtures.get(w);
  if (!p) {
    p = (async () => {
      await catalogFixture(w);
      const units = sampleCatalog().units.slice(10);
      const out: PhotoFixture = {};
      for (const [i, who] of PHOTO_KEEPERS.entries()) {
        const upi = units[i]!.upi;
        const listing = crypto.randomUUID();
        await w.db.owner.query(
          `insert into listings (id, company_id, standard_status, list_agent_user_id, list_agent_full_name)
           values ($1, $2, 'Incomplete', $3, '[Tên]')`,
          [listing, w.A, w.id[who]],
        );
        await w.db.owner.query(
          "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, true)",
          [listing, w.A, upi],
        );
        const photo = async (drawer: string, cover: boolean, sizes: string[]) => {
          const { rows } = await w.db.owner.query<{ id: string }>(
            `insert into unit_photos (company_id, upi, drawer, is_cover, mime, width, height, bytes, uploaded_by)
             values ($1, $2, $3, $4, 'image/jpeg', 10, 10, 3, $5) returning id`,
            [w.A, upi, drawer, cover, w.id[who]],
          );
          for (const size of sizes)
            await w.db.owner.query(
              "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, $3, '\\xffd8ff')",
              [rows[0]!.id, w.A, size],
            );
          return rows[0]!.id;
        };
        out[who] = {
          upi,
          sendable: await photo("Sendable", true, ["original", "thumb"]),
          internal: await photo("Internal", false, ["original"]),
        };
      }
      return out;
    })();
    photoFixtures.set(w, p);
  }
  return p.then((f) => new Proxy(f, { get: (t, k: string) => t[k] ?? t.CA }));
}

/** Someone else of A than `who`, whose saved view `who` must not touch. */
const otherOf = (who: Person): Person => (who === "LA" ? "BA" : "LA");

/** A saved-view write: own when one's own row goes through and another's does not, company when both do. */
async function viewWrite(
  w: World,
  who: Person,
  write: (c: DbClient, ownerId: string, viewId: string) => Promise<number>,
): Promise<Seen> {
  const ids = await viewFixture(w);
  const tryOne = (target: Person) =>
    asPerson(w, who, w.A, async (c) => {
      try {
        return await write(c, w.id[target], ids[target]!);
      } catch (err) {
        if (code(err) === "42501") return 0;
        throw err;
      }
    });
  const own = await tryOne(who);
  const other = await tryOne(otherOf(who));
  return (own === 1 ? (other === 1 ? "company" : "own") : other === 1 ? "?" : null) as Seen;
}

/** What one person gets at one database door, read the way the door works. */
async function observe(w: World, who: Person, door: string): Promise<Seen> {
  const A = w.A;
  switch (door) {
    case "function app.member_roles()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select app.member_roles() as r");
        return ((rows[0] as { r: string[] }).r.length > 0 ? "own" : null) as Seen;
      });
    case "function app.member_list()":
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query("select * from app.member_list()");
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    case "function app.member_invite(text, text, text[])":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(
          "select status from app.member_invite('moi@example.test', '[Tên] Mới', '{ListAgent}')",
        );
        const s = (rows[0] as { status: string }).status;
        return (s === "ok" ? "company" : s === "forbidden" ? null : `?${s}`) as Seen;
      });
    case "function app.member_set_roles(uuid, text[])":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select app.member_set_roles($1, '{ListAgent}') as s", [
          w.id.LA,
        ]);
        const s = (rows[0] as { s: string }).s;
        return (s === "ok" ? "company" : s === "forbidden" ? null : `?${s}`) as Seen;
      });
    case "table companies select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select id from companies");
        return (
          rows.length === 1 && (rows[0] as { id: string }).id === A
            ? "company"
            : rows.length === 0
              ? null
              : "?"
        ) as Seen;
      });
    case "table company_members select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id, company_id from company_members");
        const r = rows as { user_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.user_id === w.id[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table agreements select":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select id from agreements where company_id = $1", [A]);
        return (rows.length === 1 ? "company" : rows.length === 0 ? null : "?") as Seen;
      });
    case "table agreements insert":
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query(
            `insert into agreements (company_id, kind, direction, counterparty, data_classes, valid_from, approved_by)
             values ($1, 'spreadsheet', 'inbound', 'bảng mẫu', '{catalog}', now(), '[Tên]')`,
            [A],
          );
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    case "table agreements update":
      return asPerson(w, who, A, async (c) => {
        const r = await c.query("update agreements set status = 'paused' where id = $1", [
          w.agreementA,
        ]);
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    case "table catalog_nodes select":
      return readShared(w, who, "catalog_nodes");
    case "table catalog_buildings select":
      return readShared(w, who, "catalog_buildings");
    case "table catalog_stacks select":
      return readShared(w, who, "catalog_stacks");
    case "table catalog_units select":
      return readShared(w, who, "catalog_units");
    case "table catalog_aliases select":
      return readShared(w, who, "catalog_aliases");
    case "table company_catalog_aliases select":
      await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select company_id from company_catalog_aliases");
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    case "table company_catalog_aliases insert": {
      const { unit } = await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        try {
          await c.query(
            "insert into company_catalog_aliases (company_id, unit_key, kind, value) values ($1, $2, 'ma', 'SA5-12.09')",
            [A, unit],
          );
          return "company" as Seen;
        } catch (err) {
          if (code(err) === "42501") return null;
          throw err;
        }
      });
    }
    case "table company_catalog_aliases update": {
      const { codeA } = await catalogFixture(w);
      return asPerson(w, who, A, async (c) => {
        const r = await c.query(
          "update company_catalog_aliases set value = 'SA5-12.10' where id = $1",
          [codeA],
        );
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    }
    // Row 7e: the five tables of the company layer.
    case "table company_labels select":
    case "table company_labels insert":
    case "table company_labels update":
    case "table company_fields select":
    case "table company_fields insert":
    case "table company_fields update":
    case "table company_value_aliases select":
    case "table company_value_aliases insert":
    case "table company_value_aliases update":
    case "table company_pending_units select":
    case "table company_pending_units insert":
    case "table company_pending_units update":
    case "table company_import_templates select":
    case "table company_import_templates insert":
    case "table company_import_templates update":
    case "table company_fee_items select": // row 19: the fee items
    case "table company_fee_items insert":
    case "table company_fee_items update": {
      const [, table, cmd] = door.split(" ");
      return layerDoor(w, who, table!, cmd!);
    }
    // Row 10: the listings of the company and their unit links, read with viewListings; listings changed with updateListing.
    case "table listings select":
    case "table listing_units select": {
      await listingFixture(w);
      const table = door.split(" ")[1]!;
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === 1 ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table listings update": {
      const id = await listingFixture(w);
      return asPerson(w, who, A, async (c) => {
        const r = await c.query("update listings set list_price = 2800000000 where id = $1", [id]);
        return (r.rowCount === 1 ? "company" : r.rowCount === 0 ? null : "?") as Seen;
      });
    }
    // Row 11: listings added (by an import or by hand) and linked to their unit; imports opened, read, written on and
    // undone; the listings of an undone import removed; the list agents a company-wide importer picks from.
    case "table listings insert":
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into listings (id, company_id, standard_status, list_price, list_agent_user_id, list_agent_full_name)
               values ($1, $2, 'Incomplete', 3000000000, $3, '[Tên]')`,
              [crypto.randomUUID(), A, w.id[target]],
            )
          ).rowCount ?? 0,
      );
    case "table listing_units insert": {
      const f = await importFixture(w);
      const { units } = await catalogFixture(w).then(() => sampleCatalog());
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into listing_units (listing_id, company_id, upi, open) values ($1, $2, $3, false)",
              [f.listing[target], A, units[2]!.upi],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_pending_units insert": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into listing_pending_units (listing_id, company_id, pending_unit_id, open) values ($1, $2, $3, false)",
              [f.listing[target], A, f.pendingA],
            )
          ).rowCount ?? 0,
      );
    }
    case "table listing_pending_units select":
    case "table import_runs select": {
      await importFixture(w);
      const table = door.split(" ")[1]!;
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query(`select company_id from ${table}`);
        const r = rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length >= 1 ? "company" : null) as Seen;
      });
    }
    case "table import_runs insert":
      // The importer is always the caller (the rule); the list agent is oneself, or someone else of A.
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into import_runs (id, company_id, imported_by, list_agent_user_id, file_name, signature, row_count)
               values ($1, $2, $3, $4, 'bang.xlsx', '{ma can}', 1)`,
              [crypto.randomUUID(), A, w.id[who], w.id[target]],
            )
          ).rowCount ?? 0,
      );
    case "table import_runs update": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query("update import_runs set batches_done = batches_done where id = $1", [
              f.run[target],
            ])
          ).rowCount ?? 0,
      );
    }
    case "table listings delete": {
      const f = await importFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (await c.query("delete from listings where id = $1", [f.listing[target]])).rowCount ?? 0,
      );
    }
    case "function app.import_list_agents()":
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id from app.import_list_agents()");
        const ids = (rows as { user_id: string }[]).map((r) => r.user_id);
        if (ids.length === 0) return null;
        if (ids.length === 1 && ids[0] === w.id[who]) return "own" as Seen;
        return (ids.length > 1 ? "company" : `?${ids.length}`) as Seen;
      });
    // Row 2c: the saved view table; each person keeps to their own views.
    case "table saved_view select": {
      await viewFixture(w);
      return asPerson(w, who, A, async (c) => {
        const { rows } = await c.query("select user_id, company_id from saved_view");
        const r = rows as { user_id: string; company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        if (r.length === 5) return "company" as Seen;
        if (r.length === 1 && r[0]!.user_id === w.id[who]) return "own" as Seen;
        return (r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "table saved_view insert":
      return viewWrite(
        w,
        who,
        async (c, ownerId) =>
          (
            await c.query(
              `insert into saved_view (company_id, user_id, screen, name, view)
             values ($1, $2, 'inventory', 'Mới', '{"filters":{},"sort":[],"grouped":false,"hidden":[]}')`,
              [A, ownerId],
            )
          ).rowCount ?? 0,
      );
    case "table saved_view update":
      return viewWrite(
        w,
        who,
        async (c, _ownerId, viewId) =>
          (await c.query("update saved_view set name = 'Đổi' where id = $1", [viewId])).rowCount ??
          0,
      );
    case "table saved_view delete":
      return viewWrite(
        w,
        who,
        async (c, _ownerId, viewId) =>
          (await c.query("delete from saved_view where id = $1", [viewId])).rowCount ?? 0,
      );
    // Row 15: a unit's photos and their bytes. Everyone who reads the inventory sees the Sendable drawer; the Internal
    // drawer and every change go with the unit one keeps (own) or the whole company.
    case "table unit_photos select":
    case "table unit_photo_files select": {
      await photoFixture(w);
      const sql =
        door === "table unit_photos select"
          ? "select company_id from unit_photos where drawer = 'Sendable'"
          : "select f.company_id from unit_photo_files f join unit_photos p on p.id = f.photo_id where p.drawer = 'Sendable'";
      const want = door === "table unit_photos select" ? 5 : 10;
      return asPerson(w, who, A, async (c) => {
        const r = (await c.query(sql)).rows as { company_id: string }[];
        if (r.some((x) => x.company_id !== A)) return "?" as Seen;
        return (r.length === want ? "company" : r.length === 0 ? null : `?${r.length}`) as Seen;
      });
    }
    case "function app.can_see_unit_internal(uuid, text, uuid)": {
      const f = await photoFixture(w);
      const sees = (target: Person) =>
        asPerson(w, who, A, async (c) => {
          const { rows } = await c.query("select app.can_see_unit_internal($1, $2, null) as ok", [
            A,
            f[target]!.upi,
          ]);
          return (rows[0] as { ok: boolean }).ok;
        });
      const own = await sees(who);
      const other = await sees(otherOf(who));
      return (own ? (other ? "company" : "own") : other ? "?" : null) as Seen;
    }
    case "function app.can_change_unit_photos(uuid, text, uuid, text)": {
      const f = await photoFixture(w);
      const may = (target: Person) =>
        asPerson(w, who, A, async (c) => {
          const { rows } = await c.query(
            "select app.can_change_unit_photos($1, $2, null, 'Internal') as ok",
            [A, f[target]!.upi],
          );
          return (rows[0] as { ok: boolean }).ok;
        });
      const own = await may(who);
      const other = await may(otherOf(who));
      return (own ? (other ? "company" : "own") : other ? "?" : null) as Seen;
    }
    case "table unit_photos insert": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              `insert into unit_photos (company_id, upi, drawer, mime, width, height, bytes, uploaded_by)
               values ($1, $2, 'Internal', 'image/png', 10, 10, 3, $3)`,
              [A, f[target]!.upi, w.id[who]],
            )
          ).rowCount ?? 0,
      );
    }
    case "table unit_photos update": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query("update unit_photos set width = width where id = $1", [
              f[target]!.internal,
            ])
          ).rowCount ?? 0,
      );
    }
    case "table unit_photo_files insert": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (
            await c.query(
              "insert into unit_photo_files (photo_id, company_id, size, data) values ($1, $2, 'thumb', '\\xffd8ff')",
              [f[target]!.internal, A],
            )
          ).rowCount ?? 0,
      );
    }
    case "table unit_photo_files delete": {
      const f = await photoFixture(w);
      return ownOrCompany(
        w,
        who,
        async (c, target) =>
          (await c.query("delete from unit_photo_files where photo_id = $1", [f[target]!.internal]))
            .rowCount ?? 0,
      );
    }
    default:
      throw new Error(`csdl-theo-bang: không biết đo cửa ${door}`);
  }
}

/** Every live database door × every role of A, and X with a session in A like a ListAgent. */
async function checkDbCells(
  w: World,
  table: readonly ActionSpec[],
): Promise<{ matched: number; total: number; failures: string[] }> {
  const failures: string[] = [];
  let matched = 0;
  let total = 0;
  const seen = new Map<string, Seen>();
  const look = async (who: Person, door: string) => {
    const key = `${who}|${door}`;
    if (!seen.has(key)) seen.set(key, await observe(w, who, door));
    return seen.get(key)!;
  };
  for (const a of liveRows(table)) {
    for (const door of a.doors.db) {
      for (const who of FOUR) {
        total += 1;
        const want = doorScope(table, door, ROLE_OF[who], "db");
        const got = await look(who, door);
        if (got === want) matched += 1;
        else
          failures.push(
            `csdl-theo-bang: ${a.name} × ${ROLE_OF[who]} (cửa ${door}: muốn ${want}, thấy ${got})`,
          );
      }
      const x = await look("X", door);
      const la = doorScope(table, door, "ListAgent", "db");
      if (x !== la)
        failures.push(`csdl-theo-bang: X × ${a.name} (cửa ${door}: muốn ${la}, thấy ${x})`);
    }
  }
  return { matched, total, failures };
}

/** The table with one cell changed: inviteMember × TeamLead allowed company-wide. */
const changedCell: readonly ActionSpec[] = ACTIONS.map((a) =>
  a.name === "inviteMember" ? { ...a, scope: { ...a.scope, TeamLead: "company" as const } } : a,
);

describe("csdl-theo-bang", () => {
  it("every database door × every role matches its cell", async () => {
    const w = await make("csdl");
    const r = await checkDbCells(w, ACTIONS);
    console.log(`csdl-theo-bang: ${r.matched}/${r.total} ô khớp`);
    expect(r.failures).toEqual([]);
    expect(r.total).toBe(DB_CELLS);
    expect(r.matched).toBe(DB_CELLS);
  });

  it("break pha-thu-doi-o: one cell changed in a copy of the table names it", async () => {
    const w = await make("csdl_doi_o");
    const r = await checkDbCells(w, changedCell);
    expect(r.failures.map((f) => f.split(" (")[0])).toEqual([
      "csdl-theo-bang: inviteMember × TeamLead",
    ]);
  });

  it("break pha-thu-allowed-moi-san: roles of every company leak into A", async () => {
    const w = await make("csdl_moi_san", "allowed-moi-san");
    const r = await checkDbCells(w, ACTIONS);
    expect(r.failures.map((f) => f.split(" (")[0])).toContain("csdl-theo-bang: X × listMembers");
  });
});

// ---- ban-chep-khop-bang: app.permissions is the live cells of the generated table

async function checkCopy(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ action: string; role: string; scope: string }>(
    "select action, role, scope from app.permissions",
  );
  const db = new Set(rows.map((r) => `${r.action} × ${r.role} = ${r.scope}`));
  const gen = new Set(
    liveRows().flatMap((a) =>
      Object.entries(a.scope).map(([role, scope]) => `${a.name} × ${role} = ${scope}`),
    ),
  );
  return [
    ...[...gen]
      .filter((x) => !db.has(x))
      .map((x) => `ban-chep-khop-bang: thiếu ${x.split(" = ")[0]}`),
    ...[...db]
      .filter((x) => !gen.has(x))
      .map((x) => `ban-chep-khop-bang: thừa ${x.split(" = ")[0]}`),
  ];
}

describe("ban-chep-khop-bang", () => {
  it("the database copy has exactly the live cells", async () => {
    const w = await make("ban_chep");
    expect(await checkCopy(w)).toEqual([]);
  });

  it("break pha-thu-ban-chep-lech: a missing row is named", async () => {
    const w = await make("ban_chep_lech");
    await w.db.owner.query(
      "delete from app.permissions where action = 'listMembers' and role = 'CompanyAdmin'",
    );
    expect(await checkCopy(w)).toEqual(["ban-chep-khop-bang: thiếu listMembers × CompanyAdmin"]);
  });
});

// ---- quyen-csdl-ngoai-bang: every privilege of the API role is a door of the table or exempt

async function apiRolePrivileges(w: World): Promise<string[]> {
  const fns = await w.db.owner.query<{ door: string }>(`
    select format('function %s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as door
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'app', 'identity') and has_function_privilege('quy_hang_app', p.oid, 'EXECUTE')`);
  const tables = await w.db.owner.query<{ door: string }>(`
    select format('table %s %s', case when n.nspname = 'public' then c.relname::text else n.nspname || '.' || c.relname end,
                  lower(q)) as door
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) q
    where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'p', 'v', 'm', 'f')
      and c.relname <> 'schema_migrations' and has_table_privilege('quy_hang_app', c.oid, q)`);
  return [...fns.rows, ...tables.rows].map((r) => r.door).sort();
}

function checkPrivileges(
  found: string[],
  table: readonly ActionSpec[],
  exempt: readonly { door: string; reads: readonly string[] }[],
): string[] {
  const failures: string[] = [];
  const exemptDb = exempt.filter((e) => /^(function|table) /.test(e.door));
  const want = [...EXEMPT_DB].sort();
  const have = exemptDb.map((e) => e.door).sort();
  if (JSON.stringify(want) !== JSON.stringify(have)) {
    const diff = [
      ...have.filter((d) => !want.includes(d)),
      ...want.filter((d) => !have.includes(d)),
    ];
    failures.push(
      `quyen-csdl-ngoai-bang: tập miễn khác tập viết trước: ${diff.map((d) => d.replace(/^function /, "").replace(/\(.*$/, "")).join(", ")}`,
    );
  }
  const declared = new Set([
    ...liveRows(table).flatMap((a) => a.doors.db),
    ...exemptDb.flatMap((e) => [e.door, ...e.reads]),
  ]);
  for (const door of found)
    if (!declared.has(door)) failures.push(`quyen-csdl-ngoai-bang: ${door}`);
  const real = new Set(found);
  for (const door of declared)
    if (!real.has(door)) failures.push(`quyen-csdl-ngoai-bang: khai mà không có: ${door}`);
  return failures;
}

describe("quyen-csdl-ngoai-bang", () => {
  it("every function and table privilege of the API role is in the table or exempt, and every declared door is real", async () => {
    const w = await make("quyen");
    const found = await apiRolePrivileges(w);
    console.log(`quyen-csdl-ngoai-bang: ${found.length} quyền của vai API`);
    expect(checkPrivileges(found, ACTIONS, PERMISSION_EXEMPT)).toEqual([]);
  });

  it("break pha-thu-mien-them: an extra exempt door is named", async () => {
    const w = await make("quyen_mien");
    const exempt = [
      ...PERMISSION_EXEMPT,
      { door: "function app.member_invite(text, text, text[])", reason: "x", reads: [] },
    ];
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, exempt)).toContain(
      "quyen-csdl-ngoai-bang: tập miễn khác tập viết trước: app.member_invite",
    );
  });

  it("break pha-thu-ham-moi: a new function the API role may run is named", async () => {
    const w = await make("quyen_ham");
    await w.db.owner.query(
      "create function app.thu_ghi() returns void language sql as $$ select $$",
    );
    await w.db.owner.query("grant execute on function app.thu_ghi() to quy_hang_app");
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, PERMISSION_EXEMPT)).toContain(
      "quyen-csdl-ngoai-bang: function app.thu_ghi()",
    );
  });

  it("break pha-thu-cap-insert: a new table privilege is named", async () => {
    const w = await make("quyen_insert");
    await w.db.owner.query("grant insert on companies to quy_hang_app");
    expect(checkPrivileges(await apiRolePrivileges(w), ACTIONS, PERMISSION_EXEMPT)).toEqual([
      "quyen-csdl-ngoai-bang: table companies insert",
    ]);
  });
});

// ---- quan-tri-nguoi-qua-bang: the people functions ask the table, and behave as before

async function checkPeopleFunctions(w: World): Promise<{ scanned: number; failures: string[] }> {
  const failures: string[] = [];
  const { rows } = await w.db.owner.query<{ name: string; def: string }>(`
    select p.proname as name, pg_get_functiondef(p.oid) as def
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('app', 'identity') and has_function_privilege('quy_hang_app', p.oid, 'EXECUTE')`);
  for (const f of rows)
    if (/is_admin/.test(f.def))
      failures.push(`quan-tri-nguoi-qua-bang: ${f.name} còn kiểm vai tự viết`);
  for (const name of ["member_list", "member_invite", "member_set_roles"]) {
    const f = rows.find((r) => r.name === name);
    if (!f || !/app\.allowed\('/.test(f.def))
      failures.push(`quan-tri-nguoi-qua-bang: ${name} không hỏi bảng quyền`);
  }
  for (const door of [
    "function app.member_list()",
    "function app.member_invite(text, text, text[])",
    "function app.member_set_roles(uuid, text[])",
  ]) {
    if ((await observe(w, "CA", door)) !== "company")
      failures.push(`quan-tri-nguoi-qua-bang: Quản trị sàn bị từ chối ở ${door}`);
    if ((await observe(w, "LA", door)) !== null)
      failures.push(`quan-tri-nguoi-qua-bang: Đầu chủ được ${door}`);
  }
  return { scanned: rows.length, failures };
}

describe("quan-tri-nguoi-qua-bang", () => {
  it("no function the API role may run checks the admin role by itself; the three ask app.allowed and behave as before", async () => {
    const w = await make("quan_tri");
    const r = await checkPeopleFunctions(w);
    console.log(`quan-tri-nguoi-qua-bang: đã quét ${r.scanned} hàm`);
    expect(r.failures).toEqual([]);
    // Twelve, plus row 11's app.import_list_agents (migration 016, REVIEWED_DEFINERS above): thirteen; plus row 15's
    // two photo functions (migration 024, invoker rights): fifteen.
    expect(r.scanned).toBe(15);
  });

  it("the rule of Member points at the permission table", () => {
    const yaml = readFileSync(join(process.cwd(), "ontology/entities/Member.yaml"), "utf8");
    const rule = yaml.split("- id: company-admin-manages-people")[1]?.split("- id:")[0] ?? "";
    expect(rule).toContain("implemented_in: db/migrations/006_bang_quyen_theo_vai.sql");
    expect(rule).toContain("ontology/actions.yaml");
  });

  it("break: member_invite back to its own role check is named", async () => {
    const w = await make("quan_tri_pha", "moi-kiem-vai-tu-viet");
    expect((await checkPeopleFunctions(w)).failures).toContain(
      "quan-tri-nguoi-qua-bang: member_invite còn kiểm vai tự viết",
    );
  });
});

// ---- bang-thanh-vien-chi-dong-minh: the members table read straight under the API role

async function checkMemberRows(w: World): Promise<string[]> {
  const failures: string[] = [];
  const rowsOf = (who: Person, company: string) =>
    asPerson(
      w,
      who,
      company,
      async (c) =>
        (await c.query("select user_id, company_id from company_members")).rows as {
          user_id: string;
          company_id: string;
        }[],
    );
  const want: [Person, string, number, string][] = [
    ["LA", w.A, 1, "ListAgent"],
    ["BA", w.A, 1, "BuyerAgent"],
    ["TL", w.A, 1, "TeamLead"],
    ["X", w.A, 1, "X"],
    ["CA", w.A, 5, "CompanyAdmin"],
    ["Y", w.B, 2, "Y"],
  ];
  for (const [who, company, n, label] of want) {
    const rows = await rowsOf(who, company);
    if (rows.some((r) => r.company_id !== company))
      failures.push(`bang-thanh-vien-chi-dong-minh: ${label} thấy dòng sàn khác`);
    else if (rows.length !== n || (n === 1 && rows[0]!.user_id !== w.id[who]))
      failures.push(`bang-thanh-vien-chi-dong-minh: ${label} thấy ${rows.length} dòng`);
  }
  return failures;
}

describe("bang-thanh-vien-chi-dong-minh", () => {
  it("each person reads their own row; the company admin reads the whole company; nobody reads another company", async () => {
    expect(await checkMemberRows(await make("thanh_vien"))).toEqual([]);
  });

  it("break pha-thu-doc-moi-dong: without the role condition a ListAgent reads every row", async () => {
    const w = await make("thanh_vien_pha");
    await w.db.owner.query("drop policy company_members_by_permission on company_members");
    expect(await checkMemberRows(w)).toContain(
      "bang-thanh-vien-chi-dong-minh: ListAgent thấy 5 dòng",
    );
  });
});

// ---- thoa-thuan-chi-quan-tri: only manageAgreements adds or changes an agreement

async function checkAgreements(w: World): Promise<string[]> {
  const failures: string[] = [];
  const label: Record<Person, string> = {
    LA: "ListAgent",
    BA: "BuyerAgent",
    TL: "TeamLead",
    CA: "CompanyAdmin",
    X: "X",
    Y: "Y",
  };
  for (const who of ["LA", "BA", "TL", "CA", "X"] as const) {
    const may = who === "CA";
    const add = await observe(w, who, "table agreements insert");
    const change = await observe(w, who, "table agreements update");
    if (may && add !== "company")
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} không thêm được thoả thuận`);
    if (!may && add !== null)
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} thêm được thoả thuận`);
    if (may && change !== "company")
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} không sửa được thoả thuận`);
    if (!may && change !== null)
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} sửa được thoả thuận`);
    const read = await observe(w, who, "table agreements select");
    const role: Role = who === "X" ? "ListAgent" : ROLE_OF[who];
    if (read !== doorScope(ACTIONS, "table agreements select", role, "db"))
      failures.push(`thoa-thuan-chi-quan-tri: ${label[who]} đọc thoả thuận khác ô readAgreements`);
  }
  const fromB = await asPerson(
    w,
    "Y",
    w.B,
    async (c) =>
      (await c.query("update agreements set status = 'paused' where id = $1", [w.agreementA]))
        .rowCount,
  );
  if (fromB !== 0)
    failures.push("thoa-thuan-chi-quan-tri: Quản trị sàn B sửa được thoả thuận của A");
  const { rows } = await w.db.owner.query<{ n: string; s: string }>(
    "select count(*) as n, max(status) as s from agreements where company_id = $1",
    [w.A],
  );
  if (rows[0]!.n !== "1" || rows[0]!.s !== "active")
    failures.push("thoa-thuan-chi-quan-tri: thoả thuận của A đã đổi");
  return failures;
}

describe("thoa-thuan-chi-quan-tri", () => {
  it("only the company admin adds and changes; reads follow readAgreements; another company changes nothing", async () => {
    expect(await checkAgreements(await make("thoa_thuan"))).toEqual([]);
  });

  it("break pha-thu-thoa-thuan-mo: without the role condition a ListAgent adds one", async () => {
    const w = await make("thoa_thuan_pha");
    await w.db.owner.query("drop policy agreements_insert_by_permission on agreements");
    expect(await checkAgreements(w)).toContain(
      "thoa-thuan-chi-quan-tri: ListAgent thêm được thoả thuận",
    );
  });
});

// ---- bang-quyen-dung-chung: a shared catalog the API role only reads; no new privileged function

/**
 * Privileged functions added after migration 005 that a person reviewed, each with its decision. Row 11 (migration
 * 016): the list agents a company-wide importer picks from — ids and names only (owner's choice «Cho thấy (lối A)»,
 * _acceptance/nhap-excel/decisions.jsonl d-20261117T064233Z-63; isolation case 19 names it).
 */
const REVIEWED_DEFINERS = ["app.import_list_agents"];

async function secDefiners(w: World): Promise<string[]> {
  const { rows } = await w.db.owner.query<{ f: string }>(`
    select n.nspname || '.' || p.proname as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef and n.nspname not in ('pg_catalog', 'information_schema') order by 1`);
  return rows.map((r) => r.f);
}

async function checkCatalog(w: World, before: string[]): Promise<string[]> {
  const failures: string[] = [];
  const q = async (sql: string) => (await w.db.owner.query<{ v: boolean }>(sql)).rows[0]!.v;
  if (
    await q(
      "select exists (select from pg_attribute where attrelid = 'app.permissions'::regclass and attname = 'company_id' and not attisdropped) as v",
    )
  )
    failures.push("bang-quyen-dung-chung: bảng quyền có company_id");
  if (!(await q("select has_table_privilege('quy_hang_app', 'app.permissions', 'SELECT') as v")))
    failures.push("bang-quyen-dung-chung: quy_hang_app không đọc được bảng quyền");
  if (
    await q(
      "select has_table_privilege('quy_hang_app', 'app.permissions', 'INSERT') or has_table_privilege('quy_hang_app', 'app.permissions', 'UPDATE') or has_table_privilege('quy_hang_app', 'app.permissions', 'DELETE') as v",
    )
  )
    failures.push("bang-quyen-dung-chung: quy_hang_app ghi được bảng quyền");
  if (
    await q(
      "select pg_has_role('quy_hang_app', relowner, 'MEMBER') as v from pg_class where oid = 'app.permissions'::regclass",
    )
  )
    failures.push("bang-quyen-dung-chung: quy_hang_app sở hữu bảng quyền");
  if (await q("select prosecdef as v from pg_proc where oid = 'app.allowed(text)'::regprocedure"))
    failures.push("bang-quyen-dung-chung: app.allowed chạy bằng quyền chủ hàm");
  if (
    !(await q(
      "select exists (select from pg_proc, unnest(proconfig) c where oid = 'app.allowed(text)'::regprocedure and c like 'search_path=%') as v",
    ))
  )
    failures.push("bang-quyen-dung-chung: app.allowed không ghim search_path");
  const after = await secDefiners(w);
  const added = after.filter((f) => !before.includes(f) && !REVIEWED_DEFINERS.includes(f));
  if (added.length) failures.push(`bang-quyen-dung-chung: hàm vượt luật mới ${added.join(", ")}`);
  const gone = REVIEWED_DEFINERS.filter((f) => !after.includes(f));
  if (gone.length)
    failures.push(`bang-quyen-dung-chung: hàm đã duyệt không còn ${gone.join(", ")}`);
  return failures;
}

describe("bang-quyen-dung-chung", () => {
  it("the permission table has no company_id, the API role only reads it, app.allowed runs as the caller, no new privileged function", async () => {
    const before = await secDefiners(await make("dung_chung_005", undefined, 5));
    expect(before.length).toBeGreaterThan(0);
    expect(await checkCatalog(await make("dung_chung"), before)).toEqual([]);
  });

  it("break: insert granted to the API role is named", async () => {
    const before = await secDefiners(await make("dung_chung_005b", undefined, 5));
    const w = await make("dung_chung_pha");
    await w.db.owner.query("grant insert on app.permissions to quy_hang_app");
    expect(await checkCatalog(w, before)).toEqual([
      "bang-quyen-dung-chung: quy_hang_app ghi được bảng quyền",
    ]);
  });
});
