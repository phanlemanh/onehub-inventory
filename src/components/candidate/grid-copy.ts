// Every sentence of the shared grid and its region states, in one file for the reviewer (design/language.md).
// Region and column names are not here: screens pass them in through label().
import type { DataGridI18nOverrides } from "@/components/reui/data-grid/data-grid-i18n";

export const GRID_COPY = {
  rowCount: (total: number) => `${total} dòng`,
  /** Header of the row-number column, and what a screen reader hears for it. */
  rowNumberHeader: "#",
  rowNumberLabel: "Số thứ tự dòng",
  filteredCount: (shown: number, total: number) => `${shown} / ${total} dòng`,
  yes: "Có",
  no: "Không",
  retry: "Thử lại",
  clearFilter: "Xoá lọc",
  lockedPrefix: "Ô đang khoá",
  /** The pencil on a cell the session may edit in place (VP11): what hovering it says. */
  editHint: "Bấm Enter để đổi ô này",
  /** The open button in a row's number cell (VP11-2, Hỏi-2): its name and its hover hint. */
  openRecord: "Mở hồ sơ (phím cách)",
  empty: {
    title: "Chưa có dữ liệu ở đây",
    why: "Vùng này chưa có dòng nào vì chưa ai thêm hay nhập dữ liệu vào.",
  },
  noMatch: {
    title: "Không có dòng nào khớp",
    why: "Chữ bạn gõ ở ô lọc đầu cột không có trong dòng nào của vùng này.",
    /** The sentence that names the filters on, in the words of their chips (row VP11-3, AC-9). */
    naming: (words: string) => `Đang lọc: ${words}. Bạn bỏ bớt một bộ lọc hoặc bấm «Xoá lọc».`,
    /** Joins the chip words in that sentence. */
    namingJoin: "; ",
  },
  /**
   * The «…» of a row or a record (row 9e): its button's name and hover hint, by the «…» rule of design/behaviors.md
   * («Việc với <tên bản ghi>», row VP12), and the header of the grid's last column.
   */
  rowActions: {
    more: (title: string) => `Việc với ${title}`,
    column: "Việc",
  },
  /**
   * One filter in plain words (row VP11-3, design.md «Lời của một bộ lọc»): what follows «<Tên cột>: » in the
   * «Đang lọc» strip, the phone chips and the no-match sentence. filter-words.ts puts them together.
   */
  filterWords: {
    contains: (text: string) => `chứa “${text}”`,
    or: " hoặc ",
    and: " và ",
    between: (low: string, high: string) => `từ ${low} đến ${high}`,
    upTo: (n: string) => `đến ${n}`,
    under: (n: string) => `dưới ${n}`,
    from: (n: string) => `từ ${n}`,
    over: (n: string) => `trên ${n}`,
    equal: (n: string) => `bằng ${n}`,
    notEqual: (n: string) => `khác ${n}`,
    /** A date is filtered by the whole days gone since it. */
    daysBetween: (low: string, high: string) => `từ ${low} đến ${high} ngày trước`,
    daysOver: (n: string) => `hơn ${n} ngày trước`,
    daysAtLeast: (n: string) => `ít nhất ${n} ngày trước`,
    daysWithin: (n: string) => `trong ${n} ngày qua`,
    daysUnder: (n: string) => `chưa tới ${n} ngày trước`,
    daysEqual: (n: string) => `đúng ${n} ngày trước`,
    daysNotEqual: (n: string) => `khác ${n} ngày trước`,
    unread: (text: string) => `chưa đọc được “${text}”`,
    units: { billion: "tỷ", million: "triệu", m2: "m²" },
    /** Said once after a price rule when the region holds sales and rents (L5). */
    leaseNote: "(tin thuê: triệu)",
  },
  /** The «Đang lọc» strip under the toolbar and the mark on a filtered column's header (row VP11-3). */
  strip: {
    filtering: "Đang lọc:",
    clearAll: "Xoá tất cả",
    /** Said to a screen reader after the title of a filtered column. */
    filteredMark: "đang lọc",
    unapplied: (count: number) => `${count} bộ lọc trong đường dẫn không áp được ở đây`,
    removeUnapplied: (count: number) => `Bỏ lời báo ${count} bộ lọc không áp được`,
  },
  /** The grid as a list of cards below 768 px (row 2b): toolbar, filter sheet, sort. */
  phone: {
    sortBy: "Sắp theo",
    removeFilter: (header: string) => `Bỏ lọc ${header}`,
  },
  /** Using the grid by hand like a sheet (row 2a): filter row, columns, grouping, selection. */
  sheet: {
    filter: "Lọc",
    filterOn: (count: number) => `Lọc (${count})`,
    columns: "Cột",
    fullScreen: "Toàn màn hình",
    leaveFullScreen: "Thoát toàn màn hình",
    columnsMenu: "Hiện cột",
    /** Row BH-4: the one menu of what the grid shows (grouping, then the columns), and the toolbar group's name. */
    display: "Hiển thị",
    look: "Cách xem bảng",
    /** Row BH-5: the line of «Hiển thị» that gives every column its automatic width back, and an edge's name. */
    resetWidths: "Trả bề rộng cột về mặc định",
    resizeColumn: (title: string) => `Đổi bề rộng cột ${title}`,
    /** Row BH-4: the status button's list head (no filter on the concept) and its words for several values. */
    everyOf: (concept: string) => `Mọi ${concept.toLocaleLowerCase("vi")}`,
    severalOf: (concept: string) => `Nhiều ${concept.toLocaleLowerCase("vi")}`,
    groupBy: (header: string) => `Nhóm theo ${header}`,
    filterLabel: (header: string) => `Lọc cột ${header}`,
    textPlaceholder: "Chứa…",
    numberPlaceholder: "<=5, 2-5",
    moneyPlaceholder: "Tỷ <=5",
    datePlaceholder: "Ngày >14",
    valuesPlaceholder: "Chọn",
    invalidRule: "Chưa đọc được luật lọc: gõ như <=5, >2 hay 2-5",
    groupCount: (count: number) => `${count} dòng`,
    groupEmpty: "Chưa ghi",
    selected: (count: number) => `${count} ô đã chọn`,
    copyHint: "Ctrl+C để chép",
    copied: (count: number) => `Đã chép ${count} ô`,
  },
  error: {
    title: "Vùng này chưa tải được",
    why: "Đã có lỗi khi lấy dữ liệu, phần còn lại của màn vẫn dùng được.",
    next: "Bạn bấm «Thử lại»; nếu vẫn lỗi, tải lại trang sau ít phút.",
    /** When the screen has not wired a reload, there is no button to press. */
    nextNoRetry: "Bạn tải lại trang; nếu vẫn lỗi, mở lại màn này sau ít phút.",
  },
  partialEmpty: {
    title: "Dữ liệu của vùng chưa tải được",
    why: "Vùng này có dữ liệu nhưng lần tải vừa rồi hỏng trước khi lấy được dòng nào.",
    next: "Bạn bấm «Thử lại»; nếu vẫn lỗi, tải lại trang sau ít phút.",
    nextNoRetry: "Bạn tải lại trang; nếu vẫn lỗi, mở lại màn này sau ít phút.",
  },
  slow: {
    withCancel: "Vẫn đang tải, lâu hơn thường lệ. Bạn chờ thêm hoặc bấm «Huỷ» để dừng.",
    withoutCancel: "Vẫn đang tải, lâu hơn thường lệ. Bạn chờ thêm ít giây.",
  },
  cancel: "Huỷ",
  record: {
    previous: "Trước",
    next: "Sau",
    close: "Đóng",
    pin: "Ghim thành cột",
    unpin: "Bỏ ghim",
    resize: "Đổi rộng hồ sơ",
  },
  partial: {
    title: "Một số dòng chưa tải được",
    detail: "Các dòng đang hiện vẫn đúng và dùng được; bạn bấm «Thử lại» để tải phần còn thiếu.",
    detailNoRetry:
      "Các dòng đang hiện vẫn đúng và dùng được; bạn tải lại trang để lấy phần còn thiếu.",
  },
  forbidden: {
    title: "Bạn chưa có quyền xem vùng này",
    why: "Vai của bạn ở sàn chưa được mở vùng dữ liệu này.",
    next: "Bạn hỏi quản trị sàn nếu cần xem.",
  },
} as const;

/** The grid's own labels (ReUI defaults to English). */
export const GRID_I18N: DataGridI18nOverrides = {
  labels: {
    sortAscending: "Tăng dần",
    sortDescending: "Giảm dần",
    loading: "Đang tải",
    empty: GRID_COPY.empty.title,
    allRowsLoaded: "Đã tải đủ dòng",
    rowsPerPage: "Số dòng mỗi trang",
    paginationInfo: ({ from, to, count }) => `${from}–${to} / ${count}`,
    previousPage: "Trang trước",
    nextPage: "Trang sau",
    goToPage: (page) => `Tới trang ${page}`,
    filterNoResults: GRID_COPY.noMatch.title,
    filterClear: GRID_COPY.clearFilter,
    toggleColumns: GRID_COPY.sheet.columnsMenu,
    pinColumnStart: "Ghim bên trái",
    pinColumnEnd: "Ghim bên phải",
    unpinColumn: (title) => `Bỏ ghim ${title}`,
    columnsMenu: "Cột",
    moveColumnStart: "Dời sang trái",
    moveColumnEnd: "Dời sang phải",
    expandRow: "Mở nhóm",
    collapseRow: "Gập nhóm",
    filterSelectedCount: (count) => `${count} đã chọn`,
  },
};
