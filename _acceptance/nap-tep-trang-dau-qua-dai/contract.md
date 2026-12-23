---
schema_version: 1
feature: Đầu chủ nạp một bảng tính có trang đầu rất dài mà các căn nằm ở trang khác, và vẫn chọn được trang có căn; khi một trang quá dài, màn nói đúng trang nào và mức nào
slug: nap-tep-trang-dau-qua-dai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
design_doc: docs/superpowers/specs/2026-12-22-nap-tep-trang-dau-qua-dai-design.md
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
---

# Acceptance Contract: nap-tep-trang-dau-qua-dai

## Context

Hàng lộ trình NT-I. Phép đếm sớm của tệp .xlsx (hàng 11b) dừng ở trang đầu có dữ liệu và từ chối cả tệp khi trang ấy quá 50.000 dòng,
dù hàng NT-A đã cho chọn trang khác; câu báo lại nói «Tệp có hơn 5.000 dòng», trong khi mức 5.000 tính cho từng trang. Chủ kho chọn
mở hợp đồng mới cho mục này khi ký Cổng Bằng chứng của NT-A (11/12/2026).

Chữ dùng trong hợp đồng: «trang quá dài» là trang có hơn 5.000 dòng dưới dòng tiêu đề, hoặc hơn 50.000 dòng có chữ tính cả dòng tiêu
đề và các dòng phía trên nó (máy dừng đếm ở đó, chưa biết dòng nào là tiêu đề); «trang vừa mức» là trang còn lại có ít nhất một dòng
dưới tiêu đề. Câu chữ nguyên văn ở design doc, mục «Màn bước 1».

Source input: `_acceptance/nap-tep-trang-dau-qua-dai/opportunity.md` (hàng NT-I của `docs/plan/lo-trinh.json`).

## Criteria

- AC-1: Given một tệp .xlsx có một hay nhiều trang quá dài (5.001, 50.000, 50.001 hay 200.000 dòng) ở đầu, giữa hay cuối và ít nhất một trang vừa mức, When Đầu chủ chọn tệp, Then tệp đọc được, trang được mở là trang vừa mức có nhiều dòng nhất (luật của NT-A, kể cả khi trang ấy ngắn hơn nhiều so với trang quá dài), và mọi ô, ô lỗi, ô gộp của các trang vừa mức giống hệt khi đọc chính tệp ấy không có trang quá dài.
- AC-2: Given tệp ở AC-1 đã đọc xong, When người nhìn danh sách trang ở bước Chọn tệp, Then mỗi trang quá dài có mặt với tên và số dòng (đếm đủ thì đúng số dòng dưới tiêu đề, dừng sớm thì «hơn 50.000 dòng»), không chọn được bằng chuột hay bàn phím, và lý do nêu mức 5.000 dòng mỗi trang hiện sẵn dưới danh sách, không cần rê chuột, trình đọc màn hình đọc được; trang quá dài không có trong gợi ý gộp và không làm mất gợi ý gộp của các trang vừa mức cùng tiêu đề; tệp không có trang quá dài thì không có dòng lý do.
- AC-3: Given một tệp không có trang nào vừa mức mà có trang quá dài (một trang, nhiều trang, hay kèm trang trống hoặc chỉ có dòng tiêu đề), hoặc người đổi dòng tiêu đề làm trang đang đọc vượt 5.000 dòng, When máy đọc xong, Then màn từ chối bằng một câu nêu tên và số dòng của từng trang quá dài (tối đa ba trang rồi «và N trang khác») và mức 5.000 dòng mỗi trang; tệp .csv quá dài giữ câu hôm nay.
- AC-4: Given tệp gần 10 MB có trang tới 1.600.000 dòng, còn hay không còn trang vừa mức, When Đầu chủ chọn tệp, Then trong 5 giây màn có danh sách trang hoặc câu từ chối, «Đang đọc tệp…» không ở lại, phần của trang quá 50.000 dòng không tới bộ đọc đầy đủ, và một tệp tốt chọn ngay sau đó đọc được.
- AC-5: Given các bài đã có của Nạp tệp, When chạy lại sau thay đổi, Then đều xanh, trừ đúng mười hai điều khẳng định ở mục «Bài cũ phải đổi» — tệp có mọi trang vừa mức đọc y như trước.

