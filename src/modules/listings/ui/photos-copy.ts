// Words of a unit's photos in the record (row 15). Concept names come from ontology/labels.yaml through the generated
// label table (listings may not use company-config, architecture/modules.yaml); the sentences here are this module's own
// (design/language.md).
import { LABELS } from "../../../generated/labels";

import { DRAWER_LIMIT, type PhotoDrawer, type PhotoRefusal } from "../photos/rules";

const label = (concept: keyof typeof LABELS): string => LABELS[concept].pref;

const drawerName = (d: PhotoDrawer) =>
  label(d === "Sendable" ? "PhotoDrawerSendable" : "PhotoDrawerInternal");

export const PHOTOS_COPY = {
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
  why: (w: PhotoRefusal | "forbidden" | "store-not-ready" | "offline" | "fault"): string =>
    ({
      empty: "tệp rỗng",
      "not-image": "không phải ảnh JPEG, PNG hay WebP",
      "too-big": "ảnh vẫn quá nặng sau khi thu nhỏ",
      "drawer-full": `ngăn đã đủ ${DRAWER_LIMIT} ảnh`,
      forbidden: "vai của bạn không tải được vào ngăn này",
      "store-not-ready": "kho ảnh chưa sẵn sàng",
      offline: "máy đang mất mạng",
      fault: "máy chủ chưa nhận, thử lại sau",
    })[w],
  full: (d: PhotoDrawer) => `Ngăn ${drawerName(d)} đã đủ ${DRAWER_LIMIT} ảnh: gỡ bớt rồi tải tiếp.`,
  photo: (i: number, n: number) => `Ảnh ${i} / ${n}`,
  viewer: "Xem ảnh",
  prev: "Ảnh trước",
  next: "Ảnh sau",
  close: "Đóng",
} as const;
