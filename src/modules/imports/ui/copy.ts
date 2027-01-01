// Words of the import screen (row 11, nhap-excel) that are not concepts of ontology/labels.yaml; concept words come from
// label(). Plain Vietnamese, each at most one sentence.
import { ROW_LIMIT, type ReadProblem, type Refused } from "../read-file";
import { formatMoney, formatMoneyPrecise } from "@/lib/format";
import { FIELD_LIMIT, label } from "@/modules/company-config";

import type { AboutField, AboutLine, ContextSource } from "../file-context";
import type { HeldSign } from "../held-columns";
import type { LearnedItem } from "../learned";
import type { LeftOutWhy } from "../left-out";
import type { Mark } from "../mark";
import type { LongSheet } from "../shape";
import type { AskedReason } from "../table";

/** A concept's label inside a sentence: the product's word, lower case (the same as src/app/(app)/layout.tsx). */
const word = (c: Parameters<typeof label>[0]) => label(c).toLocaleLowerCase("vi");

/** Row NT-I: at most three sheets by name, then how many more; and the limit with what to do about it. */
const NAMED_SHEETS = 3;
const sheetList = (parts: readonly string[]) => {
  const more = parts.length - NAMED_SHEETS;
  return `Trang ${parts.slice(0, NAMED_SHEETS).join(", ")}${more > 0 ? ` và ${more} trang khác` : ""}`;
};
const perSheet = `mỗi trang tối đa ${ROW_LIMIT.toLocaleString("vi")} dòng`;
const splitSheets = (n: number) => `Tách ${n > 1 ? "các trang" : "trang"} này rồi nạp từng phần.`;

/** Row NT-C: what one cell asked for each reason is called in a count. */
const ASKED_CELLS: Record<AskedReason, string> = {
  "price-far": "ô giá lệch xa",
  "excel-date": "ô Excel đổi thành ngày",
  "number-two-ways": "ô số đọc được hai cách",
  "duplicate-unit": "dòng trùng mã",
  "other-project": "căn đang ở dự án khác",
  "price-per-sqm": "ô giá mỗi m²",
};
/** The same reasons as a sentence beside the cell, saying what to type where an answer helps. */
const ASKED_WHY: Record<AskedReason, string> = {
  "price-far": "gõ lại giá đúng",
  "excel-date": "Excel đã đổi chữ gốc thành ngày — gõ lại đúng như lúc đầu",
  "number-two-ways": "Đọc được hai cách — gõ liền nếu là hàng nghìn, gõ dấu phẩy nếu là phần lẻ",
  "duplicate-unit": "Mã này đã lấy ở dòng khác của tệp",
  "other-project": "Mã này đang ở một dự án khác — dòng này chưa thành căn mới",
  "price-per-sqm": "Giá mỗi m² — gõ giá cả căn",
};

/** A cell the machine could not read at all: what to type; any other text it does not know gets the last sentence. */
const UNREAD_WHY: Readonly<Record<string, string>> = {
  "price-unread": "Chưa đọc ra số tiền — gõ kèm đơn vị, như «4,65 tỷ»",
  "number-unread": "Chưa đọc ra số — gõ lại bằng chữ số",
  "floor-unread": "Chưa đọc ra số — gõ lại bằng chữ số",
  "date-unread": "Chưa đọc ra ngày — gõ đủ ngày/tháng/năm",
  "wrong-kind": "Không đúng kiểu của cột này — gõ lại cho đúng",
  // Row NT-S: what is missing is a choice, not a spelling.
  "status-not-reachable": `${label("Unit")} mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «${label("StatusIncomplete")}».`,
  "status-needs": `Cần ${label("WithdrawnReason").toLocaleLowerCase("vi")}. Chưa chọn thì căn ở «${label("StatusIncomplete")}».`,
};
const UNKNOWN_WORD = "Máy chưa hiểu chữ này — gõ cách viết đúng";
/** The same doubt where the answers are buttons: there is no box to type in. */
const UNKNOWN_CHOICE = "Máy chưa hiểu chữ này. Chọn cách hiểu đúng.";
/** A word of the status column the machine does not know: its answer is a button, never a spelling to type. */
const UNKNOWN_STATUS = `Máy chưa biết chữ này. Chọn một trạng thái; chưa chọn thì căn ở «${label("StatusIncomplete")}».`;

const UNKNOWN = {
  typed: UNKNOWN_WORD,
  buttons: UNKNOWN_CHOICE,
  "status-buttons": UNKNOWN_STATUS,
} as const;

/** Where the rows named as left out were read from. */
export type LeftOutOf = "file" | "paste";
const LEFT_OUT_WHY: Record<Exclude<LeftOutWhy["why"], "same-file">, string> = {
  listed: `${label("Unit")} này đã có tin rao đang mở.`,
  "many-units": `Mã này nay trỏ nhiều ${word("Unit")}. Bạn gõ đủ mã toà rồi nạp lại dòng này.`,
  "other-project": `Mã này đang ở một dự án khác nên dòng này chưa thành ${word("Unit")} mới.`,
  unknown: "Máy chưa rõ vì sao. Bạn nạp lại riêng dòng này để xem lý do.",
};

/** The row numbers a person reads: the first row under the header is 1. */
const rowList = (rows: readonly number[]) => rows.map((r) => r + 1);

export const STEP_WORDS = ["Chọn tệp", "Ghép cột", "Giá trị và mã", "Xem trước", "Xong"] as const;

