// Row NQ-B, AC-10: the principle «một khối, một kiểu» stands in the design ledger, and every difference left over is a
// debt with the row of the roadmap that repays it. Plain functions over the texts, so debt.test.ts breaks each in memory.
import type { Debt } from "./declared";

export const PRINCIPLE = "one-block-one-look";
/** The test files that hold the principle; the ledger's note names each. */
export const HOLDERS = [
  "tests/mot-khoi-mot-kieu/typed.test.ts",
  "tests/mot-khoi-mot-kieu/locked.test.ts",
  "tests/mot-khoi-mot-kieu/dates.test.ts",
  "tests/mot-khoi-mot-kieu/head.test.ts",
  "tests/mot-khoi-mot-kieu/debt.test.ts",
] as const;
/** The two checks no machine holds yet, in the words of the roadmap. */
export const NOT_HELD = ["so thiết lập khối chung", "kê «Màn cùng khối»"] as const;
/** The eight places of the contract's table «Nợ giao NQ-C», in the words row NQ-C names them by. */
export const OWED = [
  "nút đầu màn ở màn không phải bảng (Thành viên",
  "Thuế phí) theo cùng cỡ",
  "ngày trong Nhật ký quản trị",
  "ngày trong câu báo đã có yêu cầu xoá của Liên hệ",
  "ngày trong danh sách lần nạp gần đây của Nạp tệp",
  "trạng thái Gọi của hồ sơ căn",
  "bản nháp căn mới gõ rồi xoá hết vẫn hỏi",
  "bàn phím ở phần Chủ nhà",
] as const;

export interface RoadmapRow {
  ma: string;
  slug: string;
  bat_khi?: string;
  ghi_chu?: string;
}

/** One row of design/decisions.yaml as text, or null when it is not there. */
export function ledgerRow(ledger: string, id: string): string | null {
  const rows = ledger.split(/^ {2}- (?=id: )/m);
  return rows.find((r) => r.split("\n")[0] === `id: ${id}`) ?? null;
}

export function principleProblems(ledger: string, exists: (path: string) => boolean): string[] {
  const row = ledgerRow(ledger, PRINCIPLE);
  if (!row) return [`no ${PRINCIPLE} in design/decisions.yaml`];
  const named = [...new Set(row.match(/tests\/[\w./-]+\.(?:test|spec)\.tsx?/g) ?? [])];
  return [
    ...HOLDERS.filter((f) => !named.includes(f)).map((f) => `${PRINCIPLE} does not name ${f}`),
    ...named
      .filter((f) => !exists(f))
      .map((f) => `${PRINCIPLE} names a file that is not there: ${f}`),
    ...[...NOT_HELD, "NQ-D"]
      .filter((words) => !row.includes(words))
      .map((words) => `${PRINCIPLE} does not say what no machine holds yet: ${words}`),
  ];
}

/** Signed at the evidence gate, or cleared by the machine there; an approved scope is not done. */
const DONE = new Set(["signed-off", "machine-cleared"]);

export function debtProblems(
  debts: readonly Debt[],
  count: number,
  rows: readonly RoadmapRow[],
  /** The `status` of a record's contract, or null when it has none yet. */
  statusOf: (slug: string) => string | null,
): string[] {
  const problems: string[] = [];
  if (debts.length !== count) problems.push(`${debts.length} debts, pinned at ${count}`);
  for (const { file, row } of debts) {
    if (!row) problems.push(`debt without a row: ${file}`);
    else {
      const found = rows.find((r) => r.ma === row);
      if (!found) problems.push(`debt of a row that is not in the roadmap: ${file} ${row}`);
      else if (DONE.has(statusOf(found.slug) ?? ""))
        problems.push(`debt of a row that is done: ${file} ${row}`);
    }
  }
  return problems;
}

/** What the roadmap has to carry for this row: the eight places at NQ-C, the two checks and the kept words elsewhere. */
export function roadmapProblems(rows: readonly RoadmapRow[]): string[] {
  const payer = rows.find((r) => r.ma === "NQ-C");
  const words = `${payer?.bat_khi ?? ""} ${payer?.ghi_chu ?? ""}`;
  const one = (what: string, found: readonly RoadmapRow[]) =>
    found.length === 1 ? [] : [`${found.length} rows, not one: ${what}`];
  const says = (r: RoadmapRow, text: string) => r.bat_khi?.includes(text) ?? false;
  return [
    ...OWED.filter((place) => !words.includes(place)).map(
      (place) => `NQ-C does not name: ${place}`,
    ),
    ...one(
      "the two checks",
      rows.filter((r) => NOT_HELD.every((text) => says(r, text))),
    ),
    ...one(
      "words kept when a record is drawn again",
      rows.filter((r) => says(r, "hồ sơ vẫn mở, chữ và con trỏ còn nguyên")),
    ),
  ];
}
