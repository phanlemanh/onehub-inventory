// Writes the two large-shape files of row NT-C next to this script: npx tsx tests/fixtures/nhap-excel/gia-tri/tao.ts
// Sample data only: [Tên], 0900 000 0xx. This script knows nothing of the marks: what each cell should read as is written
// by hand in dap-an.json. viet.csv and sach.csv are written by hand too.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { xlsxOf, type SheetCell } from "../xlsx-sinh";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROWS = 260;
/** Rows past this one are written in the second batch of 200. */
const FIRST_BATCH = 200;

const BARE: SheetCell[] = [4.1, "4,65", 5, 5.2, "3,9", 6, "4.650"];
const FULL: SheetCell[] = [4100000000, "5,2 tỷ", 3900000000, "4.650.000.000"];
/** The first batch is mostly bare numbers; the second is not, so only the whole file says the column is in billions. */
function priceOf(n: number): SheetCell {
  if (n <= FIRST_BATCH) return n % 8 === 0 ? FULL[(n / 8) % 4]! : BARE[n % 7]!;
  return n % 3 === 0 ? BARE[n % 7]! : 4100000000;
}
const AREAS: SheetCell[] = [75.2, "75,2", 68, "68,5 m²"];
const DAYS: SheetCell[] = [{ date: "2026-11-15" }, "15/11/2026", "07/05", "07/05/26"];
const NOTES = ["Căn góc", "view đường nội khu", "", "căn góc 2 mặt đường"];

const row = (n: number): SheetCell[] => [
  `GT-${String(n).padStart(3, "0")}`,
  priceOf(n),
  AREAS[n % 4]!,
  (n % 3) + 1,
  DAYS[n % 4]!,
  NOTES[n % 4]!,
];
const rows = Array.from({ length: ROWS }, (_, i) => row(i + 1));
/** One cell of data row n (1-based) written another way. */
const put = (n: number, col: number, cell: SheetCell) => {
  rows[n - 1]![col] = cell;
};
const [UNIT, PRICE, AREA, , DAY, NOTE] = [0, 1, 2, 3, 4, 5] as const;

// Repeated units: the same code, one catalog unit written two ways across batches, one new code across batches.
put(10, UNIT, "GT-003");
put(5, UNIT, "op1/S1.01-0501");
put(250, UNIT, "S1.010501");
put(255, UNIT, "gt-007");
put(3, PRICE, "4,2 tỷ");
put(10, PRICE, "4,3 tỷ");
put(5, PRICE, "5,1 tỷ");
put(250, PRICE, "5,3 tỷ");
put(7, PRICE, "6,1 tỷ");
put(255, PRICE, "6,3 tỷ");
// Prices a person is asked about.
put(20, PRICE, { date: "2026-05-08" });
put(30, PRICE, 45);
put(40, PRICE, "500 triệu");
put(45, PRICE, 450);
// Numbers and dates with two readings, or none.
put(48, AREA, "1.250");
put(52, AREA, "1.250,5");
put(205, AREA, 75.125);
put(56, DAY, "13/25");
put(57, DAY, "17/12");
put(58, DAY, "25/12");
// Sample phone numbers and an address in a note: row NT-C reads them as plain words (AC-5 moved to its own row).
put(60, NOTE, "Nhà đẹp, gọi 0900 000 001");
put(70, NOTE, "Số 12 ngõ 34 phố [Tên]");
put(210, NOTE, "Nhà đẹp, gọi 0900.000.002");

writeFileSync(
  join(HERE, "nhieu-lo.xlsx"),
  xlsxOf([
    {
      name: "Bảng hàng",
      rows: [["Mã căn", "Giá chào", "Diện tích", "Phòng ngủ", "Ngày check", "Ghi chú"], ...rows],
    },
  ]),
);