export const IMPORT_COPY = {
  drop: "Kéo tệp vào đây hoặc bấm để chọn",
  limits: ".xlsx hoặc .csv, tối đa 10 MB và 5.000 dòng. Google Sheet: Tệp → Tải xuống.",
  /** Row NT-A: the block that says what the machine reads from the file, each choice changed with one press. */
  readFrom: "Đọc từ tệp",
  sheetsLabel: "Trang",
  sheetButton: (name: string, n: number) => `${name} · ${n.toLocaleString("vi")} dòng`,
  /** A sheet whose count stopped early (row NT-I): `n` is the count it is past. */
  sheetOver: (name: string, n: number) => `${name} · hơn ${n.toLocaleString("vi")} dòng`,
  /** Under the list: which sheets cannot be chosen, and why. */
  longWhy: (names: readonly string[]) =>
    `${sheetList(names.map((n) => `«${n}»`))} không chọn được: ${perSheet}. ${splitSheets(names.length)}`,
  /** The file is refused: no sheet fits, or the header row chosen makes the open one too long. */
  longRefused: (sheets: readonly LongSheet[]) =>
    `${sheetList(
      sheets.map(
        (s) => `«${s.name}» có ${s.exact ? "" : "hơn "}${s.rows.toLocaleString("vi")} dòng`,
      ),
    )}, ${perSheet}. ${splitSheets(sheets.length)}`,
  sameHeader: (names: string[]) =>
    `${names.length > 1 ? "Các trang" : "Trang"} ${names.map((n) => `«${n}»`).join(", ")} cùng tiêu đề với trang này.`,
  merge: (sheets: number, rows: number) =>
    `Gộp ${sheets} trang · ${rows.toLocaleString("vi")} dòng`,
  unmerge: "Bỏ gộp",
  headerHint: "Máy lấy dòng có huy hiệu làm dòng tiêu đề; chọn dòng khác nếu máy nhầm.",
  previewLabel: "Mười dòng đầu của trang",
  headerBadge: "Dòng tiêu đề",
  pickHeaderShort: "Lấy làm tiêu đề",
  // The visible words first, so the name a screen reader says holds what is on the button (WCAG 2.5.3).
  pickHeader: (row: number) => `Lấy làm tiêu đề — dòng ${row}`,
  moreCells: (n: number) => `· thêm ${n} ô`,
  /** The header row chosen has no row with a value under it. */
  noRowsUnderHeader: "Không có dòng nào dưới dòng tiêu đề — bấm một dòng cao hơn.",
  /** Row NT-A, AC-7: cells holding a formula's error, read as empty and kept as written. */
  formulaErrors: (n: number) => `${n} ô lỗi trong tệp — để trống, giữ chữ gốc`,
  formulaErrorMark: "Giữ nguyên — ô lỗi trong tệp",
  reading: "Đang đọc tệp…",
  chooseAgain: "Chọn tệp khác",
  next: "Tiếp",
  back: "Quay lại",
  apply: (n: number, kept: number) =>
    kept > 0 ? `Áp ${n} dòng · ${kept} ô giữ chữ gốc` : `Áp ${n} dòng`,
  blocked: (n: number) => `Còn ${n} chỗ chặn`,
  rows: (n: number) => `${n.toLocaleString("vi")} dòng`,
  cells: (n: number) => `${n} ô`,
  learnLabel: (h: string) => `Gọi cột này là «${h}» trên bảng`,
  remember: "Nhớ cho lần sau",
  keepAsWritten: "Giữ chữ gốc",
  skipColumn: "Bỏ cột",
  /** A team lead imports for one list agent of the company (Hỏi-7). */
  pickAgent: `Nhập cho ${label("ListAgent")} nào?`,
  /** «Tiếp» pressed before a file is chosen (ledger row submit-not-disabled). */
  chooseFileFirst: "Chưa chọn tệp — bạn kéo tệp vào ô trên hoặc bấm để chọn.",
  /** Row 11a: the list of list agents could not be loaded; said where the picker stands, with «Thử lại». */
  agentsFailed: (offline: boolean) =>
    offline
      ? `Chưa tải được danh sách ${word("ListAgent")} — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; các bước đã làm không mất.`
      : `Chưa tải được danh sách ${word("ListAgent")} — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.`,
  /** «Áp» pressed before the team lead picks whose units these are. */
  chooseAgentFirst: `Chưa chọn ${label("ListAgent").toLocaleLowerCase("vi")} — bạn chọn người giữ các căn này rồi bấm lại.`,
  /** «Áp» pressed while cells still block. */
  fixBlocksFirst: (n: number) => `Còn ${n} chỗ chặn — bạn sửa trước khi áp.`,
  /** «Áp» pressed while a column has no field to go into: the column is named, the column step says why. */
  columnsFirst: (names: string[]) =>
    `${names.length > 1 ? "Các cột" : "Cột"} ${names.map((n) => `«${n}»`).join(", ")} chưa giữ được làm ${word("CustomField")} — bạn về bước Ghép cột xem lý do và sửa trước khi áp.`,
  /** «Áp» pressed while no row would become a unit. */
  nothingToApply: "Không dòng nào thành căn mới — bạn xem lại các dòng đã bỏ.",
  skipRow: "Bỏ dòng",
  keepRow: "Lấy lại dòng",
  pendingDefault: `Giữ nguyên mã, thành ${word("PendingUnit")}`,
  columnHead: "Cột của tệp",
  targetHead: "Đi vào",
  markHead: "Dấu",
  whyHead: "Vì sao",
  inColumn: (raw: string, col: string, n: number) => `«${raw}» ở cột ${col} · ${n} ô`,
  /** One code that stands in several towers: which unit it is. */
  manyUnits: (code: string, n: number) =>
    `«${code}» ở cột ${label("Unit")} · ${n} ô. Chọn đúng ${word("Unit")}.`,
  /** Row NT-C2: the other spellings of a group, a few at most. */
  alsoWritten: (spellings: readonly string[]) => `Cũng viết: ${spellings.join(", ")}`,
  noQuestion: "Không còn câu nào phải trả lời.",
  /** Row NT-C: why a cell asks; a far price names the middle price of its column. */
  askedWhy: (why: AskedReason, median?: number) =>
    why === "price-far"
      ? `Xa các giá khác trong cột${median === undefined ? "" : ` (ở giữa là ${formatMoney(median)})`} — ${ASKED_WHY[why]}`
      : ASKED_WHY[why],
  /** Row NQ-C: the sentence follows how the question is answered: typed, or one of the buttons. */
  unreadWhy: (why: string, answer: "typed" | "buttons" | "status-buttons" = "typed") =>
    UNREAD_WHY[why] ?? UNKNOWN[answer],
  /** Row NQ-C: a row of such a group has a box of its own, which takes a status and no reason. */
  rowNeedsWhy: `${UNREAD_WHY["status-needs"]} Dòng này khác cả nhóm thì gõ trạng thái đúng.`,
  /** Row NT-S: the answers row by row, closed under the one answer for the whole group. */
  rowByRow: "Trả lời từng dòng",
  /** Row gia-chua-ro-don-vi: the one question of a price column whose small numbers ask for their unit. */
  priceColumnAsk: (raw: string, readings: readonly string[]) =>
    `«${raw}» là ${readings.join(" hay ")}?`,
  priceColumnFor: (header: string, n: number, low: string, high: string) =>
    `Cột ${header}: áp cho ${n} giá${low === high ? "" : `, từ ${low} tới ${high}`}`,
  /** The answers price by price, closed under the one for the whole column. */
  priceByPrice: "Trả lời từng giá",
  /** One line of the preview's sum: how many cells ask for a reason, and the first rows that hold one. */
  askedCells: (why: AskedReason, n: number, rows: readonly number[], isMore: boolean) =>
    `${n} ${ASKED_CELLS[why]} (dòng ${rowList(rows).join(", ")}${isMore ? "…" : ""})`,
  /** One unit on several rows: which row becomes its listing. */
  repeatedUnit: (code: string, rows: readonly number[], hidden: number) => {
    const named = rowList(rows);
    const list =
      hidden > 0
        ? `${named.join(", ")}…`
        : `${named.slice(0, -1).join(", ")} và ${named[named.length - 1]}.`;
    return `Mã ${code} có ở dòng ${list} Chọn dòng lấy vào.`;
  },
  rowNumber: (row: number) => `Dòng ${row + 1}`,
  moreRows: (n: number) => `và ${n} dòng nữa`,
  rowsCounted: "Số dòng đếm từ dòng ngay dưới tiêu đề.",
  /** The price a bare number was read as, under the number itself; one counted in thousands says so. */
  priceRead: (v: number) => `đọc là ${formatMoneyPrecise(v)}`,
  priceMultiplied: (v: number) => `nhân 1.000: ${formatMoneyPrecise(v)}`,
  /** How many prices were counted in thousands, their lowest and highest, and how to take it back for the whole file. */
  multipliedSum: (n: number, low: number, high: number) => {
    const range =
      low === high
        ? formatMoneyPrecise(low)
        : `từ ${formatMoneyPrecise(low)} tới ${formatMoneyPrecise(high)}`;
    return `Máy đã nhân 1.000 cho ${n.toLocaleString("vi")} ô giá, ${range}. Sai thì quay lại «${STEP_WORDS[0]}», đổi ${label("PriceUnit")} thành «${label("PriceUnitDong")}».`;
  },
  /** Row NT-C3: the cells the machine cut into parts, one group for each column and each way of cutting. */
  splitTitle: "Chữ của ô đi vào đâu",
  splitHow:
    "Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.",
  /** A yes-or-no cell that gives no answer: its field gets nothing, and its words go to the note. */
  fieldBlank: (field: string) => `${field} để trống — ô không ghi có hay không`,
  /** One part of a split cell and where it goes. */
  partTo: (part: string, where: string) => `«${part}» vào ${where}`,
  toNote: "ghi chú",
  toProposal: "đề xuất (cần người)",
  /** The cells that say a deposit was paid (Cổng 1.5): they stay in the note as written and propose nothing. */
  depositCells: (n: number) => `${n} ô ghi đã cọc — giữ nguyên chữ, không thành đề xuất.`,
  /** The mark of a proposal the machine never applies on its own (Hỏi-2). */
  needsPerson: "Cần người",
  proposalAsk: (rows: number) =>
    `${rows} dòng ghi đã bán: đổi thành ${label("StatusWithdrawn")} · ${label("WithdrawnSoldElsewhere")}?`,
  proposalWhy: "Máy không tự đổi. Chọn nhận hoặc bỏ. Chưa nhận thì các dòng giữ như tệp ghi.",
  /** A row whose status column says otherwise: both sides, and the machine takes neither. */
  againstRow: (row: number, col: string, raw: string) =>
    `Dòng ${row + 1}: cột ${col} ghi «${raw}», ô khác ghi đã bán — máy không chọn bên nào.`,
  acceptProposal: "Nhận đề xuất",
  refuseProposal: "Bỏ đề xuất",
  /** The status cell of such a row once the proposal is taken. */
  againstCell: "Dòng này cũng ghi đã bán — máy không chọn bên nào.",
  done: (n: number) => `Đã thêm ${n} dòng`,
  /** Record man-ket-neu-dong-bi-bo: the rows the preview promised that got no listing, on the finish screen and in the paste. */
  leftOut: (n: number) =>
    `${n.toLocaleString("vi")} dòng chưa thêm được, dù lúc xem trước máy báo sẽ thêm:`,
  leftOutRegion: "Các dòng chưa thêm được",
  leftOutRow: (row: number) => `Dòng ${row + 1}`,
  leftOutWhy: (left: LeftOutWhy, of: LeftOutOf): string =>
    left.why === "same-file"
      ? `${label("Unit")} này đã lấy ở dòng ${left.takenBy + 1} của ${of === "file" ? "tệp" : "khối dán"}.`
      : LEFT_OUT_WHY[left.why],
  /** How the rows are counted, and how to change a listing that stands: said only when one does. */
  leftOutNote: (of: LeftOutOf, { joined, stands }: { joined: boolean; stands: boolean }) =>
    [
      of === "file"
        ? `Số dòng đếm từ dòng ngay dưới tiêu đề${joined ? " qua các trang đã gộp" : ""}, không tính dòng trống.`
        : "Số dòng đếm từ dòng dán đầu tiên.",
      "Các dòng này không đổi tin nào đang có.",
      stands
        ? `Muốn cập nhật, bạn mở ${word("Unit")} ấy trong ${label("Inventory")} để sửa.`
        : null,
    ]
      .filter(Boolean)
      .join(" "),
  leftOutUnread: (of: LeftOutOf) =>
    `Máy chưa đọc được đủ danh sách dòng chưa thêm. Bạn ${of === "file" ? "nạp lại tệp" : "dán lại khối"} này để thấy dòng nào còn thiếu.`,
  learned: "Vừa học cho lần sau",
  /** One item learned: the word of its concept (label()), a colon, then the name the person gave it. */
  learnedItem: (item: LearnedItem) => `${label(item.concept)}: ${item.name}`,
  /** Row nap-tep-khoa-khi-dang-ghi: while the screen holds its step, what it does and why no step opens. */
  writing: "Đang ghi…",
  writingHolds: "Đang ghi tệp này. Ghi xong mới đổi bước được; đừng đóng trang.",
  undoingHolds: `Đang gỡ ${word("ImportRun")} này. Xong mới đổi bước được.`,
  /** After `batchStopped`, which says how many rows were written. */
  stoppedHolds: `Vẫn không được, hoặc muốn nạp tệp khác, thì tải lại trang; dòng nào đã ghi vẫn ở lại ${label("Inventory")} và không hoàn tác được từ màn này.`,
  undo: `Hoàn tác ${word("ImportRun")}`,
  undoing: "Đang hoàn tác…",
  undone: `Đã hoàn tác ${word("ImportRun")}.`,
  undoneShort: "đã hoàn tác",
  undoneKept: (codes: string[]) =>
    `Đã hoàn tác ${word("ImportRun")}. Còn ${codes.length} ${word("Unit")} chưa gỡ vì đã có người sửa, liên hệ ${word("OwnersOfListing")}, thêm ảnh hoặc gửi khách sau ${word("ImportRun")}: ${codes.join(", ")}.`,
  undoFailed: `Chưa gỡ ${word("Unit")} nào — máy chủ chưa hoàn tác được. ${label("ImportRun")} vẫn còn nguyên.`,
  undoOffline: `Chưa gỡ ${word("Unit")} nào — mất kết nối mạng. ${label("ImportRun")} vẫn còn nguyên.`,
  undoBusy: `Chưa gỡ ${word("Unit")} nào — ${word("Company")} đang có ${word("ImportRun")} khác chạy. Bấm Thử lại sau ít phút.`,
  keptCells: (n: number) => `${n} ô giữ chữ gốc của tệp`,
  /** Rows left out because their unit code names several units and nobody chose one (VP11 S4-r2, G-2811-84). */
  notCreated: (n: number) =>
    `${n} dòng chưa nhập — mã ${word("Unit")} trỏ nhiều ${word("Unit")} mà chưa chọn; chữ của các dòng ấy giữ trong bản ghi.`,
  /** Rows left out because their unit code cell holds a formula's error (row NT-A, AC-7). */
  errorUnitRows: (n: number) =>
    `${n} dòng chưa nhập — ô mã ${word("Unit")} là ô lỗi trong tệp; chữ của các dòng ấy giữ trong bản ghi.`,
  recent: `${label("ImportRun")} gần đây`,
  recentFailed: `Chưa đọc được ${word("ImportRun")} gần đây — vẫn nạp tệp được.`,
  offline: "Chưa ghi gì — mất kết nối mạng.",
  retry: "Thử lại",
  changed: `Dữ liệu của ${word("Company")} vừa đổi — xem lại trước khi áp.`,
  failed: "Chưa ghi được — lỗi máy chủ.",
  /** Row NT-D: another import of the company held the units longer than this one waits (match-hold.ts). */
  busy: `Chưa ghi gì — ${word("Company")} đang có ${word("ImportRun")} khác chạy. Bấm Áp lại sau ít phút.`,
  /** Row NT-D: the project the file was settled on is gone since the preview. */
  projectRefused: `Chưa ghi gì — ${word("Subdivision")} đã chọn không còn dùng được. Quay lại bước Chọn tệp để chọn lại.`,
  /** Row NT-D: under the name of a preview column the file does not have. */
  supplied: label("SourceSupplemented"),
  /** A batch stopped the writing part way: what is written stays, «Thử lại» writes the rest on the same import. */
  batchStopped: (written: number, total: number, offline: boolean, busy = false) =>
    `Đã ghi ${written}/${total} dòng; phần còn lại chưa ghi — ${offline ? "mất kết nối mạng" : busy ? `${word("Company")} đang có ${word("ImportRun")} khác chạy` : "lỗi máy chủ"}. Bấm Thử lại để ghi tiếp.`,
  /**
   * Row NT-B (S4-r1 t1/t3): a batch refused as a changed table — in practice an import opened before migration 036, whose
   * columns were never pinned. «Thử lại» would be refused again, so the person loads the file again instead.
   */
  reopen: (written: number, total: number) =>
    `${label("ImportRun")} này mở trước bản cập nhật cách ghép cột nên không ghi tiếp được. Đã ghi ${written}/${total} dòng và vẫn giữ. Tải lại trang rồi nạp lại tệp để ghi phần còn lại.`,
  phone: "Màn này dùng trên máy tính.",
};

