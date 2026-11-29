// Scratch databases on this lane's Postgres for the sign-in tests. Fixtures are written as the owner (the container's
// superuser); everything the product does goes through the door, withCompany, exactly as the server does — on a pool
// logged in as the app's login role quy_hang_login (`appUrl`, row 7c), never as the owner.
import { execFileSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { tempDir } from "../support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * A lane variable the caller must set. There is no default lane: a run that lacks DB_LANE or DB_PORT would otherwise
 * reach the Postgres of another lane (one run of lane R once called migrate.sh on lane N's database; row
 * luat-cham-va-bai-do-hong, class C5).
 */
export function laneVar(name: "DB_LANE" | "DB_PORT"): string {
  const v = process.env[name];
  if (!v)
    throw new Error(
      `tests/db: ${name} is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane`,
    );
  return v;
}

const adminUrl = (): string =>
  process.env["TEST_ADMIN_URL"] ??
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/postgres`;

function urlFor(db: string): string {
  const u = new URL(adminUrl());
  u.pathname = `/${db}`;
  return u.toString();
}

/** The app's login role (migration 008) and its password on a lane's disposable Postgres only. */
export const LOGIN_ROLE = "quy_hang_login";
const LOGIN_PASSWORD = "local-only";

function appUrlFor(db: string): string {
  const u = new URL(urlFor(db));
  u.username = LOGIN_ROLE;
  u.password = LOGIN_PASSWORD;
  return u.toString();
}

let loginReady = false;
/**
 * Makes quy_hang_login able to log in over TCP on this lane: the role belongs to the whole cluster and migration 008
 * sets no password. Tries to connect first and sets the password only when that fails, retrying when another run on
 * the lane changes the role at the same moment. A cluster where no database has reached migration 008 yet has no
 * role: nothing to do until one has.
 */
async function ensureLogin(db: string): Promise<void> {
  if (loginReady) return;
  const tryLogin = async () => {
    const c = new pg.Client({ connectionString: appUrlFor(db) });
    try {
      await c.connect();
      return true;
    } catch {
      return false;
    } finally {
      await c.end().catch(() => {});
    }
  };
  if (await tryLogin()) {
    loginReady = true;
    return;
  }
  for (let i = 0; i < 5; i++) {
    try {
      const exists = await admin(async (c) => {
        if (
          (await c.query("select 1 from pg_roles where rolname = $1", [LOGIN_ROLE])).rowCount === 0
        )
          return false;
        await c.query(`alter role ${LOGIN_ROLE} password '${LOGIN_PASSWORD}'`);
        return true;
      });
      if (!exists) return;
      break;
    } catch (err) {
      if (!/concurrently/.test(String(err)) || i === 4) throw err;
      await new Promise((r) => setTimeout(r, 200 * (i + 1)));
    }
  }
  if (!(await tryLogin())) throw new Error(`${LOGIN_ROLE} không đăng nhập được trên ${db}`);
  loginReady = true;
}

async function admin<T>(fn: (c: pg.Client) => Promise<T>): Promise<T> {
  const c = new pg.Client({ connectionString: adminUrl() });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

export interface ScratchDb {
  name: string;
  /** The owner's connection string: fixtures and catalog reads only. */
  url: string;
  /** The app's connection string, logged in as quy_hang_login: every pool the product uses in a test (row 7c). */
  appUrl: string;
  owner: pg.Client;
  drop(): Promise<void>;
}

/** Applies the migrations not yet applied; with `upTo`, only those numbered up to it (a copy of the folder). */
export function migrate(name: string, upTo?: number): void {
  let dir: string | undefined;
  if (upTo !== undefined) {
    dir = tempDir("migrations-");
    for (const f of readdirSync(join(ROOT, "db/migrations")))
      if (Number(f.slice(0, 3)) <= upTo) cpSync(join(ROOT, "db/migrations", f), join(dir, f));
  }
  try {
    execFileSync("bash", [join(ROOT, "db/scripts/migrate.sh"), name], {
      env: {
        ...process.env,
        DB_LANE: laneVar("DB_LANE"),
        ...(dir ? { MIGRATIONS_DIR: dir } : {}),
      },
      stdio: "pipe",
    });
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * A fresh database <prefix>_<suffix> (prefix dang_nhap unless given) with every migration applied — or only those up
 * to `upTo` — and an owner connection to it.
 */
export async function scratchDb(
  suffix: string,
  breakFile?: string,
  opts: { prefix?: string; upTo?: number } = {},
): Promise<ScratchDb> {
  const name = `${opts.prefix ?? "dang_nhap"}_${suffix.replace(/[^a-z0-9_]/g, "_")}`;
  await admin(async (c) => {
    await c.query(`drop database if exists ${name} with (force)`);
    await c.query(`create database ${name}`);
  });
  migrate(name, opts.upTo);
  await ensureLogin(name);
  const owner = new pg.Client({ connectionString: urlFor(name) });
  await owner.connect();
  if (breakFile)
    await owner.query(readFileSync(join(ROOT, "tests/db/pha-thu", `${breakFile}.sql`), "utf8"));
  return {
    name,
    url: urlFor(name),
    appUrl: appUrlFor(name),
    owner,
    async drop() {
      await owner.end();
      await admin((c) => c.query(`drop database if exists ${name} with (force)`));
    },
  };
}

export interface Fixture {
  companies: { A: string; B: string; C: string };
  users: { one: string; two: string; none: string; other: string };
  emails: { one: string; two: string; none: string; other: string; unknown: string };
}

/** Three companies; a person in A only, a person in A and B, a person in no company, a person in C. */
export async function seed(owner: pg.Client): Promise<Fixture> {
  const company = async (name: string) =>
    (
      await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
        name,
      ])
    ).rows[0]!.id;
  const A = await company("[Sàn A]");
  const B = await company("[Sàn B]");
  const C = await company("[Sàn C]");
  const emails = {
    one: "mot-san@example.test",
    two: "hai-san@example.test",
    none: "chua-san@example.test",
    other: "san-c@example.test",
    unknown: "khong-co@example.test",
  };
  const user = async (email: string) =>
    (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, '[Tên]') returning id",
        [email],
      )
    ).rows[0]!.id;
  const users = {
    one: await user(emails.one),
    two: await user(emails.two),
    none: await user(emails.none),
    other: await user(emails.other),
  };
  const member = (c: string, u: string) =>
    owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên]', '{CompanyAdmin}')",
      [c, u],
    );
  await member(A, users.one);
  await member(A, users.two);
  await member(B, users.two);
  await member(C, users.other);
  return { companies: { A, B, C }, users, emails };
}

export async function count(
  owner: pg.Client,
  sql: string,
  params: unknown[] = [],
): Promise<number> {
  return Number((await owner.query<{ n: string }>(sql, params)).rows[0]!.n);
}
