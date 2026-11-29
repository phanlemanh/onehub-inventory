// Row vai-dang-nhap-khong-dat-lai, E5 (AC-5). The deploy step vai-dang-nhap first checks whether quy_hang_login already
// signs in with LOGIN_DB_PASSWORD, through the pg driver the app uses (loginRoleSignsIn), and sets the password only when
// it does not. This file proves the check on a real Postgres: before the step it says «does not sign in», after the
// step «signs in» with the right password and «does not» with another, and no connection string reads as «does not».
// The role belongs to the whole cluster, so this runs on a cluster of its own (tests/db/rieng-cum.ts).
import { randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// @ts-expect-error — plain .mjs module of the deploy tools, no type declarations
import { loginRoleSignsIn, setLoginRolePassword } from "../../tools/deploy/len-ban.mjs";
import { startOwnCluster, type OwnCluster } from "./rieng-cum";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DB = "vai_dang_nhap_thu";
// Made at run time: letters and digits, 40 long, the shape LOGIN_DB_PASSWORD has; nothing secret is written down.
const PASSWORD = randomBytes(20).toString("hex");

describe("E5 · phép thử đăng nhập của bước vai-dang-nhap trên Postgres thật", () => {
  let cluster: OwnCluster | undefined;

  /** The login role's connection string with `password`, from the host over TCP (scram-sha-256 in the image). */
  function loginEnv(password: string): Record<string, string | undefined> {
    const u = new URL(cluster!.url(DB));
    u.username = "quy_hang_login";
    u.password = password;
    return { LOGIN_DATABASE_URL: u.toString() };
  }

  beforeAll(async () => {
    cluster = await startOwnCluster(ROOT, "vai-dang-nhap-thu");
    const admin = new pg.Client({ connectionString: cluster.url("postgres") });
    await admin.connect();
    await admin.query(`create database ${DB}`);
    await admin.end();
    cluster.migrate(DB);
  }, 180_000);
  afterAll(() => cluster?.remove());

  it("E5 · trước bước: phép thử nói «không vào được» (đối chứng)", async () => {
    expect(await loginRoleSignsIn(loginEnv(PASSWORD))).toBe(false);
  });

  it("E5 · sau bước: «vào được» với đúng mật khẩu, «không» với mật khẩu khác; không có chuỗi nối thì «không»", async () => {
    setLoginRolePassword({
      ...process.env,
      PSQL_DICH: `${cluster!.psqlInside} -U postgres`,
      MIGRATE_DATABASE_URL: `postgres://postgres@127.0.0.1:5432/${DB}`,
      LOGIN_DB_PASSWORD: PASSWORD,
    });
    expect(await loginRoleSignsIn(loginEnv(PASSWORD))).toBe(true);
    expect(await loginRoleSignsIn(loginEnv(`${PASSWORD}x`))).toBe(false);
    expect(await loginRoleSignsIn({})).toBe(false);
  });
});
