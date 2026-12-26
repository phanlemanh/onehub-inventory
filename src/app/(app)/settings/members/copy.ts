// Every sentence of the members screen, in one file for the reviewer (design/language.md). Concept names (member,
// invite, change roles, the roles, company admin) come from label() in the page and are passed in.

export const MEMBERS_COPY = {
  columns: {
    name: "Tên",
    email: "Email",
    roles: "Vai",
    invited: "Người mời",
    invitedAt: "Ngày mời",
  },
  invitedBy: (name: string | null, date: string) => (name ? `${name} · ${date}` : "—"),
  peopleCount: (n: number) => `${n} người trong sàn`,
  save: "Lưu",
  sending: "Đang gửi…",
  saving: "Đang lưu…",
  inviteDescription: "Người được mời nhận một thư, rồi đăng nhập bằng chính email này để vào sàn.",
  rolesDescription: (name: string) => `Chọn các vai của ${name} trong sàn. Cần ít nhất một vai.`,
  emailLabel: "Email",
  nameLabel: "Tên trong sàn",
  rolesLabel: "Vai",
  emailEmpty: "Chưa gõ email. Gõ email người này dùng để đăng nhập.",
  emailInvalid: "Email chưa đúng khuôn, ví dụ ten@congty.vn.",
  nameEmpty: "Gõ tên người này như sàn vẫn gọi.",
  rolesEmpty: "Chọn ít nhất một vai.",
  alreadyMember: "Email này đã ở trong sàn.",
  lastAdmin: (admin: string) =>
    `Mỗi sàn cần ít nhất một ${admin}. Gán vai này cho người khác trước.`,
  rolesStale:
    "Vai của người này vừa được người khác đổi. Các ô trên là vai mới; bạn chọn lại rồi lưu.",
  // Said in the screen banner: the person closed the dialog before this answer came. The banner puts its own full stop
  // after `message`, and has no «Thử lại», so no sentence here names that button.
  rolesNotSaved: (name: string, changeRoles: string) => ({
    message: `Chưa đổi được vai của ${name}`,
    detail: `Mở lại «${changeRoles}» để xem vai đang có rồi chọn lại.`,
  }),
  rolesServerFailed: (name: string) =>
    `Chưa đổi được vai của ${name} — máy chủ báo lỗi. Thử lại sau ít phút.`,
  // The answer was lost, and the banner is another work's or the person is on another screen.
  rolesUnknown: (name: string, changeRoles: string) => ({
    message: `Mất kết nối mạng, không rõ vai của ${name} đã đổi hay chưa`,
    detail: `Mở lại «${changeRoles}» để xem vai đang có.`,
  }),
  // No dialog to open again: the list says who is still locked.
  unlockUnknown: (name: string, members: string) => ({
    message: `Mất kết nối mạng, không rõ ${name} đã được mở khoá hay chưa`,
    detail: `Xem lại danh sách ${members} rồi hãy thử lại.`,
  }),
  unlockFailed: (name: string) =>
    `Chưa mở lại được ${name} — máy chủ báo lỗi. Thử lại sau ít phút.`,
  failed:
    "Chưa lưu được. Máy chủ đang gặp lỗi, phần bạn đã gõ vẫn còn. Bạn bấm «Thử lại» sau ít phút.",
  /** The same, once the dialog it was typed in was left; the words of the company layer (LAYER_COPY). */
  failedLater: "Máy chủ chưa làm được. Thử lại sau.",
  invited: (name: string) => `Đã mời ${name}`,
  rolesChanged: (name: string) => `Đã đổi vai của ${name}`,
  // Row 18a: the lock dialog says three things and no count (decision 0016: a company admin does not see stock by
  // right); the handover is named by the concept the page passes in.
  lockPoints: (name: string, company: string, teamLead: string, handOver: string) =>
    [
      `${name} ra khỏi ${company} ngay, phiên đang mở cũng thôi.`,
      `${name} không đăng nhập vào ${company} được nữa, cho tới khi được mở lại.`,
      `${teamLead} sẽ ${handOver.toLowerCase()} những gì ${name} đang giữ cho người khác.`,
    ] as const,
  lockLead: (name: string) => `Bạn sắp khoá ${name}. Sau bước này:`,
  locking: "Đang khoá…",
  lockSelf: "Bạn không tự khoá chính mình được. Nhờ một người quản trị khác làm việc này.",
  lockLastAdmin: (admin: string) =>
    `Mỗi sàn cần ít nhất một ${admin} đang làm. Gán vai này cho người khác trước.`,
  lockStale: "Người này vừa được người khác khoá hoặc mở lại. Đóng hộp để thấy dòng mới.",
  lockedDone: (locked: string, name: string) => `${locked}: ${name}`,
  unlockedDone: (name: string) => `Đã mở lại ${name}`,
  // Row 18c: the remove dialog says three things and no count, as the scope gate's clickable version showed them; the
  // sentence of a person who still holds units or contacts is removeStillHolds, passed in as a label of the dialog.
  removeLead: (name: string, company: string) =>
    `Bạn sắp gỡ ${name} khỏi ${company}. Sau bước này:`,
  removePoints: (name: string, members: string, adminLog: string, unit: string) =>
    [
      `${name} rời danh sách ${members}; tên vẫn hiện đúng trên lịch sử căn, khách và ${adminLog}.`,
      `Muốn ${name} quay lại thì mời lại cùng email, với vai mới.`,
      `${unit} và khách đã bàn giao ở lại với người nhận.`,
    ] as const,
  removing: "Đang gỡ…",
  // A sentence, not a label (labels stay short): the team lead's word comes from the labels.
  removeStillHolds: (teamLead: string) =>
    `Người này còn căn hoặc khách đứng tên. Nhờ ${teamLead} bàn giao trước.`,
  removeSelf: "Bạn không tự gỡ chính mình được. Nhờ một người quản trị khác làm việc này.",
  removeStale: "Người này vừa được người khác gỡ hoặc mở khoá. Đóng hộp để thấy dòng mới.",
  removedDone: (name: string, company: string) => `Đã gỡ ${name} khỏi ${company}`,
} as const;

/** The sentence a refused lock or unlock shows, by the server's code; anything else is the general failure. */
export function lockRefusal(code: string | undefined, admin: string): string {
  if (code === "self") return MEMBERS_COPY.lockSelf;
  if (code === "last-admin") return MEMBERS_COPY.lockLastAdmin(admin);
  if (code === "already-locked" || code === "not-locked" || code === "not-member")
    return MEMBERS_COPY.lockStale;
  return MEMBERS_COPY.failed;
}

/** Row 18c: the sentence a refused remove shows, by the server's code (still-holds has its own, from the labels). */
export function removeRefusal(code: string | undefined): string {
  if (code === "self") return MEMBERS_COPY.removeSelf;
  if (code === "not-locked" || code === "not-member") return MEMBERS_COPY.removeStale;
  return MEMBERS_COPY.failed;
}