/** A text pasted into a sentence, quoted. */
const quoted = (text: string) => `«${text}»`;

/**
 * Row 12b (them-can-tren-luoi): the words of PasteAddDialog, the preview of a block pasted into the inventory's add
 * row. The words of the import it goes through (apply, retry, picker, undo) are IMPORT_COPY's own.
 */
export const PASTE_ADD_COPY = {
  title: (n: number) => `Thêm ${word("Unit")} từ ${n} dòng dán`,
  reading: "Đang xem trước khối dán…",
  counts: (add: number, pending: number, blocked: number) =>
    [
      `${add} dòng sẽ thêm`,
      pending > 0 ? `${pending} dòng sẽ tạo ${word("PendingUnit")}` : null,
      blocked > 0 ? `${blocked} dòng bị chặn` : null,
    ]
      .filter(Boolean)
      .join(" · "),
  willAdd: "Sẽ thêm",
  willPend: `Sẽ tạo ${word("PendingUnit")}`,
  blocked: "Bị chặn",
  /** The name of the region the pasted rows scroll in. */
  rowsRegion: "Các dòng đã dán",
  /** The rows past the import's limit (AC-11d): counted at the top, never cut silently. */
  over: (n: number) =>
    `${n} dòng cuối vượt trần ${ROW_LIMIT.toLocaleString("vi")} dòng — không xem và không ghi; dán phần ấy lần sau.`,
  /** The pasted columns the write drops (Hỏi-5), each with the text pasted into it. */
  skipped: (columns: readonly { header: string; samples: readonly string[] }[]) =>
    `Không ghi các cột: ${columns
      .map((c) =>
        c.samples.length > 0
          ? `${quoted(c.header)} (đã dán ${c.samples.map(quoted).join(", ")})`
          : quoted(c.header),
      )
      .join("; ")} — các cột này lấy từ ${word("Catalog")} hay do máy ghi.`,
  /** Why a pasted row is blocked, by the reason of its first cell that stops it. */
  why: {
    "many-units": `mã có ở nhiều toà — gõ đủ mã toà`,
    "already-listed": `${word("Unit")} đã có tin rao đang mở`,
    "duplicate-unit": "mã lặp trong khối dán",
    "price-unread": `${label("ListPrice")} không đọc được`,
    "no-unit-code": `chưa có mã ${word("Unit")}`,
    "price-far": `${label("ListPrice")} xa các dòng khác`,
    "excel-date": "Excel đã đổi một ô thành ngày",
    "number-two-ways": "có số đọc được hai cách",
  } as Readonly<Record<string, string>>,
  /** Any other reason: a cell the import could not read. */
  whyOther: "có ô không đọc được — sửa trong Sheet rồi dán lại",
  /** The rows the list leaves out, after the first ones and every blocked one. */
  moreRows: (n: number) => `và ${n} dòng nữa không bị chặn`,
  /** The name the import of a paste keeps in place of a file name. */
  fileName: `Dán vào ${label("Inventory")}`,
  applied: (n: number) => `Đã thêm ${n} ${word("Unit")}`,
  /** The dialog stays to name the rows it could not add: the work is done, so its button does not say «Thôi». */
  close: "Đóng",
  nothingToApply: `Không dòng nào thành ${word("Unit")} mới — sửa trong Sheet rồi dán lại.`,
};