## Bài cũ phải đổi

Mười hai điều khẳng định trong bốn tệp bài, thuộc hai hàng đã ký (11b `nhap-tep-qua-nhieu-dong`, NT-A `nap-tep-doc-dung-hinh-dang`).
Đổi chỉ khi chủ kho cho ở Hỏi-2. Dữ liệu dựng và mọi dòng khác của các bài ấy giữ nguyên.

| Số | Bài và ca | Hôm nay đòi | Sẽ đòi | Vì sao không yếu hơn |
| --- | --- | --- | --- | --- |
| 1, 2 | `tests/nhap-tep-qua-nhieu-dong.test.ts` ca (13), hai điều | tệp có trang đầu 200.000 dòng và trang «Nhỏ» 3.000 dòng bị từ chối; bộ đọc đầy đủ không được gọi | tệp ấy đọc được, mở «Nhỏ» đủ 3.000 dòng; bộ đọc đầy đủ được gọi một lần, không có dòng nào của trang đầu | đây chính là lỗi của hàng này; điều mới kiểm cả phần đưa vào bộ đọc |
| 3–7 | cùng tệp, ca (3), (4), (8), (12), (14) | kết quả đúng bằng «quá nhiều dòng» | đúng bằng «quá nhiều dòng» kèm tên trang và số dòng | so đúng thêm hai giá trị, không nới phép so |
| 8 | `tests/nhap-tep-hinh-dang.test.ts` ca (5) | như trên | như trên, đủ hai trang | như trên |
| 9 | `tests/nhap-tep-hinh-dang-man.test.tsx`, ca trang quá 5.000 dòng cạnh trang nhỏ: nhãn | «Lưu trữ · hơn 5.000 dòng» | «Lưu trữ · 6.000 dòng» | số đúng thay cho số chặn dưới |
| 10 | cùng ca: lý do | nằm trong chữ rê chuột của nút | là chữ thấy được dưới danh sách, nút trỏ tới nó | chữ thấy được thay cho chữ không ai đọc được |
| 11 | cùng tệp, ca mọi trang quá 5.000 dòng | «Tệp có hơn 5.000 dòng…» | câu nêu hai trang, số dòng và mức | so nguyên câu mới |
| 12 | `tests/e2e-db/nhap-excel.spec.ts`, ca quá nhiều dòng, lượt tệp .xlsx | «Tệp có hơn 5.000 dòng…» | câu nêu trang, số dòng và mức; lượt .csv giữ câu cũ | so nguyên câu mới |

Sau khi gộp, hai hồ sơ ấy phải ghim lại bằng chứng.

## Đường đo

- Thước: trang đầu quá dài không làm cả tệp bị từ chối khi còn trang vừa mức · số từ: E1 · bảo đảm bởi: AC-1
- Thước: trang quá dài hiện với tên và số dòng, không chọn được, kèm lý do · số từ: E2, E3, E4 · bảo đảm bởi: AC-2
- Thước: câu báo nói đúng mức; tệp không có trang vừa mức vẫn bị từ chối rõ ràng · số từ: E2 · bảo đảm bởi: AC-3
- Thước: tệp lớn không đọc trọn, màn không treo · số từ: E1 (phần đưa vào bộ đọc), E3 (thời gian trên trình duyệt) · bảo đảm bởi: AC-4

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — chọn tệp, thấy trang quá dài kèm lý do, chọn trang khác | chặn — không có mục Nạp tệp | được — chọn tệp, thấy trang quá dài kèm lý do, chọn trang khác | chặn — không có mục Nạp tệp |

## Coverage

- Trục chỗ của trang quá dài: đầu · giữa · cuối · nhiều trang · mọi trang [thước CE: ma trận của E1] → AC-1, AC-3.
- Trục số dòng: 5.000 · 5.001 · 49.999 · 50.000 · 50.001 · 200.000 · 1.600.000 [thước CE: ma trận của E1, E3] → AC-1, AC-2, AC-4.
- Trục trang còn lại: vừa mức · trống · chỉ tiêu đề · cùng tiêu đề với nhau · cùng tiêu đề với trang quá dài [thước CE: ma trận của E1, E2] → AC-1, AC-2, AC-3.
- Trục kiểu ô của trang quá dài: số · chữ viết thẳng · chữ dùng chung [thước CE: ma trận của E1 ca (9), E3 ca (1)] → AC-1, AC-4.
- Trục loại tệp: .xlsx · .xlsx không đếm được · .csv [thước CE: E1, E5] → AC-3, AC-5.
- Trục khổ và nền: 1024 · 1440 × sáng · tối [thước CE: E3, E4] → AC-2.

