# Chứng minh màn — cot-trai-mot-kieu

## Khuôn app-shell

Hàng chỉ đổi cột trái của khuôn App Shell (tên nhóm in hoa, biểu tượng hay chấm trước mục cấp một, một lề) và không khai
màn (`screens: []`, lý do ở mục Vai × Màn của hợp đồng). Tệp này giữ nguồn và ứng viên ReUI của khuôn để soát ở Cổng Bằng
chứng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có cột trái chung cho nhiều màn; kiểu cột lấy từ mẫu Verve CRM của ReUI theo lời chủ kho 16/12 | thanh bên một nhóm mỗi màn | tên mục theo bảng nhãn | cột riêng kiểu khác nhau mỗi màn | chủ kho 16/12 21:52 «Chốt như bản thử»: một kiểu cột trái cho cả ứng dụng (docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md) |

### Ứng viên ReUI

Ba khối thanh bên của ReUI, chụp 18/12 ở 1024 từ trang xem trước. Bản thử chủ kho chốt 16/12 dựng kiểu cột bằng các phần
có sẵn của thanh bên trong kho (nhóm, nhãn nhóm, mục có biểu tượng), theo dáng tên nhóm in hoa của mẫu Verve CRM; không
cài khối mới, nên không chọn ứng viên nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| app-shell | c-sidebar-1 | evidence/reui/c-sidebar-1-1024.png | |
| app-shell | c-sidebar-2 | evidence/reui/c-sidebar-2-1024.png | |
| app-shell | c-sidebar-3 | evidence/reui/c-sidebar-3-1024.png | |
