// Words of the photos of a listing and of the ready-to-list line (row 15, _acceptance/anh-va-san-sang-ban design.md and
// its state table). Concept names come from the label table (ontology/labels.yaml) through LABELS and statusLabel; only
// the sentences around them live here, in one file for the reviewer (design/language.md).
import { LABELS } from "@/generated/labels";
import type { ListingStandardStatus } from "@/generated/ontology";
import { statusLabel } from "@/lib/format";

import { PHOTO_LIMITS, type PhotoRejectReason } from "../../photos";
import type { ReadyCondition } from "../../ready";
import { RECORD_COPY } from "../record-copy";

type Tab = "Public" | "Private";
type Tx = "sale" | "lease" | undefined;

const lower = (text: string) => text.toLocaleLowerCase("vi");
const pick = (entry: { pref: string; lease?: string }, tx: Tx) =>
  tx === "lease" && entry.lease ? entry.lease : entry.pref;

/** The words of one tab, by its permission. */
const tabWord = (tab: Tab) =>
  tab === "Public" ? LABELS.PhotoPublic.pref : LABELS.PhotoPrivate.pref;

export const PHOTO_COPY = {
  section: LABELS.PhotosSection.pref,
  add: LABELS.AddPhotos.pref,
  cover: LABELS.CoverPhoto.pref,
  setCover: LABELS.SetCoverPhoto.pref,
  remove: LABELS.RemovePhoto.pref,
  tab: tabWord,
  /** MovePhotoToTab joined with the other tab's label. */
  moveTo: (tab: Tab) => `${LABELS.MovePhotoToTab.pref} ${tabWord(tab)}`,
  /** The «…» of one photo, by the «…» rule: «Việc với ảnh 3». */
  more: (n: number) => `Việc với ảnh ${n}`,
  /** The picture's name for a screen reader: ListingPhoto, the unit number, and the place «3/8». */
  alt: (unitNumber: string, n: number, of: number) =>
    `${LABELS.ListingPhoto.pref} ${unitNumber} · ${n}/${of}`,
  /** A small picture of the strip under the large one. */
  show: (n: number) => `Xem ảnh ${n}`,
  /** The large picture's place among the photos: «3/8». */
  place: (n: number, of: number) => `${n}/${of}`,
  /** The tab a person may not see: a lock, no count, and why. */
  locked: "Chỉ người giữ căn và trưởng nhóm xem",
  empty: {
    Public: {
      title: "Chưa có ảnh gửi được cho khách",
      why: "Ảnh ở ngăn này mới ra trang khách.",
    },
    Private: {
      title: "Chưa có ảnh nội bộ",
      why: "Giấy tờ, ảnh chỉ người trong sàn xem; ảnh ở ngăn này không ra trang khách.",
    },
  } satisfies Record<Tab, { title: string; why: string }>,
  /** On a computer, under the empty state and the grid: the two other ways in. */
  dropHint: "Kéo ảnh vào đây, hoặc dán bằng ⌘V (Ctrl+V trên Windows)",
  /** Why a picked file did not go in, on its red tile. */
  rejected: (reason: PhotoRejectReason | "too-large-stored", tab: Tab): string => {
    switch (reason) {
      case "heic":
        return "Ảnh HEIC chưa đọc được — xuất sang JPEG rồi thêm lại";
      case "type":
        return "Tệp này không phải ảnh — chọn ảnh JPEG, PNG hoặc WebP";
      case "too-large":
        return `Ảnh lớn hơn ${PHOTO_LIMITS.maxFileBytes / 1024 ** 2} MB — chọn ảnh nhỏ hơn`;
      case "too-large-stored":
        return `Ảnh vẫn lớn hơn ${PHOTO_LIMITS.maxStoredBytes / 1024 ** 2} MB sau khi thu nhỏ — chọn ảnh khác`;
      case "too-many":
        return `Ngăn này đã đủ ${tab === "Public" ? PHOTO_LIMITS.maxPublic : PHOTO_LIMITS.maxPrivate} ảnh`;
    }
  },
  /** The network or the server failed while one photo was going up. */
  uploadFailed: "Chưa tải lên được — thử lại",
  /** The session ended while one photo was going up. */
  uploadExpired: "Phiên đăng nhập đã hết — đăng nhập lại rồi thêm ảnh này lần nữa",
  /** A pending tile: its file is being redrawn and sent. */
  sending: (name: string) => `Đang tải lên ${name}`,
  dismiss: "Bỏ",
  /** The list could not be read. */
  loadFailed: {
    title: "Chưa tải được ảnh",
    why: "Máy chủ chưa trả danh sách ảnh của lần chào này.",
  },
  removed: "Đã xoá ảnh",
  removeUndone: "Đã đưa ảnh về chỗ cũ",
  /** An undo of a photo whose picture was added again from the chat it came from (row ZL-7). */
  backAlready: "Ảnh này đã có lại trong căn.",
  removeFailed: "Không xoá được ảnh — thử lại",
  removeUndoFailed: "Chưa hoàn tác được — ảnh vẫn đã xoá",
  coverSet: "Đã đặt ảnh bìa",
  coverUndone: "Đã đưa ảnh bìa về như trước",
  coverFailed: "Không đặt được ảnh bìa — thử lại",
  coverUndoFailed: "Chưa hoàn tác được — ảnh bìa vẫn là ảnh mới",
  moved: (tab: Tab) => `Đã chuyển ảnh sang ngăn ${lower(tabWord(tab))}`,
  moveUndone: "Đã đưa ảnh về ngăn cũ",
  moveFailed: "Không chuyển được ảnh — thử lại",
  moveUndoFailed: "Chưa hoàn tác được — ảnh vẫn ở ngăn mới",
} as const;

