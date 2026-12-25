// The names a sheet gives a standard column (row nap-tep-giu-kin-chu-nha). A price, a code or an area holds nobody's
// name, so a merged heading over one is read by the first rule only (isOwnerHeader in targets.ts): a project «Montela»
// or a title «BẢNG HÀNG HOMETEL» once took every column under it out of the import, the unit code among them.
//
// A closed list, written with its marks. Without them a person's name reads as a column's: «Hường» as «Hướng», «Hiền
// Trang» as «Hiện trạng», and the cells under «SĐTchủnhà · Hường» are a phone. So a name goes in as it is written here,
// or typed with no mark at all when it is longer than one word and is nobody's name that way.
import { fold } from "@/modules/company-config";

const NAMES: ReadonlySet<string> = new Set(
  [
    "mã|mã căn|mã căn hộ|căn|căn số|block|toà|tòa|toà nhà|tòa nhà|tầng|hướng|phân khu|loại căn|loại hình",
    "pn|số pn|phòng ngủ|số phòng ngủ|diện tích|diện tích đất|diện tích tim tường|dt tim tường",
    "diện tích thông thuỷ|diện tích thông thủy|dt thông thuỷ|dt thông thủy",
    "giá|giá bán|giá chào|giá chốt|giá thuê|tổng giá|đơn giá|giá/m2|giá kbp|giá bp|phí|điều kiện phí",
    "tình trạng|trạng thái|hiện trạng|nội thất|pháp lý|tài chính|lý do ngừng",
    "ngày bán|ngày check|cập nhật|ngày cập nhật|ngày xác nhận|xác nhận lúc",
  ]
    .join("|")
    .split("|"),
);
/** Without marks these are also names of people: «Hiền Trang», «Tính Trang», «Trang Thái». */
const ALSO_PEOPLE = new Set(["hien trang", "tinh trang", "trang thai"]);
const UNMARKED: ReadonlySet<string> = new Set(
  [...NAMES].map(fold).filter((name) => name.includes(" ") && !ALSO_PEOPLE.has(name)),
);

const MONEY = "tỷ|tỉ|triệu|tr|nghìn|đồng|vnđ|vnd|đ|đô|usd|usdt|%";
const PER = "m2|căn|tháng|năm";
const AMOUNT = `(?:m2|(?:${MONEY})(?: (?:đồng|vnđ|vnd))?(?: ?/ ?(?:${PER}))?)`;
/** «(tỷ)», «[triệu/m2]», «(ĐVT: tỷ)» after any name, typed with marks or without. */
const BRACKETED = new RegExp(
  ` ?[(\\[] ?(?:(?:đvt|dvt|đơn vị|don vi) ?:? ?)?(?:${AMOUNT}|ty|trieu|dong) ?[)\\]]$`,
  "u",
);
/** «/m2», «tr/m2», «: tỷ» with no bracket: after a price, a fee or an area only, and with its marks («Nam» is a name). */
const BARE = new RegExp(`(?: ?[/:,–-] ?| )(?:${AMOUNT}|(?<=/ ?)(?:${PER}))$`, "u");
const QUANTITY = /^(?:giá|tổng giá|đơn giá|phí|diện tích|dt )/u;

/** The name without the units after it: «giá bán/m2 (triệu)» carries two. */
function withoutUnit(typed: string): string {
  const name = typed.replace(BRACKETED, "");
  const bare = QUANTITY.test(name) ? name.replace(BARE, "") : name;
  return bare === typed ? typed : withoutUnit(bare);
}

/** Whether a column's own name, already cleaned (cleanHeader), is one of a standard column, its unit aside. */
export function isStandardColumnName(own: string): boolean {
  const typed = own.trim().toLowerCase();
  // «DT» may be «ĐT», a phone, and is an area only where the unit says so.
  if (/^dt ?(?:m2|\/ ?m2|\( ?m2 ?\))$/u.test(typed)) return true;
  const name = withoutUnit(typed);
  return NAMES.has(name) || UNMARKED.has(name);
}

/** The list itself, for the measure that holds it against the import's own names. */
export const STANDARD_COLUMN_NAMES = NAMES;
