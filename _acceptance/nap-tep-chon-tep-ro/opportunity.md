---
schema_version: 1
slug: nap-tep-chon-tep-ro
feature: Đầu chủ ở bước Chọn tệp thấy nút «Chọn tệp», xem nhanh mười dòng đầu thành bảng, và hiểu ngay vì sao một ô hiện lỗi của bảng tính
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-21T05:03:43Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-P
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-P của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` — chưa có trang: trang đợt thu-nap-tep-2112, mã CF1, mã CF2, mã CF3
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Đầu chủ ở bước Chọn tệp thấy nút «Chọn tệp», xem nhanh mười dòng đầu thành bảng, và hiểu ngay vì sao một ô hiện lỗi của bảng tính

Vì sao: Chủ kho tự đi năm bước Nạp tệp trên bản main 847db93a ngày 21/12, rồi trả lời «Chốt cả gói» cho câu «Chốt gói bảy đề xuất cuối để đưa vào lộ trình?», và gõ «Yêu cầu GS cắt lượt và đồng bộ cùng với Mac Studio» (trang tri thức wiki/dot/thu-nap-tep-2112.md). Việc 5 của gói: chủ kho «hình dung một nút upload nhưng không thấy»; xem nhanh nối dòng bằng dấu chấm; «#VALUE!» bày trần nên chủ kho đoán sai nguyên nhân (lỗi công thức hay quyền)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nút «Chọn tệp» bên cạnh ô thả; chọn xong ô thả thu thành dòng tên tệp kèm «Đổi tệp»; xem nhanh dạng bảng; ô lỗi của bảng tính và tiêu đề hỏng có lời giải thích tại chỗ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nút «Chọn tệp» bên cạnh ô thả; chọn xong ô thả thu thành dòng tên tệp kèm «Đổi tệp»; xem nhanh dạng bảng; ô lỗi của bảng tính và tiêu đề hỏng có lời giải thích tại chỗ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Phạm vi chi tiết do Cổng Phạm vi của hàng này định. Tối thiểu: nút «Chọn tệp» bên cạnh ô thả; chọn xong ô thả thu thành dòng tên tệp kèm «Đổi tệp»; xem nhanh dạng bảng; ô lỗi của bảng tính và tiêu đề hỏng có lời giải thích tại chỗ» khi hết timebox
- Timebox: …
