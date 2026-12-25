// Every sentence of the Contacts screen (row 13a, design.md §5 and the state table), in one file for the reviewer
// (design/language.md). Names of things come from the label table; the sentences around them live here.
import { LABELS } from "@/generated/labels";

import type { Unfinished } from "./erase-steps";

const contact = LABELS.Contact.pref.toLocaleLowerCase("vi");
const company = LABELS.Company.pref.toLocaleLowerCase("vi");
const unit = LABELS.Unit.pref.toLocaleLowerCase("vi");

export const CONTACTS_COPY = {
  emptyWhy: `${LABELS.Company.pref} chưa có ${contact} nào. ${LABELS.Contact.pref} là người ${company} làm việc cùng: chủ nhà, khách mua, khách thuê.`,
  /** The units column when the contact owns none. */
  ownsNone: "—",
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
  /**
   * Row 18b (AC-1): the dialog that erases a person's name and numbers at their request. `verb` is the page's label of
   * EraseContactPersonalData; the field's label and the unit word come from the label table.
   */
  erase: {
    title: (verb: string) => `${verb} theo yêu cầu?`,
    what: (name: string, tail: string) =>
      `${LABELS.Contact.pref} ${name} (${tail}). Các việc đã làm vẫn giữ trong lịch sử. Việc này không hoàn tác được.`,
    /**
     * S4-r7 t7: the next removed contact with the same number, opened in turn; `n` counts it and those after it, `more`
     * says that others stay beside them which the server did not name.
     */
    sameNumber: (n: number, more = false) =>
      `Còn ${more ? "hơn " : ""}${n} ${contact} đã gỡ mang cùng số. Kiểm tên rồi xoá tiếp nếu cũng là người này.`,
    /** Row ZL-4: the same person is behind a contact in use, whatever its number: named, because it is no removed row. */
    stillAt: (name: string) =>
      `Người này còn ở ${contact} ${name}. Xoá cả ${contact} ấy thì mới hết.`,
    /** One's own erase went through, and `unfinished` follows: never «done» (S4-r7 t7). */
    thisOne: `Đã xoá ${contact} này.`,
    /**
     * What is left of the request when no dialog is open any more (row 18e): the removed contacts with the same number the
     * server says are still due, drawn above the grid's list, and the earliest day of the requests they carry. Said once
     * after «Thôi», Esc, an answer that could not be read, and when the page opens with someone due.
     */
    unfinished: ({ left, inUse = [], more, since }: Unfinished): string => {
      if (inUse.length > 0)
        return [
          ...inUse.map((name) => CONTACTS_COPY.erase.stillAt(name)),
          ...(left > 0 || more
            ? [CONTACTS_COPY.erase.unfinished({ left, more, ...(since ? { since } : {}) })]
            : []),
        ].join(" ");
      const day = since ? ` với yêu cầu xoá ngày ${since.slice(8, 10)}/${since.slice(5, 7)}` : "";
      if (left === 0) return more ? `Vẫn còn ${contact} đã gỡ mang cùng số${day}, chưa xoá.` : "";
      return [
        `Còn ${more ? "hơn " : ""}${left} ${contact} đã gỡ mang cùng số${day}, chưa xoá.`,
        `${left > 1 ? "Các dòng ấy" : "Dòng ấy"} ở đầu danh sách; mở «…» để xoá tiếp.`,
      ].join(" ");
    },
    /**
     * Row 18e: who is due could not be read again after an erase; the page, opened again, draws them, as does a whole
     * number typed in the filter.
     */
    rereadFailed: `Chưa đọc lại được những ${contact} đã gỡ mang cùng số còn chưa xoá. Tải lại trang để thấy chúng ở đầu danh sách.`,
    /** S4-r8: the box now shows the record as it was saved meanwhile; what the next press erases is read first. */
    changed: (who: string) =>
      `${who} vừa sửa ${contact} này. Tên và số ở trên là bản mới; kiểm lại rồi bấm lần nữa.`,
    /** S4-r8: the save meanwhile could not be read; the next press reads it again and erases nothing. */
    unread: (who: string) =>
      `${who} vừa sửa ${contact} này. Chưa đọc được bản mới nên chưa xoá gì; bấm «Thử lại» để đọc lại.`,
    /** S4-r7 t6: a colleague took the contact off the list while the dialog was open. */
    gone: {
      removed: (who: string) =>
        `${who} vừa gỡ ${contact} này; tên và số vẫn còn. Bấm lần nữa để xoá.`,
      /** S4-r8: a removed contact is in no list, so the box cannot show what was saved before the removal. */
      editedThenRemoved: (who: string) =>
        `${LABELS.Contact.pref} này vừa được sửa, rồi ${who} gỡ khỏi danh sách. Đóng hộp này, gõ số của người này vào ô lọc ${LABELS.ContactPhones.pref} và kiểm tên trước khi xoá.`,
      merged: (who: string) =>
        `${who} vừa gộp ${contact} này vào một ${contact} khác. Đóng hộp này rồi xoá ở ${contact} giữ lại.`,
    },
    /** S4-r11 t5: the box was closed on a contact a colleague removed or merged meanwhile, and no number is in the filter. */
    leftList: `Chưa xoá: ${contact} này vừa rời danh sách. Gõ số của người này vào ô lọc ${LABELS.ContactPhones.pref} để tìm lại.`,
    /** S4-r7 t8: the record of a removed contact, reached by its whole number, holds nothing to read or edit. */
    removedRecord: `Đã gỡ khỏi danh sách ${LABELS.Contact.pref}. Ở đây chỉ còn việc xoá tên và số theo yêu cầu.`,
    /** Hỏi-2: free text elsewhere is not swept, and a call note is never changed or removed (OwnerCall, migration 034). */
    notesReminder:
      "Ghi chú cuộc gọi không sửa hay xoá được, nên có thể còn tên hay số của người này.",
    /**
     * Row ZL-7 (the-can-va-anh-chu-gui, AC-8): what the erase does to the photos this person sent over the chat app. The first
     * six are word for word the table the owner approved.
     */
    photos: {
      title: `Ảnh người này gửi qua ${LABELS.LeadSourceSocialZalo.pref}`,
      gone: (n: number) => `${n} ảnh ${LABELS.PhotoPrivate.pref}: xoá hẳn.`,
      kept: (n: number) => `${n} ảnh ${LABELS.PhotoPublic.pref}: giữ lại, vì ${unit} đang dùng.`,
      open: (code: string) => `Mở ảnh ở ${unit} ${code || "chưa có mã"}`,
      failed: "Chưa đọc được ảnh người này gửi.",
      retry: "Thử lại",
      stays: `Ảnh ${LABELS.PhotoPublic.pref} sẽ ở lại`,
      reading: "Đang đọc ảnh người này gửi…",
      /** Pressed, and the list was not what was looked at any more: nothing was erased. */
      changed: "Ảnh người này gửi vừa đổi nên chưa xoá gì. Xem lại rồi bấm lần nữa.",
      /** The same, and the server could not say whether anything was erased: only what is known. */
      changedOnly: "Ảnh người này gửi vừa đổi. Xem lại rồi bấm lần nữa.",
      /** A removed contact: nobody may read what they sent, so the list is not known, and the erase still does its part. */
      unseen: `Người này đã gỡ khỏi danh sách nên chưa xem trước được ảnh họ gửi. Ảnh ${LABELS.PhotoPrivate.pref} sẽ xoá hẳn; ảnh ${LABELS.PhotoPublic.pref} ở ${unit} đang dùng thì giữ lại.`,
    },
    dateMissing: `Cần ${LABELS.EraseRequestedOn.pref.toLocaleLowerCase("vi")}.`,
    dateAfterToday: `${LABELS.EraseRequestedOn.pref} không được sau hôm nay.`,
    busy: "Đang gửi…",
    done: (verb: string) => `Đã ${verb.toLocaleLowerCase("vi")} theo yêu cầu.`,
    offline: "Chưa gửi được — kiểm tra mạng rồi bấm lại.",
    already: (verb: string = LABELS.EraseContactPersonalData.pref) =>
      `${LABELS.Contact.pref} này đã được ${verb.toLocaleLowerCase("vi")} từ trước.`,
    expired: "Chưa xoá được — phiên đăng nhập đã hết; bạn đăng nhập lại rồi bấm lần nữa.",
    failed: "Chưa gửi được. Máy chủ đang gặp lỗi; bấm lại sau ít phút.",
    /** Row 18f, Hỏi-3: the box closed before its answer, and the erase did not happen. */
    notErased: (verb: string = LABELS.EraseContactPersonalData.pref) =>
      `Chưa ${verb.toLocaleLowerCase("vi")} của ${contact} này.`,
    /**
     * Row 18f, Hỏi-2, shortened by the owner on 18/12: the answer was lost and the server could not say whether the erase
     * went through. The plain verb reads right under any company's name for the erase in the title.
     */
    unknown:
      "Chưa rõ đã xoá chưa vì máy chủ không trả lời. Tải lại trang: dòng còn trên danh sách là chưa xoá.",
  },
  /** S4-r8 t6: a whole number that could not be looked up; the grid beside it shows no row, which is not «nobody». */
  lookupFailed: {
    offline: "Chưa tra được số này — kiểm tra mạng rồi bấm «Thử lại».",
    expired: "Chưa tra được số này — phiên đăng nhập đã hết; bạn đăng nhập lại rồi tra lần nữa.",
    failed: "Chưa tra được số này. Bấm «Thử lại» sau ít phút.",
  },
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
      `Chọn ${contact} trùng với ${name}. Hai ${contact} này có phải là một người không? Chỉ gộp khi chắc chắn. Sau khi gộp còn một ${contact} giữ đủ số, loại và các căn của cả hai; việc gộp không hoàn tác được.`,
    search: "Gõ tên hoặc ba số cuối",
    none: `Không có ${contact} nào khớp.`,
    pick: `Chọn một ${contact} để gộp.`,
    preview: "Sau khi gộp",
    keeps: "Giữ tên",
    busy: "Đang gộp…",
    done: (name: string) => `Đã gộp vào ${name}.`,
  },
} as const;
