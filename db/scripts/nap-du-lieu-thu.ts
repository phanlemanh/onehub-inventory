// Loads the trial data (tests/db/du-lieu-thu.ts) into the one trial company «[MAU] Sàn trải nghiệm», so the owner can
// try every feature on staging. A second run adds nothing. The guide is docs/van-hanh/du-lieu-thu.md.
//
// Two connections, never printed: the table owner makes the company, its people and the shared catalog rows; every
// company row goes through withCompany on the app's login role, as the member it belongs to (SP-1). On a lane:
// DB=<database> with DB_PORT (after `make db-login`). On a hosted database: MIGRATE_DATABASE_URL and DATABASE_URL from
// the owner's shell, and DU_LIEU_THU_DU_AN, the staging project id: a hosted run whose strings are not on that project
// is refused before it connects, so production is never loaded. A run that names both, DB and MIGRATE_DATABASE_URL, is
// refused too: it would write to one of two places without saying which. DU_LIEU_THU_EMAIL, when set, is the owner's own address: it becomes a company admin of the trial
// company. It is typed for the run only and printed masked.
//
//   make du-lieu-thu KHO=1                    (dry run: counts per kind, no connection)
//   make du-lieu-thu DB=onehub_dev            (DB_PORT, default 5560)
//   MIGRATE_DATABASE_URL=… DATABASE_URL=… DU_LIEU_THU_DU_AN=… DU_LIEU_THU_EMAIL=… make du-lieu-thu
import pg from "pg";

import { LABELS, type ConceptCode } from "@/generated/labels";

import {
  KIND_NAMES,
  TRIAL_COMPANY,
  TRIAL_KINDS,
  assertStaging,
  buildTrialPlan,
  loadTrialData,
  maskEmail,
  planCounts,
  readOwnerEmail,
} from "../../tests/db/du-lieu-thu";

const DRY_COMPANY = "00000000-0000-4000-8000-000000000000";

function dryRun(ownerEmail: string | null): void {
  const counts = planCounts(
    buildTrialPlan(DRY_COMPANY, { listAgent: DRY_COMPANY, keeperId: () => DRY_COMPANY }),
  );
  console.log(`chạy khô — ${TRIAL_COMPANY}, không nối cơ sở dữ liệu nào:`);
  for (const k of TRIAL_KINDS) console.log(`  ${KIND_NAMES[k]}: ${counts[k]}`);
  console.log(
    ownerEmail ? `  quản trị sàn thêm: ${maskEmail(ownerEmail)}` : "  không có DU_LIEU_THU_EMAIL",
  );
}

async function main() {
  const ownerEmail = readOwnerEmail(process.env["DU_LIEU_THU_EMAIL"]);
  if (process.argv.includes("--kho")) return dryRun(ownerEmail);
  const db = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const hostedOwner = process.env["MIGRATE_DATABASE_URL"];
  const hostedLogin = process.env["DATABASE_URL"];
  // Two places to write named at once: a lane database and a hosted one. Refuse before connecting rather than pick one.
  if (db && hostedOwner)
    throw new Error(
      `từ chối: có cả DB lẫn MIGRATE_DATABASE_URL — hai nơi ghi khác nhau; bỏ một trong hai rồi chạy lại (DB=${db})`,
    );
  if (hostedOwner ? !hostedLogin : !db || !/^[a-z0-9_]+$/.test(db))
    throw new Error(
      "cách dùng: nap-du-lieu-thu.ts <cơ sở dữ liệu> (chữ thường, số, _), hoặc MIGRATE_DATABASE_URL cùng DATABASE_URL; --kho để chạy khô",
    );
  if (hostedOwner) assertStaging(process.env["DU_LIEU_THU_DU_AN"], hostedOwner, hostedLogin!);
  const port = process.env["DB_PORT"] ?? "5560";
  const lane = (who: string) => `postgres://${who}:local-only@127.0.0.1:${port}/${db}`;
  const owner = new pg.Client({ connectionString: hostedOwner ?? lane("postgres") });
  await owner.connect();
  const login = new pg.Pool({
    connectionString: hostedOwner ? hostedLogin : lane("quy_hang_login"),
    max: 2,
  });
  try {
    const r = await loadTrialData(owner, login, { ownerEmail });
    console.log(`${TRIAL_COMPANY}: thêm mới / đã có`);
    for (const k of TRIAL_KINDS) console.log(`  ${KIND_NAMES[k]}: ${r.added[k]} / ${r.existed[k]}`);
    if (ownerEmail)
      console.log(
        `  ${maskEmail(ownerEmail)}: ${(r.ownerRoles ?? []).map((role) => LABELS[role as ConceptCode]?.pref ?? role).join(", ")}`,
      );
  } finally {
    await owner.end();
    await login.end();
  }
}

main().catch((err) => {
  console.error("nap-du-lieu-thu:", err instanceof Error ? err.message : err);
  process.exit(1);
});
