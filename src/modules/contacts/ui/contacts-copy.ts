// Every sentence of the Contacts screen (row 13a, design.md §5 and the state table), in one file for the reviewer
// (design/language.md). Names of things come from the label table; the sentences around them live here.
import { LABELS } from "@/generated/labels";

const contact = LABELS.Contact.pref.toLocaleLowerCase("vi");
const company = LABELS.Company.pref.toLocaleLowerCase("vi");

export const CONTACTS_COPY = {
  emptyWhy: `${LABELS.Company.pref} chưa có ${contact} nào. ${LABELS.Contact.pref} là người ${company} làm việc cùng: chủ nhà, khách mua, khách thuê.`,
  /** The units column when the contact owns none. */
  ownsNone: "—",
  /** The second column's group of type entries (Hỏi-3 lối A). */
  byType: "Theo loại",
  /** The units column: the first unit and how many more. */
  ownsMore: (first: string, more: number) => (more > 0 ? `${first} +${more}` : first),
  /** Beside a masked number when the contact keeps more than one. */
  morePhones: (n: number) => `+${n} số`,
  phoneHidden: `Số đủ chỉ hiện cho ${LABELS.ContactOwnerMember.pref.toLocaleLowerCase("vi")}, ${LABELS.TeamLead.pref} và người được xem số chủ nhà của căn.`,
  /** A field of the record with nothing in it. */
  none: "—",
  phonePlaceholder: "0900 000 000",
  addPhone: "Thêm số",
  removePhone: (n: number) => `Bỏ số thứ ${n}`,
  nameMissing: `Cần tên ${contact}.`,
  nameTooLong: "Tên dài quá 100 ký tự.",
  typesMissing: "Chọn ít nhất một loại.",
  phonesMissing: "Cần ít nhất một số.",
  phonesTooMany: `Mỗi ${contact} giữ tối đa năm số.`,
  phoneInvalid: "Số cần 10 chữ số, bắt đầu bằng 0 hoặc +84.",
  phoneRepeated: "Số này đã gõ ở trên.",
  emailInvalid: `${LABELS.ContactEmail.pref} cần dạng ten@mien.vn.`,
  emailTooLong: `${LABELS.ContactEmail.pref} dài quá 254 ký tự.`,
  leadSourceInvalid: `Chọn ${LABELS.LeadSource.pref.toLocaleLowerCase("vi")} trong danh sách.`,
  leadSourceNone: "Chưa rõ",
  notesTooLong: `${LABELS.ContactNotes.pref} dài quá 1000 ký tự.`,
  numberTaken: (name: string) => `Số này đã là của ${name}.`,
  openTaken: (name: string) => `Mở ${name}`,
  saving: "Đang lưu…",
  saved: (name: string) => `Đã lưu ${name}.`,
  added: (name: string) => `Đã thêm ${name}.`,
  removed: (name: string) => `Đã xoá ${name}.`,
  removeFailed: (name: string) => `Chưa xoá được ${name}. Tải lại trang rồi thử lại.`,
  /** The remove box's sentence, word for word as AC-5 of the signed contract says it (G-0812-19). */
  removeWhat: (name: string) =>
    `${name} rời danh sách ${LABELS.Contact.pref}; ${company} vẫn ghi ai xoá và lúc nào.`,
  stillOwner: {
    why: (name: string, units: number) =>
      `Chưa xoá được ${name}: đang là chủ nhà của ${units} căn. Gỡ người này ở hồ sơ từng căn trước, rồi xoá ${contact}.`,
  },
  conflict: {
    why: (who: string) => `${who} vừa sửa ${contact} này.`,
    keepMine: "Giữ bản của tôi",
    useTheirs: "Dùng bản mới",
  },
  editFailed: "Chưa lưu được. Phần bạn gõ vẫn còn; bấm «Lưu» lần nữa.",
  merge: {
    description: (name: string) =>
      `Chọn ${contact} trùng với ${name}. Sau khi gộp còn một ${contact} giữ đủ số, loại và các căn của cả hai; việc gộp không hoàn tác được.`,
    search: "Gõ tên hoặc ba số cuối",
    none: `Không có ${contact} nào khớp.`,
    pick: `Chọn một ${contact} để gộp.`,
    preview: "Sau khi gộp",
    keeps: "Giữ tên",
    busy: "Đang gộp…",
    done: (name: string) => `Đã gộp vào ${name}.`,
  },
} as const;
