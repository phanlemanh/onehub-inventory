// Row migrate-doc-so-duoi-tai (_acceptance/migrate-doc-so-duoi-tai/evals.yaml E8, AC-7): migrate.sh does not decide
// «not applied» from a short read of the ledger. PSQL points at a wrapper that forwards every statement to this lane's
// Postgres and changes only the reply of the ledger read (`select … from public.schema_migrations`), in five kinds
// (the first four written before the code, so-dai after round 1 of grading):
//   nguyen-ven    the real reply
//   rong          empty, every time
//   ba-dong-dau   the first three lines of the real reply, every time
//   rong-mot-lan  empty the first time, the real reply after
//   so-dai        the real reply with PAD_LINES more names, a whole read of a long ledger: a membership check that
//                 pipes the list into `grep -q` dies of SIGPIPE under pipefail and reads «applied» as «not applied»
// HUONG=do (set by _acceptance/migrate-doc-so-duoi-tai/rang/chay.sh, with MIGRATE_SH pointing at the base commit's
// script) asserts what the old script does instead: it applies again the first ledger file missing from the reply.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";
import { describe, expect, it } from "vitest";

import { laneVar, scratchDb } from "./helpers";
import { tempDir } from "../support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const MIGRATE = process.env["MIGRATE_SH"] ?? join(ROOT, "db/scripts/migrate.sh");
const RED = process.env["HUONG"] === "do";
// No default lane (luat-cham-va-bai-do-hong, class C5): a run without DB_LANE or DB_PORT stops here, not on another lane.
const LANE = laneVar("DB_LANE");
const ADMIN_URL =
  process.env["TEST_ADMIN_URL"] ??
  `postgres://postgres:local-only@127.0.0.1:${laneVar("DB_PORT")}/postgres`;
const KINDS = ["nguyen-ven", "rong", "ba-dong-dau", "rong-mot-lan", "so-dai"] as const;
/** About 470 KB of extra names: far past a pipe buffer and grep's first read, so the old check fails every time. */
const PAD_LINES = 5000;
const PAD_TAIL = "x".repeat(80);
type Kind = (typeof KINDS)[number];
/**
 * The psql command db/scripts/psql.sh would run here, so the wrapper reaches the same Postgres as the script under test:
 * PSQL when set (`make ci-db`, CI: the job's own Postgres, whose container is not named after a lane), otherwise the
 * lane's container.
 */
const REAL_PSQL =
  process.env["PSQL"] || `docker exec -i onehub-inventory-db-${LANE} psql -U postgres`;

/** The wrapper: counts every ledger read in $WRAP_DOC, every changed reply in $WRAP_DEM, keeps the reply in $WRAP_TRA. */
const WRAPPER = `#!/usr/bin/env bash
psql_that() { ${REAL_PSQL} "$@"; }
la_so=0
for a in "$@"; do
  if printf '%s' "$a" | tr '\\n' ' ' | grep -qiE 'select[^;]*from public\\.schema_migrations'; then la_so=1; fi
done
[ "$la_so" = 1 ] || exec ${REAL_PSQL} "$@"
echo . >>"$WRAP_DOC"
case "$WRAP_KIEU" in
  rong) echo . >>"$WRAP_DEM"; exit 0 ;;
  ba-dong-dau) echo . >>"$WRAP_DEM"; tra=$(psql_that "$@"); printf '%s\\n' "$tra" | head -3 | tee -a "$WRAP_TRA"; exit 0 ;;
  rong-mot-lan) if [ ! -s "$WRAP_DEM" ]; then echo . >>"$WRAP_DEM"; exit 0; fi ;;
  so-dai)
    echo . >>"$WRAP_DEM"
    tra=$(psql_that "$@")
    them=$(seq -f 'zz_dem_%05g_${PAD_TAIL}' 1 ${PAD_LINES})
    cuoi=$(printf '%s\n' "$tra" | tail -n 1)
    case "$cuoi" in
      "#het "*) n=$(printf '%s' "$cuoi" | cut -d' ' -f2); printf '%s\n' "$tra" | sed '$d'; printf '%s\n' "$them"; echo "#het $((n + ${PAD_LINES}))" ;;
      *) printf '%s\n' "$tra"; printf '%s\n' "$them" ;;
    esac
    exit 0 ;;
esac
exec ${REAL_PSQL} "$@"
`;

const lines = (file: string) =>
  existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : [];

