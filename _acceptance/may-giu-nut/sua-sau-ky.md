# Sửa sau chữ ký

Chủ kho ký Cổng Bằng chứng của hồ sơ này ngày 2026-12-04. Dưới đây là mọi chỗ đổi sau chữ ký.

## CI của PR #180, 2026-12-04

Bộ kiểm có cơ sở dữ liệu của CI đỏ ở hai chỗ mà lượt chấm không chạy tới (lượt chấm chạy `make e2e` không cơ sở dữ liệu;
làn có phiên E4 khai không chạy và chạy tay trên macOS).

| Chỗ | Người dùng thấy khác gì | Bài kiểm | Phép |
| --- | --- | --- | --- |
| `tests/e2e-db/goc-nhin.spec.ts`: ca phá «axe catches a «…» without a name» gỡ cả `title`, vì từ VP12 nút «…» mang tên ở cả hai chỗ | Không | Bản cũ đỏ ở máy dãy y như CI, bản mới xanh; ghi ở `_acceptance/luu-goc-nhin-cot-hai/sua-sau-ky.md` | Phiên Giám Sát, 04/12 |
| `src/modules/imports/ui/import-wizard.tsx`: tên bước giữ một dòng | Có, ở khổ 1024 trên Chromium Linux: «Giá trị và mã» thôi xuống hai dòng, bước 3 cao bằng các bước khác. Máy đo nút bắt đúng chỗ lệch này (luật «khác cỡ», chỗ «Thanh bước»); không ghi vào danh sách lệch vì trên macOS chỗ lệch không xảy ra, dòng lệch sẽ thành «gỡ khỏi danh sách» ở máy dãy | Làn có phiên trên Chromium Linux trong Docker: đỏ đúng dòng của CI trước khi sửa, xanh sau; ghi ở `_acceptance/nhap-excel/sua-sau-ky.md` | Phiên Giám Sát, 04/12 |

Giới hạn đã biết thêm: máy dãy (macOS) không thấy chỗ lệch phụ thuộc phông của Linux; CI là nơi bắt chúng.
