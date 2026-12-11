# Đo nút chạm 44 px trên điện thoại — màn Liên hệ, lượt 8

Đo ngày 08/12/2026 trên trang mẫu (`/contacts`, `/proto/lien-he-tren-luoi`), khổ 360 và 414, ở mọi trạng thái của
bảng trạng thái (design.md §3). Phép đo: chiều cao lớn nhất giữa chính nút, vùng chạm bao quanh (`touch-target`) và
nhãn bao quanh. Bài đo: `shortTargets` trong `tests/e2e/lien-he.spec.ts`.

## Nút của màn Liên hệ — đã sửa trong hàng 13a (G-0812-13)

| Nút | Trước | Sau | Tệp |
|---|---|---|---|
| «Thêm liên hệ» ở vùng trống | 28 px | 44 px | `src/modules/contacts/ui/contacts-grid.tsx` |
| «Thêm số» | 28 px | 44 px | như trên |
| «Bỏ số thứ n» | 32 px | 44 px | như trên |
| «Thử lại» lúc mất mạng (nút mới) | — | 44 px | như trên |
| «Giữ bản của tôi», «Dùng bản mới» (xung đột) | chưa đo | 44 px | như trên |

## Nút của khối dùng chung — hạn chế đã biết, chuyển sang hàng riêng

G ghi thành ứng viên hàng «nút chạm 44 px cho lưới, menu, hộp dùng chung trên điện thoại». Mọi màn dùng các khối này
đều lệch như dưới, không riêng màn Liên hệ.

| Nút (data-slot) | Ở đâu trên màn | Cao | Khối |
|---|---|---|---|
| `row-open` «Mở hồ sơ (phím cách)» | ô số của mỗi dòng | 24 px | `src/components/candidate/data-region.tsx` |
| `record-code` (tên trong ô) | ô tên của mỗi dòng | 28 px | `src/components/candidate/data-region.tsx` |
| `row-actions` «Việc với …» | «…» cuối mỗi dòng | 28 px | `src/components/candidate/row-actions.tsx` |
| `dropdown-menu-trigger` đầu cột (bảy cột) | đầu cột | 24 px | `src/components/candidate/data-region.tsx` |
| `columns-toggle` «Cột» | thanh công cụ của vùng | 28 px | `src/components/candidate/data-region.tsx` |
| `popover-trigger` «Chọn» | lọc cột kiểu chọn | 28 px | lọc cột của lưới chung |
| `dropdown-menu-item` «Sửa», «Gộp với…», «Xoá liên hệ» | menu «…» | 28 px | `src/components/candidate/row-actions.tsx` |
| `dialog-close` «Đóng» | đầu hộp gộp | 28 px | `src/components/candidate/form-dialog.tsx` |
| `dialog-close` «Thôi» | chân hộp gộp | 32 px | `src/components/candidate/form-dialog.tsx` |
| «Gộp liên hệ» | chân hộp gộp | 32 px | `src/components/candidate/form-dialog.tsx` |
| `command-item` (liên hệ để chọn) | danh sách trong hộp gộp | 32 px | `src/components/ui/command.tsx` |
| «Thử lại» | trạng thái lỗi, thiếu dòng | 32 px, 28 px | `src/components/candidate/region-state.tsx` |
| `clear-filters` «Xoá lọc» | trạng thái không khớp lọc | 32 px | `src/components/candidate/region-state.tsx` |
| «Về trang đầu» | trạng thái không đủ quyền | 32 px | `src/components/templates/page-state.tsx` |

## Lỗi cùng đợt đo, cũng ở khối dùng chung

Đang sửa hồ sơ mà cửa sổ đổi khổ qua mốc 768 px (xoay ngang điện thoại 360 → 800, hay 1440 → 360) thì hồ sơ về
chế độ đọc và phần đang gõ mất. Gốc: `src/components/candidate/record-panel.tsx` dựng hồ sơ bằng hai cây khác nhau
dưới và từ 768 px. Chạm mọi hồ sơ, kể cả hồ sơ căn. Báo G 08/12, chưa sửa trong 13a.
