---
schema_version: 1
feature: Người nạp tệp hay dán vào Bảng hàng thấy đúng dòng nào máy đã báo sẽ thêm mà cuối cùng không thêm được — dòng số mấy, mã gì, vì sao — thay vì chỉ thấy số dòng đã thêm ít hơn số đã hứa
slug: man-ket-neu-dong-bi-bo
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep, inventory]
design_doc: docs/superpowers/specs/2026-12-24-man-ket-neu-dong-bi-bo-design.md
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2026-12-24
---

# Acceptance Contract: man-ket-neu-dong-bi-bo

## Context

Bấm Áp thì máy đọc lại cả tệp; số đã đổi thì dừng và cho xem trước lại. Qua cửa ấy, từng lô 200 dòng lại được đánh dấu theo dữ liệu lúc ghi, nên
dữ liệu đổi giữa chừng có thể làm một dòng đã hứa bị bỏ. Màn kết chỉ nói «Đã thêm 10 dòng». Chủ kho gõ «Nhận hạn chế» ngày 24/12/2026 (câu 249,
phiên dãy U) cho lối nhận hạn chế ấy ở hàng `can-moi-nap-tu-khop` và mở hàng này để màn kết nói ra.

«Dòng đã hứa»: dòng mà bước Xem trước gần nhất trước khi bấm Áp báo sẽ thêm. «Dòng bị bỏ»: dòng đã hứa mà lần nạp ghi xong vẫn không có tin.

Source input: câu giao của giám sát đợt studio, 24/12/2026: «màn kết của lần nạp nêu dòng nào đã hứa mà không được ghi, dòng số mấy, mã gì và
vì sao». Số liệu gốc: `_acceptance/can-moi-nap-tu-khop/evidence/mat-dong-lo-sau.md` ở `a31396589`.

## Criteria

