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
  sending: "Đang gửi",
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
  failed:
    "Chưa lưu được. Máy chủ đang gặp lỗi, phần bạn đã gõ vẫn còn. Bạn bấm «Thử lại» sau ít phút.",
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
} as const;

/** The sentence a refused lock or unlock shows, by the server's code; anything else is the general failure. */
export function lockRefusal(code: string | undefined, admin: string): string {
  if (code === "self") return MEMBERS_COPY.lockSelf;
  if (code === "last-admin") return MEMBERS_COPY.lockLastAdmin(admin);
  if (code === "already-locked" || code === "not-locked" || code === "not-member")
    return MEMBERS_COPY.lockStale;
  return MEMBERS_COPY.failed;
}
