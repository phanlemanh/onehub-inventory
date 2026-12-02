# Nâng tem design-assembly từ 0.109.0 lên 0.112.0

Ngày: 2026-12-02 · Hồ sơ: `_acceptance/upgrade-design-assembly-0-112-0/` · PR #162 · nhánh `claude/da-inv-upgrade-tool`

## Bối cảnh

Plugin design-assembly cài trên máy chủ kho là 0.112.0, còn tem công cụ của kho (`design/tool-stamp.json`) ghi 0.109.0.
Chủ kho muốn Inventory nhận trọn design-assembly; phần đầu là đưa kho về đúng bản plugin đang cài, bằng lệnh của
plugin, không chép tay.

## Việc đã làm

`/design-assembly:upgrade --dry-run` rồi `/design-assembly:upgrade`, trên nhánh cắt từ `origin/main` ở `47a61c12`.

Bản xem trước nói:

- Thư mục công cụ `tools/design-assembly/` đã là công cụ của 0.112.0: cây công cụ của 0.109.0 và 0.112.0 cùng mã
  `6baeb3b8`, nên không tệp công cụ nào đổi.
- Không mục nào của sổ máy ghi thêm hay bớt, không quyết định nào đổi trạng thái, cổng sau khi nâng xanh.
- Phép soát `icon-set-pin` được thêm dưới `ledger-shapes`: cổng đỏ khi lockfile thôi ghim `lucide-react` đúng bản mà
  dòng nguồn của bộ biểu tượng ghim.

Lần nâng đầu (đích 0.111.0) ghi đúng hai tệp: `design/tool-stamp.json` và `design/theme.json` (thêm một mục
`icon-set-pin`). Cộng một dòng nhật ký wiki.

## Đổi đích sang 0.112.0

Trong lúc vòng còn ở Cổng Phạm vi, bản cài trên máy lên 0.112.0 (phanlemanh/design-assembly#249). Việc giao đòi tem khớp
bản đang cài, nên nhánh nâng tiếp: bản xem trước nói một tệp công cụ đổi (`tools/design-assembly/waiting.mjs`, thêm loại
mục câu hỏi «hold» để bring-in thôi hỏi lại giá trị chủ kho đã giữ), không mục sổ hay quyết định nào đổi, cổng xanh.
Lệnh ghi `waiting.mjs` và tem.

## Vì sao không làm gì thêm

- Phép soát mới đóng giới hạn Ngoài-6 của hồ sơ 0.109.0 («phiên bản bộ biểu tượng lucide chưa có phép kiểm giữ»).
- Dòng `icons` của sổ quyết định để nguyên như lệnh nói: muốn cổng giữ cả việc mã dùng biểu tượng nào thì phải bỏ dòng
  ấy và chạy lại upgrade. Đó là đổi một lời đã ghi của sổ, không thuộc lần nâng này.

## Cách đo

Theo khuôn bộ phép đo của các lần nâng trước, gọn lại cho thay đổi nhỏ: cổng xanh với số ghim, cây công cụ bằng bản
phát hành, phép soát mới có mặt và đỏ đúng chỗ, mọi quyết định giữ trạng thái, nhánh chỉ đổi tệp của ma trận. Mỗi phép
đo có cặp hai chiều trên cùng bản chép (`rang/two-way.mjs`).

## Đặc tả UX

Không có: lần nâng không chạm màn nào (sổ ghi `bỏ đặc-tả-UX`).
