// Words of the owner part of the unit record (row 13 `so-chu-nha`). Concept names come from the label table through
// the page (label(), OwnerWords); only the sentences around them live here. No sentence ever carries a number.
import type { OwnerRefusal } from "../owners";

/** The label words the inventory page reads with label() and lends the owner part. */
export interface OwnerWords {
  /** OwnersOfListing: the part's title. */
  title: string;
  /** AddListingOwner, RevealOwnerPhone, RemoveListingOwner. */
  add: string;
  reveal: string;
  remove: string;
  /** OwnerName, OwnerPhone. */
  name: string;
  phone: string;
  /** Seller, Landlord: the two roles of an owner. */
  seller: string;
  landlord: string;
  /** Unit: «căn» in the sentences. */
  unit: string;
  /** ErasedOnRequest: stands in for the name of an owner whose name and number were erased (row 18b). */
  erased: string;
  /** Edit: the Edit item of an owner's «…» (row 18b, AC-6). A page that lends none draws no the Edit item. */
  edit?: string;
}

export const OWNER_COPY = {
  none: "Chưa ghi chủ nhà",
  /** The role line of the input: «Vai». */
  role: "Vai",
  save: "Lưu",
  cancel: "Thôi",
  saving: "Đang lưu…",
  loadFailed: "Chưa đọc được chủ nhà.",
  retry: "Thử lại",
  nameMissing: "Cần tên chủ nhà.",
  nameTooLong: (max: number) => `Tên dài quá ${max} ký tự.`,
  /** Under the number's input; `phone` is the field's label word. */
  phoneInvalid: (phone: string) => `${phone} cần 10 chữ số, bắt đầu bằng 0 hoặc +84.`,
  /** The «…» of one owner, by the «…» rule: «Việc với <tên>». */
  moreOn: (name: string) => `Việc với ${name}`,
  /** A number that a contact of the company already has: the unit is linked to that contact, by its saved name. */
  linkedExisting: (name: string, unit: string) =>
    `Số này đã có trong liên hệ của sàn, ${unit.toLocaleLowerCase("vi")} gắn với ${name}.`,
  added: (name: string) => `Đã ghi chủ nhà ${name}.`,
  removeQuestion: (name: string, unit: string) =>
    `Gỡ ${name} khỏi ${unit.toLocaleLowerCase("vi")} này?`,
  /** The confirmation's sentence of what happens: the contact stays, the unit stops naming them. */
  removeWhat: (name: string, unit: string) =>
    `${unit} này thôi ghi ${name} là chủ nhà; liên hệ của người này vẫn còn.`,
  removed: (name: string) => `Đã gỡ ${name}.`,
  /** Row 18b: an edited number that another contact of the company already keeps. */
  numberTaken: "Số này đã có trong một liên hệ khác của sàn.",
  /** The reason a save, a reveal or a removal was not done, in one line. */
  refused: (why: OwnerRefusal, unit: string): string =>
    ({
      invalid: "Chưa lưu: kiểm lại tên và số.",
      "already-owner": `Người này đã là chủ nhà của ${unit.toLocaleLowerCase("vi")} này.`,
      forbidden: "Bạn không có quyền làm việc này.",
      "not-found": "Không còn thấy chủ nhà này.",
      offline: "Đang mất mạng: chưa gửi gì.",
      expired:
        "Chưa làm được — phiên đăng nhập đã hết; đăng nhập lại rồi bấm lần nữa, chữ đã gõ vẫn còn.",
      fault: "Máy chủ chưa làm được. Thử lại sau.",
    })[why],
} as const;
