// @vitest-environment jsdom
// Row VP12 (may-giu-nut), AC-1: the place map of the button keeper against the design ledger, both ways.
// One way: every place quotes a line that is still in its file. Other way: a matrix written before the map — every place
// the ledger names (the placement table, the five places outside the model, the phone toolbar and bottom bar, the corner
// close, the slots of the pattern files, the 04/12 additions) — has exactly one place in the map.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { describe, expect, it } from "vitest";

import { CHO, choCua, chuanHoa, type Cho } from "./e2e/nut-cho-ban-do";
import { duoi44, type NutDo } from "./e2e/nut-cho-luat";
import { tempDir } from "./support/temp-dir";

const ROOT = join(import.meta.dirname, "..");

/** Each place quote that is no longer in its file, as `ban do cho trich mat: <id>`. */
function trichMat(map: readonly Cho[], root: string): string[] {
  const cache = new Map<string, string>();
  const read = (tep: string) => {
    if (!cache.has(tep)) cache.set(tep, chuanHoa(readFileSync(join(root, tep), "utf8")));
    return cache.get(tep)!;
  };
  const lost: string[] = [];
  for (const c of map) {
    if (c.nguon.length === 0 || c.nguon.some((n) => !read(n.tep).includes(chuanHoa(n.trich)))) {
      lost.push(`ban do cho trich mat: ${c.id}`);
    }
  }
  return lost;
}

/**
 * The matrix, written from the ledger before the map: [file, the words the ledger uses for the place, the place id].
 * A pattern file that names no button place has one line with `null` and the words that say so.
 */
const MA_TRAN: readonly (readonly [string, string, string | null])[] = [
  // The placement table of design/behaviors.md, seven rows.
  ["design/behaviors.md", "Đầu màn, cạnh tiêu đề (C)", "dau-man"],
  [
    "design/behaviors.md",
    "Đầu vùng, bên phải | Nút phụ trong thanh công cụ của vùng",
    "thanh-cong-cu-vung",
  ],
  ["design/behaviors.md", "Theo luật «…» dưới đây", "viec-tren-dong"],
  ["design/behaviors.md", "Đầu hồ sơ, góc phải trên", "dau-ho-so"],
  ["design/behaviors.md", "Đầu mục nó sửa, bên phải", "dau-muc"],
  ["design/behaviors.md", "Đáy hồ sơ, dính (D)", "day-ho-so"],
  [
    "design/behaviors.md",
    "Việc trên một mục của hồ sơ (báo sai thuộc tính) | Đầu mục, bên phải",
    "dau-muc",
  ],
  // Rule 4: the five places outside the model.
  ["design/behaviors.md", "chân hộp thoại", "chan-hop-thoai"],
  ["design/behaviors.md", "thông báo có nút", "thong-bao"],
  ["design/behaviors.md", "trạng thái trống và lỗi", "trong-va-loi"],
  ["design/behaviors.md", "tiêu đề cột", "tieu-de-cot"],
  ["design/behaviors.md", "tiêu đề cột, thanh trên", "thanh-tren"],
  // Phone toolbar, bottom bar, the corner close of dialogs and sheets.
  ["design/behaviors.md", "Một hàng công cụ dính dưới thanh trên", "hang-cong-cu-dien-thoai"],
  ["design/behaviors.md", "thanh dưới khít đáy màn", "thanh-duoi"],
  ["design/behaviors.md", "nút đóng ở góc của hộp thoại và ngăn đáy", "goc-dong"],
  ["design/behaviors.md", "ngăn có nút × «Đóng»", "goc-dong"],
  // Slots of design/patterns/ho-so-can.md.
  ["design/patterns/ho-so-can.md", "đi lại: Chép đường dẫn, Ghim, Trước, Sau, Đóng", "dau-ho-so"],
  ["design/patterns/ho-so-can.md", "`record-more` — «…» cho việc của cả bản ghi", "dau-ho-so"],
  ["design/patterns/ho-so-can.md", "`record-ready` — nút theo trạng thái", "dau-muc"],
  ["design/patterns/ho-so-can.md", "| Đầu phần 5 | nút của phần", "dau-muc"],
  ["design/patterns/ho-so-can.md", "`record-confirm` — nút của phần", "dau-muc"],
  ["design/patterns/ho-so-can.md", "`record-footer` — đúng một nút", "day-ho-so"],
  [
    "design/patterns/ho-so-can.md",
    "`record-quick-edit` — sửa giá và trạng thái tại chỗ",
    "sua-nhanh",
  ],
  ["design/patterns/ho-so-can.md", "| Đầu phần 9 | nút của phần Chủ nhà", "dau-muc"],
  [
    "design/patterns/ho-so-can.md",
    "Đầu thân có một nút viền «Sửa» (`record-edit`)",
    "dau-than-ho-so",
  ],
  // Row 15: part 7 of the record holds two tabs.
  ["design/patterns/ho-so-can.md", "Hình ảnh (hai ngăn Gửi được, Nội bộ)", "ngan-anh"],
  // Slots of design/patterns/danh-sach-khung.md.
  ["design/patterns/danh-sach-khung.md", "`headAction` — một nút ở đầu khung", "dau-khung"],
  ["design/patterns/danh-sach-khung.md", "`control` — chỗ chỉnh cuối dòng", "cuoi-dong-khung"],
  ["design/patterns/danh-sach-khung.md", "`footer.note` và `footer.action`", "chan-khung"],
  // Places of design/patterns/luoi.md, dang-nhap.md, luong-nhieu-buoc.md.
  ["design/patterns/luoi.md", "nút «Lọc (n)» của hàng công cụ", "hang-cong-cu-dien-thoai"],
  ["design/patterns/luoi.md", "hàng ô lọc luôn hiện", "o-loc"],
  ["design/patterns/luoi.md", "Lọc bằng ô dưới tiêu đề cột như Sheet", "trong-o-loc"],
  ["design/patterns/luoi.md", "ô ⌘K của thanh trên", "nut-tim"],
  ["design/patterns/luoi.md", "lọc đang chạy là chip", "chip-loc"],
  ["design/behaviors.md", "dòng nhóm có nút gập, tên, số dòng", "dong-nhom"],
  ["design/patterns/dang-nhap.md", "- Ô nhập và nút", "dang-nhap"],
  ["design/patterns/luong-nhieu-buoc.md", "- Nút chân bước", "chan-khung"],
  ["design/patterns/luong-nhieu-buoc.md", "- Khung và thanh bước", "thanh-buoc"],
  [
    "design/patterns/luong-nhieu-buoc.md",
    "chân bước với «Quay lại» và «Tiếp» ở dưới",
    "chan-khung",
  ],
  // Row NT-P (CI-a, owner 2026-12-22): the file zone of the import screen's first step.
  [
    "design/patterns/luong-nhieu-buoc.md",
    "Khung chọn tệp ở bước đầu chỉ có nút viền",
    "khung-chon-tep",
  ],
  // The 04/12 additions of row VP12: 44 px for the menu button, the top-bar search and the page-head button.
  ["docs/plan/lo-trinh.json", "nút trình đơn", "nut-trinh-don"],
  ["docs/plan/lo-trinh.json", "nút tìm ở thanh trên", "nut-tim"],
  ["docs/plan/lo-trinh.json", "nút đầu màn", "dau-man"],
  // Row IA-3: the status chips above the grid.
  ["docs/plan/lo-trinh.json", "trạng thái là dải thẻ ngay trên bảng", "dai-trang-thai"],
  // Row BHH2: the type tabs before it.
  ["docs/plan/lo-trinh.json", "chia Bảng hàng theo thẻ loại hình", "the-loai-hinh"],
];

