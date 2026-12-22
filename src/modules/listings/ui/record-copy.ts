// Frame words of the full unit record (roadmap row 3b, _acceptance/ho-so-du-thong-tin). Concept names come from the
// label table through the page (label()); only the sentences around them live here.

export const RECORD_COPY = {
  /** A part of the listing that has no value yet. */
  missing: "Chưa có",
  /** A slot button while its action runs: turned off, these words (owner, 27/11, question (e): «nút tắt và đổi chữ
   * «Đang lưu…»»). */
  saving: "Đang lưu…",
  /** The record head's «…»: «Việc với căn 0905» (the «…» rule, owner 27/11). */
  moreOn: (unitWord: string, unitNumber: string) =>
    `Việc với ${unitWord.toLowerCase()} ${unitNumber}`,
  lacking: (parts: readonly string[]) => `Còn thiếu: ${parts.join(", ")}`,
  complete: "Đủ thông tin",
  /** Row 3h (B): a complete listing says it on one line, after a check mark: «Đủ thông tin · 5/5». */
  completeLine: (have: number, need: number) => `Đủ thông tin · ${have}/${need}`,
  /** Row 3h (B): the lead of the missing parts, each part a button after it. */
  lackingLead: "Còn thiếu:",
  confirmedToday: "Xác nhận với chủ nhà hôm nay",
  confirmedDaysAgo: (days: number) => `Xác nhận với chủ nhà ${days} ngày trước`,
  neverConfirmed: "Chưa xác nhận với chủ nhà",
  /** Row 3h (C): a confirmation older than STALE_CONFIRMATION_DAYS, in the warning colour. */
  staleConfirmation: (days: number) => `Quá ${days} ngày — nên xác nhận lại`,
  /** One line of the listings of a unit: «Lần 2». */
  listingNumber: (n: number) => `Lần ${n}`,
  /** Row 3h (D): the listing in view, among the unit's listings. */
  listingInView: (n: number) => `Lần ${n} · đang xem`,
  viewingEarlier: (n: number) => `Đang xem lần chào cũ · Lần ${n}`,
  backToNewest: "Về lần mới nhất",
  /**
   * Row 3h (C1, C2; the shared button rule, sentence 2): a task the listing's status blocks gives its place to one quiet
   * line saying why: «<unit> <status>, không <task>», the three words from the label table (the owner's example is in
   * design/behaviors.md, «Chuẩn nút dùng chung»).
   */
  blocked: (unit: string, status: string, task: string) =>
    `${unit} ${status.toLocaleLowerCase("vi")}, không ${task.toLocaleLowerCase("vi")}`,
  /** «Mã căn»: the code of the unit, from the unit's label. */
  unitCode: (unit: string) => `Mã ${unit.toLocaleLowerCase("vi")}`,
  /** The heading of the unit's listings with their count, after the label passed in. */
  listingsOfUnit: (listings: string, unit: string, n: number) =>
    `${listings} của ${unit.toLocaleLowerCase("vi")} · ${n}`,
  /** Row 3g: editing the four details of the open listing. «căn 1101». */
  detailsWhat: (unit: string, unitNumber: string) =>
    `${unit.toLocaleLowerCase("vi")} ${unitNumber}`,
  detailsTitle: (edit: string, what: string) => `${edit} thông tin ${what}`,
  /** The four parts by the company's own words (label table), lower case inside the sentence. */
  detailsDescription: (parts: readonly string[]) =>
    `Đổi ${parts.map((p) => p.toLocaleLowerCase("vi")).join(", ")}. Xoá chữ trong ô là chưa có. Tính là vừa xác nhận với chủ nhà.`,
  detailsSubmit: "Lưu",
  detailsBusy: "Đang lưu…",
  detailsNone: "Chưa có",
  detailsTooLong: (limit: number) => `Dài quá ${limit} ký tự.`,
  detailsDone: (what: string) => `Đã đổi thông tin ${what}.`,
  detailsUndone: (what: string) => `Đã hoàn tác: thông tin ${what}.`,
  /** Why a save of the details did not go through; the dialog keeps what was typed. */
  detailsFailed: (why: "offline" | "conflict" | "expired" | "fault" | "refused") =>
    why === "offline"
      ? "Chưa lưu được — mất kết nối mạng. Có mạng lại thì bấm «Thử lại»."
      : why === "conflict"
        ? "Chưa lưu: bản này vừa đổi từ chỗ khác. Đóng hộp để thấy bản mới, rồi sửa lại."
        : why === "expired"
          ? "Chưa lưu được — phiên đăng nhập đã hết; bạn đăng nhập lại rồi bấm «Thử lại»."
          : why === "refused"
            ? "Không đủ quyền làm việc này."
            : "Chưa lưu được — máy chủ báo lỗi. Thử lại sau ít phút.",
  /**
   * VP10-4: why one «Lưu» of the record in edit did not go through, on one line right above the foot's buttons; every
   * field keeps what was typed and the record stays in edit.
   */
  editFailed: (why: "offline" | "conflict" | "expired" | "fault") =>
    why === "offline"
      ? "Chưa lưu được — mất kết nối mạng. Chữ đã gõ còn nguyên; có mạng lại thì bấm «Lưu» lần nữa."
      : why === "conflict"
        ? "Chưa lưu: căn này vừa đổi từ chỗ khác. Bấm «Thôi» để thấy bản mới, rồi sửa lại."
        : why === "expired"
          ? "Chưa lưu được — phiên đăng nhập đã hết; đăng nhập lại rồi bấm «Lưu» lần nữa."
          : "Chưa lưu được — máy chủ báo lỗi. Chữ đã gõ còn nguyên; thử lại sau ít phút.",
  /** VP10-4: the server would not take one part of a «Lưu», said right under that part's input (T8). */
  editPartRefused: "Máy chủ không nhận giá trị này — sửa lại rồi bấm «Lưu».",
  /** Row DT-5: meanwhile the unit was matched, so its project is the catalog's to say, or Settings stopped using it. */
  projectLocked: (unit: string, catalog: string, project: string) =>
    `${unit} vừa khớp ${catalog.toLocaleLowerCase("vi")} hoặc đã ngừng dùng, không đổi ${project.toLocaleLowerCase("vi")} được nữa.`,
  /** VP10-4: an asking price is changed, never cleared (save-door.ts, undoRecord). */
  priceNeeded: (price: string) => `${price} không để trống được — gõ như 4,65 tỷ hoặc 950 triệu.`,
  detailsUndoFailed: (
    what: string,
    why: "offline" | "conflict" | "expired" | "fault" | "refused",
  ) =>
    why === "offline"
      ? `Chưa hoàn tác được thông tin ${what} vì mất kết nối mạng; có mạng lại thì bấm «Thử lại».`
      : why === "conflict"
        ? `Chưa hoàn tác được: ${what} vừa đổi từ chỗ khác.`
        : why === "expired"
          ? `Chưa hoàn tác được vì phiên đăng nhập đã hết; đăng nhập lại rồi bấm «Thử lại».`
          : `Chưa hoàn tác được thông tin ${what}.`,
} as const;

/** Row 3h (C): a confirmation older than this many days asks to be made again (Quỹ hàng's «Xác nhận <14 ngày»). */
export const STALE_CONFIRMATION_DAYS = 14;

/** The sentence at the head of the record: how long ago the listing was confirmed with the owner. */
export function confirmationSentence(days: number | null): string {
  if (days === null) return RECORD_COPY.neverConfirmed;
  return days === 0 ? RECORD_COPY.confirmedToday : RECORD_COPY.confirmedDaysAgo(days);
}