export const MARK_WORDS: Record<Mark, string> = {
  keep: "Giữ nguyên",
  fixed: "Máy sửa",
  ask: "Cần người",
  block: "Chặn",
};

export const PROBLEM_WORDS: Record<ReadProblem, string> = {
  "wrong-type": "Tệp không phải .xlsx hay .csv. Lưu lại dưới dạng .xlsx rồi chọn lại.",
  "too-big": "Tệp lớn hơn 10 MB. Tách tệp rồi nạp từng phần.",
  "too-many-rows": "Tệp có hơn 5.000 dòng. Tách tệp rồi nạp từng phần.",
  empty: "Tệp không có dữ liệu.",
  "header-only": "Tệp không có dòng nào dưới dòng tiêu đề.",
  broken: "Không đọc được tệp này. Mở bằng Excel, lưu lại rồi chọn lại.",
  locked: "Tệp đang khoá bằng mật khẩu. Bỏ khoá rồi chọn lại.",
  "not-utf8":
    "Tệp .csv không lưu bằng UTF-8, dấu tiếng Việt sẽ hỏng. Trong Excel: Lưu thành → CSV UTF-8, rồi chọn lại.",
};

/** Why a file is refused, naming the long sheets when the reader knows them (row NT-I). */
export const problemWords = (r: Refused): string =>
  r.long?.length ? IMPORT_COPY.longRefused(r.long) : PROBLEM_WORDS[r.problem];