/** The word the record uses for one ready-to-list condition, as «Còn thiếu» names it. */
export function conditionWord(condition: ReadyCondition): string {
  switch (condition) {
    case "unitNumber":
      return RECORD_COPY.unitCode(LABELS.Unit.pref);
    case "listPrice":
      return LABELS.ListPrice.pref;
    case "legalStatus":
      return LABELS.LegalStatus.pref;
    case "occupantType":
      return LABELS.OccupantType.pref;
  }
}

/** The move did not go through: «Chưa lên <Active> được». */
const READY_REFUSED_TITLE = (tx: Tx) => `Chưa lên ${statusLabel("Active", tx)} được`;

export const READY_COPY = {
  ready: (tx: Tx) => pick(LABELS.ReadyToList, tx),
  notReady: (tx: Tx) => pick(LABELS.NotReadyToList, tx),
  /** After the not-ready label: «thiếu pháp lý, hiện trạng». */
  lacking: (missing: readonly ReadyCondition[]) =>
    `thiếu ${missing.map((c) => lower(conditionWord(c))).join(", ")}`,
  /** The button: MoveToStatus joined with the company's word for Active (MoveToStatus then Active). */
  button: (tx: Tx) => `${LABELS.MoveToStatus.pref} ${statusLabel("Active", tx)}`,
  /** The toast after the move: «Đã đưa căn 1202 lên <Active>». */
  done: (unitNumber: string, tx: Tx) =>
    `Đã đưa ${lower(LABELS.Unit.pref)} ${unitNumber} lên ${statusLabel("Active", tx)}`,
  /** The toast when the server found the listing not ready: «Chưa lên <Active> được · Còn thiếu: …». */
  refused: (tx: Tx, missing: readonly ReadyCondition[]) =>
    `${READY_REFUSED_TITLE(tx)} · ${RECORD_COPY.lacking(missing.map(conditionWord))}`,
  /** Any other failure of the move, under the same title. */
  failed: (tx: Tx, why: "offline" | "conflict" | "expired" | "fault") =>
    `${READY_REFUSED_TITLE(tx)} · ` +
    (why === "offline"
      ? "Mất kết nối mạng; có mạng lại thì bấm lần nữa."
      : why === "expired"
        ? "Phiên đăng nhập đã hết; đăng nhập lại rồi bấm lần nữa."
        : why === "conflict"
          ? "Lần chào vừa đổi từ chỗ khác; xem lại rồi bấm lần nữa."
          : "Máy chủ báo lỗi; thử lại sau ít phút."),
} as const;

/** The statuses the ready-to-list label speaks for (Hỏi-9): a listing not yet on sale. */
export const READY_STATUSES: readonly ListingStandardStatus[] = ["Incomplete", "Hold"];
