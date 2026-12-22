// Scratch worlds of row DT-11, by copy: the migrations run once per test file on a base database, and each case gets its
// own copy of it (`create database … template …`), as separate as a fresh one and some seconds faster. Names carry the
// process id, so two runs on one lane never drop each other's database.
import pg from "pg";

import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { createProjectsHandlers } from "@/modules/company-config/projects-http";
import type { ProjectOption, ProjectSearch } from "@/modules/company-config/projects";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { createPool, withCompany } from "@/modules/identity/with-company";
import { createAddListingHandlers } from "@/modules/listings/add-listing";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { world, type Person, type World as TwoCompanies } from "./bang-quyen-world";

/** The two companies of the permission world, and a third; Y is a ListAgent and the CompanyAdmin of B and of C. */
export interface World extends TwoCompanies {
  C: string;
}

const at = (url: string, database: string): string => {
  const u = new URL(url);
  u.pathname = `/${database}`;
  return u.toString();
};

async function admin(url: string, sql: string): Promise<void> {
  const c = new pg.Client({ connectionString: at(url, "postgres") });
  await c.connect();
  try {
    await c.query(sql);
  } finally {
    await c.end();
  }
}

export interface CopiedWorlds {
  open: () => Promise<World>;
  /** Drops the copies opened so far. */
  dropCopies: () => Promise<void>;
  dropBase: () => Promise<void>;
}

/** Migrates the base database; every `open()` is a copy of it with the same companies, people and ids. */
export async function copiedWorlds(suffix: string): Promise<CopiedWorlds> {
  const base = await world(`${suffix}_${process.pid}`);
  const { rows } = await base.db.owner.query<{ id: string }>(
    "insert into companies (name) values ('[Sàn C]') returning id",
  );
  const C = rows[0]!.id;
  await base.db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
    [C, base.id.Y],
  );
  await base.db.owner.query(
    "update company_members set roles = '{ListAgent,CompanyAdmin}' where user_id = $1",
    [base.id.Y],
  );
  // A template must have no connection left on it.
  await base.pool.end?.();
  await base.db.owner.end();
  const copies: World[] = [];
  let made = 0;
  return {
    async open() {
      made += 1;
      const name = `${base.db.name}_${made}`;
      await admin(base.db.url, `create database ${name} template ${base.db.name}`);
      const url = at(base.db.url, name);
      const appUrl = at(base.db.appUrl, name);
      const owner = new pg.Client({ connectionString: url });
      await owner.connect();
      const drop = async () => {
        await owner.end();
        await admin(url, `drop database if exists ${name} with (force)`);
      };
      const copy: World = {
        ...base,
        C,
        db: { ...base.db, name, url, appUrl, owner, drop },
        pool: createPool(appUrl) as World["pool"],
      };
      copies.push(copy);
      return copy;
    },
    async dropCopies() {
      for (const w of copies.splice(0)) {
        await w.pool.end?.();
        await w.db.drop();
      }
    },
    dropBase: () => admin(base.db.url, `drop database if exists ${base.db.name} with (force)`),
  };
}

// ---- the product's doors over HTTP, one session per person and company -------------------------------------------------

const ORIGIN = "http://127.0.0.1:3000";
const req = (path: string, method: string, body?: unknown, cookie?: string) =>
  new Request(`${ORIGIN}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "content-type": "application/json" }),
      ...(cookie ? { cookie } : {}),
      origin: ORIGIN,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** A session cookie of one person, signed in with the code mailed to them, working in one company. */
async function cookieOf(w: World, who: Person, company: string): Promise<string> {
  const mail = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-vnre", sender: mail.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email[who];
  await auth.requestCode(req("/api/v1/auth/code", "POST", { email }));
  const code = mail.sent.findLast((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
  const signed = await auth.verifyCode(req("/api/v1/auth/session", "POST", { email, code }));
  if (!signed.ok) throw new Error(`sign-in of ${who} answered ${signed.status}`);
  const cookie = (signed.headers.get("set-cookie") ?? "").split(";")[0]!;
  const chosen = await auth.chooseCompany(
    req("/api/v1/auth/session/company", "PUT", { companyId: company }, cookie),
  );
  if (!chosen.ok) throw new Error(`choosing the company of ${who} answered ${chosen.status}`);
  return cookie;
}

export interface Answer {
  status: number;
  body: Record<string, unknown>;
}

/** What `who` reaches while working in `company`. */
export function doors(w: World, who: Person, company: string) {
  let cookie: Promise<string> | undefined;
  const session = () => (cookie ??= cookieOf(w, who, company));
  const deps = {
    door: (r: Request, a: ActionName) => openDoor(() => w.pool, tokenFrom(r), a),
    withCompany,
  };
  const answer = async (r: Response): Promise<Answer> => ({
    status: r.status,
    body: (await r.json()) as Record<string, unknown>,
  });
  return {
    search: async (name: string): Promise<ProjectSearch> => {
      const r = await createProjectsHandlers(deps).search(
        req(
          `/api/v1/catalog/projects?name=${encodeURIComponent(name)}`,
          "GET",
          undefined,
          await session(),
        ),
      );
      if (!r.ok) throw new Error(`the project search answered ${r.status}`);
      return (await r.json()) as ProjectSearch;
    },
    add: async (unit: unknown) =>
      answer(
        await createAddListingHandlers(deps).add(
          req("/api/v1/listings", "POST", { unit }, await session()),
        ),
      ),
    assign: async (body: unknown) =>
      answer(
        await createCompanyLayerHandlers(deps).assign(
          req("/api/v1/company-layer/pending-units/assign", "POST", body, await session()),
        ),
      ),
    /** Saves the record of a listing, as its edit form does. */
    save: async (listingId: string, version: number, over: Record<string, unknown>) =>
      answer(
        await createListingsHandlers(deps).change(
          req(
            `/api/v1/listings/${listingId}`,
            "PATCH",
            { version, change: { field: "record", ...over } },
            await session(),
          ),
          listingId,
        ),
      ),
  };
}

/** The catalog keys of these rows; a company's own project reads as its source. */
export const keysOf = (rows: readonly ProjectOption[]): string[] =>
  rows.map((r) => (r.source === "catalog" ? r.subdivisionKey : r.source));
