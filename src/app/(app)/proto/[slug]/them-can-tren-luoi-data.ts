// Stand-in data and words of the design-pass prototype of roadmap row 12b (them-can-tren-luoi): adding units on the
// inventory grid like a sheet. No server, no fetch: a small made-up catalog, a few inventory rows grouped by building,
// and the lookup the add row would get from GET /api/v1/catalog/units?code=. Codes and numbers only, no person
// (.claude/rules/personal-data.md). Concept words come from label(); only the sentences around them live here.
import type { GridRow } from "@/components/candidate/data-region";
import type { ListingStandardStatus } from "@/generated/ontology";
import { label } from "@/modules/company-config";

/** The fifteen states of the design doc's state table (docs/superpowers/specs/2026-12-08-them-can-tren-luoi-design.md). */
export const STATES = [
  "loading",
  "empty",
  "error",
  "no-results",
  "dong-trong",
  "dang-go",
  "nhieu-toa",
  "vua-them",
  "khong-co",
  "da-co-tin",
  "xem-truoc-dan",
  "da-ap",
  "tran-day",
  "loi",
  "dien-thoai",
] as const;
export type ProtoState = (typeof STATES)[number];

export const ROLES = ["dau-chu", "truong-nhom", "dau-khach"] as const;
export type ProtoRole = (typeof ROLES)[number];

export function stateOf(raw: unknown): ProtoState {
  return (STATES as readonly string[]).includes(String(raw)) ? (raw as ProtoState) : "dong-trong";
}

export function roleOf(raw: unknown): ProtoRole {
  return (ROLES as readonly string[]).includes(String(raw)) ? (raw as ProtoRole) : "dau-chu";
}

/** The prototype's address at a state and a role: `?state=` and `?role=`, the words its entry reads back. */
export function protoHref(pathname: string, state: string, role: string): string {
  return `${pathname}?${new URLSearchParams({ state, role })}`;
}

/** One unit of the stand-in catalog. */
export interface CatalogUnit {
  upi: string;
  code: string;
  building: string;
  subdivision: string;
  area: number;
  bedrooms: number;
}

const unit = (building: string, number: string, subdivision: string, i: number): CatalogUnit => ({
  upi: `mau-${building}-${number}`,
  code: `${building}-${number}`,
  building,
  subdivision,
  area: 45 + ((i * 11) % 60),
  bedrooms: (i % 3) + 1,
});

const OP1 = "Ocean Park 1";
const OP2 = "Ocean Park 2";

/** The catalog: «1206» is in three towers (the many-towers state); the rest are one unit each. */
export const CATALOG: readonly CatalogUnit[] = [
  unit("S1.01", "0201", OP1, 1),
  unit("S1.01", "0507", OP1, 2),
  unit("S1.01", "0805", OP1, 3),
  unit("S1.01", "1206", OP1, 4),
  unit("S1.01", "1503", OP1, 5),
  unit("S1.02", "0310", OP1, 6),
  unit("S1.02", "0805", OP1, 7),
  unit("S1.02", "1206", OP1, 8),
  unit("S1.02", "1711", OP1, 9),
  unit("S2.01", "0402", OP2, 10),
  unit("S2.01", "0909", OP2, 11),
  unit("S2.01", "1206", OP2, 12),
  unit("S2.01", "2001", OP2, 13),
];

const STATUS_CYCLE: readonly ListingStandardStatus[] = ["Active", "Pending", "Incomplete", "Hold"];

/** The inventory row of a catalog unit with an open listing. */
export function rowOf(u: CatalogUnit, i: number, added = false): GridRow {
  return {
    id: added ? `moi-${u.upi}` : `tin-${u.upi}`,
    "Listing.unitNumber": u.code,
    "Listing.buildingName": u.building,
    "Listing.subdivisionName": u.subdivision,
    "Listing.standardStatus": added ? "Incomplete" : STATUS_CYCLE[i % STATUS_CYCLE.length],
    "Listing.listPrice": added ? null : 2_100_000_000 + ((i * 370_000_000) % 4_800_000_000),
    "Unit.livingArea": u.area,
    "Unit.bedroomsTotal": u.bedrooms,
    "Listing.lastConfirmedAt": new Date(Date.UTC(2026, 11, 1 + (i % 7), 2 + i)).toISOString(),
  };
}

/** Units that already have an open listing: the rows of the grid. */
const LISTED_CODES = new Set([
  "S1.01-0201",
  "S1.01-0507",
  "S1.01-1503",
  "S1.02-0310",
  "S1.02-1711",
  "S2.01-0402",
  "S2.01-0909",
  "S2.01-2001",
]);

export const INITIAL_ROWS: readonly GridRow[] = CATALOG.filter((u) => LISTED_CODES.has(u.code)).map(
  (u, i) => rowOf(u, i),
);

/** What the code lookup answers for a typed code: the units, and whether each already has an open listing. */
export interface Lookup {
  typed: string;
  units: readonly CatalogUnit[];
}

const fold = (s: string) => s.trim().toUpperCase();

/** The stand-in of GET /api/v1/catalog/units?code=: the full code, or the unit number in every tower. */
export function lookup(typed: string): Lookup {
  const want = fold(typed);
  if (!want) return { typed, units: [] };
  return {
    typed,
    units: CATALOG.filter((u) => fold(u.code) === want || fold(u.code).endsWith(`-${want}`)),
  };
}

