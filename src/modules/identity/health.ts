// Read-only health of a running server (row moi-truong-thu-va-ban-that, AC-6): which commit runs, in which environment,
// and whether the connection role passes the query door's own check (SP-1). The role is judged by `withCompany` itself —
// an empty transaction through the door, no statement of ours — so there is one rule, not two. No company table is
// read, and the body never carries an address, a key or a driver message.
import { LoginRoleError, withCompany, type DbPool } from "./with-company";

/** Exactly these four keys, nothing else (AC-6). */
export interface Health {
  ok: boolean;
  commit: string;
  env: string;
  /** "dat" when the door accepts the connection role, otherwise a short reason that holds no secret. */
  vai: string;
}

export interface HealthDeps {
  env: Record<string, string | undefined>;
  /** The pool of this server; null when no database is configured, throws when the configuration cannot be read. */
  pool: () => DbPool | null;
}

/** Vercel sets VERCEL_GIT_COMMIT_SHA on every build; COMMIT_SHA covers a build made elsewhere. */
export function commitOf(env: Record<string, string | undefined>): string {
  return env["VERCEL_GIT_COMMIT_SHA"]?.trim() || env["COMMIT_SHA"]?.trim() || "unknown";
}

/** The environment name the deploy set (development, staging, production). */
export function envOf(env: Record<string, string | undefined>): string {
  return env["APP_ENV"]?.trim() || "development";
}

/** Reason: the database could not be reached as the connection role (the only reason make deploy reads again). */
export const VAI_KHONG_NOI = "không nối được cơ sở dữ liệu";
/** Reason: this server has no database configured. */
export const VAI_CHUA_CAU_HINH = "chưa cấu hình cơ sở dữ liệu";
/** Reason: the database configuration of this server cannot be read. */
export const VAI_KHONG_DOC_CAU_HINH = "không đọc được cấu hình";
/** Every fixed reason `vai` takes when `ok` is not true; the door's own reason starts with VAI_CUA_TU_CHOI. */
export const VAI_LY_DO: readonly string[] = [
  VAI_KHONG_NOI,
  VAI_CHUA_CAU_HINH,
  VAI_KHONG_DOC_CAU_HINH,
];
/** How the door's refusal of the connection role starts (LoginRoleError, SP-1). */
export const VAI_CUA_TU_CHOI = "cửa từ chối vai nối ";

async function vaiOf(getPool: () => DbPool | null): Promise<string> {
  let pool: DbPool | null;
  try {
    pool = getPool();
  } catch {
    return VAI_KHONG_DOC_CAU_HINH;
  }
  if (!pool) return VAI_CHUA_CAU_HINH;
  try {
    await withCompany(pool, { userId: "", companyId: null }, async () => undefined);
    return "dat";
  } catch (err) {
    // The door's own reason names the role and why; it never holds the address.
    if (err instanceof LoginRoleError) return err.message;
    return VAI_KHONG_NOI;
  }
}

/** The health of this server. `ok` is true only when the door accepts the connection role. */
export async function healthOf(deps: HealthDeps): Promise<Health> {
  const vai = await vaiOf(deps.pool);
  return { ok: vai === "dat", commit: commitOf(deps.env), env: envOf(deps.env), vai };
}
