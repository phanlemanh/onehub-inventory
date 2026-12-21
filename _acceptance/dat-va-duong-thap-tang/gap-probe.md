---
slug: dat-va-duong-thap-tang
at: 2026-12-20T16:00:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

Lượt phản biện chạy muộn, sau Cổng Phạm vi và ngay trước lượt chấm 1: kho khai `gap_probe: required`, hồ sơ mở ở Mini M6
chưa có bước này, lưới trước khi gộp gọi tên lúc hồ sơ sang implemented. Tác tử mới chỉ đọc sáu tệp (thẻ cổng, hợp đồng,
evals, sổ, bài học claim-scan, ô cơ hội), không đọc mã.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Không phép đo nào đi trọn từ gõ tám ô ở «Thêm căn» tới dữ liệu đã lưu (AC-2) | Bản nháp bỏ sót một trường khi gửi; màn báo xong, mở hồ sơ thì mất giá trị; E3, E7, E11 vẫn xanh | Trình duyệt: gõ tám ô, «Lưu căn», so cơ sở dữ liệu và hồ sơ | fixed: E3 thêm vế trình duyệt, bốn khổ, căn danh mục và căn tạo tay; phá thử bỏ `openSides` khỏi thân gửi thì đỏ «draft dropped lot field openSides» |
| P1 | evals | E11 chỉ chụp bản nháp nền sáng trong khi bảng duyệt ghi sáng và tối; axe không buộc vào phần mới | Nền tối khó đọc hay thiếu nhãn truy cập mà AC-10 vẫn xanh | Ảnh tối; axe trên hồ sơ và bản nháp ở bốn khổ, hai nền | fixed: ảnh bản nháp đủ hai nền; axe vào E2 (hồ sơ) và E3 (bản nháp), không có lỗi nặng |
| P1 | evals | Không `expected` nào nhắc ca giữ 16 giá trị khi sửa trường khác | Một lần gộp làm rơi phần đọc, sửa giá thì mất tám giá trị mà bộ eval vẫn xanh | Đưa ca vào `expected`, ghim số ca | rejected: đã đo — ca nằm trong nhóm E4 của `tests/db/dat-va-duong-thap-tang.db.test.ts`, số ca ghim 3; chỉ thêm lời ở E4 |
| P1 | decisions | d-…-18 gọi «về —» là chữ đã duyệt, nhưng bảng chủ kho ký không có chữ ấy | Chủ kho tưởng mình đã duyệt tám dòng «—» ở nhà phố chưa có dữ liệu | Sổ ghi đúng; câu hỏi và ảnh hồ sơ trống trên thẻ Cổng Bằng chứng | human-gate2: dòng sổ mới thay d-…-18, ảnh `ho-so-nha-pho-trong-*`, câu hỏi trên thẻ |
| P2 | contract | Phần bớt «đường của dãy ở bản nháp» thêm sau khi ký, Context vẫn nói chép trùng, Đường đo không nêu ngoại lệ | Người duyệt tưởng ngưỡng đạt trọn; người thêm căn gõ tay đường của dãy, sau này danh mục sửa không tới | Sửa Context và Đường đo; câu xác nhận riêng trên thẻ | fixed: Context, Đường đo và Known limits nêu đúng, kèm hệ quả; câu xác nhận riêng ở Cổng Bằng chứng |
