// Every sentence of the inventory's add row (row 12b, them-can-tren-luoi; design states ST-inventory-dong-trong,
// -da-co-tin, -vua-them, -loi), in one file for the reviewer (design/language.md). Concept words come from label().
import { label } from "@/modules/company-config";

const lower = (word: string): string => word.toLocaleLowerCase("vi");
const unitWord = (): string => lower(label("Unit"));

export const ADD_ROW_COPY = {
  /** The search input's hint while it is empty: what may be typed in it (row DT-6, AC-8). */
  placeholder: (): string =>
    `Mã, ${lower(label("Subdivision"))}, ${lower(label("Building"))}, hoặc dán nhiều dòng`,
  /** The row's name for a screen reader, and the input's. */
  rowName: (): string => `Dòng thêm ${unitWord()}`,
  /** Enter on a unit that already has an open listing (AC-4): said in the row, with the link to its record. */
  alreadyListed: (): string => `${label("Unit")} này đã có trên ${label("Inventory")}`,
  /** Said in the row once a unit is added. */
  added: (code: string): string => `Đã thêm ${code}`,
  /** The unit added is hidden by the filters on (AC-11c): said in a toast, never silent. */
  addedHidden: (code: string): string => `Đã thêm ${code} — dòng đang bị lọc ẩn`,
  /** The add did not go through (AC-11b); the code stays for Enter again. */
  failed: (offline: boolean): string =>
    offline
      ? "Chưa thêm được — mất kết nối mạng. Mã giữ nguyên, bấm Enter để thử lại."
      : "Chưa thêm được — máy chủ báo lỗi. Mã giữ nguyên, bấm Enter để thử lại.",
};
