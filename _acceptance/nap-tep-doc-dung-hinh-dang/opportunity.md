---
schema_version: 1
slug: nap-tep-doc-dung-hinh-dang
feature: Đầu chủ nạp một bảng tính nhiều trang và thấy máy đã chọn sẵn trang nhiều căn nhất, đã tìm đúng dòng tiêu đề, đã coi ô lỗi công thức là ô trống có dấu, và chỉ hỏi một lần nghĩa của mỗi màu tô
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — theo lời chủ kho, mục «Lời chủ kho ở Cổng Đáng»
decided_by: Manh Phan
decided_at: 2026-12-10T03:08:52Z     # ISO UTC — lúc G ghi lời «Mở NT-A»
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-A
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-A của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã HD1, mã HD2, mã HD3, mã HD4
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Đầu chủ nạp một bảng tính nhiều trang và thấy máy đã chọn sẵn trang nhiều căn nhất, đã tìm đúng dòng tiêu đề, đã coi ô lỗi công thức là ô trống có dấu, và chỉ hỏi một lần nghĩa của mỗi màu tô

Vì sao: Chủ kho nạp thử bảng hàng thật của một sàn ngày 09/12: màn chỉ đọc trang đầu (trang phụ, tiêu đề hỏng) trong khi trang có khoảng 1.500 căn nằm ở trang khác, và nói «nếu một người bình thường tôi nghĩ sẽ dừng lại tại bước này». Giải pháp chủ kho chốt «Chốt như mẫu» ngày 09/12; màu là dữ liệu nằm trong bảy chỗ sót chủ kho nhận («Nhận cả hai»). Hàng này sửa trên màn đã có của hàng 11, không cần thêm gì từ 7e

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Tệp nhiều trang: máy đọc hết, chọn sẵn trang nhiều căn nhất, hiện tên và số dòng mỗi trang để đổi, trang cùng tiêu đề thì đề xuất gộp; dòng tiêu đề tìm trong mười dòng đầu, người đổi bằng cách bấm dòng khác, chữ ô gộp ở tiêu đề phủ các cột bên dưới; ô #REF!, #N/A, #VALUE! thành ô trống mang dấu giữ nguyên, không chặn; dòng tô màu, chữ gạch ngang và dòng ẩn được gom theo màu, hỏi một lần mỗi màu (trạng thái tin, trường riêng hay bỏ qua) và nhớ vào mẫu nhập; lần sau cùng dạng không hỏi lại; trên bộ tệp thử có đáp án không ô nào mất» chưa?
- Kết quả nào là SỐNG: [đề xuất] Tệp nhiều trang: máy đọc hết, chọn sẵn trang nhiều căn nhất, hiện tên và số dòng mỗi trang để đổi, trang cùng tiêu đề thì đề xuất gộp; dòng tiêu đề tìm trong mười dòng đầu, người đổi bằng cách bấm dòng khác, chữ ô gộp ở tiêu đề phủ các cột bên dưới; ô #REF!, #N/A, #VALUE! thành ô trống mang dấu giữ nguyên, không chặn; dòng tô màu, chữ gạch ngang và dòng ẩn được gom theo màu, hỏi một lần mỗi màu (trạng thái tin, trường riêng hay bỏ qua) và nhớ vào mẫu nhập; lần sau cùng dạng không hỏi lại; trên bộ tệp thử có đáp án không ô nào mất
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Tệp nhiều trang: máy đọc hết, chọn sẵn trang nhiều căn nhất, hiện tên và số dòng mỗi trang để đổi, trang cùng tiêu đề thì đề xuất gộp; dòng tiêu đề tìm trong mười dòng đầu, người đổi bằng cách bấm dòng khác, chữ ô gộp ở tiêu đề phủ các cột bên dưới; ô #REF!, #N/A, #VALUE! thành ô trống mang dấu giữ nguyên, không chặn; dòng tô màu, chữ gạch ngang và dòng ẩn được gom theo màu, hỏi một lần mỗi màu (trạng thái tin, trường riêng hay bỏ qua) và nhớ vào mẫu nhập; lần sau cùng dạng không hỏi lại; trên bộ tệp thử có đáp án không ô nào mất» khi hết timebox
- Timebox: đích vào main trước hết ngày 11/12/2026 (G giao); chủ kho định nạp thử tệp thật trên bản thử ngày 14/12.
- Phần màu tô, chữ gạch ngang, dòng ẩn (HD4) và «nhớ vào mẫu nhập» DỜI sang hàng NT-B theo bản chia chủ kho duyệt ngày
  10/12 (sổ đợt macbook, G-1012-8 mục d) — chờ chủ kho xác nhận ở Cổng Phạm vi; ngưỡng của hàng này vì vậy chỉ gồm HD1–HD3
  cùng việc sửa thanh bước (`sua-loi-luot-xem-0912`).

## Lời chủ kho ở Cổng Đáng

Máy không viết phán «đáng» của riêng mình; ô này qua bằng các lời chủ kho đã gõ, chép từ sổ đợt macbook (trả lời P-6 của
giám sát, G-1012-9):

- 09/12/2026 (G-0912-37), cho cả bản giải pháp Nạp tệp: «Chốt như mẫu».
- 09/12/2026 (G-0912-41): «Cắt trước, mở phiên», rồi «Duyệt lượt cắt» — hàng NT-A nằm trong lượt cắt đã gộp (#260).
- 10/12/2026, tại phiên giám sát: «Nạp file và thấp tầng đang là điểm nghẽn để ra mắt. Phân tích kỹ lưỡng và báo Studio để
  chia tải và tránh xung đột code. Sau đó đề xuất cuối cho tôi», rồi «Mở NT-A».
