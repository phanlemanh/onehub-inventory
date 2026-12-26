// The names a sheet gives a standard column (row nap-tep-giu-kin-chu-nha). A price, a code or an area holds nobody's
// name, so a merged heading over one is read by the first rule only (isOwnerHeader in targets.ts): a project «Montela»
// or a title «BẢNG HÀNG HOMETEL» once took every column under it out of the import, the unit code among them.
//
// A closed list, written with its marks. Without them a person's name reads as a column's («Hường», «Hiền Trang»), and
// the cells under «SĐTchủnhà · Hường» are a phone. So a name goes in as it is written here,
// or typed with no mark at all when it is longer than one word and is nobody's name that way.
import { fold } from "@/modules/company-config";

const NAMES: ReadonlySet<string> = new Set(
  [
    "mã|mã căn|mã căn hộ|căn|căn số|block|toà|toà nhà|tầng|hướng|phân khu|loại căn|loại hình",
    "pn|số pn|phòng ngủ|số phòng ngủ|diện tích|diện tích đất|diện tích tim tường|dt tim tường",
    "diện tích thông thuỷ|dt thông thuỷ",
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

const MONEY = "tỷ|tỉ|triệu|trđ|tr\\.đ|tr|nghìn|ngàn|đồng|vnđ|vnd|đ|đô|usd|usdt|%";
const PER = "m2|căn|tháng|năm";
const AMOUNT = `(?:m2|(?:${MONEY})(?: (?:đồng|vnđ|vnd|đ))?(?: ?/ ?(?:${PER}))?)`;
/** «(tỷ)», «[triệu/m2]», «(ĐVT: tỷ)» after any name, typed with marks or without. */
const BRACKETED = new RegExp(
  ` ?[(\\[] ?(?:(?:đvt|dvt|đơn vị|don vi) ?:? ?)?(?:${AMOUNT}|ty|trieu|dong) ?[)\\]]$`,
  "u",
);
/** «/m2», «tr/m2», «: tỷ» with no bracket: after a price, a fee or an area only, and with its marks («Nam» is a name). */
const BARE = new RegExp(`(?: ?[/:,–-] ?| )(?:${AMOUNT}|(?<=/ ?)(?:${PER}))$`, "u");
const QUANTITY = /^(?:giá|tổng giá|đơn giá|phí|diện tích|dt )/u;

/** The name without the one or two units after it: «giá bán/m2 (triệu)» carries two, a third is not a unit. */
function withoutUnit(typed: string): string {
  const once = (name: string) => {
    const rest = name.replace(BRACKETED, "");
    return rest === name && QUANTITY.test(name) ? name.replace(BARE, "") : rest;
  };
  return once(once(typed));
}

/** The longest name with its units is far under this; a longer header is a sentence or a paste, not a column's name. */
const LONGEST = 80;
/** The mark on the last vowel, as the list has it: sheets write it on the vowel before as often. */
const markLast = (name: string) =>
  name
    .normalize("NFD")
    .replace(/([ou])(\p{M})([aey])(?!\p{L})/gu, "$1$3$2")
    .normalize("NFC");

/** Whether a column's own name, already cleaned (cleanHeader), is one of a standard column, its unit aside. */
export function isStandardColumnName(own: string): boolean {
  if (own.length > LONGEST) return false;
  const typed = markLast(own.trim().toLowerCase());
  // «DT» may be «ĐT», a phone, and is an area only where the unit says so.
  if (/^dt ?(?:m2|\/ ?m2|\( ?m2 ?\))$/u.test(typed)) return true;
  const name = withoutUnit(typed);
  return NAMES.has(name) || UNMARKED.has(name);
}

/** The list itself, for the measure that holds it against the import's own names. */
export const STANDARD_COLUMN_NAMES = NAMES;
