// Roadmap row 12 (them-can), two joins that wait for rows not yet on main (plan steps A6 and A7, supervisor's order
// G-2911-129: a «join later» note does not count as closed, a machine holds it). Each watch reads the committed
// migrations and stays green while the other row's table or column is not there; the day it arrives, the watch turns
// red and says what row 12 owes:
// - row 19b's `price_set_at`: its ten-way test of writing price_set_at gains one cell, «tạo tin tay», calling the add
//   door of row 12 (POST /api/v1/listings) and checking price_set_at is set when a price is given;
// - row 3c's `listing_events`: adding a listing and moving it to another unit write their events in it.
import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const MIGRATIONS = join(__dirname, "..", "db", "migrations");

const JOINS = [
  {
    row: "19b",
    found: /\bprice_set_at\b/,
    owe: "thêm ô «tạo tin tay» của them-can (A7) vào bài mười lối ghi price_set_at của 19b: gọi POST /api/v1/listings có giá và khẳng định price_set_at được đặt",
  },
  {
    row: "3c",
    found: /create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?listing_events\b/i,
    owe: "nối «Tạo lần chào» và «Gắn sang căn khác» của them-can (A6) vào sổ lịch sử listing_events của 3c",
  },
] as const;

/** What the watches say of a migrations folder: one line per join whose other row has arrived. */
function watchJoins(dir: string): string[] {
  const text = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(dir, f), "utf8"))
    .join("\n");
  return JOINS.filter((j) => j.found.test(text)).map((j) => `hàng ${j.row} đã vào — ${j.owe}`);
}

describe("canh noi (them-can A6, A7)", () => {
  it("red on a copy: row 19b's price_set_at names the cell row 12 owes", () => {
    const dir = tempDir("canh-noi-19b-");
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(
      join(dir, "099_gia_dat_luc.sql"),
      "alter table listings add column price_set_at timestamptz;\n",
    );
    expect(watchJoins(dir)).toEqual([`hàng 19b đã vào — ${JOINS[0].owe}`]);
  });

  it("red on a copy: row 3c's listing_events names the events row 12 owes", () => {
    const dir = tempDir("canh-noi-3c-");
    cpSync(MIGRATIONS, dir, { recursive: true });
    writeFileSync(
      join(dir, "099_lich_su.sql"),
      "create table listing_events (id uuid primary key);\n",
    );
    expect(watchJoins(dir)).toEqual([`hàng 3c đã vào — ${JOINS[1].owe}`]);
  });

  it("green today: neither row is in the committed migrations", () => {
    expect(watchJoins(MIGRATIONS)).toEqual([]);
  });
});
