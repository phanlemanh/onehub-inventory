// Row VP12 (may-giu-nut), AC-1: the place map of the button keeper. Every place a button may stand in is copied from the
// design ledger (design/behaviors.md, design/patterns/*.md, and the 04/12 widening of the roadmap row), each with the
// quote it rests on; tests/may-giu-nut-ban-do.test.ts proves every quote is still in its file, so a ledger line that
// changes turns the map red by the place's id. A place is found on the page by the deepest container its selector
// matches (`closest()`, so a button that carries the slot itself counts). Quotes are compared with whitespace collapsed.

/** One quote of the ledger a place rests on. `tep` is relative to the repository root. */
export interface NguonCho {
  tep: string;
  trich: string;
}

/** How a button is painted, read from its computed style: solid, outlined, or neither. */
export type To = "dac" | "vien" | "khong-vien";

export interface Cho {
  /** Short id, used in findings, the sample file and the «Chỗ» column. */
  id: string;
  /** The place in the ledger's own words. */
  ten: string;
  /** The CSS selector of the place's container. */
  chon: string;
  /** Below 768 px every button here has a touch box of at least 44 px (AC-5). */
  phone44: boolean;
  /** The kinds the ledger allows here; absent: any kind, as long as the place agrees with itself (AC-4). */
  kieu?: readonly To[];
  /** The ledger lines the place rests on; the first is the place itself, the others its size or kind. */
  nguon: readonly NguonCho[];
}

const BEHAVIORS = "design/behaviors.md";
const ROW = "docs/plan/lo-trinh.json";
const HO_SO = "design/patterns/ho-so-can.md";
const KHUNG = "design/patterns/danh-sach-khung.md";
/** Rule 4 of the ten button rules: the five places outside the model, in one line. */
const NAM_CHO =
  "chân hộp thoại, thông báo có nút, trạng thái trống và lỗi, tiêu đề cột, thanh trên";
const PHONE_44 = "nút ở đầu hồ sơ, đầu mục và đáy hồ sơ có vùng bấm ít nhất 44 px";

