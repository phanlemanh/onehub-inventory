---
schema_version: 1
feature: Đầu chủ ở bước Chọn tệp thấy nút «Chọn tệp», xem nhanh mười dòng đầu thành bảng, và hiểu ngay vì sao một ô hiện lỗi của bảng tính
slug: nap-tep-chon-tep-ro
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
status: signed-off
design_doc: docs/superpowers/specs/2026-12-21-nap-tep-chon-tep-ro-design.md
approved_by: Manh Phan
approved_at: 2026-12-21
---

# Acceptance Contract: nap-tep-chon-tep-ro

## Context

Hàng lộ trình NT-P (đợt `thu-nap-tep-2112`, mã CF1, CF2, CF3; PR #386). Ngày 21/12/2026 chủ kho tự đi năm bước Nạp tệp trên
bản main 847db93a: ở bước 1 ông «hình dung một nút upload nhưng không thấy», bản xem nhanh nối ô bằng dấu chấm nên cột không
thẳng, và «#VALUE!» bày trần làm ông đoán sai nguyên nhân (lỗi công thức hay quyền). Hàng này cho bước 1 một nút chọn tệp thật,
dòng tên tệp kèm «Đổi tệp», bảng xem nhanh cột thẳng, và lời giải thích tại chỗ cho ô lỗi của bảng tính và ô tiêu đề hỏng — nói
đúng điều máy đã làm từ hàng NT-A.

Source input: `_acceptance/nap-tep-chon-tep-ro/opportunity.md` (hàng NT-P của `docs/plan/lo-trinh.json` trên nhánh PR #386;
bản phạm vi `docs/plan/pham-vi-thu-nap-tep-2112.md`).

## Criteria

- AC-1: Given Đầu chủ ở bước Chọn tệp của Nạp tệp chưa chọn tệp nào, When người nhìn thân bước, Then có khung thả với nút «Chọn tệp» là một nút thật (tới được bằng Tab, Enter hay Space mở hộp chọn tệp của máy), chữ «Kéo tệp vào đây» và giới hạn tệp; bấm nút hay thả tệp vào khung đều đọc tệp ấy.
- AC-2: Given người vừa chọn hay thả một tệp đọc được, When máy đọc xong, Then khung thả không còn, thay bằng một dòng mang tên tệp, loại và cỡ tệp, và nút «Đổi tệp»; bấm «Đổi tệp» mở hộp chọn tệp, chọn tệp khác thì khối «Đọc từ tệp» dựng lại từ tệp mới, chọn lại đúng tệp cũ thì máy đọc lại; thả tệp khác vào dòng ấy cũng đọc tệp mới.
- AC-3: Given máy đang đọc tệp, hoặc tệp không đọc được, When người nhìn thân bước, Then lúc đang đọc dòng tên tệp nói «Đang đọc tệp…»; tệp không đọc được thì lời lỗi của tệp và «Chọn tệp khác» như hôm nay, khung thả hiện lại, không còn dòng tên tệp cũ.
- AC-4: Given khối «Đọc từ tệp» hiện bản xem nhanh mười dòng có chữ đầu của trang, When người nhìn bản xem nhanh ở 1024 và 1440 px, Then đó là một bảng: hàng đầu mang chữ cột của trang tính (A, B, C…), cột đầu mang số dòng của trang tính, mỗi ô của trang nằm ở đúng cột của nó kể cả khi ô bên trái trống, mép trái các ô cùng cột lệch nhau không quá 1 px, ô dài cắt gọn và hiện đủ chữ khi rê chuột hay tiêu điểm; bảng không đẩy rộng khung bước.
- AC-5: Given bảng xem nhanh đã hiện, When người bấm (chuột hoặc bàn phím) «Lấy làm tiêu đề» ở một dòng khác, Then hành vi của NT-A giữ nguyên: dòng ấy mang huy hiệu «Dòng tiêu đề», các dòng phía trên mờ đi, bảng của bước Ghép cột dựng lại theo dòng mới.
- AC-6: Given trang đang đọc có nhiều cột hơn khung bảng chứa được (tệp thử 28 cột), When người xem bản xem nhanh, Then mọi cột của trang tới được (cuộn ngang trong khung bảng, cột số dòng và cột huy hiệu hay nút đứng yên) — theo lối chủ kho chọn ở Hỏi-3.
- AC-7: Given trang đang đọc (cùng các trang đã gộp) có ô lỗi của bảng tính (#REF!, #N/A, #VALUE!, #DIV/0!, #NAME?, #NULL!, #NUM!), When khối «Đọc từ tệp» hiện, Then ô lỗi trong bảng mang dấu mà vẫn giữ chữ gốc; dưới bảng mỗi chữ lỗi có mặt một dòng nêu chữ lỗi, số ô của nó trên cả trang (không chỉ mười dòng) và nghĩa của nó bằng lời thường, kèm một câu nói đây là lỗi trong tệp không phải lỗi của sàn hay quyền, máy để trống các ô này ở hàng nạp vào, giữ chữ gốc trong bản ghi lần nạp và không hỏi lại — đúng điều lần Áp làm (AC-7 của NT-A: «sau Áp, tin không mang giá trị nào từ ô lỗi, bản ghi lần nhập giữ chữ gốc của từng ô lỗi»; căn đã có tin mở không bị lần nạp ghi đè); chữ gần giống («#REF», «#N/A còn») không mang dấu và không vào số đếm.
- AC-8: Given dòng tiêu đề đang chọn có ô hỏng (trống, chỉ là số, hay tên do chương trình đặt như «Column 3») ở một cột có dữ liệu, When khối «Đọc từ tệp» hiện, Then ô ấy mang dấu trong bảng và dưới bảng có một dòng nói cột ấy sẽ hiện ở bước Ghép cột với tên gì — tên lấy từ trang cùng khuôn (nêu tên trang) hoặc «Cột N» — đúng như bảng ghép cột hiện; đổi dòng tiêu đề hay trang thì dòng ghi chú tính lại; cột không có dữ liệu không mang dấu.
- AC-9: Given bước 1 ở trạng thái chưa chọn và đã đọc tệp có ô lỗi, When chạy bộ kiểm tiếp cận ở 1024 và 1440 px, nền sáng và nền tối, Then không có vi phạm; chữ mới trên màn không mang nhãn kỹ thuật, khái niệm dùng nhãn của `ontology/labels.yaml`.
- AC-10: Given các bài đã có của Nạp tệp (hàng 11, 11b, NT-A, NT-B), When chạy lại sau thay đổi, Then đều xanh — trừ điều khẳng định về cách vẽ cũ của bản xem nhanh (dấu « · », «· thêm N ô») đổi theo AC-4, mỗi chỗ đổi nêu tên trong báo cáo.

## Đường đo

- Thước: ở bước Chọn tệp có một nút «Chọn tệp» thấy ngay, chọn xong còn một dòng tên tệp với «Đổi tệp» · số từ: bài màn E2 ca (1)–(5) và bài trình duyệt E3 trên tệp thử 28 cột · bảo đảm bởi: AC-1, AC-2
- Thước: bản xem nhanh là bảng cột thẳng, ô lỗi và tiêu đề hỏng có lời giải thích đúng điều máy làm · số từ: E1 (ma trận ghi chú trên tệp thử), E3 (đo lệch cột ≤ 1 px), E6 (chấm chữ) · bảo đảm bởi: AC-4, AC-7, AC-8
- Thước: chủ kho tự đi qua bước 1 với tệp thật mà không hỏi lại «nút upload ở đâu» hay «#VALUE! là gì» · số từ: phiên UAT cuối lộ trình MVP (không vào kho — tệp có dữ liệu người) · bảo đảm bởi: AC-1, AC-7

## Vai × Màn

Hàng này không đổi vai nào vào màn nào: nút «Chọn tệp», dòng tên tệp, bảng xem nhanh và ghi chú ô lỗi nằm trong màn Nạp tệp,
mở cho đúng những vai có `importListings` như hôm nay.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — chọn tệp bằng nút hay kéo thả, đổi tệp, xem bảng mười dòng, đọc ghi chú ô lỗi và tiêu đề hỏng | chặn — không có mục Nạp tệp | được — chọn tệp bằng nút hay kéo thả, đổi tệp, xem bảng mười dòng, đọc ghi chú ô lỗi và tiêu đề hỏng | chặn — không có mục Nạp tệp |

## Coverage

- Trục trạng thái bước 1: chưa chọn · đang đọc · đã đọc · tệp lỗi · đổi tệp · chọn lại cùng tệp · thả vào dòng tên tệp [thước CE: ma trận của E2] → AC-1, AC-2, AC-3.
- Trục hình bảng: tiêu đề dòng đầu · tiêu đề sau dòng tên tài liệu · ô trống giữa dòng · ô dài · nhiều cột (28) · trang gộp [thước CE: E1, E3] → AC-4, AC-5, AC-6.
- Trục ô lỗi: bảy chữ lỗi × (trong mười dòng · chỉ ngoài mười dòng · ở trang gộp) + chữ gần giống [thước CE: ma trận của E1] → AC-7.
- Trục tiêu đề hỏng: trống · chỉ là số · «Column 3»/«Cột 3» · mượn được tên từ trang cùng khuôn · cột không dữ liệu · đổi dòng tiêu đề [thước CE: ma trận của E1, E2] → AC-8.
- Trục khổ và nền: 1024 · 1440 × sáng · tối [thước CE: E3, E4] → AC-4, AC-9.
- Trục tương thích: bài cũ của Nạp tệp [thước CE: E5] → AC-10.

## Out of scope

- Đổi luật đọc ô lỗi hay luật dòng tiêu đề (đã có ở NT-A, NT-B); dòng ô lỗi ở bước Xem trước giữ như NT-A.
- Sửa ô lỗi hay đặt tên cột ngay trên màn bước 1 (sửa trong Excel rồi «Đổi tệp»).
- Bước 2–5 của Nạp tệp (các hàng khác của gói 21/12, như NT-O màn Xong).
- Màn dưới 768 px: họ Luồng nhiều bước nói dùng trên máy tính, không đổi.
- Đọc tệp .xls cũ, tệp nhiều bảng trong một trang (DS4, DS5).

## Notes

- Vùng ngoài khai: CF1 đổi đúng một khối của `src/modules/imports/ui/import-wizard.tsx` (khối `<label data-slot="file-drop">` → `<FilePick/>`) — giám sát cho chạm (tin G-1912-279). Hàng NT-C3 cũng sửa tệp ấy và gộp trước: không xin lượt chấm trước khi NT-C3 vào main; gộp main vào nhánh rồi mới chấm.
- Nhánh còn lại của Hỏi-2: chủ kho chọn lối B (một dòng gọn) thì AC-1, E2 ca (1) và E4 khung một đọc «khung thả» là dòng gọn có
  nút «Chọn tệp» thật; mọi điều khác của AC-1 giữ.
- Nhánh còn lại của Hỏi-3: chủ kho chọn lối B (tám cột đầu) thì AC-6 thành «bảng hiện tám cột đầu và một cột «+N» nêu đúng số cột
  còn lại; ô lỗi và tiêu đề hỏng ở cột bị giấu vẫn vào số đếm và dòng ghi chú nêu chữ cột của nó», và E3 ca (2) đo đúng câu ấy.
- Chữ mới ở `src/modules/imports/ui/file-words.ts`; `copy.ts` không sửa (hàng NT-C3 đang sửa).
- Ngoài-1 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Phép kiểm tương thích của màn Nạp tệp bỏ sót hai bài cũ cùng chọn tệp ở bước 1. Nếu sau này bước chọn tệp hỏng, phép kiểm riêng này có thể không báo, nhưng bộ kiểm chung vẫn chạy hai bài ấy. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Ngoài-2 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Một ảnh trong thẻ bằng chứng còn hiện câu giải thích cũ về ô lỗi, dù màn thật đã dùng câu mới. Người ký mở nhầm ảnh này có thể tưởng câu cũ vẫn còn trên màn. — `_acceptance/nap-tep-chon-tep-ro/evidence/E4-step2.png`
- Ngoài-3 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Phép kiểm tương thích chọn bài theo tên tệp nên bỏ sót hai bài cũng dựng màn Nạp tệp. Người dùng không thấy khác biệt, chỉ là độ tin của phép đo thấp hơn lời ghi. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Ngoài-4 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Tên cột ở ghi chú bước 1 hiện khớp với bước Ghép cột. Nhưng nếu sau này luật giữ cột đổi ở một nơi mà không đổi ở nơi kia, ghi chú có thể gọi sai tên cột. — `src/modules/imports/ui/read-from-file.tsx`
- Ngoài-5 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Nếu sau này ai đó lỡ bỏ một chữ lỗi bảng tính khỏi danh sách, bài kiểm vẫn xanh và người dùng có thể thấy ô lỗi đó không được giải thích. — `tests/nap-tep-chon-tep-ro.test.ts`
- Ngoài-6 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Bài kiểm có thể báo xanh dù tên cột ở ghi chú bước 1 khác tên cột ở bước Ghép cột, nên người dùng có thể gặp hai tên khác nhau cho một cột mà không ai biết. — `tests/nap-tep-chon-tep-ro-man.test.tsx`
- Ngoài-7 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Bài kiểm chưa tự đối chiếu tên «Cột N» ở ghi chú với bước Ghép cột, nên một lệch số thứ tự cột sau này có thể lọt qua. — `tests/nap-tep-chon-tep-ro.test.ts`
- Ngoài-1 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Phép kiểm chạy thử trước khi chấm có thể báo xanh dù trình duyệt có cảnh báo lệch giao diện mà bộ kiểm chính thức sẽ bắt. Người dùng không thấy khác biệt, chỉ là lỗi loại này có thể chỉ lộ ra ở bước kiểm cuối. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Ngoài-2 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Chạy phép kiểm này từ dãy khác mà quên chỉ rõ dãy thì có thể ghi đè cơ sở dữ liệu thử của một dãy khác. Đó chỉ là dữ liệu thử dùng tạm, người dùng thật không bị ảnh hưởng. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Ngoài-3 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Một số phép đo của hàng này có thể bỏ lọt cảnh báo lệch giao diện khi mở trang, nên báo xanh sớm hơn thực tế. Người dùng không thấy gì khác ngay, nhưng độ tin của phép đo thấp hơn lời ghi. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Ngoài-4 (máy định tuyến 2026-12-21, đề xuất S4 known-limits): Phép kiểm tương thích của màn Nạp tệp bỏ sót một bài kiểm cũng dựng màn này, nên nếu nút «Chọn tệp» hỏng ở chỗ đó thì phép kiểm riêng có thể không báo. Người dùng không thấy khác biệt. — `_acceptance/nap-tep-chon-tep-ro/rang/chay.sh`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-1: phép kiểm chạy thử trước khi chấm có thể báo xanh dù trình duyệt có cảnh báo lệch giao diện; bộ kiểm chính thức vẫn bắt trước khi gộp.
  - Ngoài-2: chạy phép kiểm này từ dãy khác mà quên chỉ rõ dãy thì có thể ghi đè cơ sở dữ liệu thử của một dãy khác; không chạm dữ liệu thật.
  - Ngoài-3: hai phép đo trên trình duyệt của hàng này có thể bỏ lọt cảnh báo lệch giao diện khi mở trang; bộ kiểm chung vẫn bắt được.
  - Ngoài-4: phép kiểm tương thích của hàng bỏ sót bài kiểm viền sáng khi chọn «Chọn tệp» bằng bàn phím; bộ kiểm chung vẫn chạy bài ấy.
  - Ngoài-5: phép kiểm tương thích của hàng bỏ sót hai bài cũ cùng chọn tệp ở bước 1; bộ kiểm chung vẫn chạy hai bài ấy.
  - Ngoài-7: phép kiểm tương thích chọn bài theo tên tệp nên bỏ sót hai bài cũng dựng màn Nạp tệp.
  - Ngoài-8: nếu luật giữ cột sau này chỉ đổi ở một nơi, ghi chú bước 1 có thể gọi sai tên cột so với bước Ghép cột.
  - Ngoài-9: nếu sau này ai đó bỏ sót một chữ lỗi bảng tính khỏi danh sách, bài kiểm vẫn xanh và ô lỗi ấy có thể không được giải thích.
  - Ngoài-10: bài kiểm có thể báo xanh dù tên cột ở ghi chú bước 1 khác tên cột ở bước Ghép cột.
  - Ngoài-11: bài kiểm chưa đối chiếu tên «Cột N» ở ghi chú với bước Ghép cột, nên một lệch số thứ tự cột sau này có thể lọt qua.
