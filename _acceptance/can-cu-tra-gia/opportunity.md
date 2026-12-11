---
schema_version: 1
slug: can-cu-tra-gia
feature: Đầu chủ đang ở «Ghi cuộc gọi» thấy dải giá căn cùng loại trong toà quy về tay và giá đáy chủ từng nói, và ghi được giá đáy mới kèm ngày
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-11T23:21:00Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 14b
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 14b của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng — 14/12/2026.

Đầu chủ đang ở «Ghi cuộc gọi» thấy dải giá căn cùng loại trong toà quy về tay và giá đáy chủ từng nói, và ghi được giá đáy mới kèm ngày

Vì sao: Chủ kho 2026-12-04 ở phiên khảo sát tính năng gọi chủ nhà của Quỹ hàng (trang https://claude.ai/artifact/7MFvNcmHPfBM3eRuJKtaFh): «Tôi thấy có một thứ hay ở quỹ hàng đó là tối ưu cho màn hình lúc gọi điện dành cho đầu chủ người phải thực hiện cuộc gọi nhưng phải vừa tư vấn giá,phí, ghi chú thông tin nhanh cho chủ nhà», rồi «Mở hàng mới» cho đề xuất «Ghi cuộc gọi» trên hồ sơ căn, đứng sau hàng 14, thay phần gọi điều chỉnh giá của H8. Không trang thứ hai: hồ sơ căn mở ở chế độ gọi, rộng ba phần năm vùng làm việc và tối đa 768 (bậc `3xl`), bảng bên cạnh giữ ít nhất 480, cột trái để nói với chủ và cột phải để ghi khi mỗi cột được từ 320, một «Lưu» như lối A của VP10-4. Độ rộng này thay câu «mở rộng hết màn trên máy tính» ghi ngày 04/12: chủ kho 2026-12-11 ở phiên dãy L của đợt studio, sau bản phác chế độ gọi trong hồ sơ căn, «Chọn A» (ba phần năm, tối đa 768), «Gộp vào 14a», «A thay hết màn». Tên «Ghi cuộc gọi» là chữ khe đáy hồ sơ đã dành cho hàng 14 và chữ Quỹ hàng chốt ở Hỏi-8 hàng 29; «Gọi» để dành cho nút quay số. Lát 2 của trang khảo sát: căn cứ trả giá. Lấy từ Quỹ hàng: so giá trong toà của hàng 28 (PR #84, d1b596ce) và giá đáy nội bộ của hàng 29 (PR #92, dd8e4545); ghi giá đáy mới kèm ngày là phần Quỹ hàng để sau (Hỏi-3 hàng 29). Giá đáy là lớp thông tin chủ nhà (thoả thuận kết nối đã xếp như vậy), nên hàng chạm quyền xem và đứng sau hàng 13

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Trong «Ghi cuộc gọi»: dải thấp – giữa – cao của căn cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, chỉ căn của chính sàn, quy về tay, kèm vị trí căn đang gọi; toà chưa có căn so được thì nói rõ; không gợi ý mức hạ; giá đáy chủ từng nói và ngày nói chỉ hiện cho vai thấy thông tin chủ nhà, vai khác không thấy khối và máy chủ không trả giá trị; ghi giá đáy mới kèm ngày; giá đáy không lưu trên máy, không ra trang khách (SP-4) và có khoá sàn (SP-1); khái niệm giá đáy được khai trong mô hình nghiệp vụ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Trong «Ghi cuộc gọi»: dải thấp – giữa – cao của căn cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, chỉ căn của chính sàn, quy về tay, kèm vị trí căn đang gọi; toà chưa có căn so được thì nói rõ; không gợi ý mức hạ; giá đáy chủ từng nói và ngày nói chỉ hiện cho vai thấy thông tin chủ nhà, vai khác không thấy khối và máy chủ không trả giá trị; ghi giá đáy mới kèm ngày; giá đáy không lưu trên máy, không ra trang khách (SP-4) và có khoá sàn (SP-1); khái niệm giá đáy được khai trong mô hình nghiệp vụ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Trong «Ghi cuộc gọi»: dải thấp – giữa – cao của căn cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, chỉ căn của chính sàn, quy về tay, kèm vị trí căn đang gọi; toà chưa có căn so được thì nói rõ; không gợi ý mức hạ; giá đáy chủ từng nói và ngày nói chỉ hiện cho vai thấy thông tin chủ nhà, vai khác không thấy khối và máy chủ không trả giá trị; ghi giá đáy mới kèm ngày; giá đáy không lưu trên máy, không ra trang khách (SP-4) và có khoá sàn (SP-1); khái niệm giá đáy được khai trong mô hình nghiệp vụ» khi hết timebox
- Timebox: [đề xuất] 2026-12-14 (mốc Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng)

## Cổng Đáng

Chủ kho gõ trong phiên phạm vi 14b, 2026-12-12 (giờ Việt Nam), nguyên văn «14b: build». Ngưỡng ở mục trên vẫn là đề xuất của máy; chủ kho xác nhận hay sửa ở Cổng Phạm vi.
