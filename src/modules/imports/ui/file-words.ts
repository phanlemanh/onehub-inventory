// Words of the import screen's first step added by row NT-P (nap-tep-chon-tep-ro): the file chooser, the file row, the
// quick preview's table and the notes under it. Kept apart from copy.ts while row NT-C3 changes that file; none of them
// is a concept of ontology/labels.yaml except those taken from label(). Plain Vietnamese, each at most one sentence.
import { label } from "@/modules/company-config";

import type { FORMULA_ERRORS } from "../cell-readers";

type FormulaError = (typeof FORMULA_ERRORS)[number];

/** What each spreadsheet error means, in plain words: the owner read «#VALUE!» as a fault of the product (21/12). */
const ERROR_MEANING: Record<FormulaError, string> = {
  "#VALUE!": "công thức trong Excel gặp một giá trị sai kiểu, như chữ ở chỗ cần số",
  "#REF!": "công thức trỏ tới một ô hay một trang đã bị xoá",
  "#N/A": "công thức tra một giá trị mà không tìm thấy",
  "#DIV/0!": "công thức chia cho 0 hay cho một ô trống",
  "#NAME?": "công thức có một tên hàm hay tên vùng Excel không biết",
  "#NULL!": "công thức lấy chỗ giao của hai vùng ô không giao nhau",
  "#NUM!": "công thức ra một số không tính được, quá lớn hay không hợp lệ",
  "#SPILL!": "công thức ra nhiều ô, nhưng các ô ấy đang có chữ khác nên Excel không điền được",
  "#CALC!": "công thức ra một kết quả Excel không ghi được vào ô, như một danh sách rỗng",
  "#FIELD!": "công thức hỏi một thông tin mà ô dữ liệu liên kết không có",
  "#BLOCKED!": "Excel bị chặn, không lấy được dữ liệu của công thức",
  "#CONNECT!": "Excel không nối được tới nơi giữ dữ liệu của công thức",
  "#UNKNOWN!": "công thức dùng một kiểu dữ liệu mà bản Excel đã lưu tệp không biết",
  "#BUSY!": "Excel chưa tính xong công thức lúc tệp được lưu",
  "#PYTHON!": "lệnh Python viết trong ô bị lỗi",
  "#GETTING_DATA": "Excel đang chờ dữ liệu từ nơi khác lúc tệp được lưu",
  "#EXTERNAL!": "dịch vụ ngoài Excel mà công thức gọi tới bị lỗi",
  "#TIMEOUT!": "công thức chạy quá lâu nên Excel dừng lại",
  "#ERROR!": "Google Sheets không đọc được công thức",
};

export const FILE_WORDS = {
  /** The file chooser before a file is chosen. */
  dropTitle: "Kéo tệp vào đây",
  choose: "Chọn tệp",
  /** The file row once a file is chosen. */
  change: "Đổi tệp",
  /** «.xlsx · 1,2 MB»: the kind of file and its size. */
  fileFacts: (name: string, bytes: number) => {
    const dot = name.lastIndexOf(".");
    const kind = dot > 0 ? name.slice(dot).toLowerCase() : "";
    const size =
      bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toLocaleString("vi", { maximumFractionDigits: 1 })} MB`
        : `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("vi")} KB`;
    return kind ? `${kind} · ${size}` : size;
  },
  /** The quick preview as a table: the corner over the row numbers, and the column of the header badge or button. */
  rowHead: "Dòng",
  actionHead: "Tiêu đề",
  /** A header cell with nothing in it, shown in the table. */
  emptyHeader: "(trống)",
  notesLabel: "Ghi chú về tệp",
  errorMeaning: (e: FormulaError) => ERROR_MEANING[e],
  /** One line per spreadsheet error found on the sheet read. */
  errorLine: (e: FormulaError, n: number) =>
    `${e} · ${n.toLocaleString("vi")} ô — ${ERROR_MEANING[e]}.`,
  /**
   * Said once under the lines of errors, one sentence each: whose fault it is, what the machine does, how to get a value.
   * Only Google Sheets writes «#ERROR!»: a file with one is mended there (row NT-H).
   */
  errorsWhy: (fromSheets = false) =>
    [
      `Đây là lỗi trong tệp, không phải lỗi của ${label("Company").toLocaleLowerCase("vi")} hay quyền của bạn.`,
      `Máy để trống các ô này ở ${label("Listing").toLocaleLowerCase("vi")} nạp vào và giữ chữ gốc trong ${label("ImportRun").toLocaleLowerCase("vi")}.`,
      fromSheets
        ? "Muốn có giá trị, bạn sửa trong Google Sheets, tải về rồi chọn lại tệp."
        : "Muốn có giá trị, bạn sửa trong Excel rồi chọn lại tệp.",
    ].join(" "),
  /** A header cell that names no column: what it holds, and the name the column takes on the next step. */
  brokenHeader: (letter: string, written: string, shownAs: string) =>
    `Cột ${letter} chưa có tên (ô tiêu đề ${written === "" ? "trống" : `ghi «${written}»`}) — ở bước Ghép cột, cột này hiện là «${shownAs}»; máy đoán theo chữ trong cột, bạn chọn trường cho nó.`,
  borrowedHeader: (letter: string, written: string, name: string, sheet: string) =>
    `Cột ${letter} chưa có tên (ô tiêu đề ${written === "" ? "trống" : `ghi «${written}»`}) — máy lấy tên «${name}» từ trang ${sheet} cùng khuôn.`,
};
