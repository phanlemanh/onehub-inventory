---
slug: bo-truong-theo-loai-hinh
at: 2026-12-18T14:30:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

Lượt phản biện chạy muộn, sau Cổng Phạm vi (lưới trước khi gộp gọi tên lúc hồ sơ sang implemented 18/12): kho khai
`gap_probe: required`. Tác tử mới chỉ đọc sáu tệp kit cho phép (thẻ cổng, hợp đồng, evals, sổ, bài học claim-scan, ô cơ
hội). Mục đầu hoá ra là mã lệch lời chủ kho ở Hỏi-3 (a), nên được sửa ngay dù xếp P1.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | Lời đã duyệt Hỏi-3 (a) «mức đủ nêu Loại hình là phần thiếu đầu tiên» không có thước; bảng Notes ghim Loại hình cuối | Mã xếp Loại hình cuối danh sách phần thiếu, E9 và E12 vẫn xanh, hồ sơ qua dù trái lời chủ kho | E9 ghim phần tử đầu là `propertySubType` cho căn chưa rõ loại, thông điệp đỏ riêng | fixed: mã đúng là đang xếp cuối; `record.ts` đặt Loại hình đầu; ma trận E9 sửa đáp án và thêm ca ghim 'property subtype not the first missing part of a unit with no kind'; hai bài cũ trong bảng Notes và cột Mới sửa theo; sổ d-20261218T135615Z-25 |
| P1 | evals | Không eval nào đo thân «Lưu» của hồ sơ sửa sau khi đổi loại hình | Hồ sơ sửa gửi null cho tầng đang ẩn, cửa sửa xoá tầng riêng, E7 vẫn xanh vì gọi thẳng cửa | Ghim thân «Lưu» của hồ sơ sửa: trường đang ẩn không được gửi | rejected: đã đo — E6 khối «switching keeps values (record edit state)» của `tests/bo-truong-theo-loai-hinh-man.test.tsx` ghim thân lưu đúng ba khoá của nhà phố, chiều đỏ 'hidden field floor sent on save'; E7 đo cửa trên Postgres |
| P1 | contract | Lưu căn chờ mà không đổi loại hình máy điền thì gửi gì, lưu nguồn gì: hợp đồng không nói | Bản nháp gửi luôn loại máy điền, lần chào lưu nó nguồn «Sàn gõ», hồ sơ mất nguồn «Theo danh mục» | Ca lưu căn chờ không đổi loại hình: thân thêm không mang `propertySubType` | fixed: E3 thêm ca jsdom «saving a pending unit with the filled type untouched sends no type», chiều đỏ 'machine-filled type stored as Typed'; vế db và e2e (đọc bảng lần chào rồi tải lại hồ sơ) ghi tạm lên thẻ Cổng Bằng chứng |
| P1 | contract | Lời AC-8 «bài cũ chỉ được đổi ở chỗ đếm mức đủ» chưa theo sổ d-…-22, d-…-23 (đổi thứ tự bài 3g, thêm 16 khoá ở hai bài db hàng 12); `paths` của E12 thiếu ba tệp ấy | Ai đó xoá thêm một phép so trong ba tệp ấy mà E12 không chạy lại | Sửa lời AC-8 thành «chỉ đổi ở những dòng có trong các bảng cũ → mới ở Notes»; E12 đọc đủ ba bảng | deferred: phép so `rang/doi-bai-cu.mjs` đã đọc mọi bảng Notes và mọi tệp bài cũ đổi; `paths` của E12 thêm bốn tệp; nới lời AC-8 là nới chỗ được đổi bài cũ nên lên thẻ Cổng Bằng chứng cho chủ kho (sổ d-20261218T135615Z-26) |
| P2 | evals | Chữ «Dãy» của Hỏi-6 chỉ có E10 (ui-check) đo, hội đồng không biết đáp án | Hồ sơ nhà phố vẫn ghi «Toà», E2 xanh vì chỉ soát data-field | Máy so nhãn: thấp tầng «Dãy», căn hộ «Toà» | rejected: đã đo bằng máy — E1 có ca «the building reads «Dãy» for a low-rise unit and «Toà» for an apartment (Hỏi-6 a)» trong `tests/bo-truong-theo-loai-hinh-man.test.tsx` |
