// Where a database script writes: a lane database named by DB (with DB_PORT), or a hosted database from
// MIGRATE_DATABASE_URL with DATABASE_URL. One rule for every write script that reads both, `make du-lieu-thu`,
// `make tin-rao-doc-lai` and `make nap-danh-muc`: a run that names both is refused before any connection, so a hosted string left in the shell
// never takes a run meant for a lane, and a lane name never hides behind it. Strings are returned, never printed.

const LANE_NAME = /^[a-z0-9_]+$/;

export interface WriteTarget {
  /** The table owner's connection string. */
  ownerUrl: string;
  /** The app's login role connection string. */
  loginUrl: string;
  /** True for MIGRATE_DATABASE_URL with DATABASE_URL, false for a lane database. */
  hosted: boolean;
}

export interface WriteTargetInput {
  /** The script's name as its lines print it, for the usage line. */
  script: string;
  /** The lane database name given on the command line, if any. */
  db: string | undefined;
  /** The process environment, read for MIGRATE_DATABASE_URL, DATABASE_URL and DB_PORT. */
  env: Readonly<Record<string, string | undefined>>;
  /** Words added to the usage line, such as the script's own flags. */
  usageTail?: string;
}

/** The two connection strings a write script uses; throws, before any connection, when the run is ambiguous or unusable. */
export function writeTarget({ script, db, env, usageTail = "" }: WriteTargetInput): WriteTarget {
  const hostedOwner = env["MIGRATE_DATABASE_URL"] || undefined;
  const hostedLogin = env["DATABASE_URL"] || undefined;
  if (db && hostedOwner)
    throw new Error(
      `từ chối: có cả DB lẫn MIGRATE_DATABASE_URL — hai nơi ghi khác nhau; bỏ một trong hai rồi chạy lại (DB=${db})`,
    );
  if (hostedOwner ? !hostedLogin : !db || !LANE_NAME.test(db))
    throw new Error(
      `cách dùng: ${script} <cơ sở dữ liệu> (chữ thường, số, _), hoặc MIGRATE_DATABASE_URL cùng DATABASE_URL${usageTail}`,
    );
  if (hostedOwner) return { ownerUrl: hostedOwner, loginUrl: hostedLogin!, hosted: true };
  const port = env["DB_PORT"] ?? "5560";
  const lane = (who: string) => `postgres://${who}:local-only@127.0.0.1:${port}/${db}`;
  return { ownerUrl: lane("postgres"), loginUrl: lane("quy_hang_login"), hosted: false };
}
