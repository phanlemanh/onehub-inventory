---
slug: hom-nay-nhac-coc-va-tam-ngung
at: 2026-12-19T11:30:00Z
verdict: findings
p0: 1
p1: 8
p2: 6
---

<!-- NHÁP NGOÀI HỒ SƠ, 19/12. Một tác tử con chỉ đọc soi bản nháp với main 535e52d6e; máy kiểm lại từng điểm trên mã
     (today-queue.ts:96-104, OwnerCall.yaml:5, inventory-read.ts:38, today/source.ts:11, trang-chu.md:30, call-session.ts:20,
     030_lich_su_tin_rao.sql:24) rồi sửa hợp đồng, sổ quyết định, phép đo và vùng. -->

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | contract | Không nói lời nhắc nằm chung `queue.items` hay khung riêng; E1 cũ viết «căn Pending vào danh sách». | Lời nhắc vào `items` thì «tươi N−M/N» sai, bài hàng 14 (`luat-vao-46-o`, `hang-tuoi-khop-khung`, `due = items.length`) đỏ. | Hợp đồng ghi trường riêng và khung riêng; E1 kiểm `queue.items` không đổi khi không truyền lời nhắc. | Đã sửa. Context, AC-6 và dòng sổ 9: lời nhắc ở trường riêng, khung riêng có data-slot khác; E1, E4, E5 đo. |
| P1 | contract | Mốc cuộc gọi chưa loại «Không nghe máy», mà OwnerCall vẫn ghi dòng cho NoAnswer. | Gọi không nghe máy từ hồ sơ hay Hôm nay đặt lại đồng hồ, căn rời lời nhắc; trái Hỏi-3 và AC-5. | Mốc chỉ lấy cuộc gọi có người nghe; ô E1 và E3 cả sau khi tải lại. | Đã sửa. Context, AC-1, AC-5, Hỏi-3; ô loai-3-o (E1) và khong-nghe-2-o có page.reload() (E3). |
| P1 | evals | Nhóm hang-14 dùng mẫu `tests/hom-nay-*.test.ts*`, khớp luôn hai bài mới. | E5 «git diff rỗng» luôn đỏ vì có tệp mới. | Kê đích danh tệp hàng 14, hoặc đổi tên bài mới. | Đã sửa cả hai: hang-14 kê mười tệp; bài mới tên `nhac-coc-tam-ngung-*`. |
| P1 | contract | Mốc thay thế lấy việc Created, nhưng căn nạp bằng tệp không có việc nào; nhánh «vào ngay» không có câu. | Mọi căn mẫu và căn nạp lên Hôm nay ngay, không số ngày. | Đổi mốc thay thế thành ngày vào kho; ô E2 cho căn nạp bằng tệp. | Đã sửa. Hỏi-2 khuyên đếm từ `original_entry_timestamp` (có ở mọi tin chào), bỏ nhánh không mốc; ô thieu-moc-3-o. |
| P1 | area | Vùng thiếu `src/app/(app)/today/source.ts` (Hôm nay mẫu dựng dữ liệu bằng chữ). | Trang mẫu không có lời nhắc; thêm trường bắt buộc thì typecheck đỏ ngoài vùng. | Thêm source.ts vào vùng. | Đã sửa. Vào vùng; Notes nói căn mẫu đếm từ mốc thay thế; trường mới tuỳ chọn. |
| P1 | area | Vùng thiếu `call-rules.ts`, `call-copy.ts`, `workspace/ui/call-session.ts`. | Ghi qua cửa cuộc gọi phải sửa ngoài vùng; trên điện thoại lựa chọn mới bị call-session bỏ khi tải lại. | Thêm ba tệp. | Đã sửa. Ba tệp vào vùng; E4 kiểm lựa chọn còn sau khi phiên gọi đọc lại. |
| P1 | contract | Chưa nói dữ liệu Hôm nay phải tương thích ngược; bài hàng 14 dựng kiểu bằng chữ và gọi `afterSave`. | Thêm trường bắt buộc hay đổi chữ ký thì typecheck đỏ ở bài không được sửa. | Ghi trường mới tuỳ chọn, chữ ký giữ; typecheck trong nhóm hang-14. | Đã sửa. Notes và dòng sổ 9; nhóm hang-14 chạy `typecheck_own`, E5 đo. |
| P1 | design | Khuôn trang chủ đòi mỗi khung việc có đúng một chỉ số; khung lời nhắc chưa có, trang-chu.md ngoài vùng. | Khung không chỉ số trái khuôn đã duyệt; thêm dòng bảng lại đụng tệp ngoài vùng. | Một Hỏi hoặc dòng sổ: khung kéo chỉ số nào; trang-chu.md vào vùng. | Đã sửa. Hỏi-4 (khuyên chỉ số «Hàng chờ đã hỏi») và AC-9; trang-chu.md vào vùng; E9 đo bảng hai chiều. |
| P1 | evals | Chiều đỏ của E6 không bao giờ bắn (todayQueue đã lọc người giữ); ô Trưởng nhóm luôn xanh. | E6 xanh dù câu đọc mốc rò. | Đổi chiều đỏ; thay ô Trưởng nhóm bằng người có cả TeamLead và ListAgent. | Đã sửa. Chiều đỏ là bỏ lọc người giữ khi dựng lời nhắc; ô ai-xem dùng người vừa TeamLead vừa ListAgent. |
| P2 | contract | «Việc StatusChanged gần nhất» chưa lọc theo đổi trạng thái; việc ấy cũng ghi khi chỉ đổi giá chốt. | Sửa giá chốt trên căn Pending đặt lại đồng hồ. | Chỉ lấy việc có trạng thái mới bằng trạng thái hiện tại; ô E1. | Đã sửa. Context ghi luật; ô loai-3-o. |
| P2 | contract | Số ngày trên lý do đếm từ mốc muộn hơn, nên sau một cuộc gọi con số sai sự thật. | Căn cọc 40 ngày, gọi cách đây 8 ngày, màn ghi «Đang giao dịch 8 ngày». | Đếm số theo lúc vào trạng thái, dùng mốc muộn hơn chỉ để vào danh sách. | Đã sửa. AC-1 và dòng sổ 2: số đếm từ lúc vào trạng thái. |
| P2 | evals | E3 không đo nửa «vào đúng danh sách mới» của AC-4, không đo N và M. | Căn quay lại Đang bán nhưng không vào «Gọi chỉnh giá» tới khi tải lại; E3 vẫn xanh. | Thêm vào E3: căn có trong today-list, N và M đổi đúng. | Đã sửa. E3 kiểm cả hai, không tải lại. |
| P2 | evals | AC-8 ở 414 và 1024 chỉ có ảnh; nhóm `anh` chưa khai; E7 chạy bộ mẫu không có lời nhắc. | AC-8 xanh mà không bài máy nào thấy lời nhắc ở hai khổ ấy. | Khai nhóm `anh`; spec e2e-db chạy bốn khổ, axe, không cuộn ngang. | Đã sửa. Nhóm `anh` và `e2e-db` bốn khổ khai ở đầu evals; E8 chụp trên Postgres. |
| P2 | evals | Chưa có thước đo giá câu đọc mốc (tiền lệ planner gọi `app.allowed` trên từng dòng). | Đầu chủ giữ nhiều căn, Hôm nay chậm. | Ô db đo thời gian với vài nghìn việc, dùng chỉ mục có sẵn. | Đã sửa. E10 (300 căn, 5 000 việc, dưới 300 ms, EXPLAIN dùng `listing_events_listing_idx`); vượt ngưỡng thì xin số migration và lên T3. |
| P2 | area | Bài xoá dữ liệu (`sua-go-xoa-du-lieu.db`) và sổ thiết kế (`structure.yaml`, `screens/today.yaml`) chạm Hôm nay mà vùng không nhắc. | Mốc đọc thẳng theo listing_id lọt căn đã xoá vào JSON; sổ màn lệch vì Hôm nay giờ ghi OwnerCall. | Mốc chỉ đọc cho căn trong danh sách; sổ thiết kế vào vùng. | Đã sửa. AC-7 và E2 ghi luật; bài xoá vào nhóm hang-14; hai sổ vào vùng, dòng sổ 10. |
