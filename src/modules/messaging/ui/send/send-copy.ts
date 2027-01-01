// Every sentence of sending units through the brokerage's own account (row ZL-8), as the approved state table of the design has it.
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { LABELS } from "@/generated/labels";
import { MAX_MESSAGE_CHARS } from "@/modules/sharing";

import { sentFrom } from "../inbox/copy";

const ZALO = LABELS.LeadSourceSocialZalo.pref;
const OURS = LABELS.MessagingChannel.pref;
const UNIT = LABELS.Unit.pref.toLowerCase();
/** Why a unit cannot go to a buyer any more. */
const GONE = {
  "not-active": "không còn đang chào",
  "not-ready": "chưa sẵn sàng bán",
  removed: "đã xoá khỏi sàn",
} as const;

/** `everybody`: they reach the buyers of the whole brokerage, so none of these are «theirs». */
export const SEND_UNITS_COPY = {
  to: "Gửi cho ai",
  hint: "Gõ tên hoặc ba số cuối",
  searching: "Đang tìm…",
  retry: FRAME_COPY.retry,
  saveNew: "Lưu khách mới",
  none: (everybody: boolean) =>
    everybody ? `${LABELS.Company.pref} chưa có khách nào.` : "Bạn chưa phụ trách khách nào.",
  noMatch: (everybody: boolean) =>
    `Không có khách nào khớp. Ở đây chỉ có khách mua, khách thuê${everybody ? "" : " bạn phụ trách"}.`,
  more: "Còn khách khác. Gõ thêm để thấy.",
  unread: "Chưa đọc được danh sách khách.",
  who: ({ name, tails }: { name: string; tails: readonly string[] }) =>
    tails.length > 0 ? `${name} · số đuôi ${tails.join(", ")}` : name,

  lane: OURS,
  chooseFirst: "Chọn khách để gửi.",
  notLooked: (name: string) => `Chưa tìm ${name} trên ${ZALO}.`,
  lookFirst: `Tìm trên ${ZALO} để thấy đúng người trước khi gửi.`,
  notYet: "Chưa nhắn được cho khách này.",
  toCopy: "Sang «Chép hoặc chia sẻ»",
  wrote: `Khách đã nhắn tới ${OURS}.`,
  gets: "Khách sẽ nhận",
  getsHint: `Một tin. Mã ${UNIT} không gửi đi.`,
  dropUnit: (code: string) => `Bỏ ${UNIT} ${code} khỏi lần gửi`,
  from: `${sentFrom("khách")} Tin này chưa có ảnh.`,
  send: (n: number, name: string) => `Gửi ${n} ${UNIT} cho ${name}`,
  over: (max: number, over: number) =>
    `Một tin gửi tối đa ${max} ${UNIT} — bỏ bớt ${over} ${UNIT}.`,
  tooLong: `Tin dài quá ${new Intl.NumberFormat("vi-VN").format(MAX_MESSAGE_CHARS)} ký tự. Rút lời nhắn hoặc bỏ bớt ${UNIT}.`,
  sending: "Đang gửi…",
  changed: (codes: readonly string[]) =>
    `${LABELS.Unit.pref} ${codes.join(", ")} vừa đổi. Xem lại tin rồi bấm «Gửi».`,
  dropped: (units: readonly { code: string; gone: keyof typeof GONE }[]) =>
    `Đã bỏ ${units.map(({ code, gone }) => `${code} (${GONE[gone]})`).join(", ")} — không gửi được.`,
  sent: (n: number, name: string) => `Đã chuyển ${n} ${UNIT} cho ${name}.`,
  seeSent: `Xem ở ${LABELS.Sent.pref}`,
  notSentMoved: (codes: readonly string[]) => `Chưa đi: ${UNIT} ${codes.join(", ")} vừa đổi.`,
  openTalk: "Mở cuộc trò chuyện",
  unclear: `Chưa rõ tin đã đi chưa. Xem ${OURS} trên điện thoại trước khi gửi lại.`,
  unsure: "Chưa rõ đã gửi chưa. Bấm lại vẫn chỉ tính một lần.",
  customerMoved: "Bạn không còn gửi được cho khách này.",
} as const;