async function ledger(url: string): Promise<string[]> {
  const c = new pg.Client({ connectionString: url });
  await c.connect();
  try {
    return (await c.query("select name from public.schema_migrations order by name")).rows.map(
      (r) => r.name as string,
    );
  } finally {
    await c.end();
  }
}

interface Outcome {
  code: number | null;
  stdout: string;
  stderr: string;
  changed: number;
  reads: number;
  reply: string[];
}

function migrateThrough(db: string, kind: Kind, dir: string): Outcome {
  const wrap = join(dir, "psql");
  const files = {
    WRAP_DEM: join(dir, `${kind}.dem`),
    WRAP_DOC: join(dir, `${kind}.doc`),
    WRAP_TRA: join(dir, `${kind}.tra`),
  };
  writeFileSync(wrap, WRAPPER);
  const r = spawnSync("bash", [MIGRATE, db], {
    env: { ...process.env, DB_LANE: LANE, PSQL: `bash ${wrap}`, WRAP_KIEU: kind, ...files },
    encoding: "utf8",
  });
  return {
    code: r.status,
    stdout: r.stdout,
    stderr: r.stderr,
    changed: lines(files.WRAP_DEM).length,
    reads: lines(files.WRAP_DOC).length,
    reply: lines(files.WRAP_TRA),
  };
}

describe("so-thieu (E8)", () => {
  it("a short ledger read is read again up to three times and never applies a file twice", async () => {
    const db = await scratchDb(`p${process.pid}`, undefined, { prefix: "so_thieu" });
    const dir = tempDir("so-thieu-");
    const faults: string[] = [];
    let ran = 0;
    try {
      const real = await ledger(db.url);
      expect(real.length).toBeGreaterThan(3);
      for (const kind of KINDS) {
        const o = migrateThrough(db.name, kind, dir);
        const after = await ledger(db.url);
        const said = `${kind}: mã ${o.code}\n${o.stdout}${o.stderr}`;
        ran++;
        if (RED) {
          if (kind === "nguyen-ven") continue;
          if (o.changed === 0)
            faults.push(`so-thieu: lệnh bọc không nhận câu đọc của gốc so (${kind})`);
          const first = kind === "so-dai" ? real[0] : real.find((n) => !o.reply.includes(n));
          if (!o.stderr.includes(`lỗi khi áp ${first}`))
            faults.push(`so-thieu: bản gốc so không áp lại — lệnh bọc không phân biệt (${said})`);
          continue;
        }
        expect(after, `${kind}: sổ đổi`).toEqual(real);
        if (kind === "nguyen-ven" || kind === "rong-mot-lan" || kind === "so-dai") {
          expect(o.code, said).toBe(0);
          expect(o.stdout, said).toContain("xong — 0 migration mới");
          if (kind === "rong-mot-lan") {
            expect(o.changed, said).toBe(1);
            expect(o.reads, said).toBeGreaterThanOrEqual(2);
          }
          if (kind === "so-dai") expect(o.changed, said).toBe(1);
        } else {
          expect(o.code, said).not.toBe(0);
          expect(o.stderr, said).toContain("không đọc trọn sổ migration");
          expect(o.changed, said).toBe(3);
          expect(o.stdout, said).not.toContain("đã áp");
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
      await db.drop();
    }
    expect(ran).toBe(KINDS.length);
    expect(faults).toEqual([]);
  }, 300_000);
});

describe.skipIf(RED)("so-rong-that", () => {
  it("a database with no migration yet reads an empty ledger as whole and applies every file", async () => {
    const name = `so_rong_p${process.pid}`;
    const admin = new pg.Client({ connectionString: ADMIN_URL });
    await admin.connect();
    try {
      await admin.query(`drop database if exists ${name} with (force)`);
      await admin.query(`create database ${name}`);
      const r = spawnSync("bash", [MIGRATE, name], {
        env: { ...process.env, DB_LANE: LANE },
        encoding: "utf8",
      });
      const files = readdirSync(join(ROOT, "db/migrations")).filter((f) =>
        /^\d{3}_.*\.sql$/.test(f),
      );
      expect(r.status, r.stderr).toBe(0);
      expect(r.stdout).toContain(`xong — ${files.length} migration mới`);
    } finally {
      await admin.query(`drop database if exists ${name} with (force)`);
      await admin.end();
    }
  }, 300_000);
});
