---
slug: lien-he-da-gui-tim-va-the
at: 2026-12-25T11:08:41Z
verdict: findings
p0: 5
p1: 9
p2: 1
---
# Phản biện context sạch — lien-he-da-gui-tim-va-the

Dòng cuối thêm sau khi trình, từ câu hỏi của chủ kho về ảnh. Mười dòng đầu do một tác tử mới tìm ra, năm dòng kế do phiên lộ trình đọc cùng ngày. Tác tử đọc hồ sơ và mã thật ở `03a43d565`; không chạy bài nào. Phiên soạn đối chiếu lại các điều nặng với mã rồi mới sửa. Cả mười lăm điều đã sửa trước khi
trình.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | evals E4b, contract Notes | Bài chung `o-tim-vang` và `loc-dau-cot` cấm ô tìm, gõ vào ô lọc cột đầu | AC-1 làm bộ bài chung đỏ, rồi có người nới luật không ai duyệt | `tools/e2e_templates/recipes.ts:523`, `:1186` | fixed: cho qua đúng Liên hệ theo tên, vào bảng lời đã ký và vùng tệp; E4b, E5 chạy |
| P0 | contract AC-3 | Nói xoá xong thì số luôn được tra lại như hôm nay | Bản đúng nguyên trạng trượt bài đo | `contacts-grid.tsx:1304`, `:1650` | fixed: AC-10 ghi đúng hai cảnh, E3d đo |
| P0 | contract AC-2, AC-3, AC-4 | Dòng chờ xoá không theo bộ lọc nên câu không khớp không hiện | Trưởng nhóm gõ tên không có ai mà bảng chỉ còn một dòng mờ, không lời nào | `data-region.tsx:1284` | fixed: AC-10; câu nằm dưới dòng ấy; E1b, E3d đo |
| P0 | contract AC-3, design §4 | Nói không ai mang số trong khi có người, vì bộ lọc ẩn hay màn chưa có | Đang mở «Người mua», gõ số một chủ bán, rồi thêm trùng người ấy | `contacts-grid.tsx:1353`, `:1358` | fixed: hai câu riêng ở AC-3; E1b, E3 đo |
| P0 | contract Notes, «Bảy tệp» | Sót năm tệp bài cũ | Chỉ đỏ ở bộ chung, sau khi đã duyệt | `erase-item.test.tsx:219`, `erase-paths.test.tsx:344`, `contacts-screen-ui.test.tsx:211`, `ma-can-khong-cat.spec.ts:12`, `bang-hang-keo-gian-cot.spec.ts:1687` | fixed: bảng mười ba tệp, thêm tám tệp phải soát; tăng ước giờ |
| P1 | evals E4 | Bài cũ không đếm ô nhập ở dòng công cụ bảng khác | Đã gửi có thêm ô tìm mà E4 vẫn xanh | `luoi-mot-kieu-buoc.ts:136` | fixed: bỏ lời ấy khỏi E4; E5 đo bằng ô vai searchbox |
| P1 | contract AC-7, thẻ | Không nói điện thoại mất gì | Chủ kho duyệt mà không biết một màn còn 6 người thay vì 12 | ảnh `gop-1-dien-thoai.png` | fixed: nói ở thẻ và ở giới hạn đã biết |
| P1 | contract AC-7, evals E3c | Phần cột Zalo dựa trên tệp chưa có | ZL-4 không vào thì E3c không bao giờ đạt | tệp `person-slots.tsx` vắng ở `03a43d565` | fixed: ghi ZL-4 là tiền đề, và lối bỏ khi thiếu |
| P1 | contract AC-6, evals E2d | Chỉ đo tên trống, chưa đo lần lưu bị từ chối | Mất mạng khi đổi tên rồi tìm người khác, khung sửa vẫn trôi mà bài xanh | `contacts-grid.tsx:1145` | fixed: AC-6 tính theo ô còn mở; E2d thêm ba cảnh |
| P2 | design §4, contract AC-10 | Mười một chữ số bị gọi là chưa đủ; thẻ chung chưa có dáng mờ | Câu sai nghĩa; dòng chờ xoá trông như người thường | `phone-list.tsx:287` | fixed: đổi câu; E3d đo màu chữ mờ |
| P1 | contract AC-2 | Đổi loại ở cột thứ hai dựng lại màn, chữ tìm mất, hồ sơ không nói | Gõ «Nam», bấm «Người mua», ô trống | `src/app/(app)/contacts/page.tsx:84` | fixed: ghi ở AC-2 và phần không làm; E2 đo |
| P1 | contract AC-4, design §4 | Một tới ba chữ số không ai có thì chưa có câu; danh sách tải thiếu cũng vậy | Câu «không có tên nào» cho người gõ ba số cuối | sáu cảnh của E1b | fixed: thêm hai câu; E1b đo |
| P1 | contract Notes, bản nháp | Sót hai lời đã ký: số dòng nằm trong thanh điện thoại; bảng không có thẻ thì có «Hiển thị» | Hai bài cũ đỏ sau khi đã duyệt | `khung-luoi-3.spec.ts:183`, `luoi-mot-kieu.spec.ts:408` | fixed: số dòng ở trong thanh; khai Liên hệ là màn có thẻ |
| P1 | sổ dòng 3 | Hỏi-1 không nói giao cho ZL-8 là thêm việc vào mốc 31/12 | Chủ kho chọn mà không biết giá | lời giám sát 25/12 về mốc | fixed: ba lối kèm giá; đổi lời khuyên |
| P1 | contract AC-3, AC-4 | «Xoá lọc» xoá cả số vừa gõ, nên không đưa thẳng tới người đang bị ẩn | Bấm nút, bảng về đủ người, phải gõ lại số mà E3 vẫn xanh | đọc ghép AC-3 với AC-4 | fixed: nút riêng «Bỏ lọc, giữ số»; E3 đòi còn đúng một dòng |
| P1 | contract AC-1, evals E2, mọi ảnh | Bản thử thiếu cột loại liên hệ, nên chưa đo chỗ hẹp nhất | 768 với cột và hồ sơ cùng mở: ô tìm còn 18 px | chủ kho nhận ra ở ảnh, đo lại 25/12 | fixed: chụp lại; AC-1 đòi từ 160 px hoặc nút kính lúp; E2 đo cả hai |