## Out of scope

- Đổi mức 5.000 dòng mỗi trang, 50.000 dòng đếm sớm hay 10 MB mỗi tệp.
- Tự cắt trang quá dài thành nhiều lần nạp.
- Tệp .csv có dòng tên tài liệu và đúng 5.000 dòng (Ngoài-15 của NT-A, chủ kho nhận không sửa).
- Khối chọn tệp, bảng xem nhanh, bước 2–5 của Nạp tệp.
- Màn dưới 768 px: họ Luồng nhiều bước nói dùng trên máy tính, không đổi.

## Notes

- Nhánh còn lại của Hỏi-1: chủ kho chọn lối B thì AC-2 đọc «có mặt» là một dòng chữ dưới dãy trang gồm tên, số dòng và lý do, không còn nút mờ; E2, E3, E4 đo đúng chỗ ấy.
- Nhánh còn lại của Hỏi-2: chủ kho không cho đổi bài cũ thì hàng dừng, vì ca (13) đòi đúng hành vi mà hàng này sửa.
- Chữ mới ở `src/modules/imports/ui/copy.ts`, theo lệ của màn (giám sát, 22/12).
- Mã viết sau khi NT-D vào main, trên mã của NT-D (thứ tự NT-D → NT-I → NT-H, giám sát chốt 22/12). NT-D sửa `read-file.ts`, `shape.ts`, `ui/copy.ts`, `ui/import-wizard.tsx`; không sửa `ui/read-from-file.tsx` và bốn tệp bài ở mục «Bài cũ phải đổi». Ảnh trên thẻ chụp từ main trước NT-D.
- Ngoài-1 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không thấy khác gì. Chỉ lời ghi chú cho người làm phần mềm về sau còn tả luật cũ, tức cả tệp bị từ chối khi có trang quá dài. — `src/modules/imports/read-file.ts`
- Ngoài-2 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không thấy khác gì. Một ghi chú trong phần kiểm thử còn tả trạng thái tạm đã qua, khiến người làm sau có thể tưởng có hai cách đếm đang được đối chiếu. — `src/modules/imports/sheet-rows.test.ts`
- Ngoài-3 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng chưa thấy lỗi nào. Lượt nghiệm thu không chạy lại một số bài kiểm cũ của Nạp tệp, nên nếu phần đó hỏng thì riêng lượt này không phát hiện. — `_acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh`
- Ngoài-4 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng chưa thấy lỗi nào. Bài kiểm cho trường hợp tệp không đếm trước được có thể vẫn đạt dù không còn thử đúng trường hợp đó, nên lỗi về sau ở đường này dễ lọt. — `tests/nap-tep-trang-dau.test.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Một ghi chú trong mã đọc tệp còn tả luật cũ, tức cả tệp bị từ chối khi có trang quá dài. Người dùng không thấy khác gì.
  - Ngoài-2: Một ghi chú trong bài kiểm còn tả trạng thái tạm đã qua. Người dùng không thấy khác gì.
  - Ngoài-3: Bài kiểm «không lấy tên cột từ trang quá dài» vẫn đạt cả khi trang dài không bị loại, nên một lỗi về sau ở chỗ này dễ lọt.
  - Ngoài-4: Phép đo khuôn màn (E6) đạt mà không đo tệp giao diện nào của hàng này, nên không phải bằng chứng rằng bố cục đúng khuôn; màn có ảnh chụp riêng ở E4.
  - Ngoài-5: Ca thử cho tệp mà máy không đếm trước được vẫn đạt cả khi tệp thử đếm được, nên một lỗi về sau ở loại tệp hiếm này dễ lọt.
  - Ngoài-6: Phép đo của hàng này không chạy lại các bài kiểm nằm cạnh mã Nạp tệp; bộ kiểm chung của kho có chạy các bài ấy.
