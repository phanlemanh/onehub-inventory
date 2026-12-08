// Every sentence of the settings entry (row IA-1) that is not a concept's name, in one file for the reviewer
// (design/language.md). Concept names come from label(); the look's own words stay in FRAME_COPY.theme.
const SWITCH_TO = "Đổi sang";

export const SETTINGS_COPY = {
  /** Under the ColorMode row of the Appearance place. */
  appearanceHint: "Chọn sáng, tối hay theo thiết bị. Lựa chọn lưu trên máy này.",
  /** The two rows of the Profile place (row IA-2), the same words as the members list. */
  profileName: "Tên",
  profileEmail: "Email",
  /** On the row of the company being worked in (My companies, row IA-2). */
  currentCompany: "Đang làm",
  /** The button at the end of every other company's row, and its accessible name. */
  switchTo: SWITCH_TO,
  switchToNamed: (company: string) => `${SWITCH_TO} ${company}`,
  /** Under the list when the move did not happen: what happened, why, what to do next (design/language.md §5). */
  switchFailed: {
    "not-member": (company: string) =>
      `Chưa đổi được sàn — bạn không còn thuộc ${company}. Tải lại trang để thấy danh sách mới.`,
    "signed-out": "Chưa đổi được sàn — phiên đăng nhập đã hết. Bạn đăng nhập lại rồi đổi lại.",
    server: "Chưa đổi được sàn — máy chủ báo lỗi. Bạn thử lại sau ít phút.",
    offline: `Chưa đổi được sàn — mất kết nối mạng. Có mạng lại thì bấm «${SWITCH_TO}» lần nữa.`,
  },
  /** My companies of a person in no company, with the same way out as the sign-in page. */
  noCompanies: "Bạn chưa thuộc sàn nào. Nhờ quản trị sàn mời bạn.",
} as const;
