// The company of row VP11-2's database tests (chuan-hoa-tuy-chinh, chuan-hoa-vai): one person per role, the sample
// inventory, and one item in each part of the company layer, written as the database owner. People sign in through the
// shared sign-in function of row 9b (dang-nhap-vai.ts); this file keeps each role's browser state.
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Browser } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../playwright.db.config";
import type { Role } from "../../src/generated/ontology";
import { seedSampleInventory } from "../db/can-mau";
import { ROLES, signInWithCode } from "./dang-nhap-vai";

const RUN = process.env["E2E_DB_RUN"] ?? `${process.pid}`;

export const CHUAN_HOA_COMPANY = "[Sàn thử chuẩn hoá lát 2]";

/** The person of this file who holds one role and nothing else. */
export const chuanHoaPerson = (role: Role) => ({
  name: `[Tên] Chuẩn hoá ${role}`,
  email: `chuan-hoa-2-${role.toLowerCase()}-${RUN}@example.test`,
});

/** Where one role's browser state is kept, outside the repository. */
export const chuanHoaState = (role: Role) =>
  join(tmpdir(), `onehub-e2e-db-chuan-hoa-2-${role}-${RUN}.json`);

/** Names of the layer items the company starts with, one per part that edits in the cell. */
export const LAYER_SEED = {
  label: "[Nhãn] Căn",
  field: "Hướng ban công",
  otherField: "Loại sổ",
  choiceField: "Hạng căn",
  choices: ["A", "B"],
  aliasRaw: "dang ban",
  template: "[Mẫu] Bảng tháng 11",
} as const;

/** One query as the database owner. */
export async function owner<T>(text: string, values: unknown[] = []): Promise<T[]> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    return (await db.query(text, values)).rows as T[];
  } finally {
    await db.end();
  }
}

/** Makes the company, its people, its inventory and its layer items. Call once per run. */
export async function makeChuanHoaCompany(): Promise<string> {
  const db = new pg.Client({ connectionString: DB_URL });
  await db.connect();
  try {
    const id = (
      await db.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
        CHUAN_HOA_COMPANY,
      ])
    ).rows[0]!.id;
    for (const role of ROLES) {
      const p = chuanHoaPerson(role);
      const user = (
        await db.query<{ id: string }>(
          "insert into identity.users (email, name) values ($1, $2) returning id",
          [p.email, p.name],
        )
      ).rows[0]!.id;
      await db.query(
        "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
        [id, user, p.name, [role]],
      );
    }
    await seedSampleInventory(db, id);
    await db.query(
      "insert into company_labels (company_id, concept, label) values ($1, 'Unit', $2)",
      [id, LAYER_SEED.label],
    );
    const field = (
      code: string,
      name: string,
      kind: string,
      options: readonly string[],
      at: number,
    ) =>
      db.query(
        `insert into company_fields (company_id, code, name, kind, options, position)
         values ($1, $2, $3, $4, $5::jsonb, $6)`,
        [id, code, name, kind, JSON.stringify(options), at],
      );
    await field("huong_ban_cong", LAYER_SEED.field, "text", [], 1);
    await field("loai_so", LAYER_SEED.otherField, "text", [], 2);
    await field("hang_can", LAYER_SEED.choiceField, "single_select", LAYER_SEED.choices, 3);
    await db.query(
      `insert into company_value_aliases (company_id, field, raw, raw_fold, value)
       values ($1, 'Listing.standardStatus', $2, $2, 'Active')`,
      [id, LAYER_SEED.aliasRaw],
    );
    await db.query(
      `insert into company_import_templates (company_id, name, signature, columns)
       values ($1, $2, array['ma can', 'gia'], '[{"skip":true},{"skip":true}]'::jsonb)`,
      [id, LAYER_SEED.template],
    );
    return id;
  } finally {
    await db.end();
  }
}

/** Signs every role in once and keeps its browser state. */
export async function keepChuanHoaSessions(browser: Browser): Promise<void> {
  for (const role of ROLES) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await signInWithCode(page, chuanHoaPerson(role).email);
    await context.storageState({ path: chuanHoaState(role) });
    await context.close();
  }
}
