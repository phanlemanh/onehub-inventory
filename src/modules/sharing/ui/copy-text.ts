// Every sentence of «Chép cho khách» (roadmap row 16a, design doc docs/superpowers/specs/2026-12-11-chep-cho-khach-design.md
// §3 and the state table), in one file for the reviewer (design/language.md). Concept names arrive as words from label()
// at the page: `u` is the unit word in lower case. The chat app's name is the label of row 13a's lead source.
import { LABELS } from "../../../generated/labels";
import type { PublicUnitField } from "../public-unit";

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

/** The word of each field that can be left out, and whether it holds a number. */
const HELD_BACK: { readonly [K in PublicUnitField]?: { word: string; isNumber?: true } } = {
  bedrooms: { word: LABELS.BedroomsTotal.pref, isNumber: true },
  building: { word: LABELS.Building.pref },
  project: { word: LABELS.Subdivision.pref },
  livingArea: { word: LABELS.LivingArea.pref, isNumber: true },
  directionFaces: { word: LABELS.DirectionFaces.pref },
};
const THOSE = ["ô ấy", "hai ô ấy", "ba ô ấy"];
const listed = new Intl.ListFormat("vi", { type: "conjunction" });

/** What the sender is told of the fields left out of a unit's text (row chep-1-o-gui-khach, AC-4): the fields, never what stood in them. */
export function heldBackSentences(heldBack: readonly PublicUnitField[]): string[] {
  const held = heldBack.flatMap((field) => HELD_BACK[field] ?? []);
  const say = (isNumber: boolean, why: (n: number) => string) => {
    const words = held.filter((one) => Boolean(one.isNumber) === isNumber).map(({ word }) => word);
    const unit = LABELS.Unit.pref.toLocaleLowerCase("vi");
    return words.length > 0
      ? [`Không gửi ${listed.format(words)} của ${unit} này: ${why(words.length)}.`]
      : [];
  };
  return [
    ...say(false, (n) => `${THOSE[n - 1]} có số điện thoại, email hoặc dãy số dài`),
    ...say(true, () => "số quá lớn"),
  ];
}

/** What «Chép tất cả» copies: the greeting, then each unit's public text, numbered in the order ticked. */
export function copyAllText(greeting: string, units: readonly string[]): string {
  const body = units.map((text, i) => `${i + 1}. ${text}`).join("\n\n");
  return greeting.trim() ? `${greeting.trim()}\n\n${body}` : body;
}

function capitalize(word: string): string {
  return word.charAt(0).toLocaleUpperCase("vi") + word.slice(1);
}
