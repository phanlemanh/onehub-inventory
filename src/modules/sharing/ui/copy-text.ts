// Every sentence of «Chép cho khách» (roadmap row 16a, design doc docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md
// §3 and the state table), in one file for the reviewer (design/language.md). Concept names arrive as words from label()
// at the page: `u` is the unit word in lower case. The chat app's name is the label of row 13a's lead source.
import { LABELS } from "../../../generated/labels";

const ZALO = LABELS.LeadSourceSocialZalo.pref;

export const COPY_COPY = {
  panelTitle: (n: number, u: string) => `Gửi cho khách · ${n} ${u}`,
  unitsHeading: (n: number, u: string) => `${capitalize(u)} sẽ gửi (${n})`,
  preview: "Khách sẽ nhận",
  copyOne: "Chép",
  copyText: "Chép chữ",
  copyAll: "Chép tất cả",
  share: "Gửi",
  done: "Đã chép",
  copied: `Đã chép — dán vào ${ZALO} để gửi.`,
  copyBlocked: "Chưa chép được — chọn chữ rồi chép tay.",
  noPhotos: "Chưa tải được ảnh — gửi chữ trước.",
  noPhotosYet: (u: string) =>
    `${capitalize(u)} chưa có ảnh «${LABELS.PhotoPublic.pref}» — chỉ gửi chữ.`,
  preparingPhotos: "Đang chuẩn bị ảnh…",
  photoAlt: (k: number, unit: string, u: string) => `Ảnh ${k} của ${u} ${unit}`,
  downloadN: (n: number) => `Tải ${n} ảnh`,
  // Layout B′ (Hỏi-4): the message sits beside the one button that takes it, and says so.
  messageWithAll: "Lời nhắn — chỉ đi kèm «Chép tất cả»",
  addMessage: "Thêm lời nhắn",
  excludedNotice: (items: readonly { code: string; why: string }[]) =>
    `Đã bỏ ${items.map((i) => `${i.code} (${i.why})`).join(", ")} — không gửi được.`,
  limit: (max: number, over: number, u: string) =>
    `Một lần gửi tối đa ${max} ${u} — bỏ bớt ${over} ${u}.`,
  removeLabel: (code: string, u: string) => `Bỏ ${u} ${code} khỏi lần gửi`,
  // Row ZL-8: beside another lane, the copy has a name, and the message goes by either.
  via: "Gửi qua",
  copyLane: "Chép hoặc chia sẻ",
  message: "Lời nhắn",
  countChanged: (n: number, u: string) => `Tin còn ${n} ${u}. Xem lại lời nhắn.`,
  useSample: "Dùng câu có sẵn",
  takeBack: "Lấy lại lời vừa viết",
} as const;

/** The greeting the panel starts with; the person edits it. No link any more (decision 0078). */
export function defaultCopyMessage(n: number, u: string): string {
  return `Em gửi anh/chị ${n} ${u} phù hợp:`;
}

/** What «Chép tất cả» copies: the greeting, then each unit's public text, numbered in the order ticked. */
export function copyAllText(greeting: string, units: readonly string[]): string {
  const body = units.map((text, i) => `${i + 1}. ${text}`).join("\n\n");
  return greeting.trim() ? `${greeting.trim()}\n\n${body}` : body;
}

function capitalize(word: string): string {
  return word.charAt(0).toLocaleUpperCase("vi") + word.slice(1);
}