/** The pattern files: each must appear in the matrix, so a new pattern file is not silently left out. */
const PATTERN_FILES = [
  "ho-so-can.md",
  "danh-sach-khung.md",
  "luoi.md",
  "dang-nhap.md",
  "luong-nhieu-buoc.md",
];

/** The ledger words of the ten-row placement table, read from the file, so a new row turns the matrix red. */
function bangChoDat(): string[] {
  const md = readFileSync(join(ROOT, "design/behaviors.md"), "utf8");
  const section = md.split("## Bộ nút theo quyền")[1]?.split("\n## ")[0] ?? "";
  return section
    .split("\n")
    .filter((l) => /^\|\s*[^-\s|]/.test(l))
    .map((l) => chuanHoa(l.split("|")[2] ?? ""))
    .filter((place) => place !== "Chỗ");
}

describe("AC-1 ban do cho", () => {
  it("every place quotes a line still in its file, and the matrix rows are in theirs", () => {
    expect(CHO.length).toBeGreaterThan(0);
    expect(trichMat(CHO, ROOT)).toEqual([]);
    const missing = MA_TRAN.filter(
      ([tep, words]) => !chuanHoa(readFileSync(join(ROOT, tep), "utf8")).includes(chuanHoa(words)),
    ).map(([tep, words]) => `${tep}: ${words}`);
    expect(missing, "ma tran tro chu khong co trong so").toEqual([]);
  });

  it("every ledger place of the matrix has exactly one place in the map", () => {
    const ids = CHO.map((c) => c.id);
    expect(new Set(ids).size, "id trung").toBe(ids.length);
    const mapped = MA_TRAN.filter(
      ([, , id]) => id !== null && ids.filter((x) => x === id).length === 1,
    );
    expect(mapped.length, "so phan tu ma tran").toBe(MA_TRAN.length);
    for (const file of PATTERN_FILES) {
      expect(
        MA_TRAN.some(([tep]) => tep === `design/patterns/${file}`),
        `ma tran thieu ${file}`,
      ).toBe(true);
    }
  });

  it("every row of the placement table is in the matrix", () => {
    const places = bangChoDat();
    expect(places.length, "bang cho dat").toBe(7);
    const words = MA_TRAN.map(([, w]) => chuanHoa(w));
    const left = places.filter((p) => !words.some((w) => w.includes(p) || p.includes(w)));
    expect(left, "cho cua bang khong co trong ma tran").toEqual([]);
  });

  it("every place of the map is named by some row of the matrix", () => {
    const used = new Set(MA_TRAN.map(([, , id]) => id));
    // Places the ledger keeps outside the button pages: the App Shell parts the register declares (`khung`), and the
    // grid's in-cell opener (the unit code; the row-number button of VP11-2 is gone, the owner 08/12).
    const shell = new Set(["thanh-ben", "cot-thu-hai", "the-dien-thoai", "chu-mo"]);
    expect(CHO.filter((c) => !used.has(c.id) && !shell.has(c.id)).map((c) => c.id)).toEqual([]);
  });

  it("break: a copy of the ledger without the section-head line is red by the place's id", () => {
    const root = tempDir("vp12-ban-do-");
    for (const tep of new Set(CHO.flatMap((c) => c.nguon.map((n) => n.tep)))) {
      mkdirSync(dirname(join(root, tep)), { recursive: true });
      let text = readFileSync(join(ROOT, tep), "utf8");
      if (tep === "design/behaviors.md")
        text = text.replace("Đầu mục nó sửa, bên phải", "Ở đâu cũng được");
      writeFileSync(join(root, tep), text);
    }
    expect(trichMat(CHO, root)).toEqual(["ban do cho trich mat: dau-muc"]);
  });
});

