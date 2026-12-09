// Roadmap row 12 (them-can), three joins that wait for rows not yet on main (plan steps A5, A6, A7, supervisor's order
// G-2911-129: a «join later» note does not count as closed, a machine holds it). Each watch reads the committed
// migrations and stays green while the other row's table or column is not there; the day it arrives, the watch turns
// red and says what row 12 owes:
// - row 19b's `price_set_at`: its tests of writing price_set_at gain one cell, «tạo tin tay», calling the add door of
//   row 12 (POST /api/v1/listings) and checking price_set_at is set when a price is given. Row 19b is on main with its
//   migration 024, and the cell lua-ghi-tao-tin-tay of tests/db/lich-su-muc-thue-phi.db.test.ts now measures it: that
//   watch is paid;
// - row 3c's `listing_events`: adding a listing and moving it to another unit write their events in it. Row 3c brings
//   its migration 030, and two cells of tests/db/lich-su-cua-can.db.test.ts now measure it — tao-tin-tay-mot-viec (the
//   hand-made add writes one typed «Tạo lần chào») and the `unit` path of duong-ghi-102-o (moving to another unit
//   writes «Đổi thông tin» on the unit): that watch is paid;
// - row 15's `unit_photos`: its photos follow a pending unit when the pending unit is matched, not when one listing is
//   moved off it to a catalog unit (row 12, AC-8, migration 025) — someone decides whether they follow then too
//   (supervisor's order G-2911-134, point 4a);
// - row 15's ready-to-list rule (`readyToList`, src/modules/listings/ready.ts): after adding a unit, the record's part
//   «Sẵn sàng bán / Còn thiếu» lists exactly what that rule says is missing (plan B4, AC-13, E19). Row 15 is on main
//   since #204, and E19 now measures it: that watch is paid.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const MIGRATIONS = join(__dirname, "..", "db", "migrations");
const LISTINGS = join(__dirname, "..", "src", "modules", "listings");
const READY_OWE =
  "nối «Còn thiếu» sau khi thêm căn của them-can (B4, AC-13, E19) với luật readyToList của hàng 15: phần «Sẵn sàng bán / Còn thiếu» ở vị trí thứ tư của khuôn, các mục trùng từng mục với readyToList";

/** What the watch says of the listings module: one line when row 15's ready-to-list rule is there. */
function watchReady(dir: string): string[] {
  const file = join(dir, "ready.ts");
  return existsSync(file) && /export function readyToList\b/.test(readFileSync(file, "utf8"))
    ? [`hàng 15 đã vào — ${READY_OWE}`]
    : [];
}

const PRICE_SET_AT_OWE =
  "thêm ô «tạo tin tay» của them-can (A7) vào bài mười lối ghi price_set_at của 19b: gọi POST /api/v1/listings có giá và khẳng định price_set_at được đặt";
const FEE_TEST = join(__dirname, "db", "lich-su-muc-thue-phi.db.test.ts");
const HISTORY_TEST = join(__dirname, "db", "lich-su-cua-can.db.test.ts");

/** The committed migrations as one text, in file order. */
function migrationsText(dir: string): string {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(dir, f), "utf8"))
    .join("\n");
}

/** What the watch says of a migrations folder: one line when row 19b's price_set_at is there. */
function watchPriceSetAt(dir: string): string[] {
  return /\bprice_set_at\b/.test(migrationsText(dir))
    ? [`hàng 19b đã vào — ${PRICE_SET_AT_OWE}`]
    : [];
}

const JOINS = [
  {
    row: "3c",
    found: /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?listing_events\b/i,
    owe: "nối «Tạo lần chào» và «Gắn sang căn khác» của them-can (A6) vào sổ lịch sử listing_events của 3c",
  },
  {
    row: "15",
    found: /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?unit_photos\b/i,
    owe: "quyết ảnh có đi theo khi gắn tin sang căn Danh mục không (them-can AC-8 × hàng 15)",
  },
] as const;

/** What the watches say of a migrations folder: one line per join whose other row has arrived. */
function watchJoins(dir: string): string[] {
  const text = migrationsText(dir);
  return JOINS.filter((j) => j.found.test(text)).map((j) => `hàng ${j.row} đã vào — ${j.owe}`);
}