- AC-1: Given lần nạp đã mở sau khi bấm Áp, và trước khi lô chứa một dòng đã hứa được ghi thì một người khác của sàn mở tin trên căn của dòng ấy, When tới màn kết, Then màn kết nêu số dòng bị bỏ và một dòng gồm số dòng (đếm từ dòng ngay dưới tiêu đề, không tính dòng trống), mã như trong tệp, và câu «Căn này đã có tin rao đang mở.». (cross-layer)
- AC-2: Given hai dòng đã hứa ghi hai mã khác nhau mà trong lúc ghi hai mã thành một căn, ở cùng lô 200 dòng hay ở hai lô, When tới màn kết, Then chỉ dòng không thành tin được nêu, với câu gọi đúng số của dòng đã lấy căn: «Căn này đã lấy ở dòng 1 của tệp.»; tin đang mở trên căn là tin ngoài tệp thì dùng câu của AC-1, dù dòng 1 của tệp cũng ghi căn ấy ở trạng thái đã đóng. (cross-layer)
- AC-3: Given dòng đã hứa bị bỏ vì mã nay trỏ nhiều căn, vì mã nay đang ở một dự án khác, hay vì một lý do máy không gọi tên được, When tới màn kết, Then mỗi dòng có câu của lý do ấy như bảng ở design doc; không dòng nào thiếu câu hay mang lý do của một ô khác, kể cả dòng chỉ có mã căn, dòng có ô diện tích hay ô lỗi công thức, và dòng của tệp ghép mã từ Toà, Tầng, Căn thì hiện mã đã ghép.
- AC-4: Given căn của dòng bị bỏ có tin do người khác hay một lần nạp khác tạo, When người nạp đọc màn kết hay đọc gói máy chủ trả, Then không chỗ nào có tên người, tên tệp, mã của lần nạp, mã tin, giá hay ghi chú của tin ấy, và câu hiện ra giống hệt nhau dù tin là của người khác hay của chính người nạp ở lần trước; người không được nạp tiếp lần nạp ấy nhận đúng lời từ chối như hôm nay.
- AC-5: Given một lô đã ghi xong nhưng câu trả lời mất trên đường về, When người nạp bấm «Thử lại» và tới màn kết, Then danh sách có đủ dòng bị bỏ của mọi lô, mỗi dòng đúng một lần, cùng lý do như khi không mất câu trả lời nếu dữ liệu của sàn không đổi giữa hai lần; có đổi thì màn không nói căn đang có tin khi không còn tin nào mở trên căn.
- AC-6: Given không dòng đã hứa nào bị bỏ, hoặc dữ liệu đổi trước khi bấm Áp, When áp, Then không dòng nào bị bỏ thì màn kết, hộp dán và thông báo y như trước hàng này; dữ liệu đổi trước khi bấm Áp làm một con số của Xem trước khác đi thì băng «xem trước lại» hiện như trước hàng này; các con số không đổi mà một dòng đã hứa bị bỏ thì màn kết vẫn nêu dòng ấy; dòng Xem trước đã báo không thêm không vào danh sách; và trong mọi trường hợp, kể cả khi phần đọc danh sách lỗi, các tin, căn, bản ghi lần nạp và thứ máy học được ghi y như trước hàng này, còn màn thì nói máy chưa đọc được đủ danh sách.
- AC-7: Given một khối dán vào Bảng hàng có dòng bị bỏ, When áp xong, Then hộp ở lại, nói đã thêm mấy căn và nêu từng dòng bị bỏ như màn kết, số dòng đếm từ dòng dán đầu tiên; nút là «Đóng»; đóng rồi thì lưới có các căn vừa thêm và thông báo kèm «Hoàn tác» mới hiện, hoàn tác chạy như hôm nay.
- AC-8: Given một tệp 5.000 dòng có hàng trăm dòng bị bỏ, When tới màn kết ở 1024 và 1440, Then mọi dòng bị bỏ đều có trong một vùng cuộn được bằng bàn phím mà màn không rộng ra; lô không có dòng đã hứa bị bỏ chỉ thêm một câu đọc và hai lệnh điểm lưu ở cơ sở dữ liệu dù lô có bao nhiêu dòng Xem trước đã báo không thêm, và lô có dòng bị bỏ thêm nhiều nhất bằng một lần đánh dấu lại đúng các dòng ấy cộng ba câu đọc và hai lệnh điểm lưu.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — thấy dòng bị bỏ của lần mình nạp | chặn — không có mục Nạp tệp | được — thấy dòng bị bỏ của lần mình nạp hộ | chặn — không có mục Nạp tệp |
| inventory | được — hộp dán nêu dòng bị bỏ | chặn — xem được lưới, không có dòng thêm và hộp dán | được — hộp dán nêu dòng bị bỏ | chặn — xem được lưới, không có dòng thêm và hộp dán |

## Coverage

- Trục lý do: dòng khác của tệp đã lấy · có tin từ ngoài tệp · mã trỏ nhiều căn · mã ở dự án khác · lý do không gọi tên được [thước CE: mọi nhánh của `table.ts` làm một dòng thôi là «create», đọc ở `a31396589`] → AC-1, AC-2, AC-3.
- Trục chủ của tin đang có: người khác · chính người nạp ở lần trước · chính lần nạp này [thước CE: `ontology/entities/Listing.yaml` và `ImportRun.yaml`] → AC-2, AC-4.
- Trục đường trả lời: câu trả lời đầu · lô gửi lại · phần đọc danh sách lỗi [thước CE: hai lối ra thành công của `writeBatch`, và lỗi của phần đọc mới] → AC-5, AC-6.
- Trục lúc dữ liệu đổi: trước khi bấm Áp · sau khi mở lần nạp, trước lô · sau lô, trước lần gửi lại [thước CE: các mốc của `openImport` và `writeBatch`] → AC-1, AC-5, AC-6.
- Trục cỡ: một lô · nhiều lô · 5.000 dòng [thước CE: `BATCH_ROWS` và trần dòng của tệp] → AC-2, AC-8.
- Trục cửa vào: Nạp tệp · hộp dán của Bảng hàng [thước CE: hai nơi dùng `ApplyBatches`] → AC-1, AC-7.
- Trục hình của dòng: có cột mã căn · ghép Toà, Tầng, Căn · chỉ có mã căn [thước CE: `composedRows` và `keptCellsOf`] → AC-3.
- Trục khổ và nền: 1024 · 1440 × sáng · tối [thước CE: khổ của họ màn, dưới 768 màn nói dùng trên máy tính] → AC-8.

## Out of scope

