# Nâng công cụ design-assembly lên 0.142.0 — thiết kế

Ngày: 2026-12-12 · Hồ sơ: `_acceptance/upgrade-design-assembly-0-142-0/` · Hạng: T3 (`tools/**`)

## Việc

Kho chạy bản sao công cụ design-assembly 0.140.2 (`main` ở `f1a80b3e`). Plugin cài trên máy là 0.142.0. Lệnh
`/design-assembly:upgrade` (xem trước rồi ghi) đổi đúng ba tệp:

- `tools/design-assembly/waiting.mjs` — đọc thêm ba khoá tuỳ chọn của hàng chờ (`pictures`, `trial`, `no_trial`) mà spec
  0036 của plugin cho câu hỏi tham khảo: ảnh nguồn, ảnh màn hiện tại và màn đổi, khuyến nghị nhóm nào, trang bấm thử.
  Khoá chỉ được tính vào dấu (`filed`) khi câu có chúng, nên dấu mọi câu đã nộp giữ nguyên.
- `design/tool-stamp.json` — tem 0.142.0, cây `acc55925`.
- `design/release-notes.md` — entry `## 2026-12-12: upgraded to design-assembly 0.142.0`.

Thêm một dòng nhật ký wiki. Không sổ máy viết nào mất entry; không quyết định nào thêm hay đổi trạng thái.

## Vì sao tách khỏi bản ghi tham khảo

Bản ghi tham khảo «Hồ sơ căn» (ảnh, trang bấm thử, hai câu hỏi) dùng ba khoá mới; câu hỏi mang ảnh bị công cụ 0.140.2 từ
chối. Phiên giao việc chọn tách hai PR: PR này chỉ nâng công cụ (hạng T3, vòng đầy đủ), PR tham khảo xếp chồng lên và
không chạm `tools/**`.

## Đo thế nào

Theo khuôn hồ sơ nâng 0.140.2 (`_acceptance/upgrade-design-assembly-0-140-2/`): cổng và độ tất định, cây công cụ và tem,
sổ phát hành, trạng thái từng quyết định ở hai bên, audit của plugin, danh sách tệp nhánh đổi. Bỏ các phép đo của 0.140.2
không còn đối tượng (khối độ dài, sàn thiết kế: nhánh không chạm `src/`). Thêm một phép đo cho chính thứ 0.142.0 đổi:
hàng chờ đọc như cũ (23 câu giữ dấu 0.140.2 cho chúng, không lỗi) và câu tham khảo mang ảnh được nhận hay bị từ chối đúng
luật. Mỗi phép đo có cặp hai chiều trên bản sao chung đối tượng (`rang/two-way.mjs`).

## Một chỗ lệch với bản xem trước

Bản xem trước của lệnh upgrade, chạy trong worktree, nói `component-manifest` chuyển `FAILING -> held`. Trên bản sao có vẽ
tệp dẫn xuất (`derived.mjs`, như `make check` làm), hàng ấy `held` ở cả `f1a80b3e` lẫn HEAD: chỗ «FAILING» đến từ
worktree chưa vẽ sổ linh kiện (tệp ngoài git), không từ công cụ. Hợp đồng ghim «115 quyết định cùng trạng thái».

## Đặc tả UX

Không áp dụng: lần nâng không dựng hay đổi màn nào (dòng sổ `descope`).