/** The place map. Order breaks a tie between two places whose containers are the same element: the first wins. */
export const CHO: readonly Cho[] = [
  {
    id: "dau-man",
    ten: "Đầu màn",
    chon: '[data-slot="page-header-action"]',
    phone44: true,
    nguon: [
      { tep: BEHAVIORS, trich: "Đầu màn, cạnh tiêu đề (C)" },
      {
        tep: ROW,
        trich:
          "luật 44 px trên điện thoại áp thêm cho nút trình đơn, nút tìm ở thanh trên và nút đầu màn",
      },
    ],
  },
  {
    id: "thanh-cong-cu-vung",
    ten: "Thanh công cụ của vùng",
    chon: '[data-slot="region-toolbar"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "Nút phụ trong thanh công cụ của vùng" }],
  },
  {
    id: "viec-tren-dong",
    ten: "Việc trên một dòng",
    // The record's own «…» is built on the row «…» and carries its slot; the record head, not a row, is its place
    // (A-14, row them-can): it stands beside Trước, Sau, Đóng and keeps their 44 px on a phone.
    chon: '[data-slot="row-actions"]:not([data-slot="record-more"] *)',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "| Thao tác trên một dòng | Theo luật «…» dưới đây" }],
  },
  {
    id: "dau-ho-so",
    ten: "Đầu hồ sơ",
    chon: '[data-slot="record-panel-actions"], [data-slot="record-pin"], [data-slot="record-panel-header"], [data-slot="record-more"] [data-slot="row-actions"]',
    phone44: true,
    nguon: [
      { tep: BEHAVIORS, trich: "Đầu hồ sơ, góc phải trên" },
      { tep: BEHAVIORS, trich: PHONE_44 },
      { tep: BEHAVIORS, trich: "Trước, Sau, Đóng và «…»; chỉ hình" },
      { tep: HO_SO, trich: "`record-more` — «…» cho việc của cả bản ghi" },
    ],
  },
  {
    id: "dau-muc",
    ten: "Đầu mục",
    chon: '[data-slot="record-section-header"]',
    phone44: true,
    kieu: ["vien"],
    nguon: [
      { tep: BEHAVIORS, trich: "Đầu mục nó sửa, bên phải" },
      { tep: BEHAVIORS, trich: PHONE_44 },
      { tep: HO_SO, trich: "mọi nút đầu phần là nút viền" },
    ],
  },
  {
    // VP10-4 (lối A, 2026-12-04): the record's one «Sửa» edits the whole record, at the head of its body.
    id: "dau-than-ho-so",
    ten: "Đầu thân hồ sơ",
    chon: '[data-slot="record-edit-bar"]',
    phone44: true,
    kieu: ["vien"],
    nguon: [
      { tep: HO_SO, trich: "Đầu thân có một nút viền «Sửa» (`record-edit`)" },
      { tep: BEHAVIORS, trich: PHONE_44 },
    ],
  },
  {
    id: "day-ho-so",
    ten: "Đáy hồ sơ",
    chon: '[data-slot="record-panel-footer"], [data-slot="record-footer"]',
    phone44: true,
    nguon: [
      { tep: BEHAVIORS, trich: "Đáy hồ sơ, dính (D)" },
      { tep: BEHAVIORS, trich: PHONE_44 },
    ],
  },
  {
    id: "sua-nhanh",
    ten: "Sửa nhanh ở phần 2 của hồ sơ",
    chon: '[data-slot="record-quick-edit"]',
    phone44: false,
    nguon: [{ tep: HO_SO, trich: "`record-quick-edit` — sửa giá và trạng thái tại chỗ" }],
  },
  {
    // Row 15 (anh-va-san-sang-ban): the two tabs of part 7, Gửi được and Nội bộ, are buttons of the part's own body.
    id: "ngan-anh",
    ten: "Hai ngăn của phần Hình ảnh",
    chon: '[data-slot="record-photo-manager"] [data-slot="tabs-list"]',
    phone44: false,
    nguon: [{ tep: HO_SO, trich: "Hình ảnh (hai ngăn Gửi được, Nội bộ)" }],
  },
  {
    id: "chan-hop-thoai",
    ten: "Chân hộp thoại",
    chon: '[data-slot="dialog-footer"], [data-slot="sheet-footer"], [data-slot="alert-dialog-footer"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: NAM_CHO }],
  },
  {
    id: "thong-bao",
    ten: "Thông báo có nút",
    chon: '[data-sonner-toast], [data-slot="screen-banner"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: NAM_CHO }],
  },
  {
    id: "trong-va-loi",
    ten: "Trạng thái trống và lỗi",
    chon: '[data-slot="region-state"], [data-slot="page-state"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: NAM_CHO }],
  },
  {
    id: "tieu-de-cot",
    ten: "Tiêu đề cột",
    chon: '[data-slot="sheet-header"], thead',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: NAM_CHO }],
  },
  {
    id: "o-loc",
    ten: "Hàng ô lọc dưới tiêu đề cột",
    chon: '[data-slot="column-filter"]',
    phone44: false,
    nguon: [{ tep: "design/patterns/luoi.md", trich: "hàng ô lọc luôn hiện" }],
  },
  {
    id: "trong-o-loc",
    ten: "Trong ô lọc đang mở",
    // The page reader marks a layer with the place of the opener that opened it (`data-vp12-mo-tu`).
    chon: '[data-vp12-mo-tu="o-loc"]',
    phone44: false,
    nguon: [{ tep: "design/patterns/luoi.md", trich: "Lọc bằng ô dưới tiêu đề cột như Sheet" }],
  },
  {
    id: "thanh-tren",
    ten: "Thanh trên",
    chon: '[data-slot="app-shell-top-bar"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: NAM_CHO }],
  },
  {
    id: "nut-trinh-don",
    ten: "Nút trình đơn ở thanh trên",
    chon: '[data-slot="sidebar-trigger"]',
    phone44: true,
    nguon: [
      { tep: BEHAVIORS, trich: "thanh bên vào ngăn mở từ nút trình đơn ở thanh trên" },
      {
        tep: ROW,
        trich:
          "luật 44 px trên điện thoại áp thêm cho nút trình đơn, nút tìm ở thanh trên và nút đầu màn",
      },
    ],
  },
  {
    id: "nut-tim",
    ten: "Nút tìm ở thanh trên",
    chon: '[data-slot="app-shell-search"]',
    phone44: true,
    nguon: [
      { tep: KHUNG, trich: "tìm ở ô ⌘K của thanh trên" },
      {
        tep: ROW,
        trich:
          "luật 44 px trên điện thoại áp thêm cho nút trình đơn, nút tìm ở thanh trên và nút đầu màn",
      },
    ],
  },
  {
    id: "goc-dong",
    ten: "Nút đóng ở góc",
    // A footer button built on the close part carries the same slot; the footer, not the corner, is its place.
    chon: '[data-slot="dialog-close"]:not([data-slot="dialog-footer"] *), [data-slot="sheet-close"]:not([data-slot="sheet-footer"] *), [data-slot="nav-sheet-close"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "«nhận nút đóng ở góc vào kho, làm tay»" }],
  },
  {
    id: "thanh-ben",
    ten: "Thanh bên",
    chon: '[data-slot="sidebar"], [data-slot="nav-sheet"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "thanh bên vào ngăn mở từ nút trình đơn ở thanh trên" }],
  },
  {
    id: "thanh-duoi",
    ten: "Thanh dưới",
    chon: '[data-slot="app-shell-bottom-bar"]',
    phone44: true,
    nguon: [{ tep: BEHAVIORS, trich: "thanh dưới khít đáy màn" }],
  },
  {
    id: "hang-cong-cu-dien-thoai",
    ten: "Hàng công cụ điện thoại",
    chon: '[data-slot="phone-toolbar"]',
    phone44: true,
    nguon: [
      { tep: BEHAVIORS, trich: "Một hàng công cụ dính dưới thanh trên" },
      {
        tep: "docs/superpowers/specs/2026-12-04-may-giu-nut-design.md",
        trich: "đáy hồ sơ, thanh công cụ điện thoại, thanh dưới",
      },
    ],
  },
  {
    id: "the-dien-thoai",
    ten: "Thẻ điện thoại",
    chon: '[data-slot="phone-card"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "Chạm thẻ mở hồ sơ toàn màn" }],
  },
  {
    id: "chu-mo",
    ten: "Chữ mở trong ô",
    chon: "[data-record-open]",
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "chữ là đường mở (mã căn) mở hồ sơ bằng một cú bấm" }],
  },
  {
    id: "cot-thu-hai",
    ten: "Cột thứ hai",
    chon: '[data-slot="app-shell-second-column"], [data-slot="app-shell-second-column-edge"]',
    phone44: false,
    nguon: [{ tep: "design/screens/_shared.yaml", trich: "the top bar and the second column" }],
  },
  {
    id: "dau-khung",
    ten: "Đầu khung",
    chon: '[data-slot="frame-panel-header"]',
    phone44: false,
    nguon: [{ tep: KHUNG, trich: "`headAction` — một nút ở đầu khung" }],
  },
  {
    id: "cuoi-dong-khung",
    ten: "Chỗ chỉnh cuối dòng",
    chon: '[data-part="control"]',
    phone44: false,
    nguon: [{ tep: KHUNG, trich: "`control` — chỗ chỉnh cuối dòng: nút, công tắc hay ô số" }],
  },
  {
    id: "chan-khung",
    ten: "Chân khung, chân bước",
    chon: '[data-slot="frame-panel-footer"]',
    phone44: false,
    nguon: [
      {
        tep: KHUNG,
        trich: "`footer.note` và `footer.action` — lời ghi chú bên trái, nút lưu bên phải",
      },
      {
        tep: "design/patterns/luong-nhieu-buoc.md",
        trich: "chân bước với «Quay lại» và «Tiếp» ở dưới",
      },
    ],
  },
  {
    id: "dong-nhom",
    ten: "Dòng nhóm",
    chon: '[data-slot="group-label"]',
    phone44: false,
    nguon: [{ tep: BEHAVIORS, trich: "dòng nhóm có nút gập, tên, số dòng" }],
  },
  {
    id: "chip-loc",
    ten: "Chip lọc đang chạy",
    chon: '[data-slot="phone-filter-chips"]',
    phone44: false,
    nguon: [{ tep: "design/patterns/luoi.md", trich: "lọc đang chạy là chip" }],
  },
  {
    // Row IA-3, drawn as one button by row BH-4: the status shortcut at the head of the toolbar line (the id and the
    // roadmap's words stay those of IA-3, which the map's unit test pins). Its 44 px reach below 768 px is the spilled
    // touch area of its target, measured by row BH-4's own AC-9 probe, not the button's layout box this map's phone check
    // reads.
    id: "dai-trang-thai",
    ten: "Nút trạng thái đầu dòng công cụ",
    chon: '[data-slot="status-menu"]',
    phone44: false,
    nguon: [{ tep: ROW, trich: "trạng thái là dải thẻ ngay trên bảng" }],
  },
  {
    // Row BHH2: the type at the head of the same line, four tabs or one button. Its 44 px reach below 768 px is the spilled
    // touch area of its target, as the status button's, measured by row BHH2's own AC-8.
    id: "the-loai-hinh",
    ten: "Loại hình ở đầu dòng công cụ",
    chon: '[data-slot="type-scope"]',
    phone44: false,
    nguon: [{ tep: ROW, trich: "chia Bảng hàng theo thẻ loại hình" }],
  },
  {
    id: "thanh-buoc",
    ten: "Thanh bước",
    chon: '[data-slot="stepper"]',
    phone44: false,
    nguon: [
      { tep: "design/patterns/luong-nhieu-buoc.md", trich: "một thanh bước ngang ở trên" },
      { tep: "design/patterns/luong-nhieu-buoc.md", trich: "- Khung và thanh bước" },
    ],
  },
  {
    // Row NT-P (CI-a, owner at the evidence gate 2026-12-22): the file zone of the import screen's first step, its
    // drop zone with «Chọn tệp» and its file row with «Đổi tệp»; the step's one solid button stays «Tiếp».
    id: "khung-chon-tep",
    ten: "Khung chọn tệp",
    chon: '[data-slot="file-pick"]',
    phone44: false,
    kieu: ["vien"],
    nguon: [
      {
        tep: "design/patterns/luong-nhieu-buoc.md",
        trich: "Khung chọn tệp ở bước đầu chỉ có nút viền",
      },
    ],
  },
  {
    id: "dang-nhap",
    ten: "Ô nhập và nút của màn đăng nhập",
    chon: '[data-slot="login-column"]',
    phone44: false,
    nguon: [{ tep: "design/patterns/dang-nhap.md", trich: "- Ô nhập và nút" }],
  },
];

/** Whitespace collapsed, so a quote survives the formatter re-wrapping a ledger line or padding a table cell. */
export function chuanHoa(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** The place with this id; throws on an unknown id. */
export function cho(id: string): Cho {
  const found = CHO.find((c) => c.id === id);
  if (!found) throw new Error(`cho khong co trong ban do: ${id}`);
  return found;
}

/**
 * The place of a button: the place whose selector matches the deepest container (`closest()`), the earlier place on a
 * tie. The same rule as the page reader of nut-cho-do.ts, which runs inside the page and cannot import this; the map
 * test runs it on a drawn DOM so a selector change is proven where the reader would read it.
 */
export function choCua(el: Element, map: readonly Cho[] = CHO): string | null {
  const depth = (e: Element) => {
    let d = 0;
    for (let p: Element | null = e; p; p = p.parentElement) d++;
    return d;
  };
  let found: string | null = null;
  let best = -1;
  for (const p of map) {
    const c = el.closest(p.chon);
    if (c && depth(c) > best) {
      best = depth(c);
      found = p.id;
    }
  }
  return found;
}
