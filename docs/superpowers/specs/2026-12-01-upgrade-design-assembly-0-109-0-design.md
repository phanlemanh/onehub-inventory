# Thiết kế: nâng công cụ design-assembly 0.76.0 lên 0.109.0

Hồ sơ: `_acceptance/upgrade-design-assembly-0-109-0/`. PR #159, nhánh `claude/design-adopt`, cắt từ `main` ở `aebe4210`.

## Việc đã có trên nhánh

Mã đã có trước hồ sơ, như mọi lần nâng công cụ trước (0.69.0, 0.76.0). Hai commit:

- `f5ddd56d` (41 tệp): chủ kho gọi `/design-assembly:audit` rồi `/design-assembly:adopt` của plugin 0.109.0. Lệnh adopt:
  - thay 26 tệp trong `tools/design-assembly/` và dấu phiên bản `design/tool-stamp.json` (0.76.0 → 0.109.0, cây
    `1bd3ffb1`); `mk/design-assembly.mk` giữ nguyên;
  - thêm dòng sổ `structure-first` (kind `closed`, phép kiểm `tool:tools/design-assembly/check.mjs`) và mục phép kiểm của
    nó trong `design/theme.json`;
  - đề xuất dòng nguồn `design/sources/lucide-react.json` (bộ biểu tượng mà `components.json` đã chọn, ghim theo lockfile,
    giấy phép ISC đọc từ gói đã cài);
  - ghi lại `.claude/rules/design-assembly.md`.
    Cùng commit: bản xuất hệ thiết kế ghi lại (`make design-exports`), 3 câu hỏi bộ cắm từ 26/11 vào danh sách chờ
    (`design/waiting/plug-*.json`, chưa trả lời), và một dòng thêm vào danh sách `FALLS_BACK` của
    `tests/ci-ban-sao-nong.test.ts`.
- `4ebe5b1e` (2 tệp): chủ kho giữ lucide-react làm bộ biểu tượng (01/12) — câu hỏi `icon-set-lucide-react` ghi lời
  «giữ» với tên và ngày; một dòng nhật ký wiki.

## Vì sao có dòng `FALLS_BACK`

Kho có luật: CI lấy bản sao nông, nên không bài nào CI chạy được đọc lịch sử git, trừ bên đọc có đường lui ghi trong
`FALLS_BACK`. Phép kiểm mới `structure-first` so với điểm nhánh rời main, nên đọc tệp ở commit gốc (`git show`). Nó tìm
gốc qua `branchBase` của `owner-calls.mjs` — đúng hàm `choose-first` đã dùng và đã ở trong danh sách: ở bản sao nông, hàm
tự lấy main từ origin rồi mới đọc. Dòng mới mang lý do ấy. Job `quick` của CI (checkout sâu 1, chạy `make check-quick`
gồm cổng design-assembly) đã xanh trên `4ebe5b1e`.

## Lựa chọn

- **Kế hoạch là kế hoạch đo**, như 0.76.0: không viết thêm mã sản phẩm, không sửa tay `tools/design-assembly/`. Bộ phép đo
  theo khuôn của hồ sơ 0.76.0 (cây công cụ, cổng, trạng thái quyết định, kiểm tra của plugin, danh sách tệp), ghim số của
  0.109.0, bỏ hai phép đo chữ và vẽ sổ (commit không đổi `design/book-words.json`), thêm ba phép đo cho vật mới: dòng
  `structure-first`, dòng bộ biểu tượng, bản sao nông.
- **Phạm vi hẹp**: chỉ nhánh này. Khoá ReUI làm nguồn khối (PR #160) đi vòng riêng hạng T2. Trả lời 3 câu hỏi bộ cắm và
  4 câu hỏi vai màu không thuộc vòng này.
- **Không quét không gian tiêu chí**: một chiều (tệp của commit), phủ theo tệp như hồ sơ 0.76.0.

## Đặc tả UX

Không chạm giao diện: không màn, không thành phần, không giá trị thiết kế nào đổi. Đặc tả UX bỏ bằng dòng sổ `descope`.

## Rủi ro

- Lên 33 bản một lần (0.76.0 → 0.109.0): nhiều phép kiểm của công cụ đổi cách đọc. Đo bằng trạng thái từng quyết định
  giữa công cụ cũ và mới trên cùng sổ (AC-4): chỉ đúng một quyết định mới, không quyết định cũ nào đổi trạng thái.
- `structure-first` chỉ xét màn và hành động một nhánh thêm so với main; trên `main` nó không có gì để xét. Tầm của nó do
  công cụ khai trong `note` của dòng sổ.
