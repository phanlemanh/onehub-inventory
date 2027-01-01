// The states of «Đã gửi» row ZL-8 adds (those of the drawer: gui-can-zalo-ngan.ts), one for each row of its table the owner approved (_acceptance/gui-can-qua-zalo-cua-san/design.md): how to
// come to it on the sample company, and the words that must be read there, written by hand from the table and never read from the code.
import { expect, type Page } from "@playwright/test";

import { regionReady } from "./phone-list";

export type UnitsScreen = {
  path: string;
  then?: (page: Page) => Promise<unknown>;
  says: string[];
  hides?: string[];
  /** Drawn without words. */
  slot?: string;
};

/** A message of the sample company, by its place in the list. */
const messageOf = (n: number) => `4d415500-0011-4000-8000-${n.toString(16).padStart(12, "0")}`;
const record = (page: Page) => page.locator('[data-slot="sent-units-record"]');
const opened = (n: number, says: string[]): UnitsScreen => ({
  path: `/sent?record=${messageOf(n)}`,
  then: (page) => expect(record(page).locator('[data-slot="sent-text"]')).toBeVisible(),
  says: ["Mở cuộc trò chuyện", ...says],
});

/** «Đã gửi». */
export const SENT_STATES: Record<string, UnitsScreen> = {
  "ST-sent-loading": {
    path: "/sent?state=loading",
    says: [],
    slot: "region-loading",
    // Under a second the rows are laid out and nothing of them shows.
    then: (page) => page.locator('[data-slot="region-loading"][data-step="placeholder"]').waitFor(),
  },
  "ST-sent-empty": {
    path: "/sent?state=empty",
    says: ["Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây.", "Mở Bảng hàng"],
  },
  "ST-sent-ready": {
    path: "/sent",
    says: ["Khách", "Kết quả", "Khách trả lời", "Gửi lúc", "Số căn", "Người gửi", "Đã chuyển"],
    hides: ["Lượt mở", "Quan tâm"],
  },
  "ST-sent-record": opened(5, ["Tin đã gửi", "Căn 1:", "Căn 10:"]),
  "ST-sent-record · một căn đổi": opened(4, ["Tin chưa đi", "vừa đổi.", "Soạn lại"]),
  "ST-sent-record · Zalo từ chối": opened(7, ["Tin chưa đi", "Zalo từ chối tin này."]),
  "ST-sent-record · không rõ": opened(6, [
    "Chưa rõ tin đã đi chưa. Xem Zalo của sàn trên điện thoại trước khi gửi lại.",
  ]),
  "ST-sent-no-results": {
    path: "/sent",
    then: async (page) => {
      await regionReady(page);
      await page
        .getByRole("textbox", { name: "Lọc cột Khách", exact: true })
        .fill("không ai tên thế");
    },
    says: ["Không có dòng nào khớp"],
  },
  "ST-sent-error": { path: "/sent?state=error", says: ["Thử lại"] },
  // The company admin has no «Đã gửi»: the whole page says so, as it does in a real company.
  "ST-sent-forbidden": { path: "/sent?role=CompanyAdmin", says: ["Không đủ quyền"] },
};

/** The row of the table a state is of. */
export const rowOf = (name: string) => name.split(" · ")[0]!;
