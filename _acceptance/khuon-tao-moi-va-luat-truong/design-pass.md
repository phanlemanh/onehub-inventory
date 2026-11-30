---
slug: khuon-tao-moi-va-luat-truong
context: standalone
reaction: nac-1
---

# Phiên thiết kế (S1-D) — khuon-tao-moi-va-luat-truong

Nấc ngữ cảnh: `standalone` — bản bấm được dựng trên ngăn hồ sơ thật của Bảng hàng (dữ liệu mẫu), không cần đăng nhập.
Nấc phản ứng: `nac-1` không đồng bộ — máy dựng, tự chụp, gửi gói; chủ kho phản ứng ở Cổng Phạm vi.

Phạm vi: chỉ câu còn mở cần mắt người — Hỏi-1 (ô tìm mã căn). Sáu nhóm ảnh lối A theo luật trường chủ kho đã nhận
(@cb03cb1d, nhánh hàng 12) không dựng lại (dòng sổ S1 «Nghi thức S1-D chạy ở nấc không đồng bộ»).

## Ma trận chụp

Bản bấm được: `/proto/khuon-tao-moi-va-luat-truong?khoi=<lối>&luc=<lúc>`. Mỗi ảnh là cả khung nhìn, có Bảng hàng phía sau.

| Lối | Lúc | 1440×900 | 360×780 |
| --- | --- | --- | --- |
| gõ tự do, gợi ý bên dưới (`c-autocomplete-8`) | đang gõ «S1.05-12» | evidence/ung-vien/go-tu-do-goi-y-ben-duoi--dang-go--1440.png | evidence/ung-vien/go-tu-do-goi-y-ben-duoi--dang-go--360.png |
| gõ tự do, gợi ý bên dưới | không có mã «S1.05-1260» — «Có phải căn này?» | evidence/ung-vien/go-tu-do-goi-y-ben-duoi--khong-co-ma--1440.png | evidence/ung-vien/go-tu-do-goi-y-ben-duoi--khong-co-ma--360.png |
| chọn trong danh sách (`c-combobox-7`) | đang gõ «S1.05-12» | evidence/ung-vien/chon-trong-danh-sach--dang-go--1440.png | evidence/ung-vien/chon-trong-danh-sach--dang-go--360.png |
| chọn trong danh sách | không có mã «S1.05-1260» — «Có phải căn này?» | evidence/ung-vien/chon-trong-danh-sach--khong-co-ma--1440.png | evidence/ung-vien/chon-trong-danh-sach--khong-co-ma--360.png |

## Findings

Chụp 30/11 bằng Playwright trên máy chủ dev của nhánh @69ed5d68, dưới khoá s4, cả tám ảnh trong một lượt; mỗi ảnh chụp khi
hộp gợi ý đã hiện hẳn (Combobox mở chậm vài giây, chụp sớm thì hộp còn mờ).

| # | Thấy gì | Ảnh | Nặng | Xử lý |
| --- | --- | --- | --- | --- |
| F1 | Ở 1440 hai lối gần như một: cùng chỗ dưới ô, cùng bề ngang, đủ sáu mã. Khác duy nhất: Combobox có mũi tên ở ô và chừa một cột dấu chọn bên phải danh sách. | `*--dang-go--1440.png` | — | Căn cứ cho Hỏi-1: ở máy tính, chọn lối nào cũng không đổi bố cục. |
| F2 | Ở 360 gõ tự do bày đủ sáu mã, dòng phụ gãy hai dòng; chọn trong danh sách chỉ thấy bốn mã rồi phải cuộn, dòng phụ gãy ba dòng vì cột dấu chọn ăn chỗ. | `*--dang-go--360.png` | P1 | Nghiêng về gõ tự do (khuyên của Hỏi-1). |
| F3 | Mũi tên của Combobox gợi «chọn từ danh sách có sẵn», trong khi người dùng gõ tự do và mã có thể chưa có trong Danh bạ (lúc «không có mã»). | `chon-trong-danh-sach--khong-co-ma--*.png` | P2 | Thêm một căn cứ cho gõ tự do; chọn Combobox thì ghi lại vào hợp đồng. |
| F4 | Nhóm «Có phải căn này?» hiện đúng ở cả hai lối; ở 360 dòng phụ của Combobox gãy ba dòng. | `*--khong-co-ma--360.png` | P2 | Như F2. |
| F5 | Chung cả hai lối: tiêu đề phần «Lần chào đang mở» trông như bị cắt ở 360 («LẦN CHÀO ĐANG M»). Soi mã: tiêu đề rộng hết ngăn, phần cuối nằm dưới hộp gợi ý đang mở — hộp phủ lên, không phải cắt chữ. | `*--360.png` | — | Không phải lỗi; hộp đóng thì tiêu đề đủ chữ. |

Khuyên cho Hỏi-1: **gõ tự do, gợi ý bên dưới (ReUI Autocomplete)** — F2, F3, F4; ở máy tính hai lối ngang nhau (F1).
