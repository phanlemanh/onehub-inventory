---
schema_version: 1
slug: khung-luoi-va-ngan-chi-tiet-3
feature: Đầu chủ dùng Bảng hàng với một lớp khung, thanh công cụ, thanh cuộn ngang và thẻ điện thoại như ảnh chủ kho đã duyệt, cột Căn luôn ghim, nút lưu và nút đang lưu trên điện thoại theo luật nút đã chốt, và «Các lần chào» trong hồ sơ căn đều dòng ở mọi khổ
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build           # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-06T15:11:27Z       # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: VP10-3
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng VP10-3 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/mvp-dot-1.md#adb1cba497edd0ad0fd877ee7bf608aeabd4d83e`

Đầu chủ dùng Bảng hàng với một lớp khung, thanh công cụ, thanh cuộn ngang và thẻ điện thoại như ảnh chủ kho đã duyệt, cột Căn luôn ghim, nút lưu và nút đang lưu trên điện thoại theo luật nút đã chốt, và «Các lần chào» trong hồ sơ căn đều dòng ở mọi khổ

Vì sao: Chủ kho 2026-11-27 tại phiên BH: «Duyệt cả bốn nhóm» (trang bang-hang-diem-con-lai-2026-11-27.html; sổ đợt G-2711-18: D1 khung và thanh công cụ, D2 cuộn, D4 thẻ điện thoại) và «duyệt» mười câu nút ở Cổng Phạm vi VP10 lát 1 (d-20261127T090502Z-29). Sổ đợt G-2711-19 xếp các điều này vào lát 2; phiên VP10 lát 2 cắt tiếp theo trần cỡ, giám sát nhận (G-2911-44): lát 3 = D1, D2, D4, (c) nút thêm ở đầu màn trên điện thoại, (e) nút khi đang lưu, Hỏi-8 chặn bỏ ghim cột Căn, Hỏi-9 hai nút lưu trên điện thoại xuống hàng riêng. Lời của chủ kho đã có, chỉ chưa dựng. Đứng sau VP12 theo thứ tự hàng đợi của đợt (G-2911-42). Chủ kho 2026-12-04 duyệt gom các quyết định còn chờ: «Duyệt cả theo khuyên»: mục (c) chuyển sang VP10-4 («Thêm căn» một nút chính ở đầu màn mọi khổ, trang Bảng hàng mở căn trang https://claude.ai/artifact/FQpYBiTVGQtcdJ2UcZWSVq); hàng nhận điểm 2 của audit sổ thiết kế 2026-12-04 (https://claude.ai/artifact/Tr3GrQQvpCHu4Una9hdEXz): «Các lần chào» ở 414 lần đang xem hai dòng, hai lần kia một dòng, trái sổ (record-panel: dưới 360 px mỗi lần hai dòng đều nhau, từ 360 một dòng)

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: đã đạt «Mỗi điều D1, D2, D4, (e), Hỏi-8, Hỏi-9 có một bài đo trên màn ở các khổ chủ kho đã duyệt, đỏ khi phá; không điều nào bị hỏi lại hay đổi nghĩa so với lời ngày 2026-11-27; (c) không làm ở hàng này (đã sang VP10-4); «Các lần chào» trong hồ sơ căn: dưới 360 px mỗi lần hai dòng đều nhau, từ 360 px một dòng, đo ở 360, 414, 1024, 1440, sáng và tối» chưa?
- Kết quả nào là SỐNG: Mỗi điều D1, D2, D4, (e), Hỏi-8, Hỏi-9 có một bài đo trên màn ở các khổ chủ kho đã duyệt, đỏ khi phá; không điều nào bị hỏi lại hay đổi nghĩa so với lời ngày 2026-11-27; (c) không làm ở hàng này (đã sang VP10-4); «Các lần chào» trong hồ sơ căn: dưới 360 px mỗi lần hai dòng đều nhau, từ 360 px một dòng, đo ở 360, 414, 1024, 1440, sáng và tối
- Kết quả nào là CHẾT: chưa đạt «Mỗi điều D1, D2, D4, (e), Hỏi-8, Hỏi-9 có một bài đo trên màn ở các khổ chủ kho đã duyệt, đỏ khi phá; không điều nào bị hỏi lại hay đổi nghĩa so với lời ngày 2026-11-27; (c) không làm ở hàng này (đã sang VP10-4); «Các lần chào» trong hồ sơ căn: dưới 360 px mỗi lần hai dòng đều nhau, từ 360 px một dòng, đo ở 360, 414, 1024, 1440, sáng và tối» khi hết timebox
- Timebox: 2026-12-14 (mốc «Bỏ Sheet»; chủ kho nhận khuyến nghị Hỏi-2 ở Cổng Phạm vi 2026-12-12)