export const WHY_WORDS: Record<string, string> = {
  template: `Theo ${word("ImportTemplate")} của ${word("Company")}`,
  "company-label": `Trùng tên ${word("Company")} đặt`,
  "standard-label": "Trùng tên chuẩn",
  "header-dictionary": "Cách viết hay gặp",
  unknown: "Tên cột lạ — chọn nơi đi vào",
  "same-target": "Hai cột cùng đi vào một chỗ",
  "no-unit-column": "Tệp chưa có cột mã",
  "owner-column": `Số và tên ${word("Seller")} hay ${word("Landlord")} chưa nhập ở đây — bỏ cột`,
  "field-refused": `Không thêm được ${word("CustomField")} này: tên trống, trùng tên hay đã đủ ${FIELD_LIMIT} ${word("CustomField")} — chọn chỗ khác hoặc bỏ cột`,
  "code-too-long": "Mã dài quá 80 ký tự — sửa trong tệp rồi nạp lại",
  "target-retired": `${label("CustomField")} đã ngừng — chọn lại`,
  chosen: "Người chọn",
};

/** The columns that wait for a person (row nap-tep-cot-la-cho-bam-giu). */
export const HELD_COPY = {
  head: (n: number) =>
    n > 0 ? `${n} cột chưa vào ${word("Company")}` : "Cột nào cũng đã có câu trả lời",
  intro: `Máy không biết các cột này là gì. Cột bạn giữ vào ${word("CustomField")} ghi trên dòng, cả ${word("Company")} đọc được. Cột bạn bỏ thì không lưu.`,
  /** The field a column goes into: one the company has, or a new one. */
  into: (name: string, isOwn: boolean) =>
    isOwn ? `vào trường «${name}» đã có` : `thành trường «${name}»`,
  signs: {
    stray: "Trong ô có số máy hoặc email",
    cells: "Trong ô có tên người, số máy hoặc email",
    name: "Tên cột giống thông tin của người",
    "phone-or-area": "«DT» có thể là điện thoại hay diện tích",
  } satisfies Record<HeldSign, string>,
  codePart: "Giá trị là phần đầu của mã căn",
  keep: "Giữ",
  keepOf: (name: string) => `Giữ cột ${name}`,
  dropOf: (name: string) => `Bỏ cột ${name}`,
  group: (n: number, isRest: boolean) => (isRest ? `${n} cột còn lại` : `${n} cột`),
  groupHint: "Đọc lướt tên và ví dụ rồi trả lời một lần",
  keepAll: (n: number) => (n > 1 ? `Giữ cả ${n} cột` : "Giữ cột này"),
  dropAll: (n: number) => (n > 1 ? `Bỏ cả ${n} cột` : "Bỏ cột này"),
  over: (room: number, over: number) =>
    `${label("Company")} giữ được tối đa ${FIELD_LIMIT} ${word("CustomField")}, còn chỗ cho ${room}. Bỏ ít nhất ${over} cột rồi giữ cả nhóm, hoặc giữ từng cột cần rồi bỏ cả phần còn lại.`,
  full: (hasKept: boolean) =>
    `${label("Company")} giữ được tối đa ${FIELD_LIMIT} ${word("CustomField")} và đã đủ. Bỏ cột ở đây, hoặc ${hasKept ? "bỏ bớt cột đã giữ ở dưới" : `ngừng dùng bớt ${word("CustomField")} cũ ở phần cài đặt`}.`,
  dropped: (n: number) => `${n} cột bạn đã bỏ:`,
  askAgain: (name: string) => `${name} · hỏi lại`,
  /** «Áp» pressed while a column waits: every one of them by name, columns of one name together. */
  first: (names: string[]) =>
    `Còn cột chưa trả lời ở bước Ghép cột: ${[...new Set(names)]
      .map((n) => {
        const times = names.filter((x) => x === n).length;
        return times > 1 ? `${times} cột «${n}»` : `«${n}»`;
      })
      .join(", ")} — bạn về giữ hay bỏ rồi áp.`,
};

