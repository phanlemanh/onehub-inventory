// Every sentence of sending units to a customer (roadmap row 16, lối C2, design doc §4c): the selection strip of
// Inventory, the «Gửi cho khách» panel and the toast after a send, in one file for the reviewer (design/language.md).
// Concept names come from label() at the page and arrive here as words: `u` is the unit word in lower case, `sentWord`
// the name of the Sent screen. The chat app's name is the label of row 13a's lead source (one spelling, labels.yaml).
import { LABELS } from "../../../generated/labels";

const ZALO = LABELS.LeadSourceSocialZalo.pref;

export const SEND_COPY = {
  /** The button of Sent that leads to Inventory, where sending starts. */
  title: (u: string) => `Gửi ${u}`,
  stripPicked: (n: number, u: string) => `${n} ${u} đã chọn`,
  stripNotSendable: (k: number, u: string) => `${k} ${u} không gửi được`,
  sendToCustomer: (m: number) => `Gửi cho khách (${m})`,
  clear: "Bỏ chọn",
  panelTitle: (n: number, u: string) => `Gửi cho khách · ${n} ${u}`,
  recipient: "Gửi cho ai",
  recipientHint: (sentWord: string) =>
    `Tên khách, không bắt buộc — để bạn nhận ra lần gửi ở ${sentWord}`,
  unitsHeading: (n: number, u: string) => `${capitalize(u)} sẽ gửi (${n})`,
  excludedOne: (code: string, why: string) => `${code} không gửi được vì ${why}.`,
  excludedMany: (items: readonly { code: string; why: string }[], u: string) =>
    `${items.length} ${u} không gửi được: ${items.map((i) => `${i.code} (${i.why})`).join(", ")}.`,
  message: "Lời nhắn",
  messageHint: "Đi kèm link khi bạn gửi, không lưu lại.",
  create: "Tạo link",
  creating: "Đang tạo link…",
  send: "Gửi",
  resend: "Gửi lại",
  close: "Đóng",
  linkLabel: "Link cho khách",
  copyLink: "Chép link",
  linkHint: `Bấm «Gửi» để chọn ${ZALO}, Tin nhắn hay Mail trên máy của bạn.`,
  createError: "Chưa tạo được link. Kiểm tra mạng rồi bấm «Tạo link» lần nữa.",
  limit: (max: number, over: number, u: string) =>
    `Một lần gửi tối đa ${max} ${u} — bỏ bớt ${over} ${u}.`,
  copied: `Đã chép tin và link — dán vào ${ZALO} để gửi.`,
  shareFailed: "Không mở được bảng chia sẻ — chép link bằng tay.",
  /** The toast after a send. It opens with the name of the Sent screen, where the send now is. */
  sent: (sentWord: string, n: number, u: string, name?: string) =>
    name ? `${sentWord} ${n} ${u} cho ${name}` : `${sentWord} ${n} ${u}`,
  viewSent: (sentWord: string) => `Xem ở ${sentWord}`,
  removeLabel: (code: string, u: string) => `Bỏ ${u} ${code} khỏi lần gửi`,
  pickLabel: (code: string, u: string) => `Chọn ${u} ${code}`,
  pickAllLabel: (u: string) => `Chọn tất cả ${u} đang hiện`,
} as const;

function capitalize(word: string): string {
  return word.charAt(0).toLocaleUpperCase("vi") + word.slice(1);
}
