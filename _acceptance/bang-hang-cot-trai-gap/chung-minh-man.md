# Chứng minh màn — bang-hang-cot-trai-gap

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | mỗi khu một tab của Sheet; đi theo dự án → phân khu → toà | thứ tự dự án → phân khu → toà của cột thứ hai, không số | bày mọi toà của mọi dự án cùng lúc | chủ kho 16/12 «Chốt như bản thử»: mỗi dự án một dòng gập được, mỗi lúc một dự án và một phân khu mở (Hỏi-1 duyệt 18/12) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng BH-1 chỉ đổi cột thứ hai của màn, vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Hai khối Cây của ReUI từng bày ở Cổng Phạm vi của hàng bang-hang-theo-dia-ly (ảnh chép từ
`_acceptance/bang-hang-theo-dia-ly/evidence/reui/`). Hàng BH-1 theo bản thử chủ kho chốt: dòng gập dựng bằng các mục
có sẵn của cột thứ hai (sidebar của kho), nên không chọn ứng viên nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | c-tree-1 | evidence/reui/reui-tree-goc-1440.png | |
| màn | c-tree-7 | evidence/reui/reui-c-tree-7-goc-1440.png | |

### Ma trận trạng thái

Hàng BH-1 chỉ đổi cột thứ hai của Bảng hàng (mỗi dự án và phân khu gập được); vùng lưới giữ nguyên mọi trạng thái của màn
mẫu (hàng 2, `_acceptance/bang-hang-ban-doc/`). Dưới đây là trạng thái của cột, đo bằng bài của hàng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/dia-ly.spec.ts (E8 «bấm trước khi trang chạy»: máy chủ vẽ sẵn nhánh của nơi đang mở, bấm trước khi mã chạy vẫn mở đúng nơi) |
| Trống | đạt | tests/bang-hang-cot-trai-gap.test.ts (E9: sàn chưa có căn vẫn có hai nhãn «Bảng hàng», «Dự án» và câu báo); tests/e2e-db/bang-hang-cot-trai-gap.spec.ts (AC-9 sàn trống) |
| Không có dòng nào khớp | đạt | tests/e2e-db/bang-hang-cot-trai-gap.spec.ts (AC-5 (e): lọc không ra một nơi thì cột không đổi) |
| Lỗi | không áp | Cột dựng từ cây nơi của chính trang; đọc hỏng là trạng thái lỗi của vùng lưới (màn mẫu), cột không có nguồn đọc riêng |
| Một phần hỏng | không áp | Cột không đọc gì riêng: một phần hỏng là của vùng lưới (màn mẫu) |
| Chữ dài | đạt | tests/e2e-db/dia-ly.spec.ts (E11: tên dự án dài cắt như bản thử, dòng mang tên trọn để rê chuột đọc — lời chủ kho 18/12); tests/bang-hang-cot-trai-gap.test.ts (dòng dự án mang tên trọn) |
| Không đủ quyền | không áp | Cột hiện cho mọi vai thấy Bảng hàng; gập là việc xem, không có quyền riêng |
| Xung đột khi lưu | không áp | Gập không lưu gì (OOS-3: không nhớ qua lần tải lại) |
| Phiên hết hạn | không áp | Của khung (App Shell); hàng không đổi lối đăng nhập |
| Mất mạng khi lưu | không áp | Gập không ghi máy chủ |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Sidebar | trong-kho | | | | dòng dự án là mục thanh bên (SidebarMenuButton), mũi tên gập là nút cạnh mục (SidebarMenuAction), phân khu và toà là mục con (SidebarMenuSub), như bản thử chủ kho chốt 16/12 |