/** Row NT-B: the column step asks by what the product needs to know (option C the owner chose on 09/12). */
export const MAPPING_COPY = {
  title: "Sản phẩm cần biết gì, lấy từ cột nào",
  intro:
    "Máy đã điền sẵn. Chỉ dòng vàng cần trả lời; cột máy không biết nằm ở khối dưới, chờ bạn giữ hay bỏ.",
  heads: ["Sản phẩm cần biết", "Lấy từ cột", "Ví dụ trong tệp", "Máy đoán thế nào"] as const,
  noColumn: "Tệp không có",
  open: (n: number) => (n === 0 ? "Không còn câu nào" : `Còn ${n} câu`),
  fixedTag: "Máy sửa",
  // Row NT-E: the mark of a suggestion from Claude, beside the three tiers' own marks.
  guessTag: "Máy đoán",
  guessYes: "Đúng",
  guessNo: "Không phải",
  guessLine: (meaning: string, reason: string) => `${meaning} — ${reason}`,
  askTag: "Cần người",
  keepTag: "Giữ nguyên",
  blockTag: "Chặn",
  source: {
    template: "nguồn: mẫu nhập",
    dictionary: "nguồn: từ điển",
    values: "nguồn: đọc giá trị",
    chosen: "nguồn: người chốt",
    composed: "nguồn: ghép",
  },
  composed: (tower: string, floor: string, stack: string) =>
    `ghép từ ${tower} · ${floor} · ${stack}`,
  borrowed: (sheet: string) => `tên lấy từ trang ${sheet}`,
  why: {
    "value-guess": "Giá trị trong cột khớp trường này",
    "code-part": `Giá trị là phần đầu của mã căn — tạm ở ${word("CustomField")}`,
    template: "Cột này đã ghép lần trước",
    dictionary: "Tên cột khớp",
    chosen: "Người chọn",
    "no-unit-column": "Tệp chưa có cột mã căn — chọn cột",
    "same-target": "Hai cột cùng đi vào chỗ này — chọn một",
    "value-tie": (a: string, b: string) => `Giá trị hợp cả ${a} và ${b} — cột này là ${a}?`,
    missing: "Tệp không có cột này",
    "header-hint": (a: string) => `Tên cột gần với ${a} — cột này là ${a}?`,
  },
  yes: "Đúng",
  otherIs: (name: string) => `Là ${name}`,
  notThis: "Không phải",
  othersHead: (n: number) => `${n} thông tin khác tệp không có`,
  othersHint: "chọn cột nếu tệp có",
  customHead: (n: number) => `${n} cột giữ làm ${word("CustomField")} của ${word("Company")}`,
  customHint: "tên lấy theo cột, kiểu máy đoán",
  ownerHead: (owner: number, seq: number) =>
    [
      owner > 0 ? `${owner} cột hồ sơ ${word("OwnersOfListing")}` : "",
      seq > 0 ? `${seq} cột số thứ tự` : "",
    ]
      .filter(Boolean)
      .join(" · "),
  ownerHint: "không nhập ở bước này",
  ownerLine: `Không nhập, không rời máy. Vào hồ sơ ${word("OwnersOfListing")} khi có bước nhập ${word("Contact")}.`,
  seqLine: "Số thứ tự của dòng — bỏ.",
  emptyLine: "Cột trống — bỏ.",
  show: "bấm để xem",
  hide: "bấm để gói lại",
  dropColumn: "Bỏ cột",
  // Row NT-B, S4-r1 t5: a column no rule could place, and an owner column a remembered template sends into a field.
  unsure: `Máy chưa biết cột này là gì — giữ làm ${word("CustomField")} hay bỏ?`,
  retired: `Cột này từng vào một ${word("CustomField")} nay đã bỏ — giữ làm ${word("CustomField")} mới hay bỏ?`,
  keepAsCustom: `Giữ làm ${word("CustomField")}`,
  ownerBlocked: `Cột hồ sơ ${word("OwnersOfListing")} từng được ghép vào một trường — không nhập được, bỏ cột để đi tiếp`,
  // A column the company layer does not take as a custom field, or that shares one with another column.
  refused: {
    taken: (name: string) => `Tên «${name}» đã có chỗ khác dùng — giữ cột với tên khác hay bỏ cột?`,
    full: `${label("Company")} đã đủ ${FIELD_LIMIT} ${word("CustomField")}, tính cả cột mới của tệp này — bỏ cột này để đi tiếp.`,
    other: `Chưa giữ được cột này làm ${word("CustomField")} — giữ cột với tên khác hay bỏ cột?`,
  },
  sharedField: `Hai cột cùng vào một ${word("CustomField")} — giữ một cột với tên khác hay bỏ một cột.`,
  sharedFieldFull: `Hai cột cùng vào một ${word("CustomField")} mà ${word("Company")} đã đủ ${FIELD_LIMIT} ${word("CustomField")} — bỏ một cột.`,
  keepNamed: (name: string) => `Giữ với tên «${name}»`,
  savedAs: (name: string) => `lưu tên «${name}»`,
  guessCustom: (name: string, kind: string) => `${label("CustomField")} «${name}» · ${kind}`,
  kinds: {
    text: "Chữ",
    number: "Số",
    date: "Ngày",
    single_select: "Chọn một",
    boolean: "Có/không",
  },
};