- Đổi dòng nào được ghi, cách khớp căn, hay cứu dòng bị bỏ.
- Nêu lại dòng bị bỏ ở «Lần nạp gần đây», hay sau khi đã đóng màn kết.
- Nêu dòng Xem trước báo sẽ không thêm mà lúc ghi lại thêm được, hay ô đổi giá trị lúc ghi.
- Danh sách cho lần nạp dừng hẳn giữa chừng, không tới màn kết.
- Liên kết từ một dòng bị bỏ tới hồ sơ căn.
- Số dòng khớp với số của Excel khi tệp có dòng trống hay gộp nhiều trang.

## Notes

- Mã viết sau khi hàng `gia-so-tran-dung-don-vi` và `can-moi-nap-tu-khop` vào main; mã đọc lại trên main lúc ấy trước khi viết kế hoạch.
- Đường nền chưa đo lúc trình thẻ này: khe máy đang dành cho vòng chấm của hàng `thong-bao-khong-che-menu`. Đo sau khi thẻ được duyệt; đỏ thì lên thẻ Cổng Bằng chứng.
- 296 cảnh thiếu tin ở bài quét của dãy U là cảnh máy sinh, không phải tỉ lệ ở tệp thật. Chưa có số từ tệp thật.
- Tin đã lấy căn bị hoàn tác sau đó thì dòng bị bỏ không tự quay lại; người nạp nạp lại dòng ấy.
- Khung hộp thoại dùng chung (`FormDialog`) nhận thêm một tham số chữ cho nút đóng; mặc định vẫn «Thôi» nên các hộp khác không đổi. Giám sát duyệt vùng ấy ngày 24/12/2026.
- Ngoài-1 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Người dùng trình đọc màn hình có thể không nghe được câu báo đã thêm bao nhiêu và có dòng bị bỏ khi màn kết hiện ra. Chữ vẫn nằm trên màn và đọc được khi họ tự duyệt tới. — `src/modules/imports/ui/import-wizard.tsx:929`
- Ngoài-2 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Hôm nay người dùng chưa thấy gì khác. Nếu sau này quy tắc xác định căn đã có tin được sửa ở một chỗ mà quên chỗ kia, lý do nêu cho dòng bị bỏ có thể lệch với việc máy đã làm. — `src/modules/imports/left-out.ts:162`
- Ngoài-3 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Người dùng không thấy khác gì. Bản mô tả nghiệp vụ của lần nạp thiếu quy tắc nêu dòng bị bỏ và không nói của ai đang giữ tin, nên người làm sau dễ bỏ sót. — `src/modules/imports/left-out.ts:1`
- Ngoài-4 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Hôm nay câu lý do hiện đúng chữ. Nếu sau này đổi tên gọi của Toà hay Dự án, hai câu này vẫn giữ chữ cũ. — `src/modules/imports/ui/copy.ts:64`
- Ngoài-6 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Chưa thấy lỗi trên màn, nhưng bài kiểm chỉ thử trường hợp căn đã bị dòng đầu tệp lấy. Nếu máy gọi sai số dòng ở trường hợp khác, người nạp sẽ dò nhầm dòng trong tệp mà bài kiểm không báo. — `tests/db/man-ket-neu-dong-bi-bo.db.test.ts:431`
- Ngoài-7 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Chưa thấy lỗi trên màn, nhưng bài kiểm màn dùng dữ liệu xem trước dựng tay. Nếu máy chủ đổi cách gửi dữ liệu, danh sách dòng bị bỏ hay mã ghép có thể hiện sai mà bài kiểm vẫn báo đạt. — `tests/man-ket-neu-dong-bi-bo.test.tsx:104`
- Ngoài-8 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Hôm nay màn đúng. Nếu sau này có người sửa nút «Thử lại» làm mất dấu «chưa đọc được danh sách», màn kết sẽ không nói là danh sách còn thiếu mà bài kiểm vẫn báo đạt. — `tests/man-ket-neu-dong-bi-bo.test.tsx:328`
- Ngoài-9 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Người dùng không thấy gì. Khi một tệp dùng chung của bài kiểm đổi, hồ sơ này không bị coi là cũ nên máy không tự nhắc chạy lại phép đo. — `_acceptance/man-ket-neu-dong-bi-bo/evals.yaml:11`
