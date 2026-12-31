// Every sentence the frame shows, in one file for the reviewer (design/language.md: buttons and error sentences
// are checked by a person). Screen names are not here: they come from label() through props.
import { LABELS } from "@/generated/labels";

/** Where «sign in again» goes: the login screen of row 8. */
export const LOGIN_PATH = "/login";

export const FRAME_COPY = {
  skipToContent: "Bỏ qua tới nội dung chính",
  openSidebar: "Mở hoặc đóng thanh bên",
  /** The phone's bottom bar (ledger row navigation-in-frame): the screens a role opens most, and the account. */
  bottomBar: "Màn chính",
  /** The × at the head of the phone's navigation sheet. */
  closeSheet: "Đóng",
  brand: "OneHub",
  retry: "Thử lại",
  undo: "Hoàn tác",
  /** A save that failed after its box was left: the button of its notice, the × of the notice, and what it was about is gone. */
  reopen: "Mở lại",
  closeNotice: "Đóng",
  standingNotices: "Việc chưa lưu được",
  reopenGone: (name: string) => `${name}: không còn ở đây nữa nên không mở lại được.`,
  /** Closing a form dialog with typed input not saved (ledger row leave-unsaved-asks). */
  discard: {
    title: `${LABELS.DiscardChanges.pref}?`,
    why: "Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên.",
    discard: LABELS.DiscardChanges.pref,
    stay: LABELS.StayInDialog.pref,
  },
  confirm: {
    cancel: "Thôi",
    /** The question above the screen's own sentence of what will happen. */
    title: (verb: string) => `Bạn chắc muốn ${verb.toLocaleLowerCase("vi")}?`,
    note: "Bạn đọc kỹ việc sẽ xảy ra dưới đây trước khi bấm.",
  },
  /**
   * The server refused an action the person pressed (403: the permission table or their roles changed since the page
   * loaded). Apart from the general error, and the page refreshes its buttons when the dialog closes (row 9e).
   */
  refusedAction: "Không đủ quyền làm việc này. Tải lại trang để thấy đúng các nút.",
  signInAgain: `${LABELS.SignIn.pref} lại`,
  goHome: "Về trang đầu",
  theme: {
    button: "Đổi giao diện",
    /**
     * The row that holds the three looks, in the account menu and on the settings place Appearance: named for what it
     * chooses, not for the place (row IA-1, design/ia.md rule T-4).
     */
    row: LABELS.ColorMode.pref,
    light: "Sáng",
    dark: "Tối",
    system: "Theo thiết bị",
  },
  error: {
    title: "Màn này chưa hiện được",
    why: "Đã có lỗi khi dựng màn, phần dữ liệu bạn đã lưu không bị ảnh hưởng.",
    next: "Bạn bấm «Thử lại»; nếu vẫn lỗi, chọn màn khác trên thanh bên rồi quay lại sau.",
  },
  notFound: {
    title: LABELS.PageNotFound.pref,
    why: "Địa chỉ này không có trong ứng dụng, có thể đã gõ nhầm hoặc trang đã đổi chỗ.",
    next: "Bạn về trang đầu rồi đi tiếp từ đó.",
  },
  forbidden: {
    title: "Không đủ quyền",
    why: "Vai của bạn ở sàn này không mở được màn này, nên màn không hiện dữ liệu nào.",
    next: "Bạn cần dùng màn này thì nhờ quản trị của sàn thêm vai.",
  },
  sessionExpired: {
    title: "Phiên đăng nhập đã hết hạn",
    why: "Bạn đã rời ứng dụng quá lâu nên phiên đăng nhập kết thúc để giữ an toàn dữ liệu.",
    next: "Bạn đăng nhập lại, ứng dụng sẽ đưa bạn về đúng màn này.",
  },
  /** A write was refused because the browser now works as somebody else, or in another company; the one way on is a reload. */
  tabOver: {
    title: "Việc vừa bấm chưa được làm",
    why: "Trình duyệt này đã đổi sàn hoặc đổi người đăng nhập sau khi bạn mở trang. Bạn tải lại trang rồi làm lại; chữ đang gõ ở đây sẽ mất.",
    reload: "Tải lại trang",
  },
  offline: {
    title: "Mất kết nối mạng",
    detail:
      "Thiết bị đang không có mạng nên thay đổi mới chưa lưu được. Bạn kiểm tra wifi hoặc dữ liệu di động; khi có mạng lại, băng này tự tắt và bạn lưu tiếp.",
  },
  saveFailedOffline: {
    title: "Chưa lưu được vì mất kết nối mạng",
    detail: "Phần bạn đang nhập vẫn còn; khi có mạng lại, bạn bấm «Thử lại».",
  },
  /** Second column of the App Shell (row 1o). */
  secondColumn: {
    all: "Tất cả",
    allLinks: "Tất cả link",
    byStatus: "Theo trạng thái",
    collapse: "Gập cột thứ hai",
    expand: "Mở cột thứ hai",
    resize: "Đổi bề rộng cột thứ hai",
    /** The arrow beside a project or a complex that hides or shows the places inside it (row BH-1). */
    openPlace: (name: string) => `Mở ${name}`,
    closePlace: (name: string) => `Gập ${name}`,
  },
  appError: {
    title: "Ứng dụng chưa mở được",
    detail: "Đã có lỗi khi mở ứng dụng. Bạn bấm «Thử lại»; nếu vẫn lỗi, tải lại trang sau ít phút.",
  },
} as const;