const project = word("Subdivision");
const complex = word("Complex");
const kindOf = word("PropertySubType");
/** Where the file says it, as the subject of a sentence. */
const PLACE: Partial<Record<ContextSource, string>> = {
  "file-name": "Tên tệp",
  "sheet-name": "Tên trang",
  "title-row": "Dòng phía trên bảng",
  "unit-codes": "Mã căn",
};
const FIELD: Record<AboutField, string> = {
  project: `tên ${project}`,
  complex: `tên ${complex}`,
  kind: kindOf,
  priceUnit: word("PriceUnit"),
};

/** Row NT-D: the block «what is this file about» of the first step. */
export const ABOUT_COPY = {
  title: "Tệp này nói về đâu?",
  intro: "Máy đã điền sẵn, mọi dòng của tệp mang theo. Bấm Tiếp là chốt; lần sau máy nhớ.",
  heads: ["Cần biết", "Máy điền", "Ví dụ trong tệp", "Máy đoán thế nào"] as const,
  sheet: (name: string) => `Trang ${name}`,
  column: (name: string) => `Cột ${name}`,
  byColumn: (name: string) => `Theo cột ${name}`,
  // Not the word of a vacant home (OccupantVacant), which a sentence may not write by hand.
  blank: "Bỏ trống",
  yes: "Đúng",
  otherProject: `${label("Subdivision")} khác`,
  codes: (share: string) => `${share} mã căn`,
  moreNames: (n: number) => `${n} tên khác`,
  source: {
    "unit-codes": "nguồn: mã căn",
    "file-name": "nguồn: tên tệp",
    "sheet-name": "nguồn: tên trang",
    "title-row": "nguồn: dòng phía trên bảng",
    column: "nguồn: chính tệp",
    "group-row": "nguồn: chính tệp",
    values: "nguồn: chính tệp",
    "work-area": `nguồn: ${word("CompanyWorkArea")}`,
    person: "nguồn: người chốt",
  } satisfies Record<ContextSource, string>,
  /** One sentence for a line: how the machine knows, or what is left to say. */
  why: (l: AboutLine): string => {
    switch (l.why) {
      case "answered":
        return l.mark === "keep" ? "Bạn bỏ trống" : "Bạn đã chọn";
      case "other":
        return `Chọn ${project} trong danh sách, hoặc bỏ trống`;
      case "none":
        return l.field === "project"
          ? `Tệp không nói ${project} nào. Bỏ trống thì căn vào ${word("Inventory")} chưa có ${project}`
          : "Tệp không có";
      case "initials":
        return `${PLACE[l.source!] ?? "Tệp"} chỉ có chữ viết tắt của ${project} này`;
      case "two-places":
        return `${PLACE[l.also!.source] ?? "Chỗ khác trong tệp"} lại nói ${l.also!.name}`;
      case "few-codes":
        return `Chỉ một phần mã căn có trong ${word("Catalog")}, ở ${project} này`;
      case "two-areas":
        return `Các lần nạp trước ở nhiều ${project}; đây là ${project} gần nhất`;
      case "unknown-name":
        return l.count
          ? `Chưa có ${project} nào mang các tên này. Chưa chọn thì các dòng ấy vào không có ${project}`
          : `Chưa có ${project} nào tên này: chọn ${project} đúng, hoặc bỏ trống`;
    }
    if (l.source === "work-area") return "Như lần nạp trước";
    if (l.source === "unit-codes") return `Mã căn của tệp có trong ${word("Catalog")}`;
    if (l.field === "complex" && l.source === "column")
      return `Cột ${l.at} có ${l.contexts.length} tên; tên ${word("Catalog")} không có thì giữ chữ của ${word("Company")}`;
    if (l.source === "column") return `Tên trong cột ${l.at} là ${FIELD[l.field]}`;
    if (l.source === "values") return "Đọc từ chữ trong cột";
    return `${PLACE[l.source!] ?? "Tệp"} có ${FIELD[l.field]}`;
  },
  groups: (n: number, example: string) =>
    `${n} dòng tiêu đề nhóm trong bảng («${example}»${n > 1 ? "…" : ""}) là bối cảnh của các dòng dưới, không thành căn.`,
  notes: "Dòng chữ giữa bảng",
  notesValue: (n: number) => `${n} dòng`,
  notesWhy: "Máy chưa hiểu các dòng này nói gì. Chưa trả lời thì chúng không thành căn",
  notUnits: "Không phải căn",
  stillRows: "Vẫn là dòng hàng",
};

