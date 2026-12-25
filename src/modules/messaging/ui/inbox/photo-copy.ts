// The sentences about a photo an owner sent, word for word as the owner approved them (row ZL-7: the state table of the
// design, held by photo-copy.test.ts). The chat app's name, the unit and the tab are labels.
import { LABELS } from "@/generated/labels";
import { formatTime } from "@/lib/format";
import { PHOTO_LIMITS } from "@/modules/listings";

import type { AddProblem } from "./photo-doors";

const NOUN = LABELS.Unit.pref.toLocaleLowerCase("vi");
const INSIDE = LABELS.PhotoPrivate.pref;
/** «căn S1.01-0905»; without a unit chosen yet, «căn…». */
const unitNamed = (code: string | null) =>
  code === null ? `${NOUN}…` : `${NOUN} ${code || "chưa có mã"}`;
const addThis = (code: string | null) => `${LABELS.AddPhotos.pref} này vào ${unitNamed(code)}`;

export const PHOTO_WORDS = {
  /** `code` is null while there are several units to choose from. */
  addThis,
  addAll: (n: number, code: string | null) =>
    n === 1 ? addThis(code) : `Thêm ${n} ảnh vào ${unitNamed(code)}`,
  adding: (at: number, of: number) => `Đang thêm ${at}/${of}…`,
  added: (n: number, code: string) => `Đã thêm ${n} ảnh vào ảnh ${INSIDE} của ${unitNamed(code)}.`,
  partly: (got: number, of: number) => `Đã vào ${got}/${of} ảnh.`,
  again: "Thử lại",
  full: `Ảnh ${INSIDE} của ${NOUN} này đã đủ ${PHOTO_LIMITS.maxPrivate}. Gỡ bớt ở hồ sơ ${NOUN} rồi thêm lại.`,
  notMine: `Bạn không còn giữ ${NOUN} này nên ảnh chưa vào.`,
  /** The same after an add whose answer was lost: that photo may be in. */
  notMineUnsure: `Bạn không còn giữ ${NOUN} này. Chưa rõ ảnh đã vào chưa.`,

  /** The code follows, and opens the record. */
  allIn: `Đã vào ảnh của ${NOUN} `,
  someIn: (n: number, of: number) => `${n}/${of} ảnh đã vào ${NOUN} `,
  elsewhere: `Đã vào ảnh của một ${NOUN} khác`,
  noCode: "chưa có mã",

  before: "Ảnh trước",
  next: "Ảnh sau",
  /** Its place and its hour; nobody guesses what it shows. */
  name: (n: number, of: number, at: string) =>
    `Ảnh ${n + 1}/${of} chủ nhà gửi lúc ${formatTime(at)}`,
  more: (n: number) => `, còn ${n} ảnh nữa`,
} as const;

const PROBLEMS: Record<AddProblem, string> = {
  gone: `${LABELS.LeadSourceSocialZalo.pref} không còn giữ ảnh này. Nhờ chủ nhà gửi lại.`,
  failed: "Chưa tải được ảnh.",
  unsure: "Chưa rõ ảnh đã vào chưa.",
  bad: "Ảnh này không đọc được. Nhờ chủ nhà gửi lại.",
  "too-large": "Ảnh lớn hơn 20 MB. Nhờ chủ nhà gửi bản nhỏ hơn.",
};
export const problemSentence = (why: AddProblem) => PROBLEMS[why];
