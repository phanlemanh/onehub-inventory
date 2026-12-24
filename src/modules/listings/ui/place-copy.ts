// The sentences of finding and pointing at a unit's place (row DT-6, them-can-theo-vi-tri): the suggestion list, the three
// fields, the place line and who keeps an open unit. Concept words come from the label table through label(); only the
// sentences around them live here (design/language.md).
import { label } from "@/modules/company-config";

import type { UnitKeeper } from "../unit-search-types";

const lower = (word: string): string => word.toLocaleLowerCase("vi");
const project = (): string => lower(label("Subdivision"));
const building = (): string => lower(label("Building"));
const unit = (): string => lower(label("Unit"));

/** The kinds a unit's property sub type reads as; a value outside the four has no word. */
const KIND = {
  Condominium: "SubTypeCondominium",
  Townhouse: "SubTypeTownhouse",
  "Single Family Residence": "SubTypeSingleFamily",
  "Unimproved Land": "SubTypeLand",
} as const;

/** The word for a unit's kind, or null when the catalog has none (AC-1: every unit found says its kind). */
export const kindWord = (subType: string | null | undefined): string | null =>
  subType && Object.hasOwn(KIND, subType) ? label(KIND[subType as keyof typeof KIND]) : null;

export const PLACE_COPY = {
  /** The search input's hint: what may be typed in it (AC-8). */
  searchHint: (): string => `Mã, ${project()} hoặc ${building()}`,
  /** The search input's name once the three fields stand under it: the unit's own word then names the third field. */
  searchLabel: "Tìm",
  /** A tower and a low-rise row are one step (Building and its other word). */
  buildingLabel: (): string => `${label("Building")}, ${lower(label("Building", { alt: true }))}`,
  /** The way to the three fields, always the list's last row. */
  pointAt: (): string => `Chỉ vị trí: ${project()}, ${building()}, ${unit()}`,
  /** More was found than the list shows. */
  more: "Còn nữa, gõ thêm để thu hẹp",
  /** Why the tower and the number are off. */
  projectFirst: (): string => `Chọn ${project()} trước`,
  buildingHint: "Chọn hoặc gõ",
  unitHint: (): string => `Chọn hoặc gõ số ${unit()}`,
  /** The number typed is no unit of the tower: saving makes a waiting one. */
  willWait: (): string =>
    `${label("Catalog")} chưa có ${unit()} này: lưu sẽ thành ${lower(label("PendingUnit"))}`,
  placeLabel: "Vị trí",
  /** Why the place of a catalog unit is read text (AC-6). */
  locked: (): string => `Vị trí lấy từ ${lower(label("Catalog"))} dùng chung nên không sửa ở đây.`,
  /** The code a new unit is saved with, when it is not the text in the search input. */
  savedAs: (code: string): string => `Lưu với mã ${code}`,
  projectMissing: (): string => `Chọn ${project()} của ${unit()} này.`,
  unitMissing: (): string => `Gõ số ${unit()}.`,
  /** The add door found more than one unit at the place typed (AC-5). */
  several: (): string =>
    `Có nhiều ${unit()} ở đúng vị trí này. Chọn một ${unit()} trong danh sách.`,
  /** The waiting unit chosen would stand, in the project said, where another unit stands already (AC-5). */
  standsThere: (code: string): string =>
    `Ở vị trí này đã có ${unit()} ${code}. Tìm và chọn ${unit()} ấy, hoặc sửa ${project()}.`,
  /** The code is another unit's already, one that stands somewhere else. */
  codeElsewhere: (): string =>
    `Mã này đã thuộc một ${unit()} khác. Chọn ${unit()} ấy trong danh sách, hoặc sửa mã hay số ${unit()}.`,
} as const;

/**
 * Who keeps the unit's open listing (AC-7): a name, the person who asks, or nobody. Undefined: the answer did not say,
 * and nothing is claimed.
 */
export function keeperSentence(keeper: UnitKeeper | null | undefined): string | null {
  if (keeper === undefined) return null;
  if (keeper === null) return `${label("NoListAgent")}.`;
  return keeper.self ? "Bạn đang giữ." : `${keeper.name} đang giữ.`;
}
