// Writes the test files of row 11 (nhap-excel). The writer is NOT the reader: .xlsx files are zipped with fflate from
// XML written here (shared strings, numbers, Excel date serials, several sheets), not by read-excel-file. Sample data
// only: [Tên], 0900 000 0xx. Run: node tests/fixtures/nhap-excel/tao.mjs (rewrites the files next to this script).
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { zipSync, strToU8 } from "fflate";

const HERE = dirname(fileURLToPath(import.meta.url));
// Escapes text for an XML text node or attribute value: the sheet name goes inside name="…".
const esc = (s) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
const col = (i) =>
  i < 26 ? String.fromCharCode(65 + i) : col(Math.floor(i / 26) - 1) + col(i % 26);

/**
 * A cell: string → shared string; number → number; {date: "YYYY-MM-DD"} → Excel serial with a date style;
 * {error: "#REF!"} → a formula whose cached value is that error (row NT-A). A sheet may list merged ranges ("A1:S1").
 */
function xlsx(sheets) {
  const strings = [];
  const sid = (s) => {
    let i = strings.indexOf(s);
    if (i < 0) i = strings.push(s) - 1;
    return i;
  };
  const sheetXml = sheets.map(({ rows, merges = [] }) => {
    const body = rows
      .map((row, r) => {
        const cells = row
          .map((v, c) => {
            const ref = `${col(c)}${r + 1}`;
            if (v === null || v === "") return "";
            if (typeof v === "number") return `<c r="${ref}"><v>${v}</v></c>`;
            if (typeof v === "object" && v.error)
              return `<c r="${ref}" t="e"><f>Z9999/0</f><v>${esc(v.error)}</v></c>`;
            if (typeof v === "object" && v.date) {
              const days = (Date.parse(`${v.date}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 86400000;
              return `<c r="${ref}" s="1"><v>${days}</v></c>`;
            }
            return `<c r="${ref}" t="s"><v>${sid(String(v))}</v></c>`;
          })
          .join("");
        return `<row r="${r + 1}">${cells}</row>`;
      })
      .join("");
    const merged = merges.length
      ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>`
      : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData>${merged}</worksheet>`;
  });
  const files = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/><Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="0"/><fonts count="1"><font/></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>`,
  };
  sheetXml.forEach((x, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = x));
  files["xl/sharedStrings.xml"] =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">${strings.map((s) => `<si><t xml:space="preserve">${esc(s)}</t></si>`).join("")}</sst>`;
  const u8 = {};
  for (const [k, v] of Object.entries(files)) u8[k] = strToU8(v);
  return zipSync(u8);
}

// Clean file: standard headers, catalog codes, money as numbers, a confirmation date as an Excel date.
const GON = [
  ["Mã căn", "Toà", "Giá chào", "Trạng thái", "Ngày check"],
  ["S1.01-0905", "Sapphire 1", 4650000000, "Đang bán", { date: "2026-11-15" }],
  ["S1.01-0906", "Sapphire 1", 3900000000, "Tạm ngừng", { date: "2026-11-14" }],
  ["SA5-12.08", "Sapphire 5", 5100000000, "Đang bán", ""],
];
// Dirty file: abbreviations, mixed accents, prices as words, eight code forms, two columns to one target, an owner
// column, a repeated unit, an empty line between rows, a second sheet the import does not read.
const BAN = [
  ["Mã căn", "Block", "DT", "PN", "Giá KBP", "Giá", "TT", "View", "SĐT chủ"],
  ["S1.01-0905", "Sapphire 1", 75.2, 2, "4,65 tỷ", "", "còn", "biển", "0900 000 001"],
  ["SA5-12.08", "Sapphire 5", 68, 2, "3ty9", "", "cọc", "phố", "0900 000 002"],
  [],
  ["R2.11-1503", "Ruby 2", 55, 1, "thoả thuận", "", "con", "", "0900 000 003"],
  ["S1.01-0905", "Sapphire 1", 75.2, 2, "4700tr", "", "còn", "Biển", "0900 000 004"],
];
const BAN2 = [
  BAN[0],
  ["S1.01-0906", "Sapphire 1", 70, 2, "4,1 tỷ", "", "giữ chỗ", "biển", "0900 000 005"],
  ["SA5-12.09", "Sapphire 5", 68, 2, "3ty8", "", "còn", "phố", "0900 000 006"],
];
const csv = (rows, sep) =>
  rows
    .map((r) =>
      r
        .map((v) => {
          const s = typeof v === "object" && v ? v.date : String(v ?? "");
          return /["\n\r,;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(sep),
    )
    .join("\r\n") + "\r\n";

writeFileSync(
  join(HERE, "gon.xlsx"),
  xlsx([
    { name: "Bảng hàng", rows: GON },
    { name: "Ghi chú", rows: [["[Tên]"]] },
    { name: "Đã bán", rows: [["Mã căn"], ["X-1"]] },
  ]),
);
writeFileSync(join(HERE, "ban.xlsx"), xlsx([{ name: "Sheet1", rows: BAN }]));
writeFileSync(join(HERE, "ban-2.xlsx"), xlsx([{ name: "Sheet1", rows: BAN2 }]));
// Google Sheet «Tải xuống → .csv»: comma, UTF-8 without BOM.
writeFileSync(
  join(HERE, "sheet.csv"),
  csv([...GON.slice(0, 3), ["Q-1", "Toà, có phẩy", 1, "Ghi\nhai dòng", ""]], ","),
);
// Excel set to Vietnamese «CSV UTF-8»: semicolon, byte order mark.
writeFileSync(join(HERE, "excel-vn.csv"), "﻿" + csv(GON, ";"));
// A password-protected workbook is a compound file, not a zip: the first eight bytes are enough for the reader.
writeFileSync(
  join(HERE, "khoa.xlsx"),
  Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0]),
);
writeFileSync(join(HERE, "hong.xlsx"), Buffer.from("PK\u0003\u0004 not really a zip"));

// Row NT-A (nap-tep-doc-dung-hinh-dang, AC-8): the shape of a broker's real workbook, sample data only. Three sheets; the
// units are on the third, under a title row, a blank row and a group row with merged cells; formula errors in seven
// columns; the second sheet has the same header. Its answer key is the «hinh_dang» block of dap-an.json. It lives in
// hinh-dang/, out of the folder case (15) of tests/nhap-tep-qua-nhieu-dong.test.ts reads, until the owner rules on that
// case's wording (G-1012-12).
const HINH_DANG_TOP = [
  ["QUỸ HÀNG DỰ ÁN [Tên] — CẬP NHẬT 01/12"],
  [],
  ["Mã căn", "", "", "", "", "", "", "", "Diện tích (m²)", "", "Giá"],
  [
    "",
    "Toà",
    "Tầng",
    "Loại căn",
    "PN",
    "WC",
    "Hướng",
    "View",
    "Thông thủy",
    "Tim tường",
    "Giá chào",
    "Đơn giá",
    "Giá thuê",
    "Trạng thái",
    "Ngày check",
    "Đầu chủ",
    "SĐT chủ",
    "Ghi chú",
    "Nguồn",
  ],
];
const HINH_DANG_MERGES = ["A1:S1", "A3:A4", "I3:J3", "K3:M3"];
const HUONG = ["Đông Nam", "Tây Bắc", "Đông", "Nam"];
const TRANG_THAI = ["Đang bán", "Tạm ngừng", "Đang bán", "Đã cọc"];
/** One unit row: every cell has a value, so a lost cell shows as one cell fewer. */
const unitRow = (i) => {
  const tang = (i % 30) + 1;
  const tt = 50 + (i % 40);
  return [
    `Q-${String(i).padStart(4, "0")}`,
    `Toà ${"ABC"[i % 3]}`,
    tang,
    `${(i % 3) + 1}PN`,
    (i % 3) + 1,
    (i % 2) + 1,
    HUONG[i % 4],
    i % 2 ? "Hồ" : "Phố",
    tt,
    tt + 4,
    2000000000 + i * 1000000,
    Math.round((2000000000 + i * 1000000) / tt),
    15000000 + i * 1000,
    TRANG_THAI[i % 4],
    { date: `2026-11-${String((i % 28) + 1).padStart(2, "0")}` },
    "[Tên]",
    `0900 000 ${String(i % 100).padStart(3, "0")}`,
    i % 5 ? "Căn góc" : "Nội thất cơ bản",
    "Chủ nhà",
  ];
};
// Data row n (1-based) of the units sheet → the error its cell holds, by column.
const HINH_DANG_ERRORS = {
  10: [10, "#REF!"],
  20: [11, "#DIV/0!"],
  30: [14, "#VALUE!"],
  40: [0, "#N/A"],
  50: [17, "#NAME?"],
  60: [9, "#NUM!"],
  70: [12, "#NULL!"],
};
const quyHang = Array.from({ length: 1500 }, (_, k) => {
  const row = unitRow(k + 1);
  const e = HINH_DANG_ERRORS[k + 1];
  if (e) row[e[0]] = { error: e[1] };
  return row;
});
const daBan = Array.from({ length: 40 }, (_, k) => unitRow(2001 + k));
writeFileSync(
  join(HERE, "hinh-dang", "nhieu-trang.xlsx"),
  xlsx([
    { name: "Hướng dẫn", rows: [["Cách điền"], ["Mỗi dòng một căn, không để trống mã căn."]] },
    { name: "Đã bán T11", rows: [...HINH_DANG_TOP, ...daBan], merges: HINH_DANG_MERGES },
    { name: "Quỹ hàng", rows: [...HINH_DANG_TOP, ...quyHang], merges: HINH_DANG_MERGES },
  ]),
);

// Row NT-B: a file of the real file's shape (19 columns, a side sheet with broken headers), fake data only.
const GHEP_HEADERS = [
  "",
  "Khu",
  "mã dãy",
  "Mã căn",
  "Loại căn",
  "diện tích",
  "Giá gốc (HDMB)",
  "Giá bán",
  "Phí CN",
  "Tình trạng căn",
  "LÀM SỔ CHƯA",
  "Có ảnh chưa",
  "Ngày nhập",
  "Loại",
  "SĐT 2",
  "SĐT",
  "TÊN",
  "Ngân hàng",
  "Xác nhận chủ nhà",
];
const KHU = ["VT", "AD", "TĐ", "PB"];
const LOAI_CAN = ["LK", "LK", "LK", "SH", "LK-XK", "LK GÓC", "SL", "TL"];
const PHI = ["N", "N", "N", "N", "BP", "N", "bp"];
const HOAN_THIEN = ["T", "T", "T", "HT5T", "HT2T", "ht5t", "HT3T", "T", "Đã bán"];
const SO = ["chưa sổ", "ĐLS", "có sổ", "ĐLS T12/24", "CHƯA SỔ", "đls"];
const ANH = ["chưa có ảnh", "có ảnh", "chưa có ảnh", "k có ảnh", "có video"];
const ghepRow = (k) => {
  const khu = KHU[k % 4];
  // 28 rows of townhouses (4 subdivisions × 7): a single-choice field within the 30-option cap (Hỏi-2 of NT-B).
  const day = `${khu}${(k % 7) + 1}`;
  const can = `${day}-${String((Math.floor(k / 28) % 80) + 1).padStart(2, "0")}`;
  return [
    k,
    khu,
    day,
    can,
    LOAI_CAN[k % LOAI_CAN.length],
    [60, 75, 54, 90, 120][k % 5],
    [9, 11, 8, 10.5, 14][k % 5],
    [13, 12.5, 15, 17, 22][k % 5],
    PHI[k % PHI.length],
    HOAN_THIEN[k % HOAN_THIEN.length],
    SO[k % SO.length],
    ANH[k % ANH.length],
    { date: `2026-0${(k % 9) + 1}-${String((k % 27) + 1).padStart(2, "0")}` },
    (k % 4) + 1,
    k % 6 === 0 ? `0900 000 0${String((k + 50) % 100).padStart(2, "0")}` : "",
    `0900 000 0${String(k % 100).padStart(2, "0")}`,
    "[Tên]",
    k % 3 === 0 ? "Ngân hàng A" : "",
    k % 5 === 0 ? "đã xác nhận" : "",
  ];
};
// The sheet with the units (the one the machine opens) has two broken headers; the small sheet beside it has the same
// shape with every name (AC-3: «tên lấy từ trang Trang tính2»).
const ghepMain = Array.from({ length: 1515 }, (_, k) => ghepRow(k + 1));
const ghepSide = Array.from({ length: 120 }, (_, k) => ghepRow(k + 1));
const GHEP_BROKEN_HEADERS = GHEP_HEADERS.map((h, i) => (i === 1 ? "" : i === 7 ? "11.5" : h));
const ghepBook = (headers, rows) =>
  xlsx([
    { name: "Trang tính1", rows: [headers, ...rows] },
    { name: "Trang tính2", rows: [GHEP_HEADERS, ...ghepSide] },
    { name: "Trang tính3", rows: [] },
  ]);
writeFileSync(join(HERE, "ghep-cot", "dang-that.xlsx"), ghepBook(GHEP_BROKEN_HEADERS, ghepMain));
// The same file brought in a second time.
writeFileSync(
  join(HERE, "ghep-cot", "dang-that-lan-hai.xlsx"),
  ghepBook(GHEP_BROKEN_HEADERS, ghepMain),
);
// The same file with two headers renamed and a direction column added at the end (AC-6).
const HUONG_GHEP = ["Đông Nam", "Tây Bắc", "Đông", "Nam", "Tây", "Bắc"];
const renamed = GHEP_BROKEN_HEADERS.map((h) =>
  h === "diện tích" ? "DT (m2)" : h === "Ngày nhập" ? "Ngày vào bảng" : h,
);
writeFileSync(
  join(HERE, "ghep-cot", "doi-ten-hai-cot.xlsx"),
  xlsx([
    {
      name: "Trang tính1",
      rows: [[...renamed, "Hướng"], ...ghepMain.map((r, k) => [...r, HUONG_GHEP[k % 6]])],
    },
  ]),
);
// No unit code column: tower, floor and stack in three columns, read back by the catalog form «gach» (AC-5).
writeFileSync(
  join(HERE, "ghep-cot", "toa-tang-can.xlsx"),
  xlsx([
    {
      name: "Sheet1",
      rows: [
        ["Toà", "Tầng", "Căn", "Diện tích", "Giá bán", "Hướng"],
        ...Array.from({ length: 60 }, (_, k) => [
          `A0${(k % 3) + 1}`,
          String((k % 25) + 2).padStart(2, "0"),
          String((k % 12) + 1).padStart(2, "0"),
          [55, 68, 74, 81][k % 4],
          [3.2, 4.1, 5.6, 6.8][k % 4],
          HUONG_GHEP[k % 6],
        ]),
      ],
    },
  ]),
);
// 24 columns no standard field answers: past the 20 custom fields of ADR-0018 the last four keep their text (AC-4).
const LA = Array.from({ length: 24 }, (_, i) => `Thông tin riêng ${i + 1}`);
writeFileSync(
  join(HERE, "ghep-cot", "vuot-tran.xlsx"),
  xlsx([
    {
      name: "Sheet1",
      rows: [
        ["Mã căn", "Giá bán", ...LA],
        ...Array.from({ length: 40 }, (_, k) => [
          `B${String((k % 9) + 1).padStart(2, "0")}-${String((k % 20) + 3).padStart(2, "0")}-0${(k % 8) + 1}`,
          [3.5, 4.2, 5][k % 3],
          ...LA.map((_, i) => `ghi chú ${i + 1}.${k + 1}`),
        ]),
      ],
    },
  ]),
);
// Control: clean standard headers, mapped by name exactly as before this row.
writeFileSync(
  join(HERE, "ghep-cot", "ten-chuan-sach.xlsx"),
  xlsx([
    {
      name: "Sheet1",
      rows: [
        ["Mã căn", "Diện tích", "Phòng ngủ", "Hướng", "Tầng", "Giá bán"],
        ...Array.from({ length: 30 }, (_, k) => [
          `C${String((k % 5) + 1).padStart(2, "0")}-${String((k % 20) + 2).padStart(2, "0")}-0${(k % 6) + 1}`,
          [62, 70, 85][k % 3],
          (k % 3) + 1,
          HUONG_GHEP[k % 6],
          (k % 20) + 2,
          [3.4, 4.6, 5.1][k % 3],
        ]),
      ],
    },
  ]),
);
console.log("wrote 14 files");