export function isListed(code: string, rows: readonly GridRow[]): boolean {
  return rows.some((r) => r["Listing.unitNumber"] === code);
}

/** Placeholder names of the team lead's list agents (.claude/rules/personal-data.md). */
export const AGENTS = ["[Tên] 01", "[Tên] 02", "[Tên] 03"] as const;

/** A sample block as an owner copies it from a sheet: code first, then the grid's columns in the grid's order. */
export const samplePaste = (): string =>
  [
    ["S1.01-0805", "S1.01", "Ocean Park 1", label("StatusActive"), "2,85 tỷ", "58"],
    ["S1.02-0805", "S1.02", "Ocean Park 1", "", "3,1 tỷ", "69"],
    ["S9.09-9999", "", "", "", "2,2 tỷ", ""],
    ["1206", "", "", "", "3,4 tỷ", ""],
    ["S1.01-0201", "S1.01", "Ocean Park 1", "", "2,6 tỷ", ""],
    ["S1.01-0805", "S1.01", "Ocean Park 1", "", "2,9 tỷ", ""],
    ["S2.01-1206", "S2.01", "Ocean Park 2", "", "ba tỷ", ""],
    ["S1.02-1206", "S1.02", "Ocean Park 1", label("StatusActive"), "3,05 tỷ", "77"],
  ]
    .map((cells) => cells.join("\t"))
    .join("\n");

const lower = (word: string) => word.toLocaleLowerCase("vi");
const unitWord = () => lower(label("Unit"));

/** Every sentence of the prototype that is not a concept of the label table. */
export const COPY = {
  picker: "Bản mẫu 12b",
  pickerState: label("StandardStatus"),
  pickerRole: "Vai",
  pickerPaste: "Dán khối mẫu",
  pickerNote: "Dữ liệu mẫu, không ghi gì.",
  title: () => label("Inventory"),
  placeholder: () => `Gõ mã ${unitWord()} hoặc dán nhiều dòng`,
  rowName: () => `Dòng thêm ${unitWord()}`,
  searching: "Đang tìm…",
  notInCatalog: (code: string) => `${label("Catalog")} chưa có ${unitWord()} ${code}`,
  enterOpensDraft: () => `Enter để mở ${lower(label("NewListing"))}`,
  manyHint: (n: number) => `${n} toà có mã này — chọn một`,
  alreadyListed: () => `${label("Unit")} này đã có trên ${label("Inventory")}`,
  openRecord: "Mở hồ sơ",
  added: (code: string) => `Đã thêm ${code}`,
  addedHidden: (code: string) => `Đã thêm ${code} — dòng đang bị lọc ẩn`,
  failed: "Chưa thêm được — mất kết nối mạng. Mã giữ nguyên, bấm Enter để thử lại.",
  justAdded: "Vừa thêm",
  emptyWhy: () =>
    `${label("Inventory")} chưa có ${unitWord()} nào. Gõ mã vào dòng cuối, hoặc dán từ Sheet.`,
  pasteTitle: (n: number) => `Thêm ${unitWord()} từ ${n} dòng dán`,
  pasteCount: (add: number, pending: number, blocked: number) =>
    [
      `${add} dòng sẽ thêm`,
      pending > 0 ? `${pending} dòng sẽ tạo ${lower(label("PendingUnit"))}` : null,
      blocked > 0 ? `${blocked} dòng bị chặn` : null,
    ]
      .filter(Boolean)
      .join(" · "),
  willAdd: "Sẽ thêm",
  willPend: () => `Sẽ tạo ${lower(label("PendingUnit"))}`,
  /** One note per pasted column the write skips (Hỏi-5). */
  skippedColumn: (column: string) =>
    `Cột «${column}» lấy từ ${lower(label("Catalog"))} — chữ đã dán ở cột này không ghi.`,
  blocked: "Bị chặn",
  fromCatalog: () => `theo ${lower(label("Catalog"))}`,
  apply: (n: number) => `Áp ${n} dòng`,
  applying: "Đang áp…",
  nothingToApply: () => `Không dòng nào thành ${unitWord()} mới — sửa trong Sheet rồi dán lại.`,
  overLimit: (n: number, limit: number) =>
    `Khối dán có ${n} dòng — chỉ xem ${limit} dòng đầu, dán phần còn lại lần sau.`,
  keeper: () => `Nhập cho ${label("ListAgent")} nào?`,
  keeperMissing: () =>
    `Chưa chọn ${lower(label("ListAgent"))} — chọn người giữ các ${unitWord()} này.`,
  why: {
    many: (n: number) => `mã có ở ${n} toà — gõ đủ mã toà`,
    listed: () => `${unitWord()} đã có tin rao đang mở`,
    repeated: "mã lặp trong khối dán",
    wrongPrice: () => `${label("ListPrice")} không đọc được`,
  },
  appliedToast: (n: number) => `Đã thêm ${n} ${unitWord()}`,
  undone: (n: number) => `Đã hoàn tác ${n} ${unitWord()}`,
  beyondRows: (n: number) =>
    `${n} dòng thừa dưới đáy bảng — dán vào dòng trống cuối bảng để thêm ${unitWord()}`,
  rowPasteTitle: (n: number) => `Dán vào ${n} dòng`,
  draftSaveStandIn: "Bản mẫu: bản nháp không ghi.",
  byHand: () => `Tạo ${unitWord()} tay`,
  keeperPlaceholder: () => `Chọn ${lower(label("ListAgent"))}`,
} as const;