describe("canh noi (them-can A5, A6, A7)", () => {
  it("red on a copy: row 19b's price_set_at names the cell row 12 owes", () => {
    const dir = tempDir("canh-noi-19b-");
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(
      join(dir, "099_gia_dat_luc.sql"),
      "alter table listings add column price_set_at timestamptz;\n",
    );
    expect(watchPriceSetAt(dir)).toEqual([`hàng 19b đã vào — ${PRICE_SET_AT_OWE}`]);
  });

  it("red on a copy: row 3c's listing_events names the events row 12 owes", () => {
    const dir = tempDir("canh-noi-3c-");
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(
      join(dir, "099_lich_su.sql"),
      "create table listing_events (id uuid primary key);\n",
    );
    expect(watchJoins(dir)).toEqual([`hàng 3c đã vào — ${JOINS[0].owe}`]);
  });

  it("red on a copy: row 15's unit_photos asks whether photos follow a moved listing", () => {
    const dir = tempDir("canh-noi-15-");
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(join(dir, "099_anh.sql"), "create table unit_photos (id uuid primary key);\n");
    // The planted table adds exactly row 15's line to what the committed migrations already say (row 3c's paid join).
    expect(watchJoins(dir)).toEqual([
      ...watchJoins(MIGRATIONS),
      `hàng 15 đã vào — ${JOINS[1].owe}`,
    ]);
  });

  it("green today: row 15's unit_photos is not in the committed migrations", () => {
    // Row 3c's listing_events is in (migration 030): its line is the paid join below, and no other row has arrived.
    expect(watchJoins(MIGRATIONS)).toEqual([`hàng 3c đã vào — ${JOINS[0].owe}`]);
  });

  it("paid: row 3c's listing_events is in and two cells measure the add and the move against it", () => {
    // Row 3c reached the tree with migration 030: the watch names the join, and the cells are the join, not a note.
    expect(watchJoins(MIGRATIONS)).toContain(`hàng 3c đã vào — ${JOINS[0].owe}`);
    const history = readFileSync(HISTORY_TEST, "utf8");
    const start = history.indexOf('describe("tao-tin-tay-mot-viec"');
    expect(start, "the cell tao-tin-tay-mot-viec is in the 3c test").toBeGreaterThan(-1);
    const add = history.slice(start, history.indexOf("\n});", start));
    expect(add).toMatch(/await e\.add\("LA", /);
    expect(add).toMatch(/\["Created", \{ source: "Typed" \}, e\.w\.id\.LA, \["ListAgent"\]\]/);
    const unit = history.slice(history.indexOf('path: "unit"'));
    expect(unit, "the unit path of duong-ghi-102-o").toMatch(
      /^path: "unit",[\s\S]*?want: \(l, c\) => \(\{ kind: "DetailsChanged", key: "unit"/,
    );
  });

  it("paid: row 19b's price_set_at is in and lua-ghi-tao-tin-tay measures the hand-made add against it", () => {
    // Row 19b reached main with migration 024: the watch names the join, and the cell is the join, no longer a note.
    expect(watchPriceSetAt(MIGRATIONS)).toEqual([`hàng 19b đã vào — ${PRICE_SET_AT_OWE}`]);
    const fee = readFileSync(FEE_TEST, "utf8");
    expect(fee).toMatch(/adds\.add\(send\(`\$\{ORIGIN\}\/api\/v1\/listings`, "POST"/);
    const start = fee.indexOf('it("lua-ghi-tao-tin-tay');
    expect(start, "the cell lua-ghi-tao-tin-tay is in the 19b test").toBeGreaterThan(-1);
    const body = fee.slice(start, fee.indexOf("}, 120_000);", start));
    expect(body).toMatch(/await add\("LA", body\)/);
    expect(body).toMatch(/after >= t0 && after <= t1/);
  });

  it("red on a copy: row 15's readyToList names the «Còn thiếu» join row 12 owes", () => {
    const dir = tempDir("canh-noi-ready-");
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "ready.ts"),
      "export function readyToList() {\n  return { ready: true, missing: [] };\n}\n",
    );
    expect(watchReady(dir)).toEqual([`hàng 15 đã vào — ${READY_OWE}`]);
  });

  it("paid: row 15's readyToList is in and E19 measures the saved listing against it", () => {
    // Row 15 reached main (#204): the watch names the join, and the E19 test is the join, no longer a «chờ nối» note.
    expect(watchReady(LISTINGS)).toEqual([`hàng 15 đã vào — ${READY_OWE}`]);
    const e19 = readFileSync(join(__dirname, "e2e-db", "them-can.spec.ts"), "utf8");
    const body = e19.slice(e19.indexOf('test("con thieu sau khi luu"'));
    expect(body.slice(0, body.indexOf("\n});"))).toMatch(/savedReadiness\(/);
    expect(e19).not.toMatch(/cho noi hang 15/);
  });
});
