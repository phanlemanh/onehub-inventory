// Every sentence of the handover screen (row 18a), in one file for the reviewer (design/language.md). Concept names
// (the screen, hand over, undo, the receivers, the roles, the company) come from label() in the page and are passed in.

const join = (parts: readonly string[], by: string) => parts.filter(Boolean).join(by);

export const HANDOVER_COPY = {
  count: (n: number) => (n ? `${n} người đã khoá còn giữ căn hay khách` : "Không ai đang chờ"),
  keeps: (listings: number, contacts: number) =>
    join([listings ? `${listings} căn` : "", contacts ? `${contacts} khách` : ""], " · "),
  handedOver: (to: string, at: string) => `Đã bàn giao cho ${to} · ${at}`,
  emptyTitle: "Không ai đang chờ bàn giao",
  emptyWhy: "Người bị khoá mà còn giữ căn hay khách sẽ hiện ở đây.",
  dialogDescription: (name: string) =>
    `${name} đã bị khoá. Chọn người đang làm sẽ giữ căn và khách của họ. Làm sai thì hoàn tác được.`,
  listingsToHint: (listAgent: string) => `Chỉ ${listAgent} đang làm.`,
  pick: "Chọn người",
  missingListings: "Chọn người nhận căn.",
  missingContacts: "Chọn người nhận khách.",
  noListAgent: (company: string, listAgent: string) =>
    `${company} chưa có ${listAgent} nào đang làm. Mời hoặc mở khoá một ${listAgent} trước.`,
  preview: (listings: number, a: string, contacts: number, b: string) =>
    `Sẽ chuyển ${join([listings ? `${listings} căn cho ${a}` : "", contacts ? `${contacts} khách cho ${b}` : ""], " và ")}.`,
  previewWaiting: (listings: number, contacts: number) =>
    `Sẽ chuyển ${join([listings ? `${listings} căn` : "", contacts ? `${contacts} khách` : ""], " và ")}. Chọn người nhận để xem trước.`,
  busy: "Đang bàn giao…",
  undoing: "Đang hoàn tác…",
  undoLead: (name: string) =>
    `Những căn và khách của lần này trở về ${name}. Mục nào người nhận đã đổi sau đó thì giữ nguyên.`,
  done: (name: string) => `Đã bàn giao những gì ${name} giữ`,
  undone: (name: string) => `Đã trả lại cho ${name}`,
  kept: (n: number) => `${n} mục đã đổi sau bàn giao, giữ nguyên`,
  refused: {
    "not-locked":
      "Người này vừa được mở lại nên không bàn giao được nữa. Đóng hộp để thấy dòng mới.",
    "recipient-locked": "Người được chọn vừa bị khoá. Chọn người khác đang làm.",
    "recipient-not-list-agent": (listingsTo: string, listAgent: string) =>
      `${listingsTo} phải là ${listAgent} đang làm. Chọn người khác.`,
    "not-member": "Người này không còn trong danh sách. Đóng hộp để thấy dòng mới.",
    "nothing-to-hand-over":
      "Người này không còn giữ căn hay khách nào, có thể vừa được bàn giao. Đóng hộp để thấy dòng mới.",
    "not-handed-over":
      "Việc này đã được hoàn tác trước đó hoặc không còn. Tải lại để thấy dòng mới.",
  },
  failed:
    "Chưa làm được. Máy chủ đang gặp lỗi, chưa có gì thay đổi. Bạn bấm «Thử lại» sau ít phút.",
  /** The same, once the dialog was left; the words of the company layer (LAYER_COPY). */
  failedLater: "Máy chủ chưa làm được. Thử lại sau.",
} as const;

/** The sentence a refused handover or undo shows, by the server's code; anything else is the general failure. */
export function handoverRefusal(
  code: string | undefined,
  words: { listingsTo: string; listAgent: string },
): string {
  const r = HANDOVER_COPY.refused;
  if (code === "recipient-not-list-agent")
    return r["recipient-not-list-agent"](words.listingsTo, words.listAgent);
  if (
    code === "not-locked" ||
    code === "recipient-locked" ||
    code === "not-member" ||
    code === "nothing-to-hand-over" ||
    code === "not-handed-over"
  )
    return r[code];
  return HANDOVER_COPY.failed;
}
