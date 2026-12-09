// Fresh scratch database for the browser flow; each test adds its own people so rate limits never meet. The
// register-driven suite (row 1r) gets one test person, signed in once by tests/e2e-db/phien.setup.ts.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { DB_NAME, OUTBOX, SESSION_FILE, TEST_PERSON } from "../../playwright.db.config";
import { scratchDb } from "../db/helpers";
import { seedSampleInventory } from "../db/can-mau";
import { buildSampleContacts, contactTypesOf, phoneList } from "../../src/modules/contacts";
import { buildSampleShareLinks } from "../../src/modules/sharing/sample";
import { batDauCanh } from "./canh-ho-so";
import { donKetQuaCu } from "../e2e/thu-muc-ket-qua";
import { claimRunFolder } from "./don-dung-tam";

export default async function setup(): Promise<void> {
  // The state of _acceptance/ before any test runs: the teardown fails the run if a test wrote into a record.
  batDauCanh();
  // This run's build folder: owned, dead runs swept, deleted at exit (row 1s, AC-8).
  claimRunFolder("onehub-e2e-db", process.env["E2E_DB_RUN"] ?? `${process.pid}`);
  // Results folders of old runs, by the keeping rule of tests/e2e/thu-muc-ket-qua.ts.
  donKetQuaCu();
  const db = await scratchDb(DB_NAME.replace(/^dang_nhap_/, ""));
  // The register-driven suite's test person (row 1r): one test company, all four roles, so every screen opens in its
  // normal state and none in «not allowed».
  const company = (
    await db.owner.query<{ id: string }>(
      "insert into companies (name) values ('[Sàn thử phiên]') returning id",
    )
  ).rows[0]!.id;
  const person = (
    await db.owner.query<{ id: string }>(
      "insert into identity.users (email, name) values ($1, '[Tên] Phiên thử') returning id",
      [TEST_PERSON],
    )
  ).rows[0]!.id;
  await db.owner.query(
    "insert into company_members (company_id, user_id, name, roles) values ($1, $2, '[Tên] Phiên thử', $3)",
    [company, person, ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"]],
  );
  // Row 10: the inventory is the signed-in company's own; the test company holds the sample listings.
  await seedSampleInventory(db.owner, company, { id: person, name: "[Tên] Phiên thử" });
  // Row 13a: the sample contacts, so the region cases of Liên hệ have rows to filter and the long name to cut. Contacts
  // only, no owner link: Bảng hàng of this company stays as it was. Numbers are stored as digits (migration 022).
  const listingIds = (
    await db.owner.query<{ id: string }>(
      "select id from listings where company_id = $1 order by id",
      [company],
    )
  ).rows.map((r) => r.id);
  for (const c of buildSampleContacts({ companyId: company, listingIds }).contacts) {
    const phones = phoneList(c).map((n) => n.replace(/\D/g, ""));
    await db.owner.query(
      `insert into contacts (id, company_id, full_name, contact_types, phones, phone_key, created_by, owner_member)
       values ($1, $2, $3, $4, $5, $6, $7, $7)`,
      [c.id, company, c.fullName, contactTypesOf(c), phones.join(", "), phones[0], person],
    );
  }
  // Row 16: the sample sent links, sent by the test person, so the region cases of Đã gửi have rows to filter, to read
  // again after an error and the long recipient name (80 characters) to cut. Links only: no listing changes.
  const sent = buildSampleShareLinks({ companyId: company, listingIds });
  for (const l of sent.links) {
    await db.owner.query(
      `insert into share_link (id, company_id, sender_id, recipient_name, code, sent_at, open_count, interest_count,
                               last_opened_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        l.id,
        company,
        person,
        l.recipientName ?? null,
        l.code,
        l.sentAt,
        l.openCount,
        l.interestCount,
        l.lastOpenedAt ?? null,
      ],
    );
    for (const [position, listingId] of (sent.includes.get(l.id) ?? []).entries())
      await db.owner.query(
        `insert into share_link_listing (share_link_id, listing_id, company_id, position)
         values ($1, $2, $3, $4)`,
        [l.id, listingId, company, position],
      );
  }
  // A few words of the company's own layer (row 7e), so the region cases of «Tuỳ chỉnh của sàn» have rows to read:
  // one label as long as a label may be. Test data only; no other test reads this company's layer.
  for (const [concept, words] of [
    ["LastConfirmedAt", "Lần gần nhất đầu chủ gọi lại chủ nhà xác"],
    ["BedroomsTotal", "Số phòng ngủ"],
    ["LivingArea", "Diện tích thông thuỷ"],
  ])
    await db.owner.query(
      "insert into company_labels (company_id, concept, label) values ($1, $2, $3)",
      [company, concept, words],
    );
  // Three pending units, the part the region cases open (`vao_vung` in design/screens.yaml): two short codes with
  // digits for «lọc đầu cột», one as long as a code may be (80) for «chữ dài». No unit column is added to Bảng hàng.
  for (const code of [
    "A-101",
    "A-102",
    "Căn góc toà Ngọc Lan tầng hai mươi, hướng đông nam, nhìn ra hồ điều hoà — B-2025",
  ])
    await db.owner.query(
      "insert into company_pending_units (company_id, raw_code) values ($1, $2)",
      [company, code],
    );
  await db.owner.end();
  rmSync(SESSION_FILE, { force: true });
  mkdirSync(dirname(OUTBOX), { recursive: true });
  writeFileSync(OUTBOX, "");
}
