---
schema_version: 1
slug: ghi-cuoc-goi
feature: Đầu chủ bấm «Ghi cuộc gọi» ở đáy hồ sơ căn và, trong lúc gọi chủ nhà, tính giá chủ báo ra về tay theo thuế phí của sàn, ghi kết quả cuộc gọi, các phần còn thiếu và ghi chú bằng phím, rồi lưu một lần vào lịch sử của căn
owner: manh.phan@onemount.com
stage: decided              # discovery | decided | archived
decision: build         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-11T12:32:43Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: 14a
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng 14a của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`
Mốc: Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng — 14/12/2026.

Đầu chủ bấm «Ghi cuộc gọi» ở đáy hồ sơ căn và, trong lúc gọi chủ nhà, tính giá chủ báo ra về tay theo thuế phí của sàn, ghi kết quả cuộc gọi, các phần còn thiếu và ghi chú bằng phím, rồi lưu một lần vào lịch sử của căn

Vì sao: Chủ kho 2026-12-04 ở phiên khảo sát tính năng gọi chủ nhà của Quỹ hàng (trang https://claude.ai/artifact/7MFvNcmHPfBM3eRuJKtaFh): «Tôi thấy có một thứ hay ở quỹ hàng đó là tối ưu cho màn hình lúc gọi điện dành cho đầu chủ người phải thực hiện cuộc gọi nhưng phải vừa tư vấn giá,phí, ghi chú thông tin nhanh cho chủ nhà», rồi «Mở hàng mới» cho đề xuất «Ghi cuộc gọi» trên hồ sơ căn, đứng sau hàng 14, thay phần gọi điều chỉnh giá của H8. Không trang thứ hai: hồ sơ căn mở ở chế độ gọi, rộng ba phần năm vùng làm việc và tối đa 768 (bậc `3xl`), bảng bên cạnh giữ ít nhất 480, cột trái để nói với chủ và cột phải để ghi khi mỗi cột được từ 320, một «Lưu» như lối A của VP10-4. Độ rộng này thay câu «mở rộng hết màn trên máy tính» ghi ngày 04/12: chủ kho 2026-12-11 ở phiên dãy L của đợt studio, sau bản phác chế độ gọi trong hồ sơ căn, «Chọn A» (ba phần năm, tối đa 768), «Gộp vào 14a», «A thay hết màn». Tên «Ghi cuộc gọi» là chữ khe đáy hồ sơ đã dành cho hàng 14 và chữ Quỹ hàng chốt ở Hỏi-8 hàng 29; «Gọi» để dành cho nút quay số. Lấy từ Quỹ hàng: màn gọi điều chỉnh giá hàng 29 (PR #92, dd8e4545, ký 03/11) và tính giá, danh sách hỏi của hàng 28 (PR #84, d1b596ce, ký 02/11); thêm ghi chú cuộc gọi mà Quỹ hàng đã cắt (Hỏi-6 hàng 29). Đổi khi mang sang: chế độ của hồ sơ thay trang riêng; một lần lưu thay ghi từng lựa chọn trên máy (chưa có ngoại tuyến); phí đọc từ thuế phí của sàn thay ba tỉ lệ cố định; chữ theo bảng nhãn. Cuộc gọi với chủ nhà, kết quả và ghi chú là khái niệm mới của mô hình nghiệp vụ (RESO không có), nêu ở PR

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Ở 1024 và 1440, sáng và tối: người giữ căn bấm «Ghi cuộc gọi» thì hồ sơ căn mở ở chế độ gọi, rộng ba phần năm vùng làm việc và tối đa 768, bảng bên cạnh giữ ít nhất 480; đầu ngăn có giá chào kèm điều kiện phí, số ngày lên bảng, đổi giá, xác nhận và mức đủ; tính giá chủ báo ⇄ về tay hai chiều theo thuế phí của sàn, đổi điều kiện phí bằng phím, sửa môi giới cho lần tính mà không lưu; bốn kết quả của hàng 14 chọn bằng phím, giá gõ theo cách nói của nghề kèm «Hiểu là…», hỏi lại khi lệch quá 20% như sửa trên ô; các phần còn thiếu của mức đủ chọn bằng Tab và số; ghi chú cuộc gọi; «Lưu cuộc gọi» ghi mọi thay đổi và một dòng cuộc gọi (kết quả, ghi chú, người gọi, lúc gọi) vào lịch sử một lần, có khoá sàn, sàn khác không đọc được; mất mạng thì giữ trên màn, báo cần mạng, không lưu trên máy; ghi chú không ra trang khách (SP-4); vai không giữ căn không thấy nút; hai cột khi mỗi cột được từ 320, ngăn hẹp hơn thì xếp một cột; khái niệm cuộc gọi được khai trong mô hình nghiệp vụ và có lần chuyển lược đồ» chưa?
- Kết quả nào là SỐNG: [đề xuất] Ở 1024 và 1440, sáng và tối: người giữ căn bấm «Ghi cuộc gọi» thì hồ sơ căn mở ở chế độ gọi, rộng ba phần năm vùng làm việc và tối đa 768, bảng bên cạnh giữ ít nhất 480; đầu ngăn có giá chào kèm điều kiện phí, số ngày lên bảng, đổi giá, xác nhận và mức đủ; tính giá chủ báo ⇄ về tay hai chiều theo thuế phí của sàn, đổi điều kiện phí bằng phím, sửa môi giới cho lần tính mà không lưu; bốn kết quả của hàng 14 chọn bằng phím, giá gõ theo cách nói của nghề kèm «Hiểu là…», hỏi lại khi lệch quá 20% như sửa trên ô; các phần còn thiếu của mức đủ chọn bằng Tab và số; ghi chú cuộc gọi; «Lưu cuộc gọi» ghi mọi thay đổi và một dòng cuộc gọi (kết quả, ghi chú, người gọi, lúc gọi) vào lịch sử một lần, có khoá sàn, sàn khác không đọc được; mất mạng thì giữ trên màn, báo cần mạng, không lưu trên máy; ghi chú không ra trang khách (SP-4); vai không giữ căn không thấy nút; hai cột khi mỗi cột được từ 320, ngăn hẹp hơn thì xếp một cột; khái niệm cuộc gọi được khai trong mô hình nghiệp vụ và có lần chuyển lược đồ
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Ở 1024 và 1440, sáng và tối: người giữ căn bấm «Ghi cuộc gọi» thì hồ sơ căn mở ở chế độ gọi, rộng ba phần năm vùng làm việc và tối đa 768, bảng bên cạnh giữ ít nhất 480; đầu ngăn có giá chào kèm điều kiện phí, số ngày lên bảng, đổi giá, xác nhận và mức đủ; tính giá chủ báo ⇄ về tay hai chiều theo thuế phí của sàn, đổi điều kiện phí bằng phím, sửa môi giới cho lần tính mà không lưu; bốn kết quả của hàng 14 chọn bằng phím, giá gõ theo cách nói của nghề kèm «Hiểu là…», hỏi lại khi lệch quá 20% như sửa trên ô; các phần còn thiếu của mức đủ chọn bằng Tab và số; ghi chú cuộc gọi; «Lưu cuộc gọi» ghi mọi thay đổi và một dòng cuộc gọi (kết quả, ghi chú, người gọi, lúc gọi) vào lịch sử một lần, có khoá sàn, sàn khác không đọc được; mất mạng thì giữ trên màn, báo cần mạng, không lưu trên máy; ghi chú không ra trang khách (SP-4); vai không giữ căn không thấy nút; hai cột khi mỗi cột được từ 320, ngăn hẹp hơn thì xếp một cột; khái niệm cuộc gọi được khai trong mô hình nghiệp vụ và có lần chuyển lược đồ» khi hết timebox
- Timebox: [đề xuất] 2026-12-14 (mốc Bỏ Sheet: Đầu chủ làm trọn việc hằng ngày trên Bảng hàng)