/** Row NT-D: the block of the column step that says what the machine supplies for the fields the file leaves out. */
export const SUPPLEMENT_COPY = {
  title: "Tệp không có, máy bổ sung theo chuẩn",
  intro: `Máy chỉ điền ô trống. Ô ${word("Company")} đã ghi thì máy đề xuất, không tự đổi.`,
  heads: ["Trường", "Giá trị", "Ô", "Lấy từ đâu"] as const,
  empty: (n: number) => `${n} ô trống`,
  written: (n: number, raw: string) => `${n} ô ghi «${raw}»`,
  fromContext: "nguồn: bối cảnh tệp",
  fromFile: "nguồn: chính tệp",
  settled: "Bạn đã chốt ở bước Chọn tệp",
  group: "Theo dòng tiêu đề nhóm",
  column: "Theo cột của tệp",
  differs: `${label("Company")} đã ghi khác bối cảnh. Chưa trả lời thì giữ chữ của ${word("Company")}`,
  stories: (raw: string) => `Đọc từ cột hoàn thiện: «${raw}». Chưa trả lời thì bỏ trống`,
  blank: "Bỏ trống",
  keep: `Giữ của ${word("Company")}`,
  change: (to: string) => `Đổi thành ${to}`,
  take: "Lấy",
  again: "Chọn lại",
  chose: (what: string) => `Bạn chọn: ${what}`,
};
