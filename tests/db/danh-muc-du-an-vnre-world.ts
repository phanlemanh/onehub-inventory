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
import { createImportsHandlers } from "@/modules/imports/imports-http";
import { createListingsHandlers } from "@/modules/listings/listings-http";

import { world, type Person, type World as TwoCompanies } from "./bang-quyen-world";
import { keepingAll } from "./cot-cho-cua";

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

/**
 * `match`: one pass over many units at a time in a company (match-hold.ts). `project`: the row of the company's project,
 * held by whoever links it, takes the link back or writes a unit into it (project-link.ts, projects.ts).
 */
export type Lock = "match" | "project";

/**
 * The same world with these locks taken out of every statement the product sends. Where the match lock was, a transaction
 * waits up to 150 ms for another one to get there, so two presses really meet. `taken()` says how many were taken out: a
 * break that takes nothing out proves nothing.
 */
export function withoutLocks(w: World, ...locks: Lock[]): { broken: World; taken: () => number } {
  let count = 0;
  let first: (() => void) | null = null;
  const meet = async (): Promise<void> => {
    if (first) {
      first();
      first = null;
      return;
    }
    await new Promise<void>((go) => {
      first = go;
      setTimeout(() => {
        if (first === go) first = null;
        go();
      }, 150);
    });
  };
  const pool: World["pool"] = {
    async connect() {
      const c = await w.pool.connect();
      return {
        async query(text, params) {
          if (locks.includes("match") && text.includes("company_unit_matches:")) {
            count += 1;
            await meet();
            // A press only looks whether the units are free (pressForMatches): it is told that they are.
            return { rows: [{ held: true }], rowCount: 1 };
          }
          const free =
            locks.includes("project") && text.includes("from company_pending_subdivisions")
              ? text.replace(/\sfor (update|share)\s*$/, "")
              : text;
          if (free !== text) count += 1;
          return c.query(free, params);
        },
        release: () => c.release(),
      };
    },
  };
  return { broken: { ...w, pool }, taken: () => count };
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
    /** The whole answer of Settings, as its screen reads it. */
    settings: async () =>
      answer(
        await createCompanyLayerHandlers(deps).read(
          req("/api/v1/company-layer", "GET", undefined, await session()),
        ),
      ),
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
    link: async (id: string, subdivisionKey: unknown) =>
      answer(
        await createCompanyLayerHandlers(deps).link(
          req(
            `/api/v1/company-layer/pending-projects/${id}/link`,
            "POST",
            { subdivisionKey },
            await session(),
          ),
          id,
        ),
      ),
    unlink: async (id: string) =>
      answer(
        await createCompanyLayerHandlers(deps).unlink(
          req(
            `/api/v1/company-layer/pending-projects/${id}/link`,
            "DELETE",
            undefined,
            await session(),
          ),
          id,
        ),
      ),
    /** One step of an import, as the import screen sends it. */
    imports: async (
      step: "preview" | "open" | "batch" | "undo",
      body: unknown,
      id = "",
    ): Promise<Answer> => {
      const h = keepingAll(createImportsHandlers(deps));
      const path = { preview: "/preview", open: "", batch: `/${id}/batches`, undo: `/${id}/undo` };
      const r = req(`/api/v1/imports${path[step]}`, "POST", body, await session());
      return answer(await (step === "batch" || step === "undo" ? h[step](r, id) : h[step](r)));
    },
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
