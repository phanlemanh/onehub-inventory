// Every sentence of the new-unit draft and of «move to another unit» (roadmap row 12, them-can), in one file for the
// reviewer (design/language.md). Concept words come from the label table through label(); only the sentences around
// them live here, so a company that renames a concept sees its own word in every sentence.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { label } from "@/modules/company-config";

import { RECORD_COPY } from "../record-copy";

const lower = (word: string): string => word.toLocaleLowerCase("vi");
const unitWord = (): string => lower(label("Unit"));

/** Why a save of the draft, or a move, did not go through; what was typed stays. */
export type DraftFailure = "offline" | "expired" | "fault" | "gone";

export const DRAFT_COPY = {
  /** The suggestion list while a search runs for more than a second (state ST-inventory-them-can-dang-tim). */
  searching: "Đang tìm…",
  /** A search that did not answer; the typed text stays and «Thử lại» searches again. */
  searchFailed: "Chưa tìm được",
  retry: FRAME_COPY.retry,
  /** The code input's hint. */
  codeHint: "Gõ mã, như S1.05-1260",
  /** The catalog has no unit with this code (ST-inventory-them-can-khong-thay). */
  notInCatalog: (code: string): string => `${label("Catalog")} chưa có ${unitWord()} ${code}`,
  /** The way to a unit made by hand when the catalog has none. */
  createByHand: (): string => `Tạo ${unitWord()} tay`,
  /** The last row of the near group (AC-11): a warning, never a block. */
  notThisOne: (): string => `Không phải — tạo ${unitWord()} tay`,
  /** The link that opens the record of the open listing a unit already has (AC-3). */
  openRecord: "Mở hồ sơ",
  /** A pending unit of the company, in the list and once chosen: «S1.05-1260 · <PendingUnit>». */
  pendingLine: (code: string): string => `${code} · ${label("PendingUnit")}`,
  /** A typed code that is empty once trimmed. */
  codeEmpty: (): string => `Gõ ${lower(RECORD_COPY.unitCode(label("Unit")))}.`,
  /** A typed value longer than a pending unit takes (migration 010). */
  tooLong: (limit: number): string => RECORD_COPY.detailsTooLong(limit),
  /** Save pressed with a code typed but no unit chosen and no unit made by hand. */
  notChosen: (): string =>
    `Chọn một ${unitWord()} trong danh sách gợi ý, hoặc tạo ${unitWord()} tay.`,
  /** The server found the typed code in the catalog after all (someone added it meanwhile). */
  unitInCatalog: (): string =>
    `${label("Catalog")} đã có ${unitWord()} này — chọn trong danh sách gợi ý.`,
  /** The server would not take the typed code, tower or unit (the company layer's rule). */
  codeRefused: "Máy chủ không nhận giá trị này — sửa lại rồi lưu lần nữa.",
  /** The add door refused a typed value of the unit (DT-7, why «unit-attribute»): about those values, not the code. */
  unitValueRefused: (): string =>
    `Máy chủ không nhận một giá trị của ${unitWord()} — xem lại các ô của ${unitWord()} rồi lưu lần nữa.`,
  /** The chosen keeper is no longer a list agent the session may choose. */
  keeperRefused: (): string =>
    `Không chọn được ${lower(label("ListAgent"))} này — chọn người khác.`,
  keeperPlaceholder: (): string => `Chọn ${lower(label("ListAgent"))}`,
  /** Save pressed by a session that adds for others before it chose who keeps the unit (AC-6). */
  keeperMissing: (): string => `Chọn ${lower(label("ListAgent"))} giữ ${unitWord()} này.`,
  /** The list agents could not be read; the picker offers «Thử lại». */
  keepersFailed: "Chưa đọc được danh sách.",
  /** Under the keeper's name when the session adds for itself (E9: the read text with one line that says why). */
  selfKeeps: (): string => `${label("ListAgent")} thêm ${unitWord()} cho chính mình.`,
  /** The session itself keeps the unit, when its own name cannot be read. */
  you: "Bạn",
  /** No network: nothing is sent (MVP rule: no writes while offline). «Cần mạng để thêm căn». */
  needsNetwork: (): string => `Cần mạng để ${lower(label("CreateListing"))}`,
  saveFailed: (why: DraftFailure): string =>
    why === "offline"
      ? "Chưa lưu được — mất kết nối mạng. Chữ đã gõ còn nguyên; có mạng lại thì bấm «Thử lại»."
      : why === "expired"
        ? "Chưa lưu được — phiên đăng nhập đã hết; đăng nhập lại rồi bấm «Thử lại»."
        : why === "gone"
          ? `Chưa lưu được — ${unitWord()} vừa chọn không còn; gõ mã rồi chọn lại.`
          : "Chưa lưu được — máy chủ báo lỗi. Chữ đã gõ còn nguyên; bấm «Thử lại».",
  /** The box of AC-12, in the unit's listings part of the draft. */
  reuse: "Lấy lại thông tin lần chào trước",
  /** The closed listing the box takes from: «<status> · <day> · <price>». */
  previousLine: (status: string, day: string, price: string): string =>
    `${status} · ${day} · ${price}`,
  /** Add another unit from the record head's «…»: a new draft from the record (scope ledger -40). */
  addAnotherUnit: (): string => `Thêm ${unitWord()} khác`,
  /** The action of the record head's «…», verb + noun from the label table's unit word (design/language.md). */
  moveToOtherUnit: (unit: string): string => `Gắn sang ${lower(unit)} khác`,
  /** «Gắn sang căn khác»: the unit the listing is on now (ST-inventory-gan-can-chon). */
  moveNow: (code: string): string => `Tin này đang ở ${unitWord()} ${code}.`,
  moveHow: (): string => `Gõ mã ${unitWord()} mới rồi chọn trong danh sách gợi ý.`,
  moveMissing: (): string => `Chọn một ${unitWord()} trong danh sách gợi ý.`,
  moveDone: (code: string): string => `Đã gắn tin sang ${unitWord()} ${code}.`,
  /** The listing changed or left meanwhile (409, 404): the record reads again before moving it. */
  moveConflict:
    "Chưa gắn được: tin này vừa đổi từ chỗ khác. Đóng hộp để thấy bản mới, rồi làm lại.",
} as const;
