// Words of a unit's photos and the ready-to-list button in the record (row 15). Concept names are the screen's: the page
// reads them with label() — the company's own words when it changed them — and passes them down (PhotoWords), as
// ask-copy.ts and record-copy.ts take theirs; listings may not use company-config (architecture/modules.yaml). Only the
// sentences around them live here (design/language.md).
import type { ReadyPart } from "../ready";
import { DRAWER_LIMIT, type PhotoDrawer, type PhotoRefusal } from "../photos/rules";

/** The label words a screen passes in: label() of each concept, the ready button's sale and lease words. */
export interface PhotoWords {
  /** label("UnitPhoto") */
  section: string;
  /** label("CoverPhoto") */
  cover: string;
  /** label("PhotoDrawerSendable"), label("PhotoDrawerInternal") */
  sendable: string;
  internal: string;
  /** label("Action") */
  action: string;
  /** label("ReadyToList") and label("ReadyToList", { transaction: "lease" }) */
  ready: string;
  readyLease: string;
  /** label() of each part readyToList asks for */
  parts: Record<ReadyPart, string>;
}

/** The photo words, built from the screen's label words. */
export const photosCopy = (w: PhotoWords) => {
  const drawerName = (d: PhotoDrawer) => (d === "Sendable" ? w.sendable : w.internal);
  const label = (concept: "UnitPhoto" | "CoverPhoto" | "Action") =>
    ({ UnitPhoto: w.section, CoverPhoto: w.cover, Action: w.action })[concept];
  return {
    section: () => label("UnitPhoto"),
    drawer: drawerName,
    cover: () => label("CoverPhoto"),
    none: "Chưa có ảnh",
    upload: "Tải ảnh",
    drop: "Kéo thả, dán hay chọn ảnh JPEG, PNG, WebP",
    storeNotReady: "Kho ảnh chưa sẵn sàng",
    readFailed: "Chưa đọc được ảnh",
    retry: "Thử lại",
    more: (n: number) => `${label("Action")} với ảnh ${n}`,
    setCover: () => `Đặt làm ${label("CoverPhoto").toLocaleLowerCase("vi")}`,
    moveTo: (d: PhotoDrawer) => `Chuyển sang ${drawerName(d)}`,
    remove: "Gỡ ảnh",
    removeWhat: "Ảnh bị xoá hẳn, không lấy lại được. Ai gỡ và lúc nào vẫn được giữ.",
    removed: "Đã gỡ ảnh.",
    publishWhat: () =>
      `Ảnh này sẽ gửi được cho khách. Sổ, hợp đồng, giấy tờ chủ nhà phải ở lại ${drawerName("Internal")}.`,
    moved: (d: PhotoDrawer) => `Đã chuyển ảnh sang ${drawerName(d)}.`,
    covered: () => `Đã đổi ${label("CoverPhoto").toLocaleLowerCase("vi")}.`,
    uploading: (name: string) => `${name} — đang tải`,
    saved: (name: string) => `${name} — đã lưu`,
    notSaved: (name: string, why: string) => `${name} — không lưu: ${why}`,
    notSavedRetry: (name: string) => `${name} — Không lưu được — `,
    why: (w: PhotoRefusal | "forbidden" | "store-not-ready" | "offline" | "fault"): string =>
      ({
        empty: "tệp rỗng",
        "not-image": "không phải ảnh JPEG, PNG hay WebP",
        "unsupported-format": "ảnh HEIC chưa nhận được, hãy lưu thành JPEG rồi tải lại",
        "too-large": "ảnh vẫn quá nặng sau khi thu nhỏ",
        "section-full": `ngăn đã đủ ${DRAWER_LIMIT} ảnh`,
        forbidden: "vai của bạn không tải được vào ngăn này",
        "store-not-ready": "kho ảnh chưa sẵn sàng",
        offline: "máy đang mất mạng",
        fault: "máy chủ chưa nhận, thử lại sau",
      })[w],
    full: (d: PhotoDrawer) =>
      `Ngăn ${drawerName(d)} đã đủ ${DRAWER_LIMIT} ảnh: gỡ bớt rồi tải tiếp.`,
    photo: (i: number, n: number) => `Ảnh ${i} / ${n}`,
    viewer: "Xem ảnh",
    prev: "Ảnh trước",
    next: "Ảnh sau",
    close: "Đóng",
  } as const;
};

export type PhotosCopy = ReturnType<typeof photosCopy>;