/**
 * A-14 (row them-can): the record's own «…» is drawn by RowActions, whose trigger carries `data-slot="row-actions"`,
 * inside `record-more` in the record head. The ledger puts it in the record head (design/behaviors.md: «Trước, Sau,
 * Đóng và «…»; vùng bấm 44px»); a row «…» elsewhere in the record (the owner line of row 13) stays a row action.
 */
describe("A-14 «…» dau ho so", () => {
  /** The record panel as drawn: the head with Đóng and the record «…», a section with the owner line's «…». */
  function veHoSo(): { more: Element; close: Element; owner: Element } {
    document.body.innerHTML = `
      <div data-slot="record-panel">
        <div data-slot="record-panel-header">
          <div data-slot="record-panel-actions">
            <span data-slot="record-more" class="contents">
              <button data-slot="row-actions" aria-haspopup="menu" id="more"></button>
            </span>
            <button data-slot="record-panel-close" id="close"></button>
          </div>
        </div>
        <section>
          <div data-slot="record-section-header"></div>
          <ul data-slot="owner-lines"><li data-slot="owner-line">
            <button data-slot="row-actions" aria-haspopup="menu" id="owner"></button>
          </li></ul>
        </section>
      </div>`;
    const get = (id: string) => document.getElementById(id)!;
    return { more: get("more"), close: get("close"), owner: get("owner") };
  }

  /** One phone reading of a «…» at `cho` with a square touch box of `px`. */
  function baCham(cho: string | null, px: number): NutDo {
    return {
      man: "inventory",
      vai: "ListAgent",
      kho: "360",
      trang_thai: "ho-so",
      khung: "ho-so",
      ten: "Việc với căn 0905",
      chu: "",
      goi_y: null,
      cho,
      rong: px,
      cao: px,
      rong_cham: px,
      cao_cham: px,
      to: "khong-vien",
      ba_cham: { ten_ban_ghi: "căn 0905" },
      mo_hop: null,
      thao_tac: null,
    };
  }

  it("the record «…» stands in the record head, beside Đóng; the owner line's «…» stays a row action", () => {
    const { more, close, owner } = veHoSo();
    expect(choCua(more)).toBe("dau-ho-so");
    expect(choCua(close)).toBe("dau-ho-so");
    expect(choCua(owner)).toBe("viec-tren-dong");
  });

  it("the slots the map reads are the ones the product draws", () => {
    const order = readFileSync(join(ROOT, "src/modules/listings/ui/record-parts/order.ts"), "utf8");
    expect(order).toMatch(/slot: "record-more", row: "12"/);
    const menu = readFileSync(join(ROOT, "src/modules/listings/ui/record-more-menu.tsx"), "utf8");
    expect(menu).toMatch(/<span data-slot=\{RECORD_MORE\.slot\}[^>]*>\s*<RowActions/);
    const row = readFileSync(join(ROOT, "src/components/candidate/row-actions.tsx"), "utf8");
    expect(row).toMatch(/<DropdownMenuTrigger\s+render=\{\s*<Button[^>]*data-slot="row-actions"/);
  });

  it("break: a record «…» of 28 px on a phone is still under 44 px, by the record head's name", () => {
    const { more } = veHoSo();
    const found = duoi44([baCham(choCua(more), 28)]).map((l) => l.thong_diep);
    expect(found).toEqual(["duoi 44 px: Đầu hồ sơ Việc với căn 0905 28x28"]);
    expect(duoi44([baCham(choCua(more), 44)])).toEqual([]);
  });

  it("break: the row place without its record-head exclusion takes the record «…» back", () => {
    const { more } = veHoSo();
    const old = CHO.map((c) =>
      c.id === "viec-tren-dong" ? { ...c, chon: '[data-slot="row-actions"]' } : c,
    );
    expect(choCua(more, old)).toBe("viec-tren-dong");
  });
});
