// Every sentence of «Chép cho khách» (roadmap row 16a, design doc docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md
// §3 and the state table), in one file for the reviewer (design/language.md). Concept names arrive as words from label()
// at the page: `u` is the unit word in lower case. The chat app's name is the label of row 13a's lead source.
import { LABELS } from "../../../generated/labels";

const ZALO = LABELS.LeadSourceSocialZalo.pref;

export const COPY_COPY = {
  panelTitle: (n: number, u: string) => `Gửi cho khách · ${n} ${u}`,
  message: "Lời nhắn",
  unitsHeading: (n: number, u: string) => `${capitalize(u)} sẽ gửi (${n})`,
  preview: "Khách sẽ nhận",
  copyOne: "Chép",
  copyAll: "Chép tất cả",
  copyForCustomer: "Chép cho khách",
  share: "Gửi",
  done: "Đã chép",
  copied: `Đã chép — dán vào ${ZALO} để gửi.`,
  copyBlocked: "Máy không cho chép tự động — chọn đoạn chữ dưới đây rồi chép.",
  noPhotos: "Chưa tải được ảnh — gửi chữ trước.",
  photoHint: `Ảnh «${LABELS.PhotoPublic.pref}» đi kèm khi bạn gửi từ điện thoại.`,
  limit: (max: number, over: number, u: string) =>
    `Một lần gửi tối đa ${max} ${u} — bỏ bớt ${over} ${u}.`,
  excluded: (items: readonly { code: string; why: string }[], u: string) =>
    items.length === 1
      ? `${items[0]!.code} không gửi được vì ${items[0]!.why}.`
      : `${items.length} ${u} không gửi được: ${items.map((i) => `${i.code} (${i.why})`).join(", ")}.`,
  removeLabel: (code: string, u: string) => `Bỏ ${u} ${code} khỏi lần gửi`,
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
